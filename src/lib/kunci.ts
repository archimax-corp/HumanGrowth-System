import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

// Envelope (§4): DEK per orang × tujuan dibungkus KEK tenant. DEK terbungkus disimpan di database KUNCI terpisah, di luar cadangan basis data utama (F13.3).
export type Tujuan = 'AUDIT' | 'SENSITIF' | 'KINERJA' | 'BIOMETRIK' | 'GAJI';
export interface Kms {
  bungkus(tenant: string, dek: Buffer, aad: string): Promise<Buffer>;
  buka(tenant: string, isi: Buffer, aad: string): Promise<Buffer>;
  mac(tenant: string, data: string): Promise<Buffer>;
}
// Format: 1 byte versi | 12 byte IV | 16 byte tag | ciphertext
function segel(kunci: Buffer, isi: Buffer, aad: string) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', kunci, iv);
  c.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([c.update(isi), c.final()]);
  return Buffer.concat([Buffer.from([1]), iv, c.getAuthTag(), ct]);
}
function lepas(kunci: Buffer, b: Buffer, aad: string) {
  if (b[0] !== 1 || b.length < 30) throw new Error('format ciphertext tidak dikenal');
  const d = createDecipheriv('aes-256-gcm', kunci, b.subarray(1, 13));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(b.subarray(13, 29));
  return Buffer.concat([d.update(b.subarray(29)), d.final()]);
}

// shortcut: KMS lokal untuk pengembangan; ganti dengan KMS terkelola (spike S6) sebelum data nyata masuk.
export function kmsLokal(berkas: string): Kms {
  if (process.env.NODE_ENV === 'production') throw new Error('KMS lokal dilarang di produksi');
  let induk: Buffer;
  const muat = () => {
    if (induk) return induk;
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    try { fs.writeFileSync(berkas, randomBytes(32), { flag: 'wx', mode: 0o600 }); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e; }
    induk = fs.readFileSync(berkas);
    if (induk.length !== 32) throw new Error('kunci induk lokal rusak');
    return induk;
  };
  return kmsDari(muat);
}
function kmsDari(muat: () => Buffer): Kms {
  const kek = (tenant: string, guna: string) => Buffer.from(hkdfSync('sha256', muat(), tenant, guna, 32));
  return {
    bungkus: async (t, dek, aad) => segel(kek(t, 'kek'), dek, aad),
    buka: async (t, isi, aad) => lepas(kek(t, 'kek'), isi, aad),
    mac: async (t, data) => createHmac('sha256', kek(t, 'mac')).update(data).digest(),
  };
}

/** Pemasangan sendiri: kunci induk 32 byte (base64) dari HR_KUNCI_INDUK. KMS terkelola tetap pilihan untuk SaaS. */
export function kmsAplikasi(berkas: string): Kms {
  const b64 = process.env.HR_KUNCI_INDUK;
  if (b64) {
    const induk = Buffer.from(b64, 'base64');
    if (induk.length !== 32) throw new Error('HR_KUNCI_INDUK harus 32 byte base64');
    return kmsDari(() => induk);
  }
  return kmsLokal(berkas);
}

export class KunciMusnah extends Error { constructor() { super('Kunci data ini sudah dimusnahkan; isinya tidak bisa dibaca lagi.'); } }

export function brankas(pool: pg.Pool, kms: Kms) {
  const aad = (id: string, t: string, o: string, g: Tujuan) => `${id}|${t}|${o}|${g}`;
  let siap: Promise<unknown> | undefined;
  const skema = () => (siap ??= pool.query(`create table if not exists kunci_orang (
    kunci_id uuid primary key, tenant_id uuid not null, orang_id uuid not null, tujuan text not null, dibungkus bytea,
    dibuat_pada timestamptz not null default now(), dimusnahkan_pada timestamptz, check ((dibungkus is null) = (dimusnahkan_pada is not null)));
    create unique index if not exists kunci_hidup on kunci_orang (tenant_id, orang_id, tujuan) where dimusnahkan_pada is null`).catch((e) => { siap = undefined; throw e; }));
  async function hidup(t: string, o: string, g: Tujuan) {
    await skema();
    const cari = async () => (await pool.query('select kunci_id, dibungkus from kunci_orang where (tenant_id, orang_id, tujuan) = ($1,$2,$3) and dimusnahkan_pada is null', [t, o, g])).rows[0] as { kunci_id: string; dibungkus: Buffer } | undefined;
    let k = await cari();
    if (!k) {
      const id = randomUUID();
      // dua permintaan bersamaan: yang kalah memakai kunci yang menang
      await pool.query('insert into kunci_orang (kunci_id, tenant_id, orang_id, tujuan, dibungkus) values ($1,$2,$3,$4,$5) on conflict do nothing', [id, t, o, g, await kms.bungkus(t, randomBytes(32), aad(id, t, o, g))]);
      k = (await cari())!;
    }
    return { id: k.kunci_id, dek: await kms.buka(t, k.dibungkus, aad(k.kunci_id, t, o, g)) };
  }
  return {
    async kunci(t: string, o: string, g: Tujuan, kolom: string, teks: string) {
      const k = await hidup(t, o, g);
      return { kunciId: k.id, isi: segel(k.dek, Buffer.from(teks, 'utf8'), `${t}|${o}|${kolom}|${k.id}`) };
    },
    /** Satu kunci baru per orang dalam satu perintah; untuk orang yang belum pernah punya kunci (impor). */
    async kunciMassal(t: string, g: Tujuan, orang: string[]) {
      await skema();
      const k = await Promise.all(orang.map(async (o) => { const id = randomUUID(), dek = randomBytes(32); return { o, id, dek, b: await kms.bungkus(t, dek, aad(id, t, o, g)) }; }));
      await pool.query('insert into kunci_orang (kunci_id, tenant_id, orang_id, tujuan, dibungkus) select k, $1, o, $2, b from unnest($3::uuid[], $4::uuid[], $5::bytea[]) x(k, o, b)', [t, g, k.map((x) => x.id), k.map((x) => x.o), k.map((x) => x.b)]);
      const peta = new Map(k.map((x) => [x.o, x]));
      return (o: string, kolom: string, teks: string) => { const x = peta.get(o)!; return { kunciId: x.id, isi: segel(x.dek, Buffer.from(teks, 'utf8'), `${t}|${o}|${kolom}|${x.id}`) }; };
    },
    /** Kunci yang dibuat untuk impor yang batal; orangnya tidak pernah tersimpan. */
    async buang(t: string, orang: string[]) { await skema(); await pool.query('delete from kunci_orang where tenant_id = $1 and orang_id = any($2::uuid[])', [t, orang]); },
    async buka(t: string, o: string, g: Tujuan, kolom: string, kunciId: string, isi: Buffer) {
      await skema();
      const r = (await pool.query('select dibungkus from kunci_orang where (kunci_id, tenant_id, orang_id, tujuan) = ($1,$2,$3,$4)', [kunciId, t, o, g])).rows[0] as { dibungkus: Buffer | null } | undefined;
      if (!r?.dibungkus) throw new KunciMusnah();
      return lepas(await kms.buka(t, r.dibungkus, aad(kunciId, t, o, g)), isi, `${t}|${o}|${kolom}|${kunciId}`).toString('utf8');
    },
    indeks: (t: string, kolom: string, nilai: string) => kms.mac(t, `${kolom}:${nilai}`),
    // Pagar dokumen 10 tahun (F13.3): GAJI dan AUDIT tidak bisa dimusnahkan dari sini.
    async musnahkan(t: string, o: string, g: Tujuan) {
      if (g === 'GAJI' || g === 'AUDIT') throw new Error('Kunci ini menutup dokumen yang masih wajib disimpan');
      await skema();
      await pool.query('update kunci_orang set dibungkus = null, dimusnahkan_pada = now() where (tenant_id, orang_id, tujuan) = ($1,$2,$3) and dimusnahkan_pada is null', [t, o, g]);
    },
  };
}
export type Brankas = ReturnType<typeof brankas>;

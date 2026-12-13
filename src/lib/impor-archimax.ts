import { randomUUID } from 'node:crypto';
import { daftarDivisi, susunKursi, type Berkas, type Divisi, type Kelompok, type Orang } from './archimax';
import type { Kueri } from './db';
import type { Galat } from './impor';
import type { Brankas } from './kunci';
import { GalatIsian, type JenisSensitif } from './sensitif';

export type Atur = { entitas: string | null; divisi: Record<string, string>; jenis: Partial<Record<Kelompok, string>>; beda: string[]; alasan: Record<string, { kategori: string; teks: string }> };
export type Langgar = { kode: string; mode: string; pesan: string; dasar: string; kategori: string[]; jumlah: number };
export type Cocok = { id: string; nama: string; nik: string; nikLama: string; namaLama: string; dasar: 'ASAL' | 'NIK' | 'NAMA'; sendiri: boolean };
export type HasilArchimax = {
  tersimpan: boolean; jumlah: number; baru: number; cocok: Cocok[]; galat: Galat[]; catatan: string[]; pelanggaran: Langgar[]; butuh_alasan: string[]; usulan: number;
  unit: number; kursi: number; foto: number; divisi: Divisi[]; kelompok: Record<Kelompok, number>; jenis: Record<Kelompok, string>; perusahaan: { id: string; nama: string }[]; entitas: string;
};
export const JENIS_AWAL: Record<Kelompok, string> = { KONTRAK: 'PKWT_WAKTU', TETAP: 'PKWTT', DIREKSI: 'DIREKSI_KOMISARIS' };

/** Melempar ini membatalkan seluruh transaksi; hasilnya tetap sampai ke layar. */
export class Batal extends Error { constructor(readonly hasil: HasilArchimax) { super('batal'); } }

type Lama = { id: string; nama: string; nik: string; asal: string | null; kursi: string | null; hubungan: boolean; sendiri: boolean };
const sama = (a: string, b: string) => a.trim().replace(/\s+/g, ' ').toLowerCase() === b.trim().replace(/\s+/g, ' ').toLowerCase();

function cocokkan(orang: Orang[], lama: Lama[], beda: Set<string>) {
  const peta = new Map<string, { l: Lama; dasar: Cocok['dasar'] }>(), dipakai = new Set<string>();
  for (const [dasar, uji] of [['ASAL', (o, l) => l.asal === o.id], ['NIK', (o, l) => sama(l.nik, o.nik)], ['NAMA', (o, l) => !beda.has(o.id) && !l.asal && sama(l.nama, o.nama)]] as [Cocok['dasar'], (o: Orang, l: Lama) => boolean][])
    for (const o of orang) {
      if (peta.has(o.id)) continue;
      const l = lama.find((x) => !dipakai.has(x.id) && uji(o, x));
      if (l) { peta.set(o.id, { l, dasar }); dipakai.add(l.id); }
    }
  return peta;
}
/** Durasi hanya diisi bila tanggalnya tepat sekian bulan; selain itu tanggal selesai yang berlaku. */
export function durasiBulan(mulai: string, sampai: string): number | null {
  const a = new Date(mulai + 'T00:00:00Z'), b = new Date(sampai + 'T00:00:00Z'); b.setUTCDate(b.getUTCDate() + 1);
  const n = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  return n >= 1 && n <= 600 && a.getUTCDate() === b.getUTCDate() ? n : null;
}
function paket(o: Orang, jenis: string) {
  const p: Record<string, unknown> = {};
  if (jenis !== 'PKWTT' && o.kontrakSampai) Object.assign(p, { tanggal_selesai: o.kontrakSampai, durasi_bulan: durasiBulan(o.mulai, o.kontrakSampai), ...(jenis.startsWith('PKWT_') && { perpanjangan_ke: null }) });
  for (const x of ['jkk', 'jkm', 'jht', ...(jenis === 'DIREKSI_KOMISARIS' ? [] : ['jp', 'jkp'])]) p[`bpjs_${x}`] = o.bpjsTk ? 'IKUT' : 'TIDAK_IKUT';
  p.bpjs_kes = o.bpjsKes ? 'IKUT' : 'TIDAK_IKUT';
  return p;
}

/**
 * Satu transaksi: unit, kursi, orang, hubungan kerja, data sensitif, dan penempatan. Gagal satu, batal semua.
 * `brankas` null = pratinjau: semuanya dijalankan dengan ciphertext tiruan lalu dibatalkan.
 */
export async function imporArchimax(q: Kueri, b: Berkas, atur: Atur, o: { sidik: string; berkas: string; brankas: Brankas | null; kunciBaru?: (id: string[]) => void }): Promise<HasilArchimax> {
  const [s] = await q<{ t: string; sensitif: boolean; admin: boolean }>(`select tenant_saya() t, exists (select 1 from peran_saya() p where p = 'DATA_SENSITIF') sensitif, exists (select 1 from peran_saya() p where p = 'ADMIN_HRD') admin`);
  if (!s!.admin) throw new GalatIsian('Impor Archimax membuat unit dan kursi, jadi hanya untuk pemegang peran ADMIN_HRD.');
  if (!s!.sensitif) throw new GalatIsian('Berkas ini memuat agama dan golongan darah. Minta peran DATA_SENSITIF untuk kursi Anda dulu.');
  const perusahaan = await q<{ id: string; nama: string; hari: string }>('select p.entitas_id id, p.nama, h.hari::text hari from perusahaan p join hari_ini_entitas_saya() h using (entitas_id) order by p.nama');
  const pt = atur.entitas ? perusahaan.find((p) => p.id === atur.entitas) : perusahaan[0];
  if (!pt) throw new GalatIsian('Perusahaan tujuan tidak ditemukan.');
  const jenis = { ...JENIS_AWAL, ...atur.jenis }, hari = pt.hari;

  const lama = await q<Lama>(`select o.orang_id id, o.nama, o.nik_karyawan nik, a.id_asal asal, o.orang_id = orang_saya() sendiri,
      (select m.kursi_id from masa_jabatan_versi m where m.orang_id = o.orang_id and m.dicatat_sampai = 'infinity' and (upper_inf(m.berlaku) or upper(m.berlaku) > $2) order by m.jenis, lower(m.berlaku) limit 1) kursi,
      exists (select 1 from hubungan_kerja_versi v where v.orang_id = o.orang_id and v.entitas_id = $3 and v.dicatat_sampai = 'infinity' and v.status <> 'BERHENTI' and (upper_inf(v.berlaku) or upper(v.berlaku) > $2)) hubungan
    from orang o left join orang_asal a on a.orang_id = o.orang_id and a.sumber = $1`, [b.sumber, hari, pt.id]);
  const peta = cocokkan(b.orang, lama, new Set(atur.beda)), baru = b.orang.filter((x) => !peta.has(x.id)), id = new Map(b.orang.map((x) => [x.id, peta.get(x.id)?.l.id ?? randomUUID()]));
  const catatan = [...b.catatan], galat: Galat[] = [...b.galat];
  for (const x of b.orang) { const c = peta.get(x.id); if (c && c.dasar !== 'NAMA' && !sama(c.l.nama, x.nama)) catatan.push(`Baris ${x.baris}: ${c.dasar === 'NIK' ? 'NIK' : 'data asal'} sama, namanya beda (${c.l.nama} dan ${x.nama}). Nama di aplikasi dipertahankan.`); }
  if ([...peta.values()].some((c) => c.l.sendiri)) catatan.push('Data Anda sendiri hanya dilengkapi bagian kosongnya. Hubungan kerja dan data sensitif Anda harus diisi HRD lain.');

  // ---------- Unit dan kursi ----------
  const divisi = daftarDivisi(b.orang), nama = (d: string) => (atur.divisi[d] ?? divisi.find((x) => x.id === d)!.saran).normalize('NFC').trim().slice(0, 200);
  const unitAda = await q<{ id: string; nama: string; induk: string | null; wajib: boolean }>(`select unit_id id, nama, induk_id induk, wajib_akun wajib from unit_organisasi_versi where entitas_id = $1 and dicatat_sampai = 'infinity' and berlaku @> $2::date order by nama`, [pt.id, hari]);
  const akar = unitAda.find((u) => !u.induk)?.id ?? null, unit = new Map(unitAda.map((u) => [u.nama.toLowerCase(), u]));
  const kodeAda = (await q<{ kode: string }>('select kode from kursi')).map((k) => k.kode);
  const susunan = susunKursi(b.orang, new Set([...peta].filter(([, c]) => c.l.kursi).map(([x]) => x)), new Set(kodeAda));
  const kursiOrang = new Map<string, { id: string; kode: string | null }>([...peta].filter(([, c]) => c.l.kursi).map(([x, c]) => [x, { id: c.l.kursi!, kode: null }]));
  let unitBaru = 0;
  for (const k of susunan) {
    const n = nama(k.divisi);
    if (!n) throw new GalatIsian('Nama divisi tidak boleh kosong.');
    let u = unit.get(n.toLowerCase());
    if (u?.wajib) throw new GalatIsian(`Unit "${u.nama}" mewajibkan akun, sedangkan orang hasil impor belum punya akun. Pakai nama lain untuk divisi ini, lalu pindahkan setelah akunnya dibuat.`);
    if (!u) {
      const [r] = await q<{ id: string }>('select buat_unit($1,$2,$3,$4) id', [n, pt.id, akar, hari]);
      u = { id: r!.id, nama: n, induk: akar, wajib: false }; unit.set(n.toLowerCase(), u); unitBaru++;
    }
    const [r] = await q<{ id: string }>('select buat_kursi($1,$2,$3,$4,$5,$6) id', [k.kode, k.nama, u.id, k.atasan ? (kursiOrang.get(k.atasan)?.id ?? null) : null, hari, k.orang.length]);
    for (const x of k.orang) kursiOrang.set(x, { id: r!.id, kode: k.kode });
  }

  // ---------- Orang baru ----------
  const br = o.brankas, idBaru = baru.map((x) => id.get(x.id)!);
  if (br && baru.length) o.kunciBaru?.(idBaru);
  const segel = br && baru.length ? await br.kunciMassal(s!.t, 'SENSITIF', idBaru) : null, tiruan = Buffer.alloc(40).toString('base64');
  const mulaiJabatan = (x: Orang) => (x.mulai > hari ? x.mulai : hari), status = (x: Orang) => (x.mulai > hari ? 'CALON' : x.percobaan ? 'MASA_PERCOBAAN' : 'AKTIF');
  const asal = (x: Orang) => ({ sumber: b.sumber, id: x.id, foto: x.foto });
  let pelanggaran: Langgar[] = [], usulan = 0;
  const kurang = new Set<string>();
  if (baru.length) {
    const kirim = baru.map((x) => ({
      baris: x.baris, orang_id: id.get(x.id), nik: x.nik, nama: x.nama, entitas: pt.nama, jenis: jenis[x.kelompok], mulai: x.mulai, status: status(x), tanpa_hubungan: !x.aktif, paket: paket(x, jenis[x.kelompok]), profil: x.profil, asal: asal(x),
      ...(kursiOrang.get(x.id)?.kode && { kursi: kursiOrang.get(x.id)!.kode, mulai_jabatan: mulaiJabatan(x) }),
      sensitif: x.sensitif.map((z) => { const c = segel?.(id.get(x.id)!, z.jenis, z.nilai); return { jenis: z.jenis, isi: c ? c.isi.toString('base64') : tiruan, kunci_id: c?.kunciId ?? id.get(x.id), akhir2: null, indeks: null }; }),
    }));
    // p_kering selalu false: pratinjau dibatalkan di tingkat transaksi supaya baris sesudahnya melihat keadaan yang benar
    const [r] = await q<{ h: { galat: Galat[]; usulan: number; butuh_alasan: string[]; pelanggaran: Langgar[] } }>('select impor_karyawan($1,$2,$3,$4,false) h', [o.sidik, o.berkas, JSON.stringify(kirim), JSON.stringify(atur.alasan)]);
    galat.push(...r!.h.galat); pelanggaran = r!.h.pelanggaran; usulan = r!.h.usulan; r!.h.butuh_alasan.forEach((k) => kurang.add(k));
  }

  // ---------- Orang yang sudah ada: lengkapi yang kosong ----------
  for (const x of b.orang) {
    const c = peta.get(x.id);
    if (!c) continue;
    await q('savepoint baris');
    try {
      await q('select lengkapi_orang($1,$2,$3)', [c.l.id, JSON.stringify(x.profil), JSON.stringify(asal(x))]);
      if (!c.l.sendiri) {
        const punya = new Set((await q<{ jenis: JenisSensitif }>('select jenis from sensitif_tersamar($1)', [c.l.id])).map((z) => z.jenis));
        for (const z of x.sensitif) {
          if (punya.has(z.jenis) && z.jenis !== 'DATA_ASAL') continue;
          const k = br ? await br.kunci(s!.t, c.l.id, 'SENSITIF', z.jenis, z.nilai) : { isi: Buffer.alloc(40), kunciId: c.l.id };
          await q('select simpan_sensitif($1,$2,$3,$4,null,null)', [c.l.id, z.jenis, k.isi, k.kunciId]);
        }
        if (x.aktif && !c.l.hubungan) {
          const j = jenis[x.kelompok], isi = paket(x, j);
          const [tv] = await q<{ tv: string; p: Record<string, unknown> }>(`select v.template_versi_id tv, isi_template(v.template_versi_id, $2::date) p from template_status_pekerja y join template_status_pekerja_versi v using (template_id) where y.tenant_id is null and y.jenis_dasar = $1 order by v.nomor desc limit 1`, [j, x.mulai]);
          const [r] = await q<{ h: { pelanggaran: Langgar[]; butuh_alasan?: string[] } }>('select simpan_hubungan($1,$2,false) h', [randomUUID(), JSON.stringify({ orang_id: c.l.id, entitas_id: pt.id, jenis_dasar: j, template_versi_id: tv?.tv, status: status(x), berlaku: x.mulai, alasan: atur.alasan, paket: { ...tv?.p, ...isi } })]);
          for (const l of r!.h.pelanggaran) { const ada = pelanggaran.find((y) => y.kode === l.kode); if (ada) ada.jumlah++; else pelanggaran.push({ ...l, jumlah: 1 }); }
          r!.h.butuh_alasan?.forEach((k) => kurang.add(k));
        }
        const k = kursiOrang.get(x.id);
        if (x.aktif && !c.l.kursi && k) {
          const [r] = await q<{ h: { langsung: boolean } }>(`select aksi_jabatan($1,'LANTIK',$2,$3,$4) h`, [randomUUID(), k.id, c.l.id, mulaiJabatan(x)]);
          if (!r!.h.langsung) usulan++;
        }
      }
      await q('release savepoint baris');
    } catch (e) {
      const g = e as { code?: string; message: string };
      if (!g.code || !['23514', '22023', '42501', '23P01'].includes(g.code)) throw e;
      await q('rollback to savepoint baris');
      galat.push({ baris: x.baris, nik: x.nik, pesan: g.code === '23P01' ? 'kursi atau hubungan kerja bertabrakan dengan yang sudah ada' : g.message });
    }
  }

  const hasil: HasilArchimax = {
    tersimpan: !!br && !galat.length && !kurang.size, jumlah: b.orang.length + b.galat.length, baru: baru.length, galat: galat.sort((x, y) => x.baris - y.baris), catatan, pelanggaran, butuh_alasan: [...kurang], usulan,
    cocok: b.orang.flatMap((x) => { const c = peta.get(x.id); return c ? [{ id: x.id, nama: x.nama, nik: x.nik, nikLama: c.l.nik, namaLama: c.l.nama, dasar: c.dasar, sendiri: c.l.sendiri }] : []; }),
    unit: unitBaru, kursi: susunan.length, foto: b.orang.filter((x) => x.foto).length, divisi, kelompok: { KONTRAK: 0, TETAP: 0, DIREKSI: 0 }, jenis, perusahaan: perusahaan.map(({ id: i, nama: n }) => ({ id: i, nama: n })), entitas: pt.id,
  };
  for (const x of b.orang) hasil.kelompok[x.kelompok]++;
  if (!hasil.tersimpan) throw new Batal(hasil);
  return hasil;
}

// ---------- Foto ----------
const BATAS_FOTO = 4 * 1024 * 1024; // Vercel menolak jawaban di atas 4,5 MB
export function tipeFoto(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
}
/** Alamat berasal dari berkas unggahan, jadi server hanya boleh menghubungi penyimpanan publik Supabase (cegah SSRF). */
export function alamatFotoSah(s: string): boolean {
  try { const u = new URL(s); return u.protocol === 'https:' && !u.port && !u.username && !u.password && /^[a-z0-9]{20}\.supabase\.co$/.test(u.hostname) && u.pathname.startsWith('/storage/v1/object/public/'); } catch { return false; }
}
export async function unduhFoto(url: string, ambil: typeof fetch = fetch): Promise<{ isi: Buffer; tipe: string } | { gagal: string }> {
  if (!alamatFotoSah(url)) return { gagal: 'alamat foto tidak diizinkan' };
  const r = await ambil(url, { redirect: 'error', signal: AbortSignal.timeout(20_000), credentials: 'omit' });
  if (r.status >= 500 || r.status === 429) throw new Error(`server foto menjawab ${r.status}`); // sementara: dicoba lagi nanti
  if (!r.ok || !r.body) return { gagal: `server foto menjawab ${r.status}` };
  const potong: Buffer[] = []; let n = 0;
  for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) { n += c.length; if (n > BATAS_FOTO) return { gagal: 'foto lebih dari 4 MB' }; potong.push(Buffer.from(c)); }
  const isi = Buffer.concat(potong), tipe = tipeFoto(isi);
  return tipe ? { isi, tipe } : { gagal: 'bukan JPEG, PNG, atau WebP' };
}

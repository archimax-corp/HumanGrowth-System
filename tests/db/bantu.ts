import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { inject } from 'vitest';

const url = (db: string) => `postgres://postgres:lokal@127.0.0.1:${inject('port')}/${db}`;

/** Database baru bermigrasi penuh (disalin dari cetakan) beserta koneksi pemilik. */
export async function dbBaru() {
  const nama = 'u_' + randomUUID().slice(0, 8);
  const p = new pg.Client(url('postgres'));
  await p.connect();
  for (let i = 0; ; i++) {
    try { await p.query(`create database ${nama} template cetakan`); break; } catch (e) {
      if (i > 20) throw e; // cetakan sedang disalin berkas uji lain
      await new Promise((r) => setTimeout(r, 300));
    }
  }
  await p.end();
  const c = new pg.Client({ connectionString: url(nama), options: '-c search_path=inti,extensions' });
  await c.connect();
  return { c, nama, url: url(nama) };
}

export type Pengguna = { orang: string; akun: string; auth: string; sesi: string; tenant: string };

/** Menjalankan satu transaksi sebagai pengguna aplikasi: peran authenticated + claim JWT, seperti di produksi. */
export async function sebagai<T>(urlDb: string, u: Pengguna | null, fn: (q: (sql: string, p?: unknown[]) => Promise<any[]>) => Promise<T>, aal = 'aal2'): Promise<T> {
  const c = new pg.Client({ connectionString: urlDb, options: '-c search_path=inti,extensions' });
  await c.connect();
  try {
    await c.query('begin');
    await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(u ? { sub: u.auth, session_id: u.sesi, aal } : {})]);
    await c.query('set local role authenticated');
    const r = await fn(async (sql, p) => (await c.query(sql, p)).rows);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally { await c.end(); }
}

export const kode = (p: Promise<unknown>) => p.then(() => 'OK', (e: { code?: string; message: string }) => e.code ?? e.message);

/** Tenant contoh: entitas, unit pusat + HRD, kursi DIR/HRD/MGR/STAF, empat orang berakun. */
export async function tenantContoh(c: pg.Client, kodeTenant: string) {
  const q = async (s: string, p: unknown[] = []) => Object.values((await c.query(s, p)).rows[0] ?? {})[0] as string;
  const t = await q(`insert into tenant(kode,nama) values ($1,$1) returning tenant_id`, [kodeTenant]);
  const e = await q(`insert into perusahaan(tenant_id,nama) values ($1,'PT Contoh') returning entitas_id`, [t]);
  await c.query(`insert into modul_tenant(tenant_id,modul,aktif) values ($1,'INTI',true),($1,'PAYROLL',true),($1,'ABSENSI',true)`, [t]);
  const unit = async (nama: string, induk: string | null, wajib = false) => {
    const id = await q(`insert into unit_organisasi(tenant_id) values ($1) returning unit_id`, [t]);
    await c.query(`insert into unit_organisasi_versi(tenant_id,unit_id,induk_id,entitas_id,nama,wajib_akun,berlaku) values ($1,$2,$3,$4,$5,$6,'[2020-01-01,)')`, [t, id, induk, e, nama, wajib]);
    return id;
  };
  const kursi = async (kd: string, u: string, atasan: string | null, kuota = 1) => {
    const id = await q(`insert into kursi(tenant_id,kode,nama) values ($1,$2,$2) returning kursi_id`, [t, kd]);
    await c.query(`insert into kursi_versi(tenant_id,kursi_id,unit_id,kursi_atasan_id,model,kuota,berlaku) values ($1,$2,$3,$4,$5,$6,'[2020-01-01,)')`, [t, id, u, atasan, kuota > 1 ? 'KUOTA' : 'POSISI', kuota]);
    return id;
  };
  let n = 0;
  const orang = async (nama: string, akun = true): Promise<Pengguna> => {
    const o = await q(`insert into orang(tenant_id,nama,nik_karyawan) values ($1,$2,$3) returning orang_id`, [t, nama, `K${++n}`]);
    const u: Pengguna = { orang: o, akun: '', auth: randomUUID(), sesi: randomUUID(), tenant: t };
    if (akun) {
      u.akun = await q(`insert into akun(tenant_id,orang_id,mfa_terdaftar) values ($1,$2,true) returning akun_id`, [t, o]);
      await c.query(`insert into akun_identitas values ($1,$2,$3)`, [u.auth, t, u.akun]);
    }
    return u;
  };
  const lantik = async (k: string, o: string, mulai = '2020-01-01', model = 'POSISI') => {
    const mj = await q(`insert into masa_jabatan(tenant_id,kursi_id,orang_id) values ($1,$2,$3) returning masa_jabatan_id`, [t, k, o]);
    await c.query(`insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model) values ($1,$2,$3,$4,daterange($5::date,null),'DEFINITIF',$6)`, [t, mj, k, o, mulai, model]);
    return mj;
  };
  const beri = async (k: string, kd: string, aksi: string, cakupan = t, jenis = 'TENANT', mode = 'EKSKLUSIF') => {
    const f = await q(`insert into fitur_kursi(tenant_id,kursi_id,kode_fitur,aksi) values ($1,$2,$3,$4) returning fitur_kursi_id`, [t, k, kd, aksi]);
    await c.query(`insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,cakupan_jenis,cakupan_id,berlaku) values ($1,$2,$3,$4,$5,$6,$7,$8,'[2020-01-01,)')`, [t, f, k, kd, aksi, mode, jenis, cakupan]);
  };
  const pusat = await unit('Pusat', null), hrd = await unit('HRD', pusat, true), toko = await unit('Toko', pusat);
  const kDir = await kursi('DIR', pusat, null), kHrd = await kursi('HRD', hrd, kDir), kMgr = await kursi('MGR', toko, kDir), kStaf = await kursi('STAF', toko, kMgr);
  const dir = await orang('Dina Direktur'), hrdO = await orang('Hani HRD'), mgr = await orang('Maya Manajer'), staf = await orang('Sari Staf');
  await lantik(kDir, dir.orang); await lantik(kHrd, hrdO.orang); await lantik(kMgr, mgr.orang); await lantik(kStaf, staf.orang);
  await beri(kHrd, 'JABATAN.LANTIK', 'JALAN');
  await beri(kDir, 'JABATAN.SETUJUI_KRITIS', 'SETUJU');
  await c.query(`insert into penugasan_peran values ($1,$2,'ADMIN_HRD')`, [t, kHrd]);
  return { t, e, pusat, hrd, toko, kDir, kHrd, kMgr, kStaf, dir, hrdO, mgr, staf, unit, kursi, orang, lantik, beri };
}
export type Contoh = Awaited<ReturnType<typeof tenantContoh>>;

/** Login ke tenant lalu pilih kursi aktif. */
export async function masuk(urlDb: string, u: Pengguna, kodeTenant: string, kursi?: string) {
  await sebagai(urlDb, u, async (q) => {
    await q('select masuk_tenant($1)', [kodeTenant]);
    if (kursi) await q('select pilih_kursi_aktif($1)', [kursi]);
  });
}

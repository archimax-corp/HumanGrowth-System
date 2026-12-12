// npm run db  -> PostgreSQL lokal (127.0.0.1:54320) + migrasi + data contoh. Ctrl+C untuk berhenti.
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import pg from 'pg';
import { siapkanAdmin } from './admin.mjs';
import { akar, buatDb, migrasi, nyalakan, url } from './pg.mjs';

const port = 54320, nama = 'hr';
const s = await nyalakan({ dir: path.join(akar, '.pgdata'), port });
await buatDb(port, nama).catch((e) => { if (e.code !== '42P04') throw e; });
await buatDb(port, 'hr_kunci').catch((e) => { if (e.code !== '42P04') throw e; }); // kunci data, terpisah dari cadangan basis data utama
await migrasi(url(port, nama));

const c = new pg.Client({ connectionString: url(port, nama), options: '-c search_path=inti,extensions' });
await c.connect();
console.log(`Super Admin "Admin": ${await siapkanAdmin(url(port, nama))} (kata sandi awal Admin123, wajib diganti).`);
if (!(await c.query('select 1 from tenant')).rowCount) await benih();
if (!(await c.query('select 1 from hubungan_kerja')).rowCount) await benihKaryawan();
await c.end();
console.log(`Siap: ${url(port, nama).replace(/:[^:@/]+@/, ':***@')}`);
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, async () => { await s.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);

async function benih() {
  const q = async (t, p = []) => Object.values((await c.query(t, p)).rows[0] ?? {})[0];
  const t = await q(`insert into tenant(kode,nama,kontak_kepatuhan) values ('contoh','Nusantara Contoh Group','kepatuhan@contoh.test') returning tenant_id`);
  const e = await q(`insert into perusahaan(tenant_id,nama) values ($1,'PT Nusantara Contoh') returning entitas_id`, [t]);
  await c.query(`insert into modul_tenant(tenant_id,modul,aktif) values ($1,'INTI',true),($1,'ABSENSI',true),($1,'CUTI',true),($1,'PAYROLL',true),($1,'REKRUTMEN',true)`, [t]);
  const unit = async (n, induk, wajib = false) => {
    const id = await q('insert into unit_organisasi(tenant_id) values ($1) returning unit_id', [t]);
    await c.query(`insert into unit_organisasi_versi(tenant_id,unit_id,induk_id,entitas_id,nama,wajib_akun,berlaku) values ($1,$2,$3,$4,$5,$6,'[2024-01-01,)')`, [t, id, induk, e, n, wajib]);
    return id;
  };
  const kursi = async (kd, n, u, atasan, kuota = 1, direksi = false) => {
    const id = await q('insert into kursi(tenant_id,kode,nama,direksi) values ($1,$2,$3,$4) returning kursi_id', [t, kd, n, direksi]);
    await c.query(`insert into kursi_versi(tenant_id,kursi_id,unit_id,kursi_atasan_id,model,kuota,berlaku) values ($1,$2,$3,$4,$5,$6,'[2024-01-01,)')`, [t, id, u, atasan, kuota > 1 ? 'KUOTA' : 'POSISI', kuota]);
    return id;
  };
  let n = 1000;
  const orang = async (nm, k, akun = true, model = 'POSISI') => {
    const o = await q('insert into orang(tenant_id,nama,nik_karyawan) values ($1,$2,$3) returning orang_id', [t, nm, 'NC' + ++n]);
    if (akun) {
      const a = await q('insert into akun(tenant_id,orang_id,mfa_terdaftar) values ($1,$2,true) returning akun_id', [t, o]);
      await c.query('insert into akun_identitas values ($1,$2,$3)', [randomUUID(), t, a]);
    }
    if (k) {
      const mj = await q('insert into masa_jabatan(tenant_id,kursi_id,orang_id) values ($1,$2,$3) returning masa_jabatan_id', [t, k, o]);
      await c.query(`insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model) values ($1,$2,$3,$4,'[2024-01-01,)','DEFINITIF',$5)`, [t, mj, k, o, model]);
    }
  };
  const beri = async (k, kd, aksi, jenis = 'TENANT', id = t) => {
    const f = await q('insert into fitur_kursi(tenant_id,kursi_id,kode_fitur,aksi) values ($1,$2,$3,$4) returning fitur_kursi_id', [t, k, kd, aksi]);
    await c.query(`insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,cakupan_jenis,cakupan_id,berlaku) values ($1,$2,$3,$4,$5,$6,$7,'[2024-01-01,)')`, [t, f, k, kd, aksi, jenis, id]);
  };
  const pusat = await unit('Kantor Pusat', null), hrd = await unit('Divisi HRD', pusat, true), fin = await unit('Divisi Keuangan', pusat),
    ops = await unit('Divisi Operasional', pusat), t1 = await unit('Toko Bandung', ops), t2 = await unit('Toko Surabaya', ops);
  const dir = await kursi('DIR-01', 'Direktur Utama', pusat, null, 1, true);
  const kHrd = await kursi('HRD-01', 'Manajer HRD', hrd, dir), sHrd = await kursi('HRD-02', 'Staf HRD', hrd, kHrd);
  const kFin = await kursi('FIN-01', 'Manajer Keuangan', fin, dir), kOps = await kursi('OPS-01', 'Manajer Operasional', ops, dir);
  const kt1 = await kursi('BDG-01', 'Kepala Toko Bandung', t1, kOps), kt2 = await kursi('SBY-01', 'Kepala Toko Surabaya', t2, kOps);
  const ks1 = await kursi('BDG-10', 'Kasir Bandung', t1, kt1, 4);
  await kursi('SBY-10', 'Supervisor Surabaya', t2, kt2);
  await orang('Dina Prameswari', dir); await orang('Hani Kartika', kHrd); await orang('Raka Wibawa', sHrd); await orang('Fajar Nugroho', kFin);
  await orang('Olivia Santoso', kOps); await orang('Bima Saputra', kt1); await orang('Sari Melati', kt2);
  await orang('Tono Hidayat', ks1, false, 'KUOTA'); await orang('Wati Lestari', ks1, false, 'KUOTA');
  await orang('Gilang Ramadhan', null); await orang('Yuni Astuti', null, false);
  await beri(kHrd, 'JABATAN.LANTIK', 'JALAN'); await beri(kHrd, 'FITUR_KURSI.USUL', 'USUL'); await beri(kHrd, 'MPP.KELOLA', 'JALANKAN');
  await beri(dir, 'JABATAN.SETUJUI_KRITIS', 'SETUJU'); await beri(dir, 'FITUR_KURSI.SETUJUI', 'SETUJU');
  await beri(kt1, 'TUKAR_SHIFT.SETUJUI', 'JALANKAN', 'UNIT', t1); await beri(kt2, 'TUKAR_SHIFT.SETUJUI', 'JALANKAN', 'UNIT', t2);
  await beri(kt1, 'ROSTER.TERBITKAN', 'JALANKAN', 'UNIT', t1); await beri(kt2, 'ROSTER.TERBITKAN', 'JALANKAN', 'UNIT', t2);
  await beri(kFin, 'GAJI.KUNCI_RUN', 'JALANKAN', 'ENTITAS', e);
  await c.query(`insert into penugasan_peran values ($1,$2,'ADMIN_HRD'),($1,$3,'STAF_HRD')`, [t, kHrd, sHrd]);
  console.log('Data contoh dibuat (tenant "contoh").');
}

async function benihKaryawan() {
  await c.query(`insert into penugasan_peran select tenant_id, kursi_id, 'DATA_SENSITIF' from kursi where kode = 'HRD-01' on conflict do nothing`);
  await c.query(`with f as (insert into fitur_kursi(tenant_id,kursi_id,kode_fitur,aksi) select tenant_id,kursi_id,'KEPATUHAN.SETUJUI_ATRIBUT','JALANKAN' from kursi where kode='DIR-01' returning *)
    insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,cakupan_jenis,cakupan_id,berlaku) select tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,'TENANT',tenant_id,'[2024-01-01,)' from f`);
  await c.query(`with f as (insert into fitur_kursi(tenant_id,kursi_id,kode_fitur,aksi) select tenant_id,kursi_id,'IMPOR.JALANKAN','JALANKAN' from kursi where kode='HRD-01' returning *)
    insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,cakupan_jenis,cakupan_id,berlaku) select tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,'TENANT',tenant_id,'[2024-01-01,)' from f`);
  // PKWTT untuk semua kecuali kasir (kontrak 12 bulan) dan dua orang tanpa hubungan kerja
  const orang = (await c.query(`select o.tenant_id t, o.orang_id o, p.entitas_id e, o.nama like any (array['Tono%','Wati%']) kontrak from orang o join perusahaan p using (tenant_id) where o.nama not like all (array['Gilang%','Yuni%'])`)).rows;
  for (const x of orang) {
    const jenis = x.kontrak ? 'PKWT_WAKTU' : 'PKWTT', mulai = x.kontrak ? '2026-11-01' : '2024-01-01';
    const tv = (await c.query(`select template_versi_id v from template_status_pekerja_versi join template_status_pekerja t using (template_id) where t.tenant_id is null and t.jenis_dasar = $1`, [jenis])).rows[0].v;
    const hk = (await c.query('insert into hubungan_kerja(tenant_id,orang_id,entitas_id,mulai) values ($1,$2,$3,$4) returning hubungan_kerja_id id', [x.t, x.o, x.e, mulai])).rows[0].id;
    await c.query(`insert into hubungan_kerja_versi(tenant_id,hubungan_kerja_id,orang_id,entitas_id,berlaku,jenis_dasar,template_versi_id,status,paket) values ($1,$2,$3,$4,daterange($5::date,null),$6,$7,'AKTIF',jsonb_strip_nulls(isi_template($7,$5::date)))`, [x.t, hk, x.o, x.e, mulai, jenis, tv]);
  }
  console.log('Hubungan kerja contoh dibuat.');
}

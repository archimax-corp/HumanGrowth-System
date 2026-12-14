import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ADMINISTRASI, HASIL, jumlahkan, lulus, NOL, skor, tahapPelamar, UNDANGAN, WAWANCARA, type StatusPelamar } from '@/lib/mpp';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh;
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const q1 = async (u: Pengguna, s: string, p: unknown[] = []) => Object.values((await sebagai(db.url, u, (q) => q(s, p)))[0] ?? {})[0] as any;
const isi = (kursi: string | null, x: object = {}) => JSON.stringify({ kursi, bulan: '2026-03-01', kelompok: 'DEPARTEMEN', jumlah: 2, status: 'DISETUJUI', target: 2, catatan: 'kendala rahasia', ...x });
const buat = (u: Pengguna, kursi: string | null, x: object = {}) => q1(u, 'select mpp_simpan(null,null,$1)', [isi(kursi, x)]);
const angka = (masukN: number, x: object = {}) => JSON.stringify({ masuk: masukN, dipanggil: 0, lolos_admin: 0, lolos_int1: 0, lolos_int2: 0, diterima: 0, bergabung: 0, ...x });
const berkas = (unit: string, n: number, x: object = {}) => JSON.stringify({ target_kpi: 0.9, permintaan: Array.from({ length: n }, (_, i) => ({ tiket: `LAMA-${i}`, bulan: '2025-08-01', unit, kelompok: 'BISNIS_UNIT', jabatan: 'Juru Uji', jumlah: 1, status: 'DISETUJUI', target: 1, pelamar: [{ ...JSON.parse(angka(3, { diterima: 1, bergabung: 1 })), bulan: '2025-08-01' }], ...x })) });

beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-mpp'); B = await tenantContoh(db.c, 'b-mpp');
  for (const [X, n] of [[A, 'a-mpp'], [B, 'b-mpp']] as const) {
    await X.beri(X.kHrd, 'MPP.KELOLA', 'JALANKAN');
    await db.c.query(`insert into modul_tenant (tenant_id, modul, aktif) values ($1,'REKRUTMEN',true)`, [X.t]);
    await masuk(db.url, X.hrdO, n, X.kHrd); await masuk(db.url, X.dir, n, X.kDir); await masuk(db.url, X.mgr, n, X.kMgr);
  }
  // Maya hanya boleh MELIHAT unit Toko
  const f = (await baris(`insert into fitur_kursi (tenant_id,kursi_id,kode_fitur,aksi) values ($1,$2,'MPP.LIHAT','JALANKAN') returning fitur_kursi_id id`, [A.t, A.kMgr]))[0].id;
  await db.c.query(`insert into fitur_kursi_versi (tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,alasan_bersama,cakupan_jenis,cakupan_id,berlaku) values ($1,$2,$3,'MPP.LIHAT','JALANKAN','BERSAMA','Kepala toko perlu melihat permintaannya','UNIT',$4,'[2020-01-01,)')`, [A.t, f, A.kMgr, A.toko]);
});
afterAll(() => db?.c.end());

describe('manpower plan', () => {
  it('permintaan baru wajib kursi; unit dan jabatan mengikuti kursi', async () => {
    expect(await kode(buat(A.hrdO, null))).toBe('23514');
    expect(await kode(buat(A.hrdO, B.kStaf))).toBe('23514');
    const id = await buat(A.hrdO, A.kStaf), [r] = await baris('select tiket, unit_id, jabatan, asal from mpp_permintaan where permintaan_id=$1', [id]);
    expect(r).toMatchObject({ unit_id: A.toko, jabatan: 'STAF', asal: 'APLIKASI' });
    expect(r.tiket).toMatch(/^MPP-[0-9A-F]{8}$/);
  });
  it('tanpa hak: tidak terlihat dan tidak bisa diubah; hak lihat hanya unitnya; tenant lain tertutup', async () => {
    const toko = await buat(A.hrdO, A.kStaf), pusat = await buat(A.hrdO, A.kDir), lihat = (u: Pengguna) => sebagai(db.url, u, (q) => q('select permintaan_id id from mpp_permintaan')).then((r) => r.map((x) => x.id));
    await q1(A.hrdO, 'select mpp_catat($1,$2,$3)', [pusat, '2026-03-01', angka(5)]);
    expect(await lihat(A.dir)).toEqual([]);
    expect(await lihat(B.hrdO)).toEqual([]);
    const m = await lihat(A.mgr);
    expect(m).toContain(toko); expect(m).not.toContain(pusat);
    expect(await sebagai(db.url, A.mgr, (q) => q('select 1 from mpp_pelamar where permintaan_id=$1', [pusat]))).toEqual([]);
    for (const u of [A.mgr, A.dir]) { expect(await kode(buat(u, A.kStaf))).toBe('42501'); expect(await kode(q1(u, 'select mpp_hapus($1)', [toko]))).toBe('42501'); expect(await kode(q1(u, 'select mpp_impor(2025,$1)', [berkas(A.toko, 1)]))).toBe('42501'); }
    expect(await kode(q1(B.hrdO, 'select mpp_hapus($1)', [toko]))).toBe('23514');
    expect(await kode(q1(B.hrdO, 'select mpp_catat($1,$2,$3)', [toko, '2026-03-01', angka(1)]))).toBe('23514');
    expect(await kode(q1(A.hrdO, `update mpp_permintaan set target = 9 returning 1`))).toBe('42501');
    expect(await kode(q1(A.hrdO, `select mpp_tiket($1,$2)`, [A.t, toko]))).toBe('42501');
  });
  it('modul dimatikan = seluruh data tertutup', async () => {
    await db.c.query(`update modul_tenant set aktif = false where tenant_id = $1 and modul = 'REKRUTMEN'`, [A.t]);
    expect(await q1(A.hrdO, 'select count(*)::int from mpp_permintaan')).toBe(0);
    expect(await kode(buat(A.hrdO, A.kStaf))).toBe('42501');
    await db.c.query(`update modul_tenant set aktif = true where tenant_id = $1 and modul = 'REKRUTMEN'`, [A.t]);
  });
  it('ubah dengan versi basi ditolak', async () => {
    const id = await buat(A.hrdO, A.kStaf), v = await q1(A.hrdO, 'select diubah_pada::text from mpp_permintaan where permintaan_id=$1', [id]);
    await q1(A.hrdO, 'select mpp_simpan($1,$2,$3)', [id, v, isi(A.kStaf, { target: 5 })]);
    expect(await kode(q1(A.hrdO, 'select mpp_simpan($1,$2,$3)', [id, v, isi(A.kStaf, { target: 7 })]))).toBe('23514');
    expect(await q1(A.hrdO, 'select target from mpp_permintaan where permintaan_id=$1', [id])).toBe(5);
  });
  it('catatan pelamar: tahap tidak melebihi yang masuk, bergabung tidak melebihi diterima, nol menghapus', async () => {
    const id = await buat(A.hrdO, A.kStaf), catat = (b: string, p: string) => q1(A.hrdO, 'select mpp_catat($1,$2,$3)', [id, b, p]);
    await catat('2026-03-01', angka(4, { dipanggil: 3, diterima: 1 }));
    await catat('2026-04-01', angka(0, { bergabung: 1 }));
    expect(await kode(catat('2026-05-01', angka(1, { dipanggil: 2 })))).toBe('23514');
    expect(await kode(catat('2026-05-01', angka(0, { bergabung: 1 })))).toBe('23514');
    expect(await kode(catat('2026-05-02', angka(1)))).toBe('23514');
    expect(await kode(q1(A.hrdO, 'select mpp_hapus($1)', [id]))).toBe('23514');
    await catat('2026-04-01', angka(0)); await catat('2026-03-01', angka(0));
    await q1(A.hrdO, 'select mpp_hapus($1)', [id]);
    expect(await baris('select 1 from mpp_permintaan where permintaan_id=$1', [id])).toEqual([]);
  });
  it('impor: semua atau tidak sama sekali, mengulang mengganti tahun itu saja', async () => {
    const aplikasi = await buat(A.hrdO, A.kStaf, { bulan: '2025-08-01' }), jalan = (p: string, t = 2025) => q1(A.hrdO, 'select mpp_impor($1,$2)', [t, p]), jumlah = async () => (await baris(`select count(*)::int n from mpp_permintaan where tenant_id=$1 and asal='IMPOR'`, [A.t]))[0].n;
    expect(await jalan(berkas(A.toko, 3))).toBe(3);
    expect(await jalan(berkas(A.toko, 2))).toBe(2);
    expect(await jumlah()).toBe(2);
    for (const p of [berkas(B.toko, 4), berkas(A.toko, 2, { tiket: 'SAMA' }), berkas(A.toko, 1, { bulan: '2024-08-01' }), berkas(A.toko, 1, { status: 'LAIN' }), berkas(A.toko, 0)]) expect(await kode(jalan(p))).toBe('23514');
    expect(await jumlah()).toBe(2);
    expect(await baris('select 1 from mpp_permintaan where permintaan_id=$1', [aplikasi])).toHaveLength(1);
    expect(Number(await q1(A.hrdO, 'select target from mpp_target'))).toBe(0.9);
    expect(await q1(B.hrdO, 'select count(*)::int from mpp_target')).toBe(0);
    // riwayat impor boleh diubah tanpa kursi
    const [r] = await baris(`select permintaan_id id, diubah_pada::text v from mpp_permintaan where tenant_id=$1 and asal='IMPOR' limit 1`, [A.t]);
    await q1(A.hrdO, 'select mpp_simpan($1,$2,$3)', [r.id, r.v, isi(null, { jabatan: 'Nama baru' })]);
    expect((await baris('select jabatan, unit_id from mpp_permintaan where permintaan_id=$1', [r.id]))[0]).toEqual({ jabatan: 'Nama baru', unit_id: A.toko });
  });
  const pelamar = (permintaan: string, x: object = {}) => JSON.stringify({ permintaan, bulan: '2026-03-01', nama: 'Calon Rahasia', hp: '0811-rahasia', undangan: 'DIUNDANG', administrasi: 'LOLOS', wawancara1: 'LOLOS', wawancara2: 'BELUM', hasil: 'PROSES', cv: 'https://rahasia.invalid', ...x });
  it('data pelamar: angka dasbor mengikuti orangnya, hanya pengelola yang membaca', async () => {
    const a = await buat(A.hrdO, A.kStaf), b = await buat(A.hrdO, A.kStaf), angkaDb = async (id: string) => await baris('select bulan::text, masuk, lolos_int1, diterima, bergabung from mpp_pelamar where permintaan_id=$1 order by bulan', [id]);
    const o = await q1(A.hrdO, 'select mpp_orang_simpan(null,null,$1)', [pelamar(a)]), versi = async () => q1(A.hrdO, 'select diubah_pada::text from mpp_orang where pelamar_id=$1', [o]), v = await versi();
    expect(await angkaDb(a)).toEqual([{ bulan: '2026-03-01', masuk: 1, lolos_int1: 1, diterima: 0, bergabung: 0 }]);
    expect(await sebagai(db.url, A.mgr, (q) => q('select 1 from mpp_orang'))).toEqual([]); // MPP.LIHAT: hanya angka
    expect(await sebagai(db.url, A.mgr, (q) => q('select 1 from mpp_pelamar where permintaan_id=$1', [a]))).toHaveLength(1);
    expect(await sebagai(db.url, B.hrdO, (q) => q('select 1 from mpp_orang'))).toEqual([]);
    expect(await kode(q1(A.mgr, 'select mpp_orang_simpan(null,null,$1)', [pelamar(a)]))).toBe('42501');
    expect(await kode(q1(B.hrdO, 'select mpp_orang_simpan(null,null,$1)', [pelamar(a)]))).toBe('23514');
    expect(await kode(q1(B.hrdO, 'select mpp_orang_hapus($1)', [o]))).toBe('23514');
    expect(await kode(q1(A.hrdO, 'select mpp_catat($1,$2,$3)', [a, '2026-03-01', angka(9)]))).toBe('23514');
    // pindah permintaan: angka kedua permintaan ikut berubah
    await q1(A.hrdO, 'select mpp_orang_simpan($1,$2,$3)', [o, v, pelamar(b, { wawancara2: 'LOLOS', hasil: 'DITERIMA', bulan_gabung: '2026-04-01' })]);
    expect(await angkaDb(a)).toEqual([]);
    expect(await angkaDb(b)).toEqual([{ bulan: '2026-03-01', masuk: 1, lolos_int1: 1, diterima: 1, bergabung: 0 }, { bulan: '2026-04-01', masuk: 0, lolos_int1: 0, diterima: 0, bergabung: 1 }]);
    expect(await kode(q1(A.hrdO, 'select mpp_orang_simpan($1,$2,$3)', [o, v, pelamar(b)]))).toBe('23514'); // versi basi
    // permintaan yang hanya punya angka tidak boleh tertimpa satu nama
    await q1(A.hrdO, 'select mpp_catat($1,$2,$3)', [a, '2026-03-01', angka(9)]);
    expect(await kode(q1(A.hrdO, 'select mpp_orang_simpan(null,null,$1)', [pelamar(a)]))).toBe('23514');
    await q1(A.hrdO, 'select mpp_orang_hapus($1)', [o]);
    expect(await angkaDb(b)).toEqual([]);
  });
  it('impor pelamar: hitungan database sama dengan hitungan aplikasi untuk semua gabungan status', async () => {
    const k = <T extends object>(x: T) => Object.keys(x) as (keyof T)[], orang: (StatusPelamar & { bulan: string; nama: string })[] = [];
    for (const undangan of k(UNDANGAN)) for (const administrasi of k(ADMINISTRASI)) for (const wawancara1 of k(WAWANCARA)) for (const wawancara2 of k(WAWANCARA)) for (const hasil of k(HASIL)) orang.push({ undangan, administrasi, wawancara1, wawancara2, hasil, bulan: '2024-08-01', nama: 'Calon Rahasia' });
    const p = JSON.parse(berkas(A.toko, 1, { tiket: 'ORANG-1', bulan: '2024-08-01', orang }));
    expect(await q1(A.hrdO, 'select mpp_impor(2024,$1)', [JSON.stringify(p)])).toBe(1);
    const harap = jumlahkan(orang.map((o) => { const c = { ...NOL }; for (const t of tahapPelamar(o).capai) c[t]++; return c; }));
    expect((await baris(`select masuk, dipanggil, lolos_admin, lolos_int1, lolos_int2, diterima, bergabung from mpp_pelamar join mpp_permintaan using (tenant_id, permintaan_id) where tiket='ORANG-1'`))).toEqual([harap]);
  });
  it('People Development: program semua unit terbaca pemegang lihat, hanya pengelola yang mengubah', async () => {
    const isi = (unit: string | null, x: object = {}) => JSON.stringify({ nama: 'Pelatihan Uji', jenis: 'RENCANA', unit, persetujuan: 'DISETUJUI', pelaksanaan: 'TERJADWAL', tanggal_rencana: '2026-05-01', target_peserta: 5, catatan: 'kendala rahasia', ...x });
    const semua = await q1(A.hrdO, 'select mpp_program_simpan(null,null,$1)', [isi(null)]), pusat = await q1(A.hrdO, 'select mpp_program_simpan(null,null,$1)', [isi(A.pusat)]);
    expect((await sebagai(db.url, A.mgr, (q) => q('select program_id id from mpp_program'))).map((x) => x.id)).toEqual([semua]);
    expect(await sebagai(db.url, B.hrdO, (q) => q('select 1 from mpp_program'))).toEqual([]);
    expect(await kode(q1(A.mgr, 'select mpp_program_simpan(null,null,$1)', [isi(A.toko)]))).toBe('42501');
    expect(await kode(q1(A.mgr, 'select mpp_program_hapus($1)', [semua]))).toBe('42501');
    expect(await kode(q1(B.hrdO, 'select mpp_program_hapus($1)', [semua]))).toBe('23514');
    expect(await kode(q1(A.hrdO, 'select mpp_program_simpan(null,null,$1)', [isi(B.toko)]))).toBe('23514');
    const v = await q1(A.hrdO, 'select diubah_pada::text from mpp_program where program_id=$1', [pusat]);
    await q1(A.hrdO, 'select mpp_program_simpan($1,$2,$3)', [pusat, v, isi(A.pusat, { pelaksanaan: 'TERLAKSANA', tanggal_realisasi: '2026-05-02', hadir: 4 })]);
    expect(await kode(q1(A.hrdO, 'select mpp_program_simpan($1,$2,$3)', [pusat, v, isi(A.pusat)]))).toBe('23514');
    await q1(A.hrdO, 'select mpp_program_hapus($1)', [pusat]);
    expect(await baris('select 1 from mpp_program where program_id=$1', [pusat])).toEqual([]);
  });
  const program = (unit: string | null, x: object = {}) => ({ nama: 'Pelatihan Uji', jenis: 'RENCANA', unit, persetujuan: 'DISETUJUI', pelaksanaan: 'TERLAKSANA', tanggal_rencana: '2027-05-01', tanggal_realisasi: '2027-05-01', target_peserta: 5, hadir: 2, catatan: 'kendala rahasia', kode_batch: 'TDU05202701', ...x });
  const peserta = (x: object = {}) => ({ nama: 'Calon Rahasia', unit: 'Toko', jabatan: 'Staf', pre: [60, 60, 60, 60, 60], post: [80, 80, 80, 80, 80], catatan: 'kendala rahasia', ...x });
  const batch = (x: object = {}) => ({ kode: 'TDU05202701', bulan: '2027-05-01', nama: 'Pelatihan Uji', target: 0.85, peserta: [peserta(), peserta({ post: [61, 61, 61, 61, 61] }), peserta({ post: null })], ...x });
  it('impor rencana dan hasil training: mengganti tahunnya saja, tersambung lewat kode, nilai hanya untuk pengelola', async () => {
    const rencana = (p: object[]) => q1(A.hrdO, 'select mpp_program_impor($1)', [JSON.stringify(p)]), hasil = (p: object[]) => q1(A.hrdO, 'select mpp_hasil_impor($1)', [JSON.stringify(p)]);
    const n = async (t: string) => (await baris(`select count(*)::int n from ${t} where tenant_id=$1 and asal='IMPOR'`, [A.t]))[0].n;
    const sendiri = await q1(A.hrdO, 'select mpp_program_simpan(null,null,$1)', [JSON.stringify(program(null))]);
    expect(await rencana([program(null), program(A.toko), program(A.toko, { tanggal_rencana: '2028-01-01' })])).toBe(3);
    expect(await rencana([program(null)])).toBe(1);
    expect(await n('mpp_program')).toBe(2); // 2028 tetap ada
    for (const p of [[program(B.toko)], [], [program(null), program(null, { pelaksanaan: 'LAIN' })]]) expect(await kode(rencana(p))).toBe('23514');
    expect(await n('mpp_program')).toBe(2);
    expect(await baris('select 1 from mpp_program where program_id=$1', [sendiri])).toHaveLength(1);

    expect(await hasil([batch(), batch({ kode: 'TDU06202701', bulan: '2027-06-01', peserta: [] })])).toBe(2);
    expect(await hasil([batch()])).toBe(1);
    expect(await baris('select kode, peserta, dinilai, lulus from mpp_batch where tenant_id=$1', [A.t])).toEqual([{ kode: 'TDU05202701', peserta: 3, dinilai: 2, lulus: 1 }]);
    for (const p of [[], [batch(), batch()], [batch({ peserta: [peserta({ pre: [1, 2] })] })], [batch({ peserta: [peserta({ pre: [1, 2, 3, 4, 101] })] })], [batch({ peserta: [peserta({ nama: ' ' })] })]]) expect(await kode(hasil(p))).toBe('23514');
    expect(await n('mpp_batch')).toBe(1);
    for (const u of [A.mgr, A.dir]) for (const f of ['mpp_program_impor', 'mpp_hasil_impor']) expect(await kode(q1(u, `select ${f}('[{}]')`))).toBe('42501');
    for (const t of ['mpp_batch', 'mpp_peserta']) for (const u of [A.mgr, A.dir, B.hrdO]) expect(await sebagai(db.url, u, (q) => q(`select 1 from ${t}`))).toEqual([]);
    expect(await q1(A.hrdO, 'select count(*)::int from mpp_peserta')).toBe(3);
    expect(await kode(q1(A.hrdO, 'update mpp_peserta set nama = nama returning 1'))).toBe('42501');

    // hak lihat seluruh perusahaan: jumlah per batch terbaca, orangnya tidak
    const f = (await baris(`insert into fitur_kursi (tenant_id,kursi_id,kode_fitur,aksi) values ($1,$2,'MPP.LIHAT','JALANKAN') returning fitur_kursi_id id`, [A.t, A.kDir]))[0].id;
    await db.c.query(`insert into fitur_kursi_versi (tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,alasan_bersama,cakupan_jenis,cakupan_id,berlaku) values ($1,$2,$3,'MPP.LIHAT','JALANKAN','BERSAMA','Direktur perlu melihat seluruh perusahaan','TENANT',$1,'[2020-01-01,)')`, [A.t, f, A.kDir]);
    expect(await sebagai(db.url, A.dir, (q) => q('select lulus from mpp_batch'))).toEqual([{ lulus: 1 }]);
    expect(await sebagai(db.url, A.dir, (q) => q('select 1 from mpp_peserta'))).toEqual([]);
    expect(await kode(q1(A.dir, 'select mpp_batch_simpan(null,null,$1)', [JSON.stringify(batch())]))).toBe('42501');
  });
  it('hasil training di aplikasi: kode otomatis, sambung dan lepas dari rencana, jumlah ikut peserta', async () => {
    const pr = await q1(A.hrdO, 'select mpp_program_simpan(null,null,$1)', [JSON.stringify(program(null, { nama: 'Pelatihan Lain' }))]), kodeProgram = async () => (await baris('select kode_batch k from mpp_program where program_id=$1', [pr]))[0].k;
    const b = await q1(A.hrdO, 'select mpp_batch_simpan(null,null,$1)', [JSON.stringify(batch({ program: pr }))]), isiBatch = async () => (await baris('select kode, peserta, dinilai, lulus, diubah_pada::text v from mpp_batch where batch_id=$1', [b]))[0];
    expect((await isiBatch()).kode).toBe('TDU05202702'); expect(await kodeProgram()).toBe('TDU05202702');
    const simpan = (id: string | null, v: string | null, x: object, u = A.hrdO) => q1(u, 'select mpp_peserta_simpan($1,$2,$3,$4)', [b, id, v, JSON.stringify(peserta(x))]), o = await simpan(null, null, {}), v = await q1(A.hrdO, 'select diubah_pada::text from mpp_peserta where peserta_id=$1', [o]);
    expect(await isiBatch()).toMatchObject({ peserta: 1, dinilai: 1, lulus: 1 });
    await simpan(o, v, { post: null });
    expect(await isiBatch()).toMatchObject({ peserta: 1, dinilai: 0, lulus: 0 });
    expect(await kode(simpan(o, v, {}))).toBe('23514'); // versi basi
    expect(await kode(simpan(null, null, {}, A.mgr))).toBe('42501');
    for (const [s, p] of [['select mpp_peserta_simpan($1,null,null,$2)', [b, JSON.stringify(peserta())]], ['select mpp_peserta_hapus($1)', [o]], ['select mpp_batch_hapus($1)', [b]]] as const) expect(await kode(q1(B.hrdO, s, [...p]))).toBe('23514');
    await q1(A.hrdO, 'select mpp_batch_simpan($1,$2,$3)', [b, (await isiBatch()).v, JSON.stringify(batch())]);
    expect(await kodeProgram()).toBeNull();
    await q1(A.hrdO, 'select mpp_peserta_hapus($1)', [o]);
    expect((await isiBatch()).peserta).toBe(0);
    await q1(A.hrdO, 'select mpp_batch_hapus($1)', [b]);
    expect(await isiBatch()).toBeUndefined();
  });
  it('nilai dan kelulusan: database sama dengan aplikasi', async () => {
    const acak = (i: number) => [0, 1, 2, 3, 4].map((k) => 55 + ((i * 37 + k * 23) % 91) / 2), uji = Array.from({ length: 300 }, (_, i) => [acak(i), acak(i * 7 + 3)] as const);
    const r = await baris('select mpp_skor(a)::float s, mpp_lulus(a,b) l from (select array(select jsonb_array_elements_text(x->0)::numeric) a, array(select jsonb_array_elements_text(x->1)::numeric) b, i from jsonb_array_elements($1) with ordinality e(x,i)) t order by i', [JSON.stringify(uji)]);
    expect(r).toEqual(uji.map(([a, b]) => ({ s: skor([...a]), l: lulus([...a], [...b]) })));
  });
  it('catatan bebas tidak masuk log audit', async () => {
    expect((await baris(`select count(*)::int n from audit.log a where a::text like '%mpp_permintaan%'`))[0].n).toBeGreaterThan(0);
    expect((await baris(`select count(*)::int n from audit.log a where a::text like '%mpp_orang%'`))[0].n).toBeGreaterThan(0);
    expect((await baris(`select count(*)::int n from audit.log a where a::text like '%mpp_peserta%'`))[0].n).toBeGreaterThan(0);
    expect((await baris(`select count(*)::int n from audit.log a where a::text ~* 'kendala rahasia|calon rahasia|0811-rahasia|rahasia.invalid'`))[0].n).toBe(0);
  });
});

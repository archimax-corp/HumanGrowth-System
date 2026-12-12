import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
  it('catatan bebas tidak masuk log audit', async () => {
    expect((await baris(`select count(*)::int n from audit.log a where a::text like '%mpp_permintaan%'`))[0].n).toBeGreaterThan(0);
    expect((await baris(`select count(*)::int n from audit.log a where a::text like '%kendala rahasia%'`))[0].n).toBe(0);
  });
});

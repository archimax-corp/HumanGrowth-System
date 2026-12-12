import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh, hari: string;
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const plus = (n: number) => new Date(Date.parse(hari + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const q1 = async (u: Pengguna, s: string, p: unknown[] = [], aal?: string) => Object.values((await sebagai(db.url, u, (q) => q(s, p), aal))[0] ?? {})[0] as any;
beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-struktur'); B = await tenantContoh(db.c, 'b-struktur');
  for (const X of [A, B]) { await X.beri(X.kHrd, 'FITUR_KURSI.USUL', 'USUL'); await X.beri(X.kDir, 'FITUR_KURSI.SETUJUI', 'SETUJU'); }
  for (const [X, n] of [[A, 'a-struktur'], [B, 'b-struktur']] as const) { await masuk(db.url, X.hrdO, n, X.kHrd); await masuk(db.url, X.dir, n, X.kDir); }
  await masuk(db.url, A.mgr, 'a-struktur', A.kMgr);
  hari = (await baris('select hari_entitas($1,$2)::text h', [A.t, A.e]))[0].h;
});
afterAll(() => db?.c.end());

describe('struktur (F1.2, F2.1-F2.3, F3)', () => {
  it('PT, unit, kursi dibuat HRD; selain Admin HRD dan aal1 ditolak', async () => {
    const e = await q1(A.hrdO, `select buat_perusahaan('PT Cabang Timur','Asia/Makassar')`);
    const u = await q1(A.hrdO, `select buat_unit('Pusat Timur',$1,null,$2)`, [e, plus(-1)]);
    expect(await q1(A.hrdO, `select buat_kursi('TMR-1','Kepala Timur',$1,null,$2,1)`, [u, hari])).toBeTruthy();
    for (const [p, aal] of [[A.mgr, 'aal2'], [A.dir, 'aal2'], [A.hrdO, 'aal1']] as const) expect(await kode(q1(p, `select buat_perusahaan('X','Asia/Jakarta')`, [], aal))).toBe('42501');
    // unit anak wajib satu PT dengan induknya
    expect(await kode(q1(A.hrdO, `select buat_unit('Salah induk',$1,$2,$3)`, [e, A.pusat, hari]))).not.toBe('OK');
  });
  it('ubah unit maju: riwayat tetap, mundur dan melingkar ditolak, wajib akun dijaga', async () => {
    const u = await A.unit('Gudang', A.pusat), anak = await A.unit('Gudang Anak', u);
    expect(await kode(q1(A.hrdO, 'select ubah_unit($1,$2,$3,false,$4)', [u, 'Logistik', A.pusat, plus(-1)]))).toBe('23514');
    expect(await kode(q1(A.hrdO, 'select ubah_unit($1,$2,$3,false,$4)', [u, 'Logistik', anak, hari]))).toBe('23514');
    await q1(A.hrdO, 'select ubah_unit($1,$2,$3,false,$4)', [u, 'Logistik', A.pusat, plus(3)]);
    expect((await baris(`select nama from unit_organisasi_versi where unit_id=$1 and dicatat_sampai='infinity' order by lower(berlaku)`, [u])).map((x) => x.nama)).toEqual(['Gudang', 'Logistik']);
    const k = await A.kursi('GDG', u, A.kMgr), o = await A.orang('Tanpa akun', false);
    await A.lantik(k, o.orang);
    expect(await kode(q1(A.hrdO, 'select ubah_unit($1,$2,$3,true,$4)', [u, 'Logistik', A.pusat, plus(5)]))).toBe('23514');
    expect(await kode(q1(B.hrdO, 'select ubah_unit($1,$2,null,false,$3)', [u, 'Curian', hari]))).toBe('23514');
  });
  it('ubah kursi: pindah atasan, kuota, melingkar; tutup hanya bila kosong', async () => {
    const k = await A.kursi('UBH', A.toko, A.kMgr), b = await A.kursi('UBH2', A.toko, k);
    expect(await kode(q1(A.hrdO, 'select ubah_kursi($1,$2,$3,$4,1,$5)', [k, 'Baru', A.toko, b, hari]))).toBe('23514');
    await q1(A.hrdO, 'select ubah_kursi($1,$2,$3,$4,5,$5)', [k, 'Kursi Baru', A.toko, A.kDir, plus(1)]);
    expect(await baris(`select kuota, kursi_atasan_id a from kursi_versi where kursi_id=$1 and dicatat_sampai='infinity' order by lower(berlaku)`, [k])).toEqual([{ kuota: 1, a: A.kMgr }, { kuota: 5, a: A.kDir }]);
    expect((await baris('select nama from kursi where kursi_id=$1', [k]))[0].nama).toBe('Kursi Baru');
    const tutup = (x: string, d: string) => kode(q1(A.hrdO, 'select tutup_kursi($1,$2)', [x, d]));
    expect(await tutup(k, plus(2))).toBe('23514'); // masih punya bawahan
    const o = await A.orang('Pemangku'); await A.lantik(b, o.orang);
    expect(await kode(q1(A.hrdO, 'select ubah_kursi($1,$2,$3,$4,3,$5)', [b, 'UBH2', A.toko, k, plus(1)]))).toBe('23514'); // berisi: POSISI ke KUOTA
    expect(await tutup(b, plus(2))).toBe('23514');
    expect(await tutup(A.kHrd, plus(2))).toBe('23514');
    const c = await A.kursi('KSG', A.toko, A.kMgr);
    const batal = await q1(A.hrdO, `select buat_kursi('SLH','Salah buat',$1,$2,$3,1)`, [A.toko, A.kMgr, hari]);
    expect(await tutup(batal, hari)).toBe('OK');
    expect(await baris(`select 1 from kursi_versi where kursi_id=$1 and dicatat_sampai='infinity'`, [batal])).toEqual([]);
    expect(await tutup(c, plus(2))).toBe('OK');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select aksi_jabatan($1,$2,$3,$4,$5)', ['tutup-kursi-1', 'LANTIK', c, o.orang, plus(4)])))).not.toBe('OK');
  });
});

describe('hak kursi lewat dua orang (F8.2, F15.11)', () => {
  it('peran: usul HRD, setuju Direktur; kursi sendiri, satu orang, dan orang lain ditolak', async () => {
    const k = await A.kursi('STF', A.hrd, A.kHrd), x = await A.orang('Staf Baru'); await A.lantik(k, x.orang);
    const usul = (u: Pengguna, kursi: string, peran: string, beri = true) => q1(u, 'select usul_peran($1,$2,$3)', [kursi, peran, beri]);
    expect(await kode(usul(A.hrdO, A.kHrd, 'DATA_SENSITIF'))).toBe('42501');
    expect(await kode(usul(A.dir, k, 'STAF_HRD'))).toBe('42501');
    const id = await usul(A.hrdO, k, 'STAF_HRD');
    expect(await kode(usul(A.hrdO, k, 'STAF_HRD'))).toBe('23505');
    const putus = (u: Pengguna, setuju = true, aal?: string) => kode(q1(u, 'select putus_usulan_peran($1,$2)', [id, setuju], aal));
    expect(await putus(A.hrdO)).toBe('42501'); expect(await putus(A.mgr)).toBe('42501'); expect(await putus(A.dir, true, 'aal1')).not.toBe('OK'); expect(await putus(B.dir)).not.toBe('OK');
    expect((await sebagai(db.url, A.dir, (q) => q('select jenis, kursi, isi, boleh from daftar_usulan_hak()')))).toEqual([{ jenis: 'PERAN', kursi: 'STF', isi: 'Beri peran STAF_HRD', boleh: true }]);
    expect(await putus(A.dir)).toBe('OK');
    expect(await baris('select peran from penugasan_peran where kursi_id=$1', [k])).toEqual([{ peran: 'STAF_HRD' }]);
    const c = await usul(A.hrdO, k, 'STAF_HRD', false);
    await q1(A.dir, 'select putus_usulan_peran($1,true)', [c]);
    expect(await baris('select peran from penugasan_peran where kursi_id=$1', [k])).toEqual([]);
    for (const s of [`insert into penugasan_peran values (gen_random_uuid(),gen_random_uuid(),'ADMIN_HRD')`, 'select * from usulan_peran', 'select setujui_fitur_kursi(gen_random_uuid())']) expect(await kode(q1(A.hrdO, s)), s).toBe('42501');
  });
  it('fitur: usul, tolak final, setuju, lalu cabut; pemegang langsung kehilangan', async () => {
    const k = await A.kursi('IMP', A.hrd, A.kHrd), x = await A.orang('Pengimpor'); await A.lantik(k, x.orang); await masuk(db.url, x, 'a-struktur', k);
    const usul = () => q1(A.hrdO, `select usul_fitur_kursi($1,'IMPOR.JALANKAN','JALANKAN','EKSKLUSIF',null,'TENANT',$2,'*',$3)`, [k, A.t, hari]);
    const punya = async () => (await sebagai(db.url, x, (q) => q(`select 1 from fitur_khusus_saya('WEB') where kode_fitur='IMPOR.JALANKAN'`))).length;
    expect((await sebagai(db.url, A.hrdO, (q) => q(`select kode from pilihan_fitur() where kode='IMPOR.JALANKAN'`))).length).toBe(1);
    const a = await usul();
    expect(await kode(q1(A.hrdO, 'select putus_usulan_fitur($1,true)', [a]))).toBe('42501');
    await q1(A.dir, 'select putus_usulan_fitur($1,false)', [a]);
    expect(await kode(q1(A.dir, 'select putus_usulan_fitur($1,true)', [a]))).toBe('22023');
    const b = await usul();
    await db.c.query(`update usulan_fitur_kursi set mulai = mulai - 1 where usulan_id=$1`, [b]); // menunggu semalam
    expect(await kode(q1(A.dir, 'select putus_usulan_fitur($1,true)', [b]))).toBe('OK');
    expect(await punya()).toBe(1);
    const v = (await baris(`select versi_id v from fitur_kursi_versi where kursi_id=$1 and dicatat_sampai='infinity'`, [k]))[0].v;
    expect(await kode(q1(A.mgr, 'select usul_cabut_fitur($1)', [v]))).toBe('42501');
    const c = await q1(A.hrdO, 'select usul_cabut_fitur($1)', [v]);
    expect(await kode(q1(A.hrdO, 'select putus_cabut_fitur($1,true)', [c]))).toBe('42501');
    expect(await kode(q1(A.dir, 'select putus_cabut_fitur($1,true)', [c]))).toBe('OK');
    expect(await punya()).toBe(0);
  });
});

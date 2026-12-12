import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { brankas, kmsLokal, KunciMusnah, type Brankas } from '@/lib/kunci';
import { periksa, samarkan, siapkan } from '@/lib/sensitif';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh, hari: string;
let pool: pg.Pool, br: Brankas, berkas: string;
const tpl: Record<string, string> = {};
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const plus = (n: number) => new Date(Date.parse(hari + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const hrd = <T>(f: (q: (s: string, p?: unknown[]) => Promise<any[]>) => Promise<T>) => sebagai(db.url, A.hrdO, f);
const simpan = (isi: object, kering = false, kunci = randomUUID() as string, u: Pengguna = A.hrdO) =>
  sebagai(db.url, u, async (q) => (await q('select simpan_hubungan($1,$2,$3) h', [kunci, JSON.stringify(isi), kering]))[0].h);
const isiTemplate = (tv: string, mulai: string) => hrd(async (q) => (await q('select isi_template($1,$2) h', [tv, mulai]))[0].h);
async function pekerja(nama: string, jenis = 'PKWT_WAKTU', ubah: object = {}, lain: object = {}) {
  const o = await A.orang(nama, false), tv = tpl[jenis]!;
  const isi = { orang_id: o.orang, entitas_id: A.e, jenis_dasar: jenis, template_versi_id: tv, status: 'AKTIF', berlaku: hari, paket: { ...(await isiTemplate(tv, hari)), ...ubah }, ...lain };
  return { o, isi, r: await simpan(isi) };
}
const versi = (hk: string) => baris(`select * from hubungan_kerja_versi where hubungan_kerja_id=$1 and dicatat_sampai='infinity' order by lower(berlaku)`, [hk]);

beforeAll(async () => {
  db = await dbBaru();
  A = await tenantContoh(db.c, 'a-karyawan');
  B = await tenantContoh(db.c, 'b-karyawan');
  await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [A.t, A.kHrd]);
  await A.beri(A.kDir, 'KEPATUHAN.SETUJUI_ATRIBUT', 'JALANKAN');
  await masuk(db.url, A.hrdO, 'a-karyawan', A.kHrd); await masuk(db.url, A.dir, 'a-karyawan', A.kDir);
  await masuk(db.url, A.mgr, 'a-karyawan', A.kMgr); await masuk(db.url, A.staf, 'a-karyawan', A.kStaf);
  await masuk(db.url, B.hrdO, 'b-karyawan', B.kHrd);
  hari = (await baris('select hari_entitas($1,$2)::text h', [A.t, A.e]))[0].h;
  for (const r of await baris('select t.jenis_dasar, v.template_versi_id from template_status_pekerja t join template_status_pekerja_versi v using (template_id) where t.tenant_id is null')) tpl[r.jenis_dasar] = r.template_versi_id;
  const k = new pg.Client(db.url.replace(db.nama, 'postgres'));
  await k.connect(); await k.query(`create database ${db.nama}_kunci`); await k.end();
  pool = new pg.Pool({ connectionString: db.url + '_kunci', max: 4 });
  berkas = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hr-kunci-')), 'induk');
  br = brankas(pool, kmsLokal(berkas));
});
afterAll(async () => { await pool?.end(); await db?.c.end(); });

describe('aturan (F10)', () => {
  it('kode di database terdaftar di registri F10.11 PRD', async () => {
    const prd = fs.readFileSync('docs/prd/PRD-FASE-0-FONDASI.md', 'utf8');
    for (const { kode: k } of await baris('select distinct kode from aturan')) expect(prd, k).toContain('`' + k + '`');
  });
  it('tidak bisa diubah; BERTENTANGAN tidak bisa TERVERIFIKASI', async () => {
    expect(await kode(db.c.query(`update aturan set nilai='{}'`))).toBe('23001');
    expect(await kode(db.c.query(`insert into aturan(kode,versi,berlaku,dasar_hukum,sifat,status_verifikasi,tingkat_bukti) values ('X',1,'[2020-01-01,)','-','WH','TERVERIFIKASI','BERTENTANGAN')`))).toBe('23514');
  });
});

describe('template dan hubungan kerja (F5.3, F5.6-F5.9)', () => {
  it('13 jenis punya template bawaan yang lolos tanpa peringatan', async () => {
    expect(Object.keys(tpl)).toHaveLength(13);
    for (const j of Object.keys(tpl)) {
      const { r } = await pekerja('Jenis ' + j, j);
      expect(r, j).toMatchObject({ ok: true, tersimpan: true, manual: [], pelanggaran: [] });
    }
  });
  it('AC25: edit durasi ditandai manual, tanggal selesai ikut, profil tidak tersentuh', async () => {
    const a = await isiTemplate(tpl.PKWT_WAKTU!, '2026-12-01');
    expect(a).toMatchObject({ durasi_bulan: 12, tanggal_selesai: '2027-11-30', cuti_tahunan_hari: 12, kategori_pph21: 'PEGAWAI_TETAP' });
    const { o, r } = await pekerja('Durasi', 'PKWT_WAKTU', { durasi_bulan: 3, tanggal_selesai: null });
    expect(r.manual).toEqual(['durasi_bulan']);
    expect(await baris('select 1 from orang_profil where orang_id=$1', [o.orang])).toHaveLength(0);
  });
  it('AC25: versi template baru tidak mengubah karyawan; terapkan ulang melewati manual dan membuat versi baru', async () => {
    const nilai = { ...(await baris('select nilai from template_status_pekerja_versi where template_versi_id=$1', [tpl.PKWT_WAKTU]))[0].nilai, durasi_bulan: 6 };
    const tv1 = await hrd(async (q) => (await q(`select simpan_template(null,'PABRIK_6','PKWT Pabrik 6 bulan','PKWT_WAKTU',$1) id`, [JSON.stringify(nilai)]))[0].id);
    const o = await A.orang('Pabrik', false), paket = { ...(await isiTemplate(tv1, hari)), jam_per_minggu: 35 };
    const r = await simpan({ orang_id: o.orang, entitas_id: A.e, jenis_dasar: 'PKWT_WAKTU', template_versi_id: tv1, status: 'AKTIF', berlaku: hari, paket });
    expect(r.manual).toEqual(['jam_per_minggu']);
    const tid = (await baris('select template_id from template_status_pekerja_versi where template_versi_id=$1', [tv1]))[0].template_id;
    const tv2 = await hrd(async (q) => (await q(`select simpan_template($1,null,null,null,$2) id`, [tid, JSON.stringify({ ...nilai, jam_per_minggu: 42, hari_per_minggu: 6, durasi_bulan: 9 })]))[0].id);
    expect((await versi(r.hubungan_kerja_id))[0].paket).toMatchObject({ hari_per_minggu: 5, jam_per_minggu: 35 });
    const ulang = (kering: boolean) => hrd(async (q) => (await q('select terapkan_ulang_template($1,$2,$3,false,$4) h', [tv2, [r.hubungan_kerja_id], plus(10), kering]))[0].h);
    const [p] = await ulang(true);
    expect(p.selisih.map((x: any) => [x.field, x.dilewati])).toEqual(expect.arrayContaining([['jam_per_minggu', 'MANUAL'], ['hari_per_minggu', null], ['durasi_bulan', 'PERIODE']]));
    expect(await versi(r.hubungan_kerja_id)).toHaveLength(1);
    await ulang(false);
    const v = await versi(r.hubungan_kerja_id);
    expect(v).toHaveLength(2);
    expect(v[0].paket).toMatchObject({ hari_per_minggu: 5 });
    expect(v[1].paket).toMatchObject({ hari_per_minggu: 6, jam_per_minggu: 35, durasi_bulan: 6, tanggal_selesai: paket.tanggal_selesai });
  });
  it('AC25: hak di bawah minimum wajib alasan dan tercatat; tanpa alasan tidak ada yang tersimpan', async () => {
    const { o, isi, r } = await pekerja('Cuti', 'PKWTT', { cuti_tahunan_hari: 6 });
    expect(r).toMatchObject({ ok: false, tersimpan: false, butuh_alasan: ['HAK_DI_BAWAH_MINIMUM'] });
    expect(await baris('select 1 from hubungan_kerja where orang_id=$1', [o.orang])).toHaveLength(0);
    expect((await simpan({ ...isi, alasan: { HAK_DI_BAWAH_MINIMUM: { kategori: 'LAINNYA', teks: 'x'.repeat(19) } } })).tersimpan).toBe(false);
    for (const kategori of ['NGAWUR', null]) expect((await simpan({ ...isi, alasan: { HAK_DI_BAWAH_MINIMUM: { kategori, teks: 'Sedang dirundingkan dengan serikat' } } })).tersimpan).toBe(false);
    expect((await simpan({ ...isi, alasan: { HAK_DI_BAWAH_MINIMUM: { kategori: 'KESEPAKATAN_TERTULIS', teks: 'Sedang dirundingkan dengan serikat' } } })).tersimpan).toBe(true);
    expect(await baris('select kode_aturan, kategori from pengecualian_kepatuhan where orang_id=$1', [o.orang])).toEqual([{ kode_aturan: 'HAK_DI_BAWAH_MINIMUM', kategori: 'KESEPAKATAN_TERTULIS' }]);
  });
  it.each([
    ['percobaan PKWT', 'PKWT_WAKTU', { masa_percobaan_bulan: 3 }, {}, ['PKWT_PERCOBAAN']],
    ['status percobaan PKWT', 'PKWT_WAKTU', {}, { status: 'MASA_PERCOBAAN' }, ['PKWT_PERCOBAAN']],
    ['PKWT tepat 24 bulan sah', 'PKWT_WAKTU', { durasi_bulan: 24, tanggal_selesai: null }, {}, []],
    ['PKWT 25 bulan', 'PKWT_WAKTU', { durasi_bulan: 25, tanggal_selesai: null }, {}, ['PKWT_DURASI']],
    ['PKWT 2+1+1 sah', 'PKWT_WAKTU', { durasi_bulan: 48, tanggal_selesai: null, perpanjangan_ke: 2 }, {}, []],
    ['perpanjangan ketiga', 'PKWT_WAKTU', { durasi_bulan: 12, tanggal_selesai: null, perpanjangan_ke: 3 }, {}, ['PKWT_DURASI']],
    ['PKWT tanpa tulisan', 'PKWT_PROYEK', { wajib_tertulis: false, dasar_pekerjaan: null }, {}, ['PKWT_DASAR_PEKERJAAN', 'PKWT_TANPA_TULISAN']],
    ['percobaan PKWTT 4 bulan', 'PKWTT', { masa_percobaan_bulan: 4 }, {}, ['PKWTT_PERCOBAAN_DURASI']],
    ['magang 7 bulan tanpa JKM', 'MAGANG', { durasi_bulan: 7, tanggal_selesai: null, bpjs_jkm: 'TIDAK_IKUT' }, {}, ['BPJS_MAGANG_JKK_JKM', 'MAGANG_DURASI_6_BULAN']],
    ['BPJS tidak ikut', 'PKWTT', { bpjs_jp: 'TIDAK_IKUT' }, {}, ['BPJS_TIDAK_IKUT']],
    ['mundur 30 hari', 'PKWTT', {}, { mundur: -30 }, ['BACKDATE']],
  ])('peringatan: %s', async (_n, jenis, ubah, lain: any, harap) => {
    const { r } = await pekerja('Cek ' + _n, jenis, ubah, lain.mundur ? { berlaku: plus(lain.mundur) } : lain);
    // Backdate melewati 28-10-2026 memakai versi aturan lama; yang diuji hanya kode yang diharapkan ada.
    const k = r.pelanggaran.map((x: any) => x.kode);
    if (lain.mundur) expect(k).toContain('BACKDATE'); else expect(k).toEqual(harap);
  });
  it('tenaga asing PKWTT dan anak di bawah 18 tahun memunculkan peringatan', async () => {
    const o = await A.orang('Asing', false);
    await hrd((q) => q('select simpan_profil($1,$2)', [o.orang, JSON.stringify({ tka: true, tanggal_lahir: plus(-365 * 17) })]));
    const r = await simpan({ orang_id: o.orang, entitas_id: A.e, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, status: 'AKTIF', berlaku: hari, paket: await isiTemplate(tpl.PKWTT!, hari) });
    expect(r.butuh_alasan).toEqual(['BPJS_WNA_JP_JKP', 'PEKERJA_ANAK', 'TKA_PKWTT']);
  });
  it('AC16 dan F10.10: ganti jenis perlu bukti dan orang kedua; versi lama utuh', async () => {
    const { o, r, isi } = await pekerja('Diangkat');
    const baru = { ...isi, hubungan_kerja_id: r.hubungan_kerja_id, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, berlaku: plus(5), paket: await isiTemplate(tpl.PKWTT!, hari) };
    expect(await kode(simpan(baru))).toBe('23514');
    expect(await kode(simpan({ ...baru, berlaku: plus(-1), bukti: 'SK-001/2026' }))).toBe('23514');
    await db.c.query(`insert into usulan_hubungan(tenant_id,hubungan_kerja_id,orang_id,pengusul,isi,bukti,dibuat_pada) values ($1,$2,$3,$4,'{}','LAMA-01',now()-interval '15 days')`, [A.t, r.hubungan_kerja_id, o.orang, A.hrdO.orang]);
    const u = await simpan({ ...baru, bukti: 'SK-001/2026' });
    expect(u).toMatchObject({ perlu_persetujuan: true, tersimpan: false });
    expect(await versi(r.hubungan_kerja_id)).toHaveLength(1);
    const putus = (p: Pengguna) => sebagai(db.url, p, (q) => q('select putus_usulan_hubungan($1,true)', [u.usulan_id]));
    expect(await kode(putus(A.hrdO))).toBe('42501'); // pengusul
    expect(await kode(putus(A.mgr))).toBe('42501');
    expect(await kode(sebagai(db.url, A.dir, (q) => q('select putus_usulan_hubungan($1,true)', [u.usulan_id]), 'aal1'))).toBe('42501');
    expect(await kode(putus(A.dir))).toBe('OK');
    const v = await versi(r.hubungan_kerja_id);
    expect(v.map((x) => x.jenis_dasar)).toEqual(['PKWT_WAKTU', 'PKWTT']);
    expect(await kode(putus(A.dir))).toBe('22023');
    expect(await baris(`select 1 from hubungan_kerja_versi where orang_id=$1 and dicatat_sampai<>'infinity'`, [o.orang])).toHaveLength(1);
  });
  it('label wajib dipetakan ke jenis yang sama (AC16)', async () => {
    const l = await hrd(async (q) => (await q(`select buat_label('Kontrak Proyek Tol','PKWT_PROYEK') id`))[0].id);
    expect((await pekerja('Tol', 'PKWT_PROYEK', {}, { label_id: l })).r.tersimpan).toBe(true);
    expect(await kode(pekerja('Salah label', 'PKWTT', {}, { label_id: l }))).toBe('23514');
    expect(await kode(hrd((q) => q(`select buat_label('Aneh','BUKAN_JENIS')`)))).toBe('23503');
  });
  it('AC50: nominal dan field asing ditolak, tipe diperiksa', async () => {
    for (const x of [{ gaji_pokok: 5000000 }, { durasi_bulan: '3' }, { durasi_bulan: 1.5 }, { bpjs_jp: 'MUNGKIN' }, { tanggal_selesai: '2026-13-40' }, { hari_per_minggu: 9 }, { dokumen_wajib: [1] }])
      expect(await kode(pekerja('Tipe', 'PKWTT', x)), JSON.stringify(x)).toBe('22023');
    expect((await baris(`select column_name from information_schema.columns where table_schema='inti' and table_name like 'hubungan_kerja%'`)).some((c) => /gaji|upah|nominal/.test(c.column_name))).toBe(false);
  });
  it('status berurutan; berhenti perlu dicopot; PHK menunggu alur dua orang; setelah berhenti boleh direkrut lagi', async () => {
    const { o, isi, r } = await pekerja('Status', 'PKWTT');
    const ubah = (x: object) => simpan({ ...isi, hubungan_kerja_id: r.hubungan_kerja_id, ...x });
    expect(await kode(ubah({ status: 'CALON', berlaku: plus(1) }))).toBe('23514');
    expect(await kode(ubah({ status: 'BERHENTI', berlaku: plus(1), alasan_berhenti: 'PHK' }))).toBe('23514');
    expect(await kode(ubah({ status: 'BERHENTI', berlaku: plus(1) }))).toBe('23514');
    const k = await A.kursi('BRH', A.toko, A.kMgr);
    await A.lantik(k, o.orang, hari);
    expect(await kode(ubah({ status: 'BERHENTI', berlaku: plus(1), alasan_berhenti: 'RESIGN' }))).toBe('23514');
    const { r: r2, isi: i2 } = await pekerja('Resign', 'PKWTT');
    await simpan({ ...i2, hubungan_kerja_id: r2.hubungan_kerja_id, status: 'BERHENTI', berlaku: plus(3), alasan_berhenti: 'RESIGN' });
    expect((await versi(r2.hubungan_kerja_id)).map((v) => v.status)).toEqual(['AKTIF', 'BERHENTI']);
    expect((await simpan({ ...i2, berlaku: plus(9) })).tersimpan).toBe(true);
  });
  it('satu hubungan aktif per orang per entitas; balapan dua simpan: tepat satu', async () => {
    for (let i = 0; i < 8; i++) {
      const o = await A.orang('Balap ' + i, false);
      const isi = { orang_id: o.orang, entitas_id: A.e, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, status: 'AKTIF', berlaku: hari, paket: await isiTemplate(tpl.PKWTT!, hari) };
      expect((await Promise.all([kode(simpan(isi)), kode(simpan(isi))])).sort()).toEqual(['23P01', 'OK']);
    }
  });
  it('klik ganda dengan kunci sama: satu hubungan; kunci untuk isi lain ditolak', async () => {
    const o = await A.orang('Klik', false), k = randomUUID();
    const isi = { orang_id: o.orang, entitas_id: A.e, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, status: 'AKTIF', berlaku: hari, paket: await isiTemplate(tpl.PKWTT!, hari) };
    const [a, b] = await Promise.all([simpan(isi, false, k), simpan(isi, false, k)]);
    expect(a).toEqual(b);
    expect(await kode(simpan({ ...isi, status: 'CALON' }, false, k))).toBe('23505');
  });
  it('koreksi di tengah riwayat tidak menimpa versi sesudahnya', async () => {
    const { r, isi } = await pekerja('Tengah', 'PKWTT');
    const u = (b: string, j: number) => simpan({ ...isi, hubungan_kerja_id: r.hubungan_kerja_id, berlaku: b, paket: { ...isi.paket, jam_per_minggu: j } });
    await u(plus(20), 30); await u(plus(10), 35);
    expect((await versi(r.hubungan_kerja_id)).map((v) => v.paket.jam_per_minggu)).toEqual([40, 35, 30]);
    expect(await kode(u(plus(-3), 20))).toBe('23514');
  });
  it('hak: diri sendiri, atasan, tenant lain, aal1, dan tulis langsung ditolak', async () => {
    const isi = { orang_id: A.hrdO.orang, entitas_id: A.e, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, status: 'AKTIF', berlaku: hari, paket: {} };
    expect(await kode(simpan(isi))).toBe('42501');
    expect(await kode(simpan({ ...isi, orang_id: A.staf.orang }, false, randomUUID(), A.mgr))).toBe('42501');
    expect(await kode(simpan({ ...isi, orang_id: A.staf.orang, entitas_id: A.e }, false, randomUUID(), B.hrdO))).toBe('22023');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select simpan_hubungan($1,$2)', ['kunci-aal1', JSON.stringify(isi)]), 'aal1'))).toBe('42501');
    for (const s of ['insert into hubungan_kerja values (gen_random_uuid())', `update hubungan_kerja_versi set status='AKTIF'`, 'delete from orang_profil', 'select * from orang_sensitif', 'select simpan_hubungan_inti(null,null,null,true)', `select catat_penghapusan(null,null,'SENSITIF','x')`, 'select * from audit.log_akses_baca'])
      expect(await kode(hrd((q) => q(s))), s).toBe('42501');
    const t = await hrd(async (q) => (await q(`select simpan_template(null,'MILIK_A','Milik A','PKWTT','{}') id`))[0].id);
    expect(await sebagai(db.url, B.hrdO, (q) => q('select isi_template($1,$2) h, (select count(*)::int from template_status_pekerja_versi where template_versi_id=$1) n', [t, hari]))).toEqual([{ h: null, n: 0 }]);
    expect(await kode(hrd((q) => q(`select simpan_template((select template_id from template_status_pekerja where kode='BAWAAN_PKWTT'),null,null,null,'{}')`)))).toBe('42501');
  });
  it('F8.3: atasan hanya melihat jenis dan status, bukan paket dan profil', async () => {
    const isi = { orang_id: A.staf.orang, entitas_id: A.e, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, status: 'AKTIF', berlaku: hari, paket: await isiTemplate(tpl.PKWTT!, hari) };
    await simpan(isi);
    await hrd((q) => q('select simpan_profil($1,$2)', [A.staf.orang, JSON.stringify({ tanggal_lahir: '1990-01-01' })]));
    const lihat = (u: Pengguna) => sebagai(db.url, u, async (q) => [
      (await q('select status from status_kepegawaian_saya(array[$1::uuid])', [A.staf.orang])).length,
      (await q('select 1 from hubungan_kerja_versi where orang_id=$1', [A.staf.orang])).length,
      (await q('select 1 from orang_profil where orang_id=$1', [A.staf.orang])).length]);
    expect(await lihat(A.mgr)).toEqual([1, 0, 0]);
    expect(await lihat(A.staf)).toEqual([1, 1, 1]);
    expect(await lihat(A.hrdO)).toEqual([1, 1, 1]);
    expect(await lihat(B.hrdO)).toEqual([0, 0, 0]);
  });
});

describe('data sensitif terenkripsi (F5.2, F8.4, F13.3)', () => {
  const NIK = '3201234567890104';
  const tulis = async (o: string, jenis: 'NIK_KTP' | 'AGAMA' | 'REKENING', v: string, u = A.hrdO) => {
    const s = await siapkan(br, u.tenant, o, jenis, v);
    return sebagai(db.url, u, async (q) => (await q('select simpan_sensitif($1,$2,$3,$4,$5,$6) h', [o, jenis, s.isi, s.kunciId, s.akhir2, s.indeks]))[0].h);
  };
  const buka = async (u: Pengguna, o: string, jenis: string, alasan: string | null = 'verifikasi berkas pajak') => {
    const r = (await sebagai(db.url, u, (q) => q('select * from buka_sensitif($1,$2,$3)', [o, jenis, alasan])))[0];
    return r?.isi ? br.buka(u.tenant, o, 'SENSITIF', jenis, r.kunci_id, r.isi) : r?.hasil;
  };
  const jejak = async (o: string) => baris(`select rincian from audit.log_akses_baca where kunci->>'orang_id'=$1 order by id`, [o]);

  it('AC8: tersimpan sebagai ciphertext, tampil 2 digit, buka menambah satu log', async () => {
    const o = (await A.orang('Rahasia', false)).orang;
    expect(await tulis(o, 'NIK_KTP', '3201 2345 6789 0104')).toBe('OK');
    const [x] = await baris('select * from orang_sensitif where orang_id=$1', [o]);
    expect(Buffer.from(x.isi).includes(Buffer.from(NIK))).toBe(false);
    expect(JSON.stringify(x)).not.toContain('320123');
    const [s] = await hrd((q) => q('select * from sensitif_tersamar($1)', [o]));
    expect(samarkan('NIK_KTP', s.akhir2)).toBe('**************04');
    const n = (await jejak(o)).length;
    expect(await buka(A.hrdO, o, 'NIK_KTP')).toBe(NIK);
    expect((await jejak(o)).length).toBe(n + 1);
    expect(JSON.stringify(await baris('select * from audit.log where tenant_id=$1', [A.t]))).not.toMatch(/3201234567890104|"akhir2"|"indeks"/);
  });
  it('AC22: atasan, HRD tanpa peran eksplisit, aal1, tenant lain, dan tanpa alasan ditolak; diri sendiri boleh', async () => {
    const o = A.staf.orang;
    await tulis(o, 'AGAMA', 'Rahasia Sekali');
    expect(await kode(buka(A.mgr, o, 'AGAMA'))).toBe('42501');
    expect(await kode(buka(A.hrdO, o, 'AGAMA', 'x'))).toBe('23514');
    expect(await kode(buka(B.hrdO, o, 'AGAMA'))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select * from buka_sensitif($1,'AGAMA','alasan yang panjang')`, [o]), 'aal1'))).toBe('42501');
    expect(await buka(A.staf, o, 'AGAMA', null)).toBe('Rahasia Sekali');
    expect(await kode(tulis(A.hrdO.orang, 'AGAMA', 'diri sendiri'))).toBe('42501');
    expect(await sebagai(db.url, A.mgr, (q) => q('select * from sensitif_tersamar($1)', [o]))).toEqual([]);
  });
  it('duplikat NIK terdeteksi tanpa galat dan pencariannya tercatat; tenant lain tidak terpengaruh', async () => {
    const o = (await A.orang('Kembar', false)).orang, nb = (await B.orang('Kembar B', false)).orang;
    expect(await tulis(o, 'NIK_KTP', NIK)).toBe('DUPLIKAT');
    expect(await jejak(o)).toHaveLength(1);
    await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [B.t, B.kHrd]);
    expect(await tulis(nb, 'NIK_KTP', NIK, B.hrdO)).toBe('OK');
    expect((await br.indeks(A.t, 'NIK_KTP', NIK)).equals(await br.indeks(B.t, 'NIK_KTP', NIK))).toBe(false);
  });
  it('ciphertext tidak bisa dipindah ke orang, kolom, atau tenant lain, dan tidak bisa diubah', async () => {
    const a = randomUUID(), b = randomUUID(), k = await br.kunci(A.t, a, 'SENSITIF', 'NIK_KTP', NIK);
    expect(await br.buka(A.t, a, 'SENSITIF', 'NIK_KTP', k.kunciId, k.isi)).toBe(NIK);
    for (const x of [[A.t, b, 'NIK_KTP'], [B.t, a, 'NIK_KTP'], [A.t, a, 'NPWP']] as const) await expect(br.buka(x[0], x[1], 'SENSITIF', x[2], k.kunciId, k.isi)).rejects.toThrow();
    const rusak = Buffer.from(k.isi); rusak[rusak.length - 1]! ^= 1;
    await expect(br.buka(A.t, a, 'SENSITIF', 'NIK_KTP', k.kunciId, rusak)).rejects.toThrow();
    await expect(brankas(pool, kmsLokal(berkas + '-lain')).buka(A.t, a, 'SENSITIF', 'NIK_KTP', k.kunciId, k.isi)).rejects.toThrow();
  });
  it('dua penulis pertama bersamaan memakai kunci yang sama', async () => {
    const o = randomUUID(), h = await Promise.all(Array.from({ length: 8 }, () => br.kunci(A.t, o, 'SENSITIF', 'AGAMA', 'x')));
    expect(new Set(h.map((x) => x.kunciId)).size).toBe(1);
  });
  it('AC41/45: kunci SENSITIF dimusnahkan, cadangan basis data tetap tak terbaca; tujuan lain utuh; GAJI ditolak', async () => {
    const o = (await A.orang('Hapus', false)).orang;
    await tulis(o, 'REKENING', '1234567890');
    const g = await br.kunci(A.t, o, 'KINERJA', 'nilai', 'baik');
    await br.musnahkan(A.t, o, 'SENSITIF');
    await db.c.query(`select catat_penghapusan($1,$2,'SENSITIF','Permintaan subjek data 12')`, [A.t, o]);
    await expect(buka(A.hrdO, o, 'REKENING')).rejects.toBeInstanceOf(KunciMusnah);
    expect(await br.buka(A.t, o, 'KINERJA', 'nilai', g.kunciId, g.isi)).toBe('baik');
    await expect(br.musnahkan(A.t, o, 'GAJI')).rejects.toThrow();
    expect((await baris('select indeks, akhir2 from orang_sensitif where orang_id=$1', [o]))[0]).toEqual({ indeks: null, akhir2: null });
    expect(await kode(db.c.query('delete from daftar_penghapusan'))).toBe('23001');
  });
  it('batas laju: permintaan ke-61 ditolak, tetap tercatat, paralel tidak lolos', async () => {
    const u = await A.orang('Penelusur'), k = await A.kursi('TELUSUR', A.hrd, A.kHrd);
    await A.lantik(k, u.orang);
    await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [A.t, k]);
    await masuk(db.url, u, 'a-karyawan', k);
    for (let i = 0; i < 59; i++) await buka(u, A.staf.orang, 'AGAMA');
    // permintaan ke-60 menahan transaksinya; yang ke-61 harus menunggu dan melihat hitungan terbaru
    const panggil = (tahan: number) => sebagai(db.url, u, async (q) => {
      const r = (await q(`select hasil from buka_sensitif($1,'AGAMA','verifikasi berkas pajak')`, [A.staf.orang]))[0].hasil;
      await new Promise((r2) => setTimeout(r2, tahan));
      return r;
    });
    const satu = panggil(1500);
    await new Promise((r) => setTimeout(r, 700));
    expect(await Promise.all([satu, panggil(0)])).toEqual(['OK', 'BATAS_LAJU']);
    expect((await baris(`select count(*)::int n from audit.log_akses_baca where akun_id=$1`, [u.akun]))[0].n).toBe(61);
  });
  it('pengusul yang juga memegang fitur penyetuju tetap ditolak', async () => {
    await db.c.query(`insert into penugasan_peran values ($1,$2,'ADMIN_HRD')`, [A.t, A.kDir]);
    const { r, isi } = await pekerja('Rangkap hak');
    const u = await simpan({ ...isi, hubungan_kerja_id: r.hubungan_kerja_id, jenis_dasar: 'PKWTT', template_versi_id: tpl.PKWTT, berlaku: plus(2), paket: await isiTemplate(tpl.PKWTT!, hari), bukti: 'SK-009/2026' }, false, randomUUID(), A.dir);
    expect(await kode(sebagai(db.url, A.dir, (q) => q('select putus_usulan_hubungan($1,true)', [u.usulan_id])))).toBe('42501');
    await db.c.query(`delete from penugasan_peran where kursi_id=$1`, [A.kDir]);
  });
  it('format', () => {
    for (const [j, v] of [['NIK_KTP', '123'], ['NPWP', '12'], ['STATUS_PTKP', 'K/9'], ['REKENING', 'abc'], ['AGAMA', ' ']] as const) expect(() => periksa(j, v), j).toThrow();
    expect(periksa('NPWP', '01.234.567.8-901.000')).toBe('012345678901000');
    expect(periksa('STATUS_PTKP', 'K/I/1')).toBe('K/I/1');
    expect(inject('port')).toBeTypeOf('number');
  });
});

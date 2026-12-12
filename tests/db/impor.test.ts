import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { baca, KOLOM, periksaZip, templat, type BarisImpor } from '@/lib/impor';
import { brankas, kmsLokal, type Brankas } from '@/lib/kunci';
import { JENIS } from '@/lib/samar';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh, hari: string, pool: pg.Pool, br: Brankas;
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const ref = { entitas: ['PT Contoh'], jenis: ['Karyawan Tetap (PKWTT)'], template: ['BAWAAN_PKWTT'], kursi: [] };
const susun = (o: Record<string, string>) => KOLOM.map((c) => o[c.judul] ?? '');
const berkas = (rows: Record<string, string>[]) => Buffer.from(templat(ref, rows.map(susun)));
const dasar = (i: number, lain: Record<string, string> = {}): Record<string, string> => ({ 'NIK Karyawan': 'IMP' + i, Nama: 'Orang Impor ' + i, Perusahaan: 'PT Contoh', 'Jenis Hubungan Kerja': 'Karyawan Tetap (PKWTT)', 'Mulai Bekerja': hari, ...lain });
async function kirim(r: BarisImpor[], kering = false, alasan: object = {}, u: Pengguna = A.hrdO, aal?: string) {
  const id = r.map(() => randomUUID()), punya = r.map((x, i) => [x, id[i]!] as const).filter(([x]) => x.sensitif.length);
  const segel = punya.length ? await br.kunciMassal(u.tenant, 'SENSITIF', punya.map(([, o]) => o)) : null;
  const isi = await Promise.all(r.map(async (x, i) => ({ ...x, orang_id: id[i], sensitif: await Promise.all(x.sensitif.map(async (s) => {
    const c = segel!(id[i]!, s.jenis, s.nilai);
    return { jenis: s.jenis, isi: c.isi.toString('base64'), kunci_id: c.kunciId, akhir2: JENIS[s.jenis].samar ? s.nilai.slice(-2) : null, indeks: s.jenis === 'NIK_KTP' || s.jenis === 'NPWP' ? (await br.indeks(u.tenant, s.jenis, s.nilai)).toString('base64') : null };
  })) })));
  return sebagai(db.url, u, async (q) => (await q('select impor_karyawan($1,$2,$3,$4,$5) h', [createHash('sha256').update(JSON.stringify(r)).digest('hex'), 'uji.xlsx', JSON.stringify(isi), JSON.stringify(alasan), kering]))[0].h, aal);
}
beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-impor'); B = await tenantContoh(db.c, 'b-impor');
  for (const X of [A, B]) { await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [X.t, X.kHrd]); await X.beri(X.kHrd, 'IMPOR.JALANKAN', 'JALANKAN'); }
  await masuk(db.url, A.hrdO, 'a-impor', A.kHrd); await masuk(db.url, B.hrdO, 'b-impor', B.kHrd); await masuk(db.url, A.mgr, 'a-impor', A.kMgr);
  hari = (await baris('select hari_entitas($1,$2)::text h', [A.t, A.e]))[0].h;
  const k = new pg.Client(db.url.replace(db.nama, 'postgres'));
  await k.connect(); await k.query(`create database ${db.nama}_kunci`); await k.end();
  pool = new pg.Pool({ connectionString: db.url + '_kunci', max: 4 });
  br = brankas(pool, kmsLokal(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hr-kunci-')), 'induk')));
});
afterAll(async () => { await pool?.end(); await db?.c.end(); });

describe('berkas Excel', () => {
  it('templat bisa dibaca kembali; baris kosong dilewati; nomor baris sesuai Excel', async () => {
    const r = await baca(berkas([dasar(1, { 'Tanggal Lahir': '31/12/1990', TKA: 'Tidak', 'NIK KTP': '3201234567890104', 'Durasi (bulan)': '6', Alamat: 'Jl. <A> & "B"' }), {}, dasar(2)]));
    expect(r.galat).toEqual([]);
    expect(r.baris.map((x) => x.baris)).toEqual([2, 4]);
    expect(r.baris[0]).toMatchObject({ nik: 'IMP1', mulai: hari, paket: { durasi_bulan: 6 }, profil: { tanggal_lahir: '1990-12-31', tka: false, alamat: 'Jl. <A> & "B"' }, sensitif: [{ jenis: 'NIK_KTP', nilai: '3201234567890104' }] });
  });
  it('galat format menunjuk baris dan kolom', async () => {
    const r = await baca(berkas([dasar(1), dasar(2, { 'Mulai Bekerja': '2026-02-30' }), dasar(3, { Nama: '', 'NIK KTP': '12', Status: 'PENSIUN', 'Durasi (bulan)': '1,5' })]));
    expect(r.baris).toHaveLength(1);
    expect(r.galat.map((g) => g.baris)).toEqual([3, 4]);
    for (const x of ['Nama wajib', 'NIK KTP harus 16', 'Status tidak dikenal', 'Durasi']) expect(r.galat[1]!.pesan).toContain(x);
  });
  it('NIK KTP bertipe angka ditolak karena Excel membulatkannya', async () => {
    const z = unzipSync(berkas([dasar(1, { 'NIK KTP': '3201234567890104' })])), p = 'xl/worksheets/sheet1.xml';
    z[p] = new TextEncoder().encode(new TextDecoder().decode(z[p]).replace(/<c r="(\w+)" t="inlineStr" s="2"><is><t xml:space="preserve">3201234567890104<\/t><\/is><\/c>/, '<c r="$1"><v>3201234567890100</v></c>'));
    expect((await baca(Buffer.from(zipSync(z)))).galat[0]!.pesan).toContain('ketik ulang sebagai teks');
  });
  it('judul diubah, templat lama, bukan xlsx, dan bom zip ditolak', async () => {
    const ubah = (p: string, a: string, b: string) => { const z = unzipSync(berkas([dasar(1)])); z[p] = new TextEncoder().encode(new TextDecoder().decode(z[p]).replace(a, b)); return Buffer.from(zipSync(z)); };
    await expect(baca(ubah('xl/worksheets/sheet1.xml', 'Kode Kursi', 'Kursi'))).rejects.toThrow('Judul');
    await expect(baca(ubah('xl/worksheets/sheet2.xml', 'HR-IMPOR-KARYAWAN-1', 'HR-IMPOR-KARYAWAN-0'))).rejects.toThrow('Versi');
    await expect(baca(Buffer.from('PK bukan excel'))).rejects.toThrow('sah');
    await expect(baca(Buffer.alloc(0))).rejects.toThrow('sah');
    const bom = Buffer.from(zipSync({ 'a.xml': new Uint8Array(160 * 1024 * 1024) }, { level: 9 }));
    expect(bom.length).toBeLessThan(5 * 1024 * 1024);
    expect(() => periksaZip(bom)).toThrow('terlalu besar');
  });
});

describe('impor ke basis data (F5.4)', () => {
  it('pratinjau tidak menyimpan apa pun; impor menyimpan orang, hubungan kerja, profil, dan data sensitif', async () => {
    const { baris: r } = await baca(berkas([dasar(10, { 'NIK KTP': '3201234567890110', 'Tanggal Lahir': '1990-01-01' }), dasar(11, { 'Kode Template': 'BAWAAN_PKWT_WAKTU', 'Jenis Hubungan Kerja': '', 'Durasi (bulan)': '6' })]));
    expect(await kirim(r, true)).toMatchObject({ tersimpan: false, jumlah: 2, galat: [], butuh_alasan: [] });
    expect(await baris(`select 1 from orang where nik_karyawan like 'IMP1%'`)).toHaveLength(0);
    expect(await kirim(r)).toMatchObject({ tersimpan: true });
    const x = await baris(`select o.nik_karyawan n, v.jenis_dasar j, v.manual, v.paket->>'durasi_bulan' d, v.paket->>'tanggal_selesai' s, p.tanggal_lahir::text l, e.akhir2 from orang o join hubungan_kerja_versi v using (orang_id) left join orang_profil p using (orang_id) left join orang_sensitif e using (orang_id) where o.nik_karyawan like 'IMP1%' order by 1`);
    expect(x.map((y) => [y.n, y.j, y.akhir2])).toEqual([['IMP10', 'PKWTT', '10'], ['IMP11', 'PKWT_WAKTU', null]]);
    expect(x[1]).toMatchObject({ manual: ['durasi_bulan'], d: '6' });
    expect(x[1].s > hari).toBe(true);
    const s = (await baris(`select e.*, o.orang_id from orang_sensitif e join orang o using (orang_id) where o.nik_karyawan='IMP10'`))[0];
    expect(await br.buka(A.t, s.orang_id, 'SENSITIF', 'NIK_KTP', s.kunci_id, s.isi)).toBe('3201234567890110');
    expect(await kode(kirim(r))).toBe('23514'); // berkas yang sama
  });
  it('semua atau tidak sama sekali: galat per baris dilaporkan lengkap', async () => {
    const { baris: r } = await baca(berkas([
      dasar(20), dasar(20), dasar(21, { Perusahaan: 'PT Lain' }), dasar(22, { 'Kode Template': 'TAK_ADA' }), dasar(23, { 'Kode Kursi': 'TAK' }),
      dasar(24, { 'NIK KTP': '3201234567890110' }), dasar(25, { 'Kode Kursi': 'HRD' }), dasar(26)]));
    const h = await kirim(r);
    expect(h.tersimpan).toBe(false);
    expect(h.galat.map((g: any) => g.baris)).toEqual([3, 4, 5, 6, 7, 8]);
    expect(h.galat.map((g: any) => g.pesan).join('|')).toMatch(/NIK karyawan sudah dipakai\|perusahaan "PT Lain" tidak dikenal\|kode template "TAK_ADA" tidak dikenal\|kode kursi "TAK" tidak dikenal\|NIK KTP atau NPWP sudah tercatat pada orang lain\|/);
    expect(await baris(`select 1 from orang where nik_karyawan like 'IMP2%'`)).toHaveLength(0);
    expect(await baris(`select 1 from batch_impor where jumlah = 8`)).toHaveLength(0);
  });
  it('peringatan aturan: alasan sekali per batch, tercatat per orang', async () => {
    const { baris: r } = await baca(berkas([dasar(30, { 'Mulai Bekerja': '2026-11-02' }), dasar(31, { 'Mulai Bekerja': '2026-11-03' })]));
    const h = await kirim(r);
    expect(h).toMatchObject({ tersimpan: false, galat: [], butuh_alasan: ['BACKDATE'] });
    expect(h.pelanggaran[0]).toMatchObject({ kode: 'BACKDATE', jumlah: 2 });
    expect((await kirim(r, false, { BACKDATE: { kategori: 'DATA_LAMA', teks: 'Migrasi data dari sistem lama' } })).tersimpan).toBe(true);
    expect(await baris(`select count(*)::int n, count(distinct orang_id)::int o from pengecualian_kepatuhan where kode_aturan='BACKDATE'`)).toEqual([{ n: 2, o: 2 }]);
  });
  it('kursi: Lantik ikut dengan Berita Acara; kuota dan kursi terisi ditolak per baris', async () => {
    await A.kursi('IMPK', A.toko, A.kMgr);
    const { baris: r } = await baca(berkas([dasar(40, { 'Kode Kursi': 'IMPK' })]));
    expect((await kirim(r)).tersimpan).toBe(true);
    expect(await baris(`select b.aksi from berita_acara b join orang o using (orang_id) where o.nik_karyawan='IMP40'`)).toEqual([{ aksi: 'LANTIK' }]);
    const { baris: r2 } = await baca(berkas([dasar(41, { 'Kode Kursi': 'IMPK' })]));
    expect((await kirim(r2)).galat).toMatchObject([{ baris: 2, pesan: 'kursi sudah terisi pada tanggal itu' }]);
  });
  it('hak: tanpa fitur, aal1, tenant lain, dan data sensitif tanpa peran ditolak', async () => {
    const { baris: r } = await baca(berkas([dasar(50, { 'NIK KTP': '3201234567890150' })]));
    expect(await kode(kirim(r, true, {}, A.mgr))).toBe('42501');
    expect(await kode(kirim(r, true, {}, A.hrdO, 'aal1'))).toBe('42501');
    expect(await kode(sebagai(db.url, A.mgr, (q) => q(`select catat_impor($1,1,true)`, ['0'.repeat(64)])))).toBe('42501');
    await db.c.query(`delete from penugasan_peran where kursi_id=$1 and peran='DATA_SENSITIF'`, [A.kHrd]);
    expect((await kirim(r)).galat[0].pesan).toContain('DATA_SENSITIF');
    await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [A.t, A.kHrd]);
    // orang_id milik tenant lain tidak bisa ditimpa, dan NIK yang sama di tenant lain sah
    expect((await kirim(r, false, {}, B.hrdO)).tersimpan).toBe(true);
    expect(await baris(`select tenant_id from orang where nik_karyawan='IMP50'`)).toEqual([{ tenant_id: B.t }]);
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('insert into batch_impor values (gen_random_uuid())')))).toBe('42501');
  });
  it('kolom paket liar dan baris berlebih ditolak', async () => {
    const { baris: [x] } = await baca(berkas([dasar(60)]));
    expect((await kirim([{ ...x!, paket: { gaji_pokok: 1 } }])).galat[0].pesan).toContain('tidak terdaftar');
    expect(await kode(kirim([]))).toBe('22023');
  });
  it('batas laju impor tercatat walau ditolak', async () => {
    const h: boolean[] = [];
    for (let i = 0; i < 22; i++) h.push((await sebagai(db.url, A.hrdO, (q) => q('select catat_impor($1,1,true) h', ['a'.repeat(64)])))[0].h);
    expect(h.filter(Boolean)).toHaveLength(20);
    expect((await baris(`select count(*)::int n from audit.log_akses_baca where tabel='batch_impor' and akun_id=$1`, [A.hrdO.akun]))[0].n).toBe(22);
  });
  it('AC11: 10.000 baris dengan 3 salah menunjuk tepat 3 baris, lalu 10.000 baris masuk', async () => {
    const rows = Array.from({ length: 10_000 }, (_, i) => dasar(100_000 + i, { 'NIK KTP': String(3300000000000000n + BigInt(i)), 'Tanggal Lahir': '1990-05-05' }));
    const salah = rows.map((r, i) => (i === 10 ? { ...r, Perusahaan: 'PT Hilang' } : i === 5000 ? { ...r, 'NIK KTP': rows[4]!['NIK KTP']! } : i === 9999 ? { ...r, 'NIK Karyawan': 'IMP100000' } : r));
    await db.c.query('analyze'); // keadaan terburuk: statistik mencatat tabel masih kecil
    const t0 = performance.now(), b1 = berkas(salah), p = await baca(b1), t1 = performance.now();
    const h = await kirim(p.baris), t2 = performance.now();
    expect(h.galat.map((g: any) => g.baris)).toEqual([12, 5002, 10001]);
    expect(await baris(`select 1 from orang where nik_karyawan like 'IMP1_____' limit 1`)).toHaveLength(0);
    const h2 = await kirim((await baca(berkas(rows))).baris), t3 = performance.now();
    expect(h2).toMatchObject({ tersimpan: true, jumlah: 10_000 });
    console.log(`berkas ${(b1.length / 1e6).toFixed(1)} MB; baca ${Math.round(t1 - t0)} ms; gagal ${Math.round(t2 - t1)} ms; berhasil ${Math.round(t3 - t2)} ms`);
    expect((await baris(`select count(*)::int n from hubungan_kerja h join orang o using (orang_id) where nik_karyawan like 'IMP1_____'`))[0].n).toBe(10_000);
  }, 1_500_000); // menguji kebenaran; kecepatan bergantung beban mesin
});

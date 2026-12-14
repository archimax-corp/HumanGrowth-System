import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bacaArchimax, daftarDivisi, susunKursi } from '@/lib/archimax';
import { alamatFotoSah, Batal, durasiBulan, imporArchimax, unduhFoto, type Atur } from '@/lib/impor-archimax';
import { brankas, kmsLokal, type Brankas } from '@/lib/kunci';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, hari: string, pool: pg.Pool, br: Brankas;
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const D1 = randomUUID(), D2 = randomUUID();
const orang = (i: number, lain: object = {}) => ({
  id: randomUUID(), agama: 'Islam', email: `o${i}@contoh.invalid`, phone: `0812000000${i}`, user_id: randomUUID(), foto_url: null, username: `9000${i}`, branch_id: null, full_name: `Orang Archimax ${i}`, hire_date: '2022-01-01', alamat_ktp: 'Jl. Uji 1', birth_date: '1995-02-03',
  company_id: 'c', created_at: 'x', updated_at: 'x', division_id: D1, inactive_at: null, jumlah_anak: 0, pph21_aktif: true, resign_date: null, google_email: `o${i}@contoh.invalid`, is_superuser: false, tempat_lahir: 'Cirebon', akun_nonaktif: false, bpjs_tk_aktif: true, employee_code: `9000${i}`,
  jenis_kelamin: 'Perempuan', jenis_kontrak: null, golongan_darah: 'O', golongan_grade: '-', nama_institusi: null, nama_panggilan: `O${i}`, position_title: `Staf ${i}`, alamat_domisili: 'Jl. Uji 2', employment_type: 'EMPLOYEE', inactive_reason: null, kewarganegaraan: 'Indonesia', pengalaman_kerja: null,
  employment_status: 'active', kontak_darurat_hp: null, status_perkawinan: 'Belum Menikah', jumlah_istri_suami: 0, kontak_darurat_nama: null, masa_kontrak_sampai: '2027-12-31', pendidikan_terakhir: 'SMA Sederajat', public_profile_slug: null, bpjs_kesehatan_aktif: true, delegasi_kelola_akun: false, direct_supervisor_id: null as string | null,
  fingerprint_device_id: null, previous_employee_code: null, is_hidden_system_account: false, direct_supervisor_division_id: null, direct_supervisor_position_id: null, ...lain,
});
const berkas = (b: object[], lain: object = {}) => Buffer.from(JSON.stringify({ sumber: 'archimax-uji', tabel: 'employees', diekspor_pada: '2026-12-12T00:00:00Z', jumlah: b.length, kolom: [], baris: b, ...lain }));
const ALASAN = { kategori: 'DATA_LAMA', teks: 'Pindah data dari Archimax, kontrak lama' };
async function jalan(b: Buffer, nyata: boolean, atur: Partial<Atur> = {}, u = A.hrdO) {
  let kunci: string[] = [];
  const h = await sebagai(db.url, u, (q) => imporArchimax(q as any, bacaArchimax(b, hari), { entitas: null, divisi: {}, jenis: {}, beda: [], alasan: {}, ...atur }, { sidik: createHash('sha256').update(b).digest('hex'), berkas: 'uji.json', brankas: nyata ? br : null, kunciBaru: (id) => { kunci = id; } }))
    .catch((e) => { if (e instanceof Batal) return e.hasil; throw e; });
  return { h, kunci };
}
beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-json');
  await db.c.query(`insert into penugasan_peran values ($1,$2,'DATA_SENSITIF')`, [A.t, A.kHrd]); await A.beri(A.kHrd, 'IMPOR.JALANKAN', 'JALANKAN');
  await masuk(db.url, A.hrdO, 'a-json', A.kHrd); await masuk(db.url, A.mgr, 'a-json', A.kMgr);
  hari = (await baris('select hari_entitas($1,$2)::text h', [A.t, A.e]))[0].h;
  const k = new pg.Client(db.url.replace(db.nama, 'postgres'));
  await k.connect(); await k.query(`create database ${db.nama}_kunci`); await k.end();
  pool = new pg.Pool({ connectionString: db.url + '_kunci', max: 4 });
  br = brankas(pool, kmsLokal(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hr-kunci-')), 'induk')));
});
afterAll(async () => { await pool?.end(); await db?.c.end(); });

describe('membaca berkas', () => {
  it('berkas asing, terpotong, dan rusak ditolak', () => {
    for (const [b, p] of [[Buffer.from('{'), 'JSON'], [berkas([orang(1)], { tabel: 'lain' }), 'Bukan cadangan'], [berkas([orang(1)], { jumlah: 9 }), 'terpotong'], [berkas([]), 'tidak berisi']] as const) expect(() => bacaArchimax(b, hari)).toThrow(p);
  });
  it('baris salah disebut semua; tanda kosong tidak dianggap isi', () => {
    const r = bacaArchimax(berkas([orang(1), orang(2, { employee_code: '90001' }), orang(3, { hire_date: '2026-02-30' }), orang(4, { full_name: ' ' }), orang(5, { golongan_darah: 'Tidak Tahu', kontak_darurat_nama: '081234567890', kolom_baru: 1 })]), hari);
    expect(r.galat.map((g) => [g.baris, g.pesan])).toEqual([[2, 'NIK karyawan ganda'], [3, 'tanggal mulai bekerja tidak sah'], [4, 'nama kosong']]);
    const o5 = r.orang.find((o) => o.baris === 5)!;
    expect(o5.profil).toMatchObject({ kontak_darurat_hp: '081234567890' });
    expect(o5.profil).not.toHaveProperty('golongan');
    expect(o5.sensitif.map((s) => s.jenis)).toEqual(['AGAMA', 'DATA_ASAL']);
    expect(r.catatan.join()).toContain('Kolom baru');
  });
  it('kursi: atasan lebih dulu, jabatan sama digabung jadi kuota, lingkaran ditolak', () => {
    const a = orang(1), b = orang(2, { position_title: 'Sales', direct_supervisor_id: a.id }), c = orang(3, { position_title: 'Sales', direct_supervisor_id: a.id });
    const k = susunKursi(bacaArchimax(berkas([c, b, a]), hari).orang, new Set(), new Set(['sales']));
    expect(k.map((x) => [x.kode, x.orang.length])).toEqual([['STAF-1', 1], ['SALES-2', 2]]);
    expect(() => susunKursi(bacaArchimax(berkas([{ ...a, direct_supervisor_id: b.id }, b]), hari).orang, new Set(), new Set())).toThrow('melingkar');
    expect(daftarDivisi(bacaArchimax(berkas([orang(6, { position_title: 'HOD Sales' }), orang(7, { division_id: D2, position_title: 'Direktur Utama' })]), hari).orang).map((d) => d.saran).sort()).toEqual(['Direksi', 'Sales']);
  });
  it('durasi hanya bila tepat bulan', () => { expect(durasiBulan('2022-01-01', '2027-12-31')).toBe(72); expect(durasiBulan('2022-01-01', '2027-12-30')).toBeNull(); });
});

describe('foto', () => {
  const sah = 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/foto/a.png';
  it('hanya penyimpanan publik Supabase yang dihubungi', () => {
    expect(alamatFotoSah(sah)).toBe(true);
    for (const x of ['http://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/a', 'https://127.0.0.1/storage/v1/object/public/a', 'https://abcdefghijklmnopqrst.supabase.co.jahat.com/storage/v1/object/public/a', 'https://x@abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/a', 'https://abcdefghijklmnopqrst.supabase.co/rest/v1/a', 'https://abcdefghijklmnopqrst.supabase.co:8443/storage/v1/object/public/a']) expect(alamatFotoSah(x)).toBe(false);
  });
  it('isi diperiksa dari byte-nya, bukan dari nama', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
    expect(await unduhFoto(sah, async () => new Response(png))).toMatchObject({ tipe: 'image/png' });
    expect(await unduhFoto(sah, async () => new Response('<svg onload=alert(1)>'))).toHaveProperty('gagal');
    expect(await unduhFoto(sah, async () => new Response(new Uint8Array(4 * 1024 * 1024 + 1)))).toEqual({ gagal: 'foto lebih dari 4 MB' });
  });
});

describe('impor ke basis data', () => {
  const bos = orang(10, { position_title: 'HOD Sales', masa_kontrak_sampai: null, foto_url: 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/foto/a.png' }), s1 = orang(11, { position_title: 'Sales', direct_supervisor_id: bos.id }), s2 = orang(12, { position_title: 'Sales', direct_supervisor_id: bos.id });
  const keluar = orang(13, { employment_status: 'inactive', inactive_at: '2025-01-01T00:00:00Z' }), maya = orang(14, { full_name: 'maya  manajer', position_title: 'Manajer Toko', division_id: D2 }), hani = orang(15, { full_name: 'Hani HRD', employee_code: 'K2', position_title: 'HRD', division_id: D2, direct_supervisor_id: bos.id });
  const f = berkas([s1, s2, bos, keluar, maya, hani]);
  it('pratinjau lengkap tanpa menyimpan apa pun, lalu alasan diminta sekali', async () => {
    const { h } = await jalan(f, false);
    expect(h).toMatchObject({ tersimpan: false, jumlah: 6, baru: 4, galat: [], unit: 1, kursi: 2, foto: 1, butuh_alasan: ['BACKDATE'] });
    expect(h.cocok.map((c) => [c.namaLama, c.dasar, c.sendiri])).toEqual([['Maya Manajer', 'NAMA', false], ['Hani HRD', 'NIK', true]]);
    expect(h.pelanggaran.find((p) => p.kode === 'BACKDATE')!.jumlah).toBe(4);
    expect(await baris(`select 1 from orang where nik_karyawan like '9000%'`)).toEqual([]);
    expect(await baris(`select 1 from unit_organisasi_versi where nama = 'Sales'`)).toEqual([]);
    const g = await jalan(f, true); // tanpa alasan: batal dan kuncinya bisa dibuang
    expect(g.h.tersimpan).toBe(false); expect(g.kunci).toHaveLength(4);
    await br.buang(A.t, g.kunci);
  });
  it('semua masuk dalam satu transaksi: profil, kontrak, kursi berkuota, garis atasan, data sensitif, dan baris asli utuh', async () => {
    const { h } = await jalan(f, true, { alasan: { BACKDATE: ALASAN }, divisi: { [D1]: 'Penjualan' } });
    expect(h).toMatchObject({ tersimpan: true, baru: 4, unit: 1, kursi: 2 });
    const x = await baris(`select o.orang_id, o.nik_karyawan n, o.email_kerja, v.jenis_dasar j, v.status s, v.paket->>'tanggal_selesai' t, v.paket->>'durasi_bulan' d, h.mulai::text m, k.kode k, q.kuota, (select kode from kursi where kursi_id=q.kursi_atasan_id) a, u.nama u, p.tempat_lahir, p.status_perkawinan, p.alamat_domisili
      from orang o left join hubungan_kerja_versi v using (orang_id) left join hubungan_kerja h using (hubungan_kerja_id) left join masa_jabatan_versi m on m.orang_id=o.orang_id left join kursi k using (kursi_id) left join kursi_versi q using (kursi_id) left join unit_organisasi_versi u using (unit_id) join orang_profil p on p.orang_id=o.orang_id where o.nik_karyawan like '9000%' order by 2`);
    expect(x.map((y) => [y.n, y.j, y.t, y.d, y.m, y.k, y.kuota, y.a, y.u])).toEqual([
      ['900010', 'PKWTT', null, null, '2022-01-01', 'HOD-SALES', 1, null, 'Penjualan'],
      ['900011', 'PKWT_WAKTU', '2027-12-31', '72', '2022-01-01', 'SALES', 2, 'HOD-SALES', 'Penjualan'],
      ['900012', 'PKWT_WAKTU', '2027-12-31', '72', '2022-01-01', 'SALES', 2, 'HOD-SALES', 'Penjualan'],
      ['900013', null, null, null, null, null, null, null, null]]);
    expect(x[0]).toMatchObject({ tempat_lahir: 'Cirebon', status_perkawinan: 'BELUM_MENIKAH', alamat_domisili: 'Jl. Uji 2', email_kerja: 'o10@contoh.invalid' });
    for (const [i, asli] of [[x[0].orang_id, bos], [A.mgr.orang, maya]] as const) {
      const s = (await baris(`select * from orang_sensitif where orang_id=$1 and jenis='DATA_ASAL'`, [i]))[0];
      expect(JSON.parse(await br.buka(A.t, i, 'SENSITIF', 'DATA_ASAL', s.kunci_id, s.isi))).toEqual(asli); // seluruh 54 kolom
    }
    expect(await baris(`select url_asal from orang_foto where orang_id=$1`, [x[0].orang_id])).toHaveLength(1);
  });
  it('orang yang sudah ada dilengkapi, tidak ditimpa, dan kursinya tetap; data sendiri hanya bagian kosong', async () => {
    expect(await baris(`select o.nama, o.nik_karyawan n, p.tempat_lahir t, (select jenis_dasar from hubungan_kerja_versi v where v.orang_id=o.orang_id) j, (select count(*)::int from masa_jabatan_versi m where m.orang_id=o.orang_id) k, (select count(*)::int from orang_sensitif s where s.orang_id=o.orang_id) s from orang o join orang_profil p using (orang_id) where o.orang_id = any($1) order by 1`, [[A.mgr.orang, A.hrdO.orang]]))
      .toEqual([{ nama: 'Hani HRD', n: 'K2', t: 'Cirebon', j: null, k: 1, s: 0 }, { nama: 'Maya Manajer', n: 'K3', t: 'Cirebon', j: 'PKWT_WAKTU', k: 1, s: 3 }]);
  });
  it('berkas yang sama diulang: tidak ada orang, unit, atau kursi ganda', async () => {
    const { h } = await jalan(f, true, { alasan: { BACKDATE: ALASAN } });
    expect(h).toMatchObject({ tersimpan: true, baru: 0, unit: 0, kursi: 0 });
    expect(h.cocok).toHaveLength(6);
    expect(await baris(`select count(*)::int n from orang where nik_karyawan like '9000%'`)).toEqual([{ n: 4 }]);
  });
  it('foto: antre, tersimpan, dan hanya terbaca HRD, atasan, dan pemiliknya', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
    const [m] = await sebagai(db.url, A.hrdO, (q) => q(`select * from foto_menunggu(8)`)) as any[];
    await sebagai(db.url, A.hrdO, (q) => q(`select simpan_foto($1,$2,'image/png',null)`, [m.orang_id, png]));
    expect(await sebagai(db.url, A.hrdO, (q) => q(`select * from foto_menunggu(8)`))).toEqual([]);
    const lihat = (u: typeof A.hrdO) => sebagai(db.url, u, (q) => q(`select isi from orang_foto where orang_id=$1`, [m.orang_id])) as Promise<any[]>;
    expect((await lihat(A.hrdO))[0].isi).toEqual(png);
    expect(await lihat(A.staf)).toEqual([]);
  });
  it('isian audit tidak memuat data diri', async () => {
    const t = JSON.stringify(await baris(`select * from audit.log where tabel in ('orang_profil','orang_asal','orang_foto','orang_sensitif')`));
    expect(t).not.toContain('Cirebon'); expect(t).not.toContain('supabase.co');
  });
  it('tanpa hak ditolak, dan unit wajib akun dijelaskan', async () => {
    await expect(jalan(berkas([orang(20)]), false, {}, A.mgr)).rejects.toThrow('ADMIN_HRD');
    await expect(jalan(berkas([orang(21)]), false, { divisi: { [D1]: 'hrd' } })).rejects.toThrow('mewajibkan akun');
    expect(await kode(sebagai(db.url, A.mgr, (q) => q(`select lengkapi_orang($1,'{}','{}')`, [A.staf.orang])))).toBe('42501');
    expect(await kode(sebagai(db.url, A.staf, (q) => q(`select * from foto_menunggu(5)`)))).toBe('42501');
  });
});

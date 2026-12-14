import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buatAuth, sidikToken, tokenBaru, type Auth } from '@/lib/auth';
import { kmsLokal } from '@/lib/kunci';
import { cocokSandi, hashSandi, periksaSandi } from '@/lib/sandi';
import * as totp from '@/lib/totp';
import { pulihkanAkun, siapkanAdmin } from '../../scripts/admin.mjs';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, auth: Auth, pool: pg.Pool;
const S = 'kuda-biru-terbang-9', S2 = 'ombak-senja-kertas-4';
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const galat = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const login = (nama: string, sandi: string, kodeT = 'a-auth', ip = '10.0.0.1') => auth.masuk({ kode: kodeT, nama, sandi, ip, agen: 'uji' });
// Kode TOTP tiap langkah hanya sekali pakai; uji memundurkan langkah tersimpan supaya tidak menunggu 30 detik.
async function mfa(token: string, rahasia: Buffer) { await db.c.query('update auth_lokal.identitas set mfa_langkah = 0'); return auth.mfaPeriksa(token, totp.kode(rahasia, totp.langkah())); }
const dariBase32 = (s: string) => { const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bit = ''; for (const c of s) bit += a.indexOf(c).toString(2).padStart(5, '0'); return Buffer.from(bit.match(/.{8}/g)!.map((x) => parseInt(x, 2))); };
async function daftarMfa(token: string) { const r = await auth.mfaMulai(token, (await auth.lihat(token))!), b = dariBase32(r.rahasia); return { token: await mfa(token, b), rahasia: b }; }
async function akunBaru(nama: string, email = '') {
  const o = await A.orang(nama, false), t = tokenBaru();
  await sebagai(db.url, A.hrdO, (q) => q('select buat_akun($1,$2,$3)', [o.orang, email, sidikToken(t)]));
  return { orang: o.orang, t, nik: (await baris('select nik_karyawan n from orang where orang_id=$1', [o.orang]))[0].n as string };
}
async function klaim(token: string): Promise<{ u: Pengguna; aal: string }> { const s = (await auth.lihat(token))!; return { u: { orang: '', akun: '', auth: s.auth_user_id, sesi: s.session_id, tenant: A.t }, aal: s.aal }; }
async function kueri(token: string, s: string, p: unknown[] = []) { const k = await klaim(token); return sebagai(db.url, k.u, (q) => q(s, p), k.aal); }

beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-auth');
  await masuk(db.url, A.hrdO, 'a-auth', A.kHrd); await masuk(db.url, A.dir, 'a-auth', A.kDir); await masuk(db.url, A.mgr, 'a-auth', A.kMgr);
  pool = new pg.Pool({ connectionString: db.url, max: 12 });
  auth = buatAuth(pool, kmsLokal(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hr-auth-')), 'induk')));
});
afterAll(async () => { await pool?.end(); await db?.c.end(); });

describe('bahan', () => {
  it('scrypt: cocok, beda, hash kosong, sandi raksasa', async () => {
    const h = await hashSandi(S);
    expect(h).not.toContain(S); expect(await cocokSandi(S, h)).toBe(true); expect(await cocokSandi(S2, h)).toBe(false); expect(await cocokSandi(S, null)).toBe(false); expect(await cocokSandi('x'.repeat(201), h)).toBe(false);
    expect(await hashSandi(S)).not.toBe(h);
  });
  it('kebijakan sandi', () => {
    for (const x of ['Admin123', 'pendek', 'aaaaaaaaaaaa', 'password12', 'budi-kuat-sekali']) expect(periksaSandi(x, ['Budi']), x).not.toBeNull();
    expect(periksaSandi(S, ['Budi', 'K1'])).toBeNull();
  });
  it('TOTP cocok dengan vektor RFC 6238 dan menolak kode lama', () => {
    const r = Buffer.from('12345678901234567890');
    expect([59, 1111111109, 2000000000].map((t) => totp.kode(r, totp.langkah(t * 1000)))).toEqual(['287082', '081804', '279037']);
    expect(totp.base32(Buffer.from('foobar'))).toBe('MZXW6YTBOI');
    const k = totp.kode(r, 100);
    expect(totp.cocok(r, k, 0, 100 * 30000)).toBe(100); expect(totp.cocok(r, k, 100, 100 * 30000)).toBeNull(); expect(totp.cocok(r, k, 0, 103 * 30000)).toBeNull(); expect(totp.cocok(r, '12a456', 0)).toBeNull();
  });
});

describe('aktivasi dan login', () => {
  it('token sekali pakai; login dengan NIK dan email; pesan salah selalu sama', async () => {
    const x = await akunBaru('Ratna Puspita', 'ratna@contoh.test');
    expect(await auth.infoToken(x.t)).toMatchObject({ nama: 'Ratna Puspita', tenant_kode: 'a-auth' });
    expect(await galat(auth.aktivasi(x.t, 'ratna-puspita-99'))).toContain('tidak boleh memuat');
    await auth.aktivasi(x.t, S);
    expect(await galat(auth.aktivasi(x.t, S2))).toContain('tidak berlaku');
    const t = await login(x.nik, S);
    expect(await auth.lihat(t)).toMatchObject({ aal: 'aal1', jenis: 'TENANT', nama: 'Ratna Puspita', tenant_kode: 'a-auth', wajib_ganti: false });
    await login('RATNA@contoh.test', S);
    const pesan = new Set([await galat(login(x.nik, 'salah-sekali-1')), await galat(login('TIDAKADA', S)), await galat(login(x.nik, S, 'tenant-lain')), await galat(login(x.nik, S, ''))]);
    expect(pesan.size).toBe(1);
  });
  it('token tersimpan hanya sebagai hash; basis data dan audit tidak memuat sandi', async () => {
    const x = await akunBaru('Simpan');
    await auth.aktivasi(x.t, S);
    const t = await login(x.nik, S), isi = JSON.stringify([await baris('select * from auth_lokal.sesi'), await baris('select * from auth_lokal.identitas'), await baris('select * from auth_lokal.token_sekali'), await baris('select * from audit.log')]);
    for (const r of [S, t, x.t]) expect(isi).not.toContain(r);
  });
  it('AC35: lima salah mengunci; sandi benar tetap ditolak; email bukan jalan pintas; HRD bisa membuka', async () => {
    const x = await akunBaru('Kunci', 'kunci@contoh.test');
    await auth.aktivasi(x.t, S);
    for (let i = 0; i < 5; i++) await galat(login(x.nik, 'salah-' + i + '-sekali'));
    expect(await galat(login(x.nik, S))).not.toBe('OK');
    expect(await galat(login('kunci@contoh.test', S))).not.toBe('OK');
    expect(await kode(sebagai(db.url, A.mgr, (q) => q('select buka_kunci($1)', [x.orang])))).toBe('42501');
    await sebagai(db.url, A.hrdO, (q) => q('select buka_kunci($1)', [x.orang]));
    expect(await galat(login(x.nik, S))).toBe('OK');
  });
  it('tebakan paralel tidak melewati batas lima', async () => {
    const x = await akunBaru('Paralel');
    await auth.aktivasi(x.t, S);
    await Promise.all(Array.from({ length: 12 }, (_, i) => galat(login(x.nik, 'salah-paralel-' + i))));
    const [i] = await baris(`select gagal, kunci_sampai > now() k from auth_lokal.identitas join akun_identitas using (auth_user_id) join akun using (tenant_id, akun_id) where orang_id=$1`, [x.orang]);
    expect(i).toEqual({ gagal: 5, k: true });
  });
  it('batas per IP', async () => {
    for (let i = 0; i < 100; i++) await db.c.query(`insert into auth_lokal.upaya(ip) values ('10.9.9.9')`);
    expect(await galat(login('x', S, 'a-auth', '10.9.9.9'))).toContain('jaringan');
  });
  it('masuk yang berhasil tidak menghabiskan batas jaringan; yang gagal tetap dihitung', async () => {
    const x = await akunBaru('Kantor Ramai', 'ramai@contoh.test'), ip = '10.8.8.8', n = async () => (await baris('select count(*)::int n from auth_lokal.upaya where ip=$1', [ip]))[0].n;
    await auth.aktivasi(x.t, S);
    for (let i = 0; i < 3; i++) await login(x.nik, S, 'a-auth', ip);
    await auth.emailMulai('ramai@contoh.test', ip, true); await auth.emailMulai('ramai@contoh.test', ip, false);
    await auth.emailTerbukti({ email: 'ramai@contoh.test', kode: '', cara: 'EMAIL', ip, agen: 'uji' });
    expect(await n()).toBe(0);
    await galat(login(x.nik, 'salah-sekali-1', 'a-auth', ip));
    expect(await n()).toBe(1);
  });
  it('akun mantan karyawan ditutup sendiri; yang masih bekerja, masih berkursi, atau punya kontrak berikutnya tidak', async () => {
    const orang = await Promise.all(['Berhenti', 'Aktif', 'Berkursi', 'Kembali'].map((n) => A.orang(n, false))), t: string[] = [];
    for (const o of orang) { t.push(tokenBaru()); await sebagai(db.url, A.hrdO, (q) => q('select buat_akun($1,$2,$3)', [o.orang, '', sidikToken(t.at(-1)!)])); }
    await A.lantik(await A.kursi('BRKRS', A.toko, A.kMgr), orang[2]!.orang);
    const [{ e, h }] = await baris('select entitas_id e, hari_entitas(tenant_id, entitas_id)::text h from perusahaan where tenant_id=$1', [A.t]);
    const hub = async (o: string, status: string, rentang: string) => {
      const [{ i }] = await baris(`insert into hubungan_kerja (tenant_id, orang_id, entitas_id, mulai) values ($1,$2,$3,lower($4::daterange)) returning hubungan_kerja_id i`, [A.t, o, e, rentang]);
      await db.c.query(`insert into hubungan_kerja_versi (tenant_id, hubungan_kerja_id, orang_id, entitas_id, berlaku, jenis_dasar, status, alasan_berhenti, paket) values ($1,$2,$3,$4,$5,'PKWTT',$6,$7,'{}')`, [A.t, i, o, e, rentang, status, status === 'BERHENTI' ? 'RESIGN' : null]);
    };
    const [{ besok }] = await baris(`select ($1::date + 30)::text besok`, [h]);
    for (const i of [0, 2, 3]) await hub(orang[i]!.orang, 'BERHENTI', `[${h},)`);
    await hub(orang[1]!.orang, 'AKTIF', `[${h},)`); await hub(orang[3]!.orang, 'CALON', `[${besok},)`);
    await auth.aktivasi(t[0]!, S);
    const nik = (await baris('select nik_karyawan n from orang where orang_id=$1', [orang[0]!.orang]))[0].n, sesi = await login(nik, S);
    expect((await baris('select tutup_akun_berhenti() n'))[0].n).toBe(1);
    expect((await baris('select tutup_akun_berhenti() n'))[0].n).toBe(0);
    expect(await Promise.all(orang.map(async (o) => (await baris('select status s from akun where orang_id=$1', [o.orang]))[0].s))).toEqual(['NONAKTIF', 'AKTIF', 'AKTIF', 'AKTIF']);
    expect(await auth.lihat(sesi)).toBeNull();
    expect(await galat(login(nik, S))).not.toBe('OK');
  });
  it('email akun tidak tersalin ke log audit', async () => {
    await akunBaru('Samar', 'samar-audit@contoh.test');
    expect(JSON.stringify(await baris('select * from audit.log'))).not.toContain('samar-audit@');
  });
  it('sesi: keluar, menganggur 30 menit, batas 12 jam, akun dinonaktifkan', async () => {
    const x = await akunBaru('Sesi');
    await auth.aktivasi(x.t, S);
    const a = await login(x.nik, S), b = await login(x.nik, S), c = await login(x.nik, S), d = await login(x.nik, S);
    await auth.tutup(a); expect(await auth.lihat(a)).toBeNull();
    await db.c.query(`update auth_lokal.sesi set terakhir = now() - interval '31 minutes' where token_hash=$1`, [sidikToken(b)]); expect(await auth.lihat(b)).toBeNull();
    await db.c.query(`update auth_lokal.sesi set kedaluwarsa = now() where token_hash=$1`, [sidikToken(c)]); expect(await auth.lihat(c)).toBeNull();
    await kueri(d, `select masuk_tenant('a-auth')`);
    expect((await kueri(d, 'select tenant_saya() t'))[0].t).toBe(A.t);
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select ubah_status_akun($1,false,'pendek')`, [x.orang])))).toBe('23514');
    await sebagai(db.url, A.hrdO, (q) => q(`select ubah_status_akun($1,false,'Akun diduga dibobol')`, [x.orang]));
    expect(await auth.lihat(d)).toBeNull();
    expect(await galat(login(x.nik, S))).not.toBe('OK');
  });
  it('ganti sandi mencabut sesi lain dan merotasi token; reset HRD mencabut semua', async () => {
    const x = await akunBaru('Ganti');
    await auth.aktivasi(x.t, S);
    const a = await login(x.nik, S), b = await login(x.nik, S);
    expect(await galat(auth.gantiSandi(a, 'bukan-sandi-lama', S2, []))).toContain('lama salah');
    const a2 = await auth.gantiSandi(a, S, S2, []);
    expect([await auth.lihat(a), await auth.lihat(b), !!(await auth.lihat(a2))]).toEqual([null, null, true]);
    expect(await galat(login(x.nik, S))).not.toBe('OK');
    const t = tokenBaru();
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select reset_sandi($1,$2)', [A.hrdO.orang, sidikToken(t)])))).toBe('42501');
    await sebagai(db.url, A.hrdO, (q) => q('select reset_sandi($1,$2)', [x.orang, sidikToken(t)]));
    await auth.aktivasi(t, S);
    expect(await auth.lihat(a2)).toBeNull();
    expect((await baris(`select aksi from audit.log where tabel='auth' and sesudah->>'oleh'=$1 and aksi='RESET_SANDI'`, [A.hrdO.orang])).length).toBe(1);
  });
  it('token aktivasi kedaluwarsa, dan token lama mati saat yang baru terbit', async () => {
    const x = await akunBaru('Kedaluwarsa'), t = tokenBaru();
    await sebagai(db.url, A.hrdO, (q) => q('select reset_sandi($1,$2)', [x.orang, sidikToken(t)]));
    expect(await auth.infoToken(x.t)).toBeNull();
    await db.c.query('update auth_lokal.token_sekali set kedaluwarsa = now() where token_hash=$1', [sidikToken(t)]);
    expect(await galat(auth.aktivasi(t, S))).toContain('tidak berlaku');
  });
});

describe('masuk lewat email terbukti', () => {
  const bukti = (email: string, cara: 'GOOGLE' | 'EMAIL' | 'LUPA', kodeT = '') => auth.emailTerbukti({ email, kode: kodeT, cara, ip: '10.0.0.2', agen: 'uji' });
  it('lupa sandi: satu kata sandi baru untuk NIK dan email, yang lama mati, sesi lain keluar, Google tetap masuk', async () => {
    const x = await akunBaru('Lupa Satu', 'lupa1@contoh.test');
    await auth.aktivasi(x.t, S);
    const lama = await login(x.nik, S), g = await bukti('lupa1@contoh.test', 'GOOGLE');
    expect(await auth.lihat(g)).toMatchObject({ aal: 'aal1', nama: 'Lupa Satu' });
    const t = await bukti('LUPA1@contoh.test', 'LUPA');
    expect(await auth.lihat(t)).toBeNull(); // token ganti sandi bukan token sesi
    expect((await baris(`select kedaluwarsa < now() + interval '31 minutes' s from auth_lokal.token_sekali where token_hash=$1`, [sidikToken(t)]))[0].s).toBe(true);
    await auth.aktivasi(t, S2);
    expect([await auth.lihat(lama), await auth.lihat(g)]).toEqual([null, null]);
    expect(await galat(auth.aktivasi(t, S))).toContain('tidak berlaku');
    for (const n of [x.nik, 'lupa1@contoh.test']) { expect(await galat(login(n, S))).not.toBe('OK'); expect(await galat(login(n, S2))).toBe('OK'); }
    expect(await galat(bukti('lupa1@contoh.test', 'GOOGLE'))).toBe('OK');
  });
  it('MFA tetap diminta', async () => {
    const x = await akunBaru('Email Mfa', 'mfa1@contoh.test');
    await auth.aktivasi(x.t, S); await daftarMfa(await login(x.nik, S));
    const t = await bukti('mfa1@contoh.test', 'GOOGLE');
    await kueri(t, `select masuk_tenant('a-auth')`);
    expect((await kueri(t, 'select tenant_saya() t'))[0].t).toBeNull();
  });
  it('email tidak dikenal, akun nonaktif, dan email di dua perusahaan', async () => {
    const x = await akunBaru('Ganda', 'ganda@contoh.test');
    expect(await galat(bukti('asing@contoh.test', 'GOOGLE'))).toContain('belum terdaftar');
    const B = await tenantContoh(db.c, 'b-auth');
    await masuk(db.url, B.hrdO, 'b-auth', B.kHrd);
    const o = await B.orang('Ganda', false);
    await sebagai(db.url, B.hrdO, (q) => q('select buat_akun($1,$2,$3)', [o.orang, 'ganda@contoh.test', sidikToken(tokenBaru())]));
    expect(await galat(bukti('ganda@contoh.test', 'EMAIL'))).toContain('beberapa perusahaan');
    expect(await auth.lihat(await bukti('ganda@contoh.test', 'EMAIL', ' B-AUTH '))).toMatchObject({ tenant_kode: 'b-auth' });
    await sebagai(db.url, A.hrdO, (q) => q(`select ubah_status_akun($1,false,'Akun diduga dibobol')`, [x.orang]));
    expect(await galat(bukti('ganda@contoh.test', 'EMAIL', 'a-auth'))).toContain('belum terdaftar');
  });
  it('batas kirim 5 dan periksa 10 per jam, sama untuk email asing, juga saat paralel', async () => {
    expect(await auth.emailMulai('lupa1@contoh.test', '10.2.0.1', true)).toBe(true);
    for (const [kirim, maks] of [[true, 5], [false, 10]] as const) {
      const h = await Promise.all(Array.from({ length: 14 }, (_, i) => galat(auth.emailMulai('tebak@contoh.test', '10.2.1.' + i, kirim))));
      expect(h.filter((x) => x === 'OK')).toHaveLength(maks);
    }
  });
  it('HRD mengubah email: bukan miliknya sendiri, bukan oleh manajer, sesi lama putus, email lama mati', async () => {
    const x = await akunBaru('Ubah Email', 'salah@contoh.test');
    await auth.aktivasi(x.t, S);
    const t = await bukti('salah@contoh.test', 'EMAIL'), l = await bukti('salah@contoh.test', 'LUPA');
    const ubah = (u: Pengguna, orang: string) => kode(sebagai(db.url, u, (q) => q(`select ubah_email_akun($1,' Benar@Contoh.test ')`, [orang])));
    expect([await ubah(A.mgr, x.orang), await ubah(A.hrdO, A.hrdO.orang), await ubah(A.hrdO, x.orang)]).toEqual(['42501', '42501', 'OK']);
    expect([await auth.lihat(t), await auth.infoToken(l)]).toEqual([null, null]);
    expect(await galat(bukti('salah@contoh.test', 'EMAIL'))).toContain('belum terdaftar');
    expect(await galat(login('benar@contoh.test', S))).toBe('OK');
  });
});

describe('MFA (F6.2, AC35)', () => {
  it('daftar, token dirotasi, kode sekali pakai, akun ber-MFA buta di aal1', async () => {
    const x = await akunBaru('Mfa Satu');
    await auth.aktivasi(x.t, S);
    const a = await login(x.nik, S);
    const { token: b, rahasia } = await daftarMfa(a);
    expect(await auth.lihat(a)).toBeNull();
    expect(await auth.lihat(b)).toMatchObject({ aal: 'aal2', mfa_aktif: true });
    expect((await baris('select mfa_terdaftar m from akun where orang_id=$1', [x.orang]))[0].m).toBe(true);
    const c = await login(x.nik, S);
    await kueri(c, `select masuk_tenant('a-auth')`);
    expect((await kueri(c, 'select tenant_saya() t, (select count(*)::int from orang) n'))[0]).toEqual({ t: null, n: 0 });
    expect(await galat(auth.mfaMulai(c, (await auth.lihat(c))!))).not.toBe('OK'); // tidak bisa mengganti MFA dari aal1
    expect(await galat(auth.gantiSandi(c, S, S2, []))).not.toBe('OK');
    await db.c.query('update auth_lokal.identitas set mfa_langkah = 0');
    const k = totp.kode(rahasia, totp.langkah()), c2 = await auth.mfaPeriksa(c, k);
    expect(await galat(auth.mfaPeriksa(c2, k))).toContain('sudah dipakai');
    expect((await kueri(c2, 'select tenant_saya() t'))[0].t).toBe(A.t);
  });
  it('kode salah lima kali mengunci langkah MFA', async () => {
    const x = await akunBaru('Mfa Tebak');
    await auth.aktivasi(x.t, S);
    const { rahasia } = await daftarMfa(await login(x.nik, S));
    const t = await login(x.nik, S);
    for (let i = 0; i < 5; i++) await galat(auth.mfaPeriksa(t, '000000'));
    expect(await galat(mfa(t, rahasia))).toContain('Terlalu banyak');
  });
  it('rahasia MFA tersimpan terenkripsi', async () => {
    const x = await akunBaru('Mfa Rahasia');
    await auth.aktivasi(x.t, S);
    const { rahasia } = await daftarMfa(await login(x.nik, S));
    for (const r of await baris('select mfa_rahasia r from auth_lokal.identitas where mfa_rahasia is not null')) expect(Buffer.from(r.r).includes(rahasia)).toBe(false);
  });
  it('MFA opsional: peran berlaku tanpa MFA; sesudah dipasang, peran hilang sampai kodenya benar', async () => {
    const x = await akunBaru('Staf HRD Baru'), k = await A.kursi('HRDX', A.hrd, A.kHrd);
    await A.lantik(k, x.orang);
    await db.c.query(`insert into penugasan_peran values ($1,$2,'ADMIN_HRD')`, [A.t, k]);
    await auth.aktivasi(x.t, S);
    const a = await login(x.nik, S);
    await kueri(a, `select masuk_tenant('a-auth')`); await kueri(a, 'select pilih_kursi_aktif($1)', [k]);
    const peran = async (t: string) => (await kueri(t, 'select count(*)::int p from peran_saya()'))[0].p;
    expect(await peran(a)).toBe(1);
    const lain = await login(x.nik, S);
    const { token } = await daftarMfa(a);
    expect(await peran(token)).toBe(1);
    expect(await auth.lihat(lain)).toBeNull(); // memasang MFA memutus sesi lain
    const baru = await login(x.nik, S);
    await kueri(baru, `select masuk_tenant('a-auth')`);
    expect((await kueri(baru, 'select aal_saya() a, tenant_saya() t, (select count(*)::int from peran_saya()) p'))[0]).toEqual({ a: 'aal1', t: null, p: 0 });
  });
  it('pemulihan MFA: satu orang ditolak, pemilik ditolak, orang kedua berhasil dan sesi dicabut', async () => {
    const x = await akunBaru('Hilang HP');
    await auth.aktivasi(x.t, S);
    const { token } = await daftarMfa(await login(x.nik, S));
    await db.c.query('update kursi set direksi = true where kursi_id=$1', [A.kDir]);
    const id = (await sebagai(db.url, A.hrdO, (q) => q(`select ajukan_pulih_mfa($1,'Ponsel hilang, sudah verifikasi tatap muka') i`, [x.orang])))[0].i;
    const putus = (u: Pengguna, aal = 'aal2') => kode(sebagai(db.url, u, (q) => q('select putus_pulih_mfa($1,true)', [id]), aal));
    expect(await putus(A.hrdO)).toBe('42501');
    expect(await putus(A.mgr)).toBe('42501');
    expect(await putus(A.dir, 'aal1')).not.toBe('OK');
    expect(await putus(A.dir)).toBe('OK');
    expect(await auth.lihat(token)).toBeNull();
    expect(await auth.lihat(await login(x.nik, S))).toMatchObject({ aal: 'aal1', mfa_aktif: false });
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select ajukan_pulih_mfa($1,'Alasan yang cukup panjang sekali')`, [A.hrdO.orang])))).toBe('42501');
  });
});

describe('Super Admin bawaan dan platform', () => {
  const plat = (token: string, s: string, p: unknown[] = []) => kueri(token, s, p);
  let token: string, hrd: string, dir: string, tenant: string, kodeBaru: string;
  it('Admin/Admin123 bisa masuk, tetapi tidak bisa apa pun sebelum ganti sandi; MFA opsional, tetapi mengikat sesudah dipasang', async () => {
    expect(await siapkanAdmin(db.url)).toBe('dibuat');
    expect(await siapkanAdmin(db.url)).toBe('sudah ada');
    expect(await galat(login('Admin', 'Admin123'))).not.toBe('OK'); // bukan lewat tenant
    const a = await login('Admin', 'Admin123', '');
    expect(await auth.lihat(a)).toMatchObject({ jenis: 'PLATFORM', wajib_ganti: true });
    expect(await kode(plat(a, 'select * from platform.daftar_tenant()'))).toBe('42501');
    expect(await galat(auth.mfaMulai(a, (await auth.lihat(a))!))).not.toBe('OK');
    expect(await galat(auth.gantiSandi(a, 'Admin123', 'Admin123', []))).not.toBe('OK');
    const b = await auth.gantiSandi(a, 'Admin123', S, ['Admin']);
    expect(await kode(plat(b, 'select * from platform.daftar_tenant()'))).toBe('OK');
    expect(await galat(login('admin', 'Admin123', ''))).not.toBe('OK');
    token = (await daftarMfa(b)).token;
    const lain = await login('Admin', S, '');
    expect(await kode(plat(lain, 'select * from platform.daftar_tenant()'))).toBe('42501'); // masuk ulang tanpa kode
    expect((await plat(token, 'select kode from platform.daftar_tenant()')).map((x) => x.kode)).toEqual(['a-auth', 'b-auth']);
  });
  it('tidak melihat data karyawan dan tidak punya kursi atau peran', async () => {
    expect((await plat(token, 'select (select count(*)::int from orang) o, (select count(*)::int from hubungan_kerja_versi) h, tenant_saya() t, (select count(*)::int from peran_saya()) p'))[0]).toEqual({ o: 0, h: 0, t: null, p: 0 });
    expect(await kode(plat(token, `select masuk_tenant('a-auth')`))).toBe('42501');
    expect(await kode(plat(token, 'select * from auth_lokal.identitas'))).toBe('42501');
    expect(await kode(plat(token, 'select auth_lokal.cabut_lain(gen_random_uuid(), null)'))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select * from platform.daftar_tenant()')))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select platform.atur_modul($1,'PAYROLL',true)`, [A.t])))).toBe('42501');
  });
  it('AC75: buat tenant dengan dua undangan; orang sama ditolak; kode otomatis berurutan, juga saat dibuat bersamaan', async () => {
    const p = { kode: 'pilihan-sendiri', nama: 'Baru Jaya', perusahaan: 'PT Baru Jaya', hrd: { nama: 'Hesti', nik: 'H1' }, direksi: { nama: 'Doni', nik: 'D1' } };
    hrd = tokenBaru(); dir = tokenBaru();
    const buat = (x: object) => plat(token, 'select platform.buat_tenant($1,$2,$3) t', [JSON.stringify(x), sidikToken(hrd), sidikToken(dir)]);
    expect(await kode(buat({ ...p, direksi: { nama: 'Hesti', nik: 'h1' } }))).toBe('23514');
    tenant = (await buat(p))[0].t;
    const awalan = (await baris(`select to_char(now() at time zone 'Asia/Jakarta', 'YYYYMM') a`))[0].a, kodeDari = async (t: string) => (await baris('select kode from tenant where tenant_id=$1', [t]))[0].kode;
    kodeBaru = await kodeDari(tenant);
    expect(kodeBaru).toBe(awalan + '0001');
    await db.c.query(`insert into tenant(kode,nama,kontak_kepatuhan) values ('2020019000','Bulan lain','x')`); // bulan lain tidak memengaruhi urutan
    const lain = await Promise.all([1, 2, 3].map(() => plat(token, 'select platform.buat_tenant($1,$2,$3) t', [JSON.stringify(p), sidikToken(tokenBaru()), sidikToken(tokenBaru())])));
    const semua: string[] = []; for (const x of lain) semua.push(await kodeDari(x[0].t));
    expect(semua.sort()).toEqual(['0002', '0003', '0004'].map((n) => awalan + n));
    expect(await kode(plat(token, `select platform.atur_modul($1,'PAYROLL',true)`, [tenant]))).toBe('OK');
    expect(await kode(plat(token, `select platform.atur_modul($1,'INTI',false)`, [tenant]))).toBe('23514');
    const [r] = await plat(token, 'select wizard, undangan, modul from platform.daftar_tenant() where tenant_id=$1', [tenant]);
    expect(r).toMatchObject({ wizard: 'BERJALAN', modul: ['INTI', 'PAYROLL'] });
    expect(r.undangan).toHaveLength(2);
  });
  it('wizard: kedua orang aktivasi (satu tanpa MFA), saling menyetujui, lalu HRD bisa Lantik; undang ulang sesudah aktivasi ditolak', async () => {
    const siap = async (t: string, nik: string) => { await auth.aktivasi(t, S); const a = await auth.masuk({ kode: kodeBaru, nama: nik, sandi: S, ip: '10.1.1.1', agen: '' }); const m = nik === 'H1' ? (await daftarMfa(a)).token : a; await kueri(m, `select masuk_tenant($1)`, [kodeBaru]); return m; };
    const h = await siap(hrd, 'H1'), orang = (await baris(`select orang_id o from orang where tenant_id=$1 and nik_karyawan='H1'`, [tenant]))[0].o;
    expect(await kode(plat(token, 'select platform.undang_ulang($1,$2,$3)', [tenant, orang, sidikToken(tokenBaru())]))).toBe('23514');
    // HRD tidak boleh mengambil alih akun Direktur untuk menyetujui dirinya sendiri; Super Admin yang menerbitkan ulang, juga sesudah aktivasi tanpa MFA
    const od = (await baris(`select orang_id o from orang where tenant_id=$1 and nik_karyawan='D1'`, [tenant]))[0].o, khrd = (await baris(`select kursi_id k from kursi where tenant_id=$1 and kode='HRD-01'`, [tenant]))[0].k;
    await kueri(h, 'select pilih_kursi_aktif($1)', [khrd]);
    expect(await galat(kueri(h, 'select reset_sandi($1,$2)', [od, sidikToken(tokenBaru())]))).toContain('Super Admin');
    expect(await galat(kueri(h, `select ubah_email_akun($1,'milik-hrd@contoh.test')`, [od]))).toContain('Super Admin');
    await auth.aktivasi(dir, S); dir = tokenBaru();
    await plat(token, 'select platform.undang_ulang($1,$2,$3)', [tenant, od, sidikToken(dir)]);
    // lewat 14 hari: macet, lalu diperpanjang
    await db.c.query(`update wizard_tenant set kedaluwarsa = now() - interval '1 day' where tenant_id=$1`, [tenant]);
    expect(await kode(kueri(h, 'select wizard_setujui()'))).toBe('42501');
    expect(await kode(kueri(h, 'select platform.perpanjang_wizard($1)', [tenant]))).toBe('42501');
    await plat(token, 'select platform.perpanjang_wizard($1)', [tenant]);
    expect((await kueri(h, 'select wizard_setujui() w'))[0].w).toBe(false);
    const d = await siap(dir, 'D1');
    expect((await kueri(d, 'select wizard_setujui() w'))[0].w).toBe(true);
    const kh = (await baris(`select kursi_id k from kursi where tenant_id=$1 and kode='HRD-01'`, [tenant]))[0].k;
    await kueri(h, 'select pilih_kursi_aktif($1)', [kh]);
    expect((await kueri(h, `select kode_fitur k from fitur_khusus_saya('WEB') order by 1`)).map((x) => x.k)).toEqual(['DATA.VERIFIKASI_PERUBAHAN', 'FITUR_KURSI.USUL', 'IMPOR.JALANKAN', 'JABATAN.LANTIK']);
    expect((await plat(token, 'select wizard, undangan from platform.daftar_tenant() where tenant_id=$1', [tenant]))[0]).toEqual({ wizard: 'SELESAI', undangan: null });
  });
  it('pemilik basis data memulihkan akun tanpa orang kedua; sesi dan MFA lama mati; tercatat', async () => {
    expect(await galat(pulihkanAkun(db.url, kodeBaru, 'TIDAKADA'))).toContain('tidak ditemukan');
    const r = await pulihkanAkun(db.url, kodeBaru, 'h1');
    expect(r.nama).toBe('Hesti');
    await auth.aktivasi(r.token, S2);
    expect(await auth.lihat(await login('H1', S2, kodeBaru))).toMatchObject({ mfa_aktif: false, aal: 'aal1' });
    expect((await baris(`select count(*)::int n from audit.log where tenant_id=$1 and aksi='PULIH_PEMILIK'`, [tenant]))[0].n).toBe(1);
    expect(await kode(plat(token, 'select platform.perpanjang_wizard($1)', [tenant]))).toBe('23514');
  });
  it('sandi bawaan di luar pengembangan mati sesudah batasnya; reset mencabut sesi', async () => {
    expect(await siapkanAdmin(db.url, { reset: true, batasJam: 1 })).toBe('direset');
    expect(await auth.lihat(token)).toBeNull();
    await db.c.query(`update auth_lokal.identitas set sandi_sampai = now() - interval '1 second' where jenis='PLATFORM'`);
    expect(await galat(login('Admin', 'Admin123', ''))).not.toBe('OK');
  });
  it('peran masuk tidak bisa membaca tabel apa pun', async () => {
    for (const t of ['auth_lokal.identitas', 'auth_lokal.sesi', 'inti.orang', 'audit.log']) {
      await db.c.query('begin'); await db.c.query('set local role masuk');
      expect(await kode(db.c.query(`select * from ${t}`)), t).toBe('42501');
      await db.c.query('rollback');
    }
  });
});

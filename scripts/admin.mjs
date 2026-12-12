// Super Admin bawaan: nama pengguna "Admin", kata sandi "Admin123". Sandi ini diketahui umum (repo terbuka), jadi:
// wajib diganti pada masuk pertama sebelum fungsi apa pun terbuka, dan di luar pengembangan hanya berlaku 1 jam.
//   npm run admin            membuat bila belum ada
//   npm run admin -- --reset mengembalikan sandi bawaan dan mencabut MFA serta semua sesi (butuh akses basis data)
import { randomBytes, scryptSync } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import pg from 'pg';
import { sambungan } from '../src/lib/basisdata.mjs';

export async function siapkanAdmin(conn, { reset = false, batasJam = null } = {}) {
  const c = new pg.Client(sambungan(conn));
  await c.connect();
  try {
    const ada = (await c.query(`select auth_user_id from auth_lokal.identitas where jenis = 'PLATFORM' and lower(nama_pengguna) = 'admin'`)).rows[0];
    if (ada && !reset) return 'sudah ada';
    // Bila sudah ada Super Admin lain yang aktif, akun bawaan tidak dihidupkan diam-diam.
    if (!ada && !reset && (await c.query(`select 1 from auth_lokal.identitas where jenis = 'PLATFORM'`)).rowCount) return 'sudah ada Super Admin lain';
    const g = randomBytes(16), sandi = `s1$${g.toString('base64')}$${scryptSync('Admin123', g, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }).toString('base64')}`;
    const sampai = batasJam === null ? 'infinity' : new Date(Date.now() + batasJam * 3600e3).toISOString();
    await c.query('begin');
    if (ada) {
      await c.query(`update auth_lokal.identitas set sandi=$2, wajib_ganti=true, sandi_sampai=$3, aktif=true, gagal=0, kunci_sampai='-infinity', mfa_aktif=false, mfa_rahasia=null, mfa_langkah=0, mfa_gagal=0, mfa_kunci='-infinity' where auth_user_id=$1`, [ada.auth_user_id, sandi, sampai]);
      await c.query('select auth_lokal.cabut_lain($1, null)', [ada.auth_user_id]);
      await c.query(`select auth_lokal.catat('ADMIN_RESET', $1)`, [ada.auth_user_id]);
    } else await c.query(`insert into auth_lokal.identitas (jenis, nama_pengguna, sandi, wajib_ganti, sandi_sampai) values ('PLATFORM','Admin',$1,true,$2)`, [sandi, sampai]);
    await c.query('commit');
    return ada ? 'direset' : 'dibuat';
  } finally { await c.end(); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.env.DATABASE_URL;
  if (!url) { console.error('Isi DATABASE_URL dulu.'); process.exit(1); }
  const lokal = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(new URL(url).hostname) && process.env.NODE_ENV !== 'production';
  const h = await siapkanAdmin(url, { reset: process.argv.includes('--reset'), batasJam: lokal ? null : 1 });
  console.log(`Super Admin "Admin" ${h}.${h === 'dibuat' || h === 'direset' ? ` Kata sandi: Admin123 (wajib diganti saat masuk${lokal ? '' : ', berlaku 1 jam'}).` : ''}`);
}

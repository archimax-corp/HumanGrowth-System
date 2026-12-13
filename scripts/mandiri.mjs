// Mode mandiri: menjalankan aplikasi sungguhan di satu komputer, tanpa layanan luar.
//   npm run pasang                     sekali: membuat basis data, kunci, dan Super Admin, lalu membangun aplikasi
//   npm run jalan                      menyalakan semuanya (Ctrl+C untuk berhenti)
//   npm run cadangkan                  mencadangkan sekarang dan menguji hasilnya
//   npm run pulihkan -- <folder>       mengganti data dengan isi cadangan (aplikasi harus mati)
//   npm run pulihkan-akun -- <kode perusahaan> <NIK>   kode aktivasi baru bila ponsel MFA atau kata sandi hilang dan tidak ada orang kedua
//   npm run reset-admin                mengembalikan Super Admin ke kata sandi bawaan selama 24 jam
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import pg from 'pg';
import { kabarPulih, pulihkanAkun, siapkanAdmin } from './admin.mjs';
import { batasiFolder, cadangkan, cap, pangkas, ringkas, salin, ujiCadangan } from './cadangan.mjs';
import { akar, buatDb, hentikan, migrasi, migrasiTertunda, nyalakan, url } from './pg.mjs';

const DATA = path.resolve(process.env.HR_DATA ?? path.join(akar, 'data'));
const BERKAS = path.join(DATA, 'konfigurasi.json'), UTAMA = path.join(DATA, 'utama'), KUNCI = path.join(DATA, 'kunci');
const log = (...x) => console.log(new Date().toLocaleTimeString('id-ID'), ...x);
const acak = () => randomBytes(24).toString('base64url');

export function bacaKonfigurasi() {
  if (!fs.existsSync(BERKAS)) throw new Error('Belum dipasang. Jalankan: npm run pasang');
  return JSON.parse(fs.readFileSync(BERKAS, 'utf8'));
}
async function buatKonfigurasi() {
  if (fs.existsSync(BERKAS)) return bacaKonfigurasi();
  if (fs.existsSync(UTAMA)) throw new Error(`Ada data di ${UTAMA} tetapi konfigurasi.json hilang. Kembalikan salinan konfigurasi.json; tanpa itu data sensitif tidak bisa dibaca.`);
  fs.mkdirSync(DATA, { recursive: true });
  let portWeb = 3000;
  while (!(await portWebBebas(portWeb))) if (++portWeb > 3050) throw new Error('Port 3000 sampai 3050 dipakai semua.');
  const k = { portWeb, portKendali: 55431, portUtama: 55432, portKunci: 55433, sandiPg: acak(), sandiPgKunci: acak(), sandiAplikasi: acak(), kunciInduk: randomBytes(32).toString('base64'), folderCadangan: path.join(DATA, 'cadangan'), simpanCadangan: 14 };
  fs.writeFileSync(BERKAS, JSON.stringify(k, null, 2), { mode: 0o600, flag: 'wx' });
  await batasiFolder(DATA);
  return k;
}
const portBebas = (port) => new Promise((r) => { const s = net.createServer().once('error', () => r(false)).once('listening', () => s.close(() => r(true))).listen(port, '127.0.0.1'); });
const terhubung = (port, host) => new Promise((r) => { const s = net.connect({ port, host, timeout: 1000 }, () => { s.destroy(); r(true); }).once('error', () => r(false)).once('timeout', () => { s.destroy(); r(false); }); });
// Windows membolehkan dua program di port yang sama bila alamatnya beda (mis. Docker di 0.0.0.0 dan ::1); "localhost" lalu membuka program yang salah.
export const portWebBebas = async (port) => (await portBebas(port)) && !(await terhubung(port, '127.0.0.1')) && !(await terhubung(port, '::1'));
// Hanya satu perintah yang boleh memegang data. Kunci = port yang didengar, jadi otomatis lepas bila prosesnya mati.
let pegangan; 
const ambilKunci = (k) => new Promise((r) => {
  const s = net.createServer().once('error', () => r(false)).once('listening', () => { s.unref(); pegangan = s; r(true); });
  s.listen(k.portKendali ?? 55431, '127.0.0.1');
});
async function wajibSendiri(k) { if (!(await ambilKunci(k))) throw new Error('Aplikasi sedang jalan. Tekan Ctrl+C di jendela "npm run jalan" dulu, lalu ulangi.'); }
async function nyalakanSemua(k) {
  for (const [dir, port] of [[UTAMA, k.portUtama], [KUNCI, k.portKunci]]) {
    if (fs.existsSync(dir)) await hentikan(dir);
    if (!(await portBebas(port))) throw new Error(`Port ${port} dipakai program lain. Ubah di ${BERKAS}.`);
  }
  await nyalakan({ dir: KUNCI, port: k.portKunci, sandi: k.sandiPgKunci, aman: true });
  await nyalakan({ dir: UTAMA, port: k.portUtama, sandi: k.sandiPg, aman: true });
  await buatDb(k.portKunci, 'hr_kunci', k.sandiPgKunci).catch((e) => { if (e.code !== '42P04') throw e; });
  await buatDb(k.portUtama, 'hr', k.sandiPg).catch((e) => { if (e.code !== '42P04') throw e; });
  const conn = url(k.portUtama, 'hr', 'postgres', k.sandiPg), { tertunda, kosong } = await migrasiTertunda(conn);
  if (tertunda.length) {
    if (!kosong) { log('Ada pembaruan skema; mencadangkan dulu.'); await cadangkanSemua(k); }
    await migrasi(conn);
    log(`Skema diperbarui (${tertunda.length} migrasi).`);
  }
  // Aplikasi masuk sebagai peran terbatas: hanya boleh berganti ke authenticated atau masuk, tidak mewarisi hak apa pun.
  const c = new pg.Client(conn);
  await c.connect();
  try {
    if (!(await c.query(`select 1 from pg_roles where rolname = 'aplikasi'`)).rowCount) await c.query('create role aplikasi login noinherit');
    await c.query(`alter role aplikasi with login noinherit nosuperuser nocreatedb nocreaterole nobypassrls password '${k.sandiAplikasi.replace(/[^A-Za-z0-9_-]/g, '')}'`);
    await c.query('grant authenticated, masuk to aplikasi');
  } finally { await c.end(); }
  return conn;
}
const matikanSemua = async () => { await hentikan(UTAMA); await hentikan(KUNCI); };

/** Klaster kunci hanya disimpan salinan TERAKHIR: kunci yang dimusnahkan ikut hilang dari cadangan (F13.3). */
export async function cadangkanSemua(k) {
  fs.mkdirSync(k.folderCadangan, { recursive: true });
  for (const x of fs.readdirSync(k.folderCadangan)) if (/\.belum-selesai$|^kunci-baru-/.test(x)) fs.rmSync(path.join(k.folderCadangan, x), { recursive: true, force: true }); // sisa cadangan yang terputus
  const tujuan = path.join(k.folderCadangan, 'utama-' + cap());
  const kunciBaru = path.join(k.folderCadangan, 'kunci-baru-' + cap()), kunci = path.join(k.folderCadangan, 'kunci-terakhir');
  await cadangkan({ dir: KUNCI, port: k.portKunci, sandi: k.sandiPgKunci, tujuan: kunciBaru });
  await cadangkan({ dir: UTAMA, port: k.portUtama, sandi: k.sandiPg, tujuan });
  // shortcut: uji menyalin cadangan ke folder sementara; saat data puluhan GB, uji mingguan saja.
  const r = await ujiCadangan({ folder: tujuan, sandi: k.sandiPg, port: k.portUtama + 100, periksa: (p) => ringkas(url(p, 'hr', 'postgres', k.sandiPg)) });
  const n = await ujiCadangan({ folder: kunciBaru, sandi: k.sandiPgKunci, port: k.portKunci + 100, periksa: async (p) => { const c = new pg.Client(url(p, 'hr_kunci', 'postgres', k.sandiPgKunci)); await c.connect(); try { return (await c.query(`select to_regclass('kunci_orang') is not null ada`)).rows[0]; } finally { await c.end(); } } });
  if (r.segel_rusak) throw new Error(`Segel audit ${r.segel_rusak} perusahaan tidak cocok di ${tujuan}. Jangan hapus cadangan lama; periksa dulu.`);
  fs.rmSync(kunci, { recursive: true, force: true });
  fs.renameSync(kunciBaru, kunci);
  pangkas(k.folderCadangan, k.simpanCadangan);
  log(`Cadangan teruji: ${tujuan} (${r.tenant} perusahaan, ${r.orang} orang, ${r.audit} catatan audit${n.ada ? '' : '; belum ada kunci data'}).`);
  return tujuan;
}
async function segelAudit(conn) {
  const c = new pg.Client(conn);
  await c.connect();
  try { for (const { tenant_id } of (await c.query('select tenant_id from inti.tenant')).rows) await c.query('select audit.segel_batch($1)', [tenant_id]); await c.query('select inti.tutup_akun_berhenti()'); } finally { await c.end(); }
}
export const lingkungan = (k) => ({
  ...process.env, NODE_ENV: 'production', HR_DEV_MASUK: '', DATABASE_URL: url(k.portUtama, 'hr', 'aplikasi', k.sandiAplikasi),
  KUNCI_DATABASE_URL: url(k.portKunci, 'hr_kunci', 'postgres', k.sandiPgKunci), HR_KUNCI_INDUK: k.kunciInduk, HR_SUMBER_URL: k.sumberUrl ?? process.env.HR_SUMBER_URL ?? '',
});
const next = (argumen, k) => {
  // Hanya server web yang ikut mati dengan induknya; pekerja `next build` mewarisi argumen ini dan akan berhenti di tengah.
  const start = argumen[0] === 'start';
  return spawn(process.execPath, [...(start ? ['--import', pathToFileURL(path.join(akar, 'scripts/mati-bersama.mjs')).href] : []), path.join(akar, 'node_modules/next/dist/bin/next'), ...argumen],
    { cwd: akar, stdio: ['inherit', 'inherit', 'inherit', ...(start ? ['ipc'] : [])], env: { ...lingkungan(k), HR_INDUK: String(process.pid) } });
};

async function pasang() {
  const k = await buatKonfigurasi();
  await wajibSendiri(k);
  log('Menyiapkan basis data…');
  try {
    const conn = await nyalakanSemua(k);
    log(`Super Admin "Admin" ${await siapkanAdmin(conn, { batasJam: 24 })}.`);
  } finally { await matikanSemua(); }
  log('Membangun aplikasi…');
  fs.rmSync(path.join(akar, '.next', 'BUILD_ID'), { force: true }); // build yang gagal tidak boleh menyisakan penanda lama
  const kode = await new Promise((r) => next(['build'], k).on('exit', r));
  if (kode || !fs.existsSync(path.join(akar, '.next', 'BUILD_ID'))) throw new Error('Pembangunan aplikasi gagal.');
  console.log(`
Selesai. Jalankan: npm run jalan
Lalu buka http://localhost:${k.portWeb}, pilih "Masuk sebagai Super Admin": Admin / Admin123 (berlaku 24 jam, wajib diganti).

PENTING: salin berkas ini ke tempat lain yang aman (bukan di folder cadangan):
  ${BERKAS}
Berisi kunci yang membuka semua data sensitif. Hilang = data itu tidak bisa dibaca lagi, walau cadangannya ada.
Pindahkan folderCadangan di berkas itu ke disk lain supaya cadangan selamat bila disk ini rusak.`);
}
async function jalan() {
  const k = bacaKonfigurasi();
  if (!fs.existsSync(path.join(akar, '.next', 'BUILD_ID'))) throw new Error('Aplikasi belum dibangun. Jalankan: npm run pasang');
  await wajibSendiri(k);
  if (!(await portWebBebas(k.portWeb))) throw new Error(`Port ${k.portWeb} dipakai program lain. Tutup program itu atau ubah portWeb di ${BERKAS}.`);
  const conn = await nyalakanSemua(k);
  let berhenti = false, web, gagal = 0;
  const akhiri = async (kode = 0) => { if (berhenti) return; berhenti = true; log('Berhenti dengan rapi…'); web?.kill(); await matikanSemua(); process.exit(kode); };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) try { process.on(s, () => void akhiri()); } catch { /* tidak ada di platform ini */ }
  const mulaiWeb = () => {
    const sejak = Date.now();
    web = next(['start', '-H', '127.0.0.1', '-p', String(k.portWeb)], k);
    web.on('exit', (kode) => {
      if (berhenti) return;
      gagal = Date.now() - sejak > 60_000 ? 1 : gagal + 1;
      if (gagal > 5) { log('Web mati berulang.'); void akhiri(1); return; }
      log(`Web mati (kode ${kode}); menyalakan ulang.`); setTimeout(mulaiWeb, 1000 * gagal);
    });
  };
  mulaiWeb();
  log(`Aplikasi: http://localhost:${k.portWeb}`);
  let sibuk = false;
  const rutin = async () => {
    if (sibuk || berhenti) return;
    sibuk = true;
    try {
      await segelAudit(conn);
      const ada = fs.existsSync(k.folderCadangan) ? fs.readdirSync(k.folderCadangan).filter((x) => /^utama-\d{8}-\d{6}$/.test(x)).sort().at(-1) : undefined;
      if (!ada || ada.slice(6, 14) < cap().slice(0, 8)) await cadangkanSemua(k);
    } catch (e) { if (!berhenti) console.error('PERINGATAN: tugas rutin gagal:', e.message); } finally { sibuk = false; }
  };
  setTimeout(rutin, 15_000); setInterval(rutin, 60_000);
  let menjaga = false, gagalDb = 0;
  setInterval(async () => { // PostgreSQL yang mati sendiri dinyalakan lagi; web menyambung ulang tanpa perlu dimulai ulang
    if (menjaga || berhenti) return;
    menjaga = true;
    try {
      for (const [dir, port, sandi] of [[KUNCI, k.portKunci, k.sandiPgKunci], [UTAMA, k.portUtama, k.sandiPg]]) {
        if (berhenti || !(await portBebas(port))) continue;
        log(`Basis data ${path.basename(dir)} mati; menyalakan ulang.`);
        await nyalakan({ dir, port, sandi, aman: true });
        if (berhenti) await hentikan(dir);
      }
      gagalDb = 0;
    } catch (e) {
      if (!berhenti) console.error('PERINGATAN: basis data belum menyala:', e.message);
      if (++gagalDb >= 5) { log('Basis data gagal menyala 5 kali. Tutup jendela ini, jalankan lagi; bila tetap gagal, pulihkan dari cadangan.'); void akhiri(1); }
    } finally { menjaga = false; }
  }, 5_000);
}
async function cadangkanPerintah() {
  const k = bacaKonfigurasi(), hidup = !(await ambilKunci(k));
  if (!hidup) await nyalakanSemua(k);
  try { await cadangkanSemua(k); } finally { if (!hidup) await matikanSemua(); }
}
export async function pulihkan(folder) {
  const k = bacaKonfigurasi();
  if (!folder || !fs.existsSync(path.join(folder, 'backup_label'))) throw new Error('Sebutkan folder cadangan, misalnya: npm run pulihkan -- "D:\\cadangan\\utama-20261212-010000"');
  await wajibSendiri(k);
  await hentikan(UTAMA);
  const lama = `${UTAMA}-sebelum-pulih-${cap()}`;
  if (fs.existsSync(UTAMA)) fs.renameSync(UTAMA, lama);
  try {
    await salin(folder, UTAMA, true);
    if (process.platform !== 'win32') fs.chmodSync(UTAMA, 0o700);
    const kunci = path.join(path.dirname(folder), 'kunci-terakhir');
    if (!fs.existsSync(path.join(KUNCI, 'PG_VERSION')) && fs.existsSync(kunci)) { await salin(kunci, KUNCI, true); log('Basis data kunci dipulihkan dari salinan terakhir.'); }
    const conn = await nyalakanSemua(k);
    const c = new pg.Client(conn);
    await c.connect();
    try { await c.query('update auth_lokal.sesi set dicabut = true'); } finally { await c.end(); } // sesi lama dari cadangan tidak boleh hidup lagi
    const r = await ringkas(conn);
    log(`Pulih: ${r.tenant} perusahaan, ${r.orang} orang.${fs.existsSync(lama) ? ` Data sebelumnya disimpan di ${lama}.` : ''}`);
    return r;
  } catch (e) {
    await matikanSemua();
    if (fs.existsSync(lama)) { fs.rmSync(UTAMA, { recursive: true, force: true }); fs.renameSync(lama, UTAMA); }
    throw new Error(`Pemulihan gagal, data semula dikembalikan: ${e.message}`, { cause: e });
  } finally { await matikanSemua(); }
}
async function resetAdmin() {
  const k = bacaKonfigurasi(), hidup = !(await ambilKunci(k));
  if (!hidup) await nyalakanSemua(k);
  try { log(`Super Admin "Admin" ${await siapkanAdmin(url(k.portUtama, 'hr', 'postgres', k.sandiPg), { reset: true, batasJam: 24 })}. Kata sandi Admin123 berlaku 24 jam dan wajib diganti.`); } finally { if (!hidup) await matikanSemua(); }
}
async function pulihkanAkunPerintah() {
  const k = bacaKonfigurasi(), hidup = !(await ambilKunci(k));
  if (!hidup) await nyalakanSemua(k);
  try { console.log(kabarPulih(await pulihkanAkun(url(k.portUtama, 'hr', 'postgres', k.sandiPg), process.argv[3], process.argv[4]))); } finally { if (!hidup) await matikanSemua(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const perintah = { pasang, jalan, cadangkan: cadangkanPerintah, pulihkan: () => pulihkan(process.argv[3] && path.resolve(process.argv[3])), 'reset-admin': resetAdmin, 'pulihkan-akun': pulihkanAkunPerintah }[process.argv[2]];
  if (!perintah) { console.error('Perintah: pasang | jalan | cadangkan | pulihkan <folder> | reset-admin | pulihkan-akun <kode> <NIK>'); process.exit(1); }
  perintah().then(() => {}, async (e) => { console.error('\nGAGAL:', e.message); if (process.argv[2] === 'jalan') await matikanSemua(); process.exit(1); });
}

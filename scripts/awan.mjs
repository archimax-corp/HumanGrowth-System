// Pemasangan dan cadangan untuk basis data di Supabase (aplikasinya di Vercel). Dijalankan di komputer Anda.
// Membaca .env.supabase (DATABASE_URL pemilik, Session pooler) dan .env.vercel (peran aplikasi dan basis data kunci).
//   npm run awan -- pasang              skema, peran aplikasi, segel audit otomatis; aman diulang, juga untuk pembaruan skema
//   npm run awan -- admin [--reset]     membuat Super Admin bawaan (berlaku 1 jam)
//   npm run awan -- pulihkan-akun <kode perusahaan> <NIK>   kode aktivasi baru bila ponsel MFA atau kata sandi hilang dan tidak ada orang kedua
//   npm run awan -- cadangkan           mencadangkan ke komputer ini, lalu menguji hasilnya
//   npm run awan -- jadwal              mencadangkan otomatis tiap hari lewat Windows Task Scheduler
//   npm run awan -- pulihkan <berkas>   mengisi proyek Supabase yang masih kosong dari cadangan
import { execFile } from 'node:child_process';
import { createHash, createHmac, pbkdf2Sync, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseEnv, promisify } from 'node:util';
import { createGunzip, createGzip } from 'node:zlib';
import pg from 'pg';
import { sambungan, SKEMA_KUNCI } from '../src/lib/basisdata.mjs';
import { kabarPulih, pulihkanAkun, siapkanAdmin } from './admin.mjs';
import { batasiFolder, cap, ringkas } from './cadangan.mjs';
import { akar, buatDb, hapusDir, hentikan, migrasi, migrasiTertunda, nyalakan } from './pg.mjs';

const FOLDER = path.join(akar, 'data', 'cadangan-supabase'), SIMPAN = 14, PORT_UJI = 55640;
const UTAMA = { skema: ['audit', 'auth_lokal', 'inti', 'platform'] }, KUNCI = { skema: ['public'], tabel: 'kunci_orang' };
const log = (...x) => console.log(new Date().toLocaleTimeString('id-ID'), ...x);

async function dengan(conn, fn) {
  const c = new pg.Client(sambungan(conn));
  c.on('error', () => {}); // koneksi putus sudah dilaporkan oleh kueri yang sedang berjalan
  await c.connect();
  try { return await fn(c); } finally { await c.end().catch(() => {}); }
}
async function transaksi(c, buka, fn) {
  await c.query(buka);
  try { const r = await fn(); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; }
}

const ref = (u) => u.username.split('.')[1] ?? u.hostname;
export function bacaSetelan(folder = akar) {
  const isi = (f) => { try { return parseEnv(fs.readFileSync(path.join(folder, f), 'utf8')); } catch { throw new Error(`${f} tidak ditemukan.`); } };
  const url = (f, n, v) => {
    if (!v || /GANTI_|ISI_NANTI|\[YOUR|HOST_/.test(v)) throw new Error(`${n} di ${f} belum diisi.`);
    sambungan(v);
    const u = new URL(v), port = n === 'DATABASE_URL' && f === '.env.supabase' ? '5432' : '6543';
    // Vercel tidak punya IPv6 (host langsung db.<ref>), dan Session pooler habis oleh beberapa instans saja.
    if (/\.supabase\.(co|com)$/i.test(u.hostname) && (!/\.pooler\./.test(u.hostname) || (u.port || '5432') !== port)) throw new Error(`${n} di ${f} harus memakai ${port === '6543' ? 'Transaction' : 'Session'} pooler (host ...pooler.supabase.com, port ${port}).`);
    return v;
  };
  const s = isi('.env.supabase'), v = isi('.env.vercel');
  const pemilik = url('.env.supabase', 'DATABASE_URL', s.DATABASE_URL), aplikasi = url('.env.vercel', 'DATABASE_URL', v.DATABASE_URL), kunci = url('.env.vercel', 'KUNCI_DATABASE_URL', v.KUNCI_DATABASE_URL);
  const [p, a, k] = [pemilik, aplikasi, kunci].map((x) => new URL(x));
  if (ref(p) !== ref(a)) throw new Error('DATABASE_URL di .env.supabase dan .env.vercel menunjuk proyek yang berbeda.');
  if (ref(p) === ref(k)) throw new Error('KUNCI_DATABASE_URL harus proyek Supabase lain. Kunci di proyek yang sama ikut bocor atau hilang bersama datanya.');
  if (a.username.split('.')[0] !== 'aplikasi') throw new Error('DATABASE_URL di .env.vercel harus memakai peran "aplikasi", bukan pemilik basis data.');
  return { pemilik, kunci, aplikasi, sandiAplikasi: decodeURIComponent(a.password) };
}

/** Sandi dikirim sebagai sidik SCRAM, supaya teks aslinya tidak tercatat di log basis data. */
function scram(sandi) {
  const garam = randomBytes(16), p = pbkdf2Sync(sandi.normalize('NFKC'), garam, 4096, 32, 'sha256'), mac = (x) => createHmac('sha256', p).update(x).digest();
  return `SCRAM-SHA-256$4096:${garam.toString('base64')}$${createHash('sha256').update(mac('Client Key')).digest('base64')}:${mac('Server Key').toString('base64')}`;
}
/** Segel tiap 5 menit di dalam basis data; riwayat pekerjaannya dipangkas supaya tidak menumpuk. */
export const PEKERJAAN = [
  ['hr-segel-audit', '*/5 * * * *', 'select audit.segel_batch(tenant_id) from inti.tenant'],
  ['hr-tutup-akun-berhenti', '*/15 * * * *', 'select inti.tutup_akun_berhenti()'],
  ['hr-pangkas-cron', '17 18 * * *', `delete from cron.job_run_details where end_time < now() - interval '7 days'`],
];
export async function siapkan({ pemilik, kunci, aplikasi, sandiAplikasi }) {
  await migrasi(pemilik);
  // Pooler Supabase menyimpan sidik sandi; menulis ulang sandi yang sama membuat login situs yang sedang jalan gagal sesaat.
  const cocok = aplikasi ? await dengan(aplikasi, () => true).catch(() => false) : false;
  await dengan(pemilik, async (c) => {
    if (!(await c.query(`select 1 from pg_roles where rolname = 'aplikasi'`)).rowCount) await c.query('create role aplikasi login noinherit');
    if (!cocok) await c.query(`alter role aplikasi with login noinherit password ${c.escapeLiteral(scram(sandiAplikasi))}`);
    await c.query('grant authenticated, masuk to aplikasi');
    await c.query('alter role aplikasi set search_path = inti, extensions');
    await c.query(`alter role aplikasi set statement_timeout = '15s'`);
    if ((await c.query(`select 1 from pg_available_extensions where name = 'pg_cron'`)).rowCount) await c.query('create extension if not exists pg_cron');
    for (const p of PEKERJAAN) await c.query('select cron.schedule($1, $2, $3)', p);
  });
  await dengan(kunci, async (c) => {
    await c.query(SKEMA_KUNCI);
    // Tabel di skema public terbuka lewat Data API Supabase; RLS tanpa policy menutupnya walau Data API lupa dimatikan.
    await c.query('alter table kunci_orang enable row level security');
    for (const { r } of (await c.query(`select rolname r from pg_roles where rolname in ('anon', 'authenticated', 'service_role')`)).rows) await c.query(`revoke all on kunci_orang from ${r}`);
  });
}

// Baris disimpan sebagai teks tipe barisnya, jadi semua tipe kolom kembali persis tanpa pg_dump.
async function* isiDb(c, { skema, tabel }) {
  await c.query(`set local row_security = off`); // gagal, bukan diam-diam melewatkan baris, bila peran ini terkena RLS
  await c.query('set local statement_timeout = 0');
  const t = (await c.query(`select format('%I.%I', n.nspname, r.relname) nama, exists (select 1 from pg_attribute a where a.attrelid = r.oid and a.atttypid = 'bytea'::regtype and not a.attisdropped) biner
    from pg_class r join pg_namespace n on n.oid = r.relnamespace where r.relkind = 'r' and n.nspname = any($1) and ($2::text is null or r.relname = $2) order by 1`, [skema, tabel ?? null])).rows;
  const urutan = (await c.query(`select format('%I.%I', schemaname, sequencename) nama, last_value::text nilai from pg_sequences where schemaname = any($1) and last_value is not null`, [tabel ? [] : skema])).rows;
  const berkas = tabel ? [] : (await c.query('select berkas from migrasi.riwayat order by 1')).rows.map((x) => x.berkas);
  yield { format: 1, pada: new Date().toISOString(), migrasi: berkas, urutan };
  const jumlah = {};
  for (const { nama, biner } of t) {
    jumlah[nama] = 0;
    await c.query(`declare baca no scroll cursor for select x::text v from ${nama} x`);
    for (;;) {
      const r = (await c.query(`fetch ${biner ? 50 : 2000} from baca`)).rows;
      if (!r.length) break;
      jumlah[nama] += r.length;
      yield { t: nama, r: r.map((x) => x.v) };
    }
    await c.query('close baca');
  }
  yield { akhir: true, jumlah };
}
export async function simpan(conn, pilih, tujuan) {
  const sementara = tujuan + '.belum-selesai';
  await dengan(conn, (c) => transaksi(c, 'begin isolation level repeatable read, read only', () => pipeline(
    Readable.from((async function* () { for await (const x of isiDb(c, pilih)) yield JSON.stringify(x) + '\n'; })()), createGzip(), fs.createWriteStream(sementara, { mode: 0o600 }))));
  fs.renameSync(sementara, tujuan); // nama akhir hanya ada bila lengkap
}
async function* bacaCadangan(berkas) {
  const f = fs.createReadStream(berkas), g = f.pipe(createGunzip()).setEncoding('utf8');
  f.on('error', (e) => g.destroy(e));
  let sisa = '';
  for await (const x of g) { // berkas terpotong melempar galat dari sini
    const baris = (sisa + x).split('\n');
    sisa = baris.pop();
    for (const l of baris) yield JSON.parse(l);
  }
}
/** Memuat isi cadangan ke basis data yang skemanya sudah terpasang; semuanya masuk atau tidak sama sekali. */
async function muat(c, berkas, skema) {
  const { rows: pemicu } = await c.query(`select format('%I.%I', n.nspname, r.relname) t, quote_ident(g.tgname) g, g.tgenabled m from pg_trigger g join pg_class r on r.oid = g.tgrelid join pg_namespace n on n.oid = r.relnamespace where not g.tgisinternal and n.nspname = any($1)`, [skema]);
  const { rows: tabel } = await c.query(`select format('%I.%I', n.nspname, r.relname) t, array_agg(quote_ident(a.attname) order by a.attnum) k from pg_class r join pg_namespace n on n.oid = r.relnamespace join pg_attribute a on a.attrelid = r.oid
    where r.relkind = 'r' and n.nspname = any($1) and a.attnum > 0 and not a.attisdropped and a.attgenerated = '' group by 1`, [skema]);
  const kolom = new Map(tabel.map((x) => [x.t, x.k])), masuk = {};
  let kepala, akhir;
  await transaksi(c, 'begin', async () => {
    await c.query('set local statement_timeout = 0');
    await c.query('set local session_replication_role = replica'); // tanpa pemeriksaan FK; datanya sudah sah saat dicadangkan
    for (const t of new Set(pemicu.map((x) => x.t))) await c.query(`alter table ${t} disable trigger user`); // sebagian pemicu ENABLE ALWAYS
    if (kolom.size) await c.query(`truncate ${[...kolom.keys()].join(', ')}`); // katalog bawaan migrasi diganti isi cadangan
    for await (const x of bacaCadangan(berkas)) {
      if (!kepala) { kepala = x; continue; }
      if (x.akhir) { akhir = x; continue; }
      const k = kolom.get(x.t);
      if (!k) throw new Error(`Tabel ${x.t} tidak ada di skema tujuan.`);
      await c.query(`insert into ${x.t} (${k.join(', ')}) overriding system value select ${k.map((y) => `(b.b).${y}`).join(', ')} from (select unnest($1::text[])::${x.t} b) b`, [x.r]);
      masuk[x.t] = (masuk[x.t] ?? 0) + x.r.length;
    }
    if (!akhir) throw new Error('Cadangan terpotong.');
    for (const [t, n] of Object.entries(akhir.jumlah)) if ((masuk[t] ?? 0) !== n) throw new Error(`Jumlah baris ${t} tidak cocok.`);
    for (const u of kepala.urutan) await c.query('select setval($1::regclass, $2::bigint)', [u.nama, u.nilai]);
    for (const p of pemicu) await c.query(`alter table ${p.t} ${{ O: 'enable', D: 'disable', R: 'enable replica', A: 'enable always' }[p.m]} trigger ${p.g}`);
  });
  return akhir.jumlah;
}
async function kepala(berkas) { for await (const x of bacaCadangan(berkas)) { if (x.format !== 1) break; return x; } throw new Error('Bukan berkas cadangan.'); }

/** Memasang skema versi cadangan lalu memuat isinya. Menolak basis data yang sudah berisi perusahaan. */
export async function pulihkanUtama(conn, berkas) {
  const h = await kepala(berkas), { tertunda, kosong } = await migrasiTertunda(conn);
  if (!kosong && await dengan(conn, async (c) => (await c.query(`select to_regclass('inti.tenant') is not null ada`)).rows[0].ada && (await c.query('select 1 from inti.tenant limit 1')).rowCount)) throw new Error('Basis data tujuan sudah berisi perusahaan. Pulihkan hanya ke proyek yang kosong.');
  await migrasi(conn, h.migrasi);
  const ada = await dengan(conn, async (c) => (await c.query('select berkas from migrasi.riwayat order by 1')).rows.map((x) => x.berkas));
  if (ada.join() !== h.migrasi.join()) throw new Error(tertunda.length ? 'Cadangan memakai versi skema yang tidak ada di folder ini. Perbarui kode aplikasinya dulu.' : 'Skema tujuan lebih baru daripada cadangan. Pulihkan ke proyek yang kosong.');
  const jumlah = await dengan(conn, (c) => muat(c, berkas, UTAMA.skema));
  await migrasi(conn);
  return jumlah;
}
export async function pulihkanKunci(conn, berkas) {
  return dengan(conn, async (c) => {
    await c.query(SKEMA_KUNCI);
    if ((await c.query('select 1 from kunci_orang limit 1')).rowCount) throw new Error('Basis data kunci tujuan sudah berisi.');
    return muat(c, berkas, KUNCI.skema);
  });
}
/** Memulihkan sungguhan ke PostgreSQL sementara di komputer ini, lalu memeriksa segel audit dan kunci data. */
async function uji(utama, kunci) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-uji-awan-')), dir = path.join(tmp, 'pg');
  try {
    await nyalakan({ dir, port: PORT_UJI, aman: true });
    const u = await buatDb(PORT_UJI, 'utama'), k = await buatDb(PORT_UJI, 'kunci');
    await pulihkanUtama(u, utama);
    await pulihkanKunci(k, kunci);
    const r = await ringkas(u);
    if (r.segel_rusak) throw new Error(`Segel audit ${r.segel_rusak} perusahaan tidak cocok. Jangan hapus cadangan lama; periksa dulu.`);
    return r;
  } finally { await hentikan(dir); hapusDir(tmp); }
}

/** Kunci hanya disimpan salinan TERAKHIR: kunci yang dimusnahkan ikut hilang dari cadangan (F13.3). */
export async function cadangkanAwan({ pemilik, kunci }, folder) {
  for (const x of fs.readdirSync(folder)) if (/\.belum-selesai$|^kunci-baru/.test(x)) fs.rmSync(path.join(folder, x)); // sisa cadangan yang terputus
  await dengan(pemilik, (c) => c.query('select audit.segel_batch(tenant_id) from inti.tenant')); // baris yang belum disegel sulit disegel sesudah pindah klaster
  const utama = path.join(folder, `utama-${cap()}.jsonl.gz`), baru = path.join(folder, 'kunci-baru.jsonl.gz');
  try {
    await simpan(pemilik, UTAMA, utama);
    await dengan(kunci, (c) => c.query(SKEMA_KUNCI));
    await simpan(kunci, KUNCI, baru); // sesudah data utama, supaya kunci orang terbaru pasti ikut
    const r = await uji(utama, baru);
    fs.renameSync(baru, path.join(folder, 'kunci-terakhir.jsonl.gz'));
    const semua = fs.readdirSync(folder).filter((x) => /^utama-\d{8}-\d{6}\.jsonl\.gz$/.test(x)).sort();
    for (const x of semua.slice(0, Math.max(0, semua.length - SIMPAN))) fs.rmSync(path.join(folder, x));
    return { berkas: utama, ...r };
  } catch (e) {
    if (fs.existsSync(utama)) fs.renameSync(utama, utama.replace(/\.jsonl\.gz$/, '.gagal-uji.jsonl.gz')); // tidak dihitung sebagai cadangan yang baik
    throw e;
  }
}
async function cadangkan() {
  const catat = (x) => fs.appendFileSync(path.join(FOLDER, 'riwayat.log'), `${new Date().toISOString()} ${x}\n`);
  if (!fs.existsSync(FOLDER)) { fs.mkdirSync(FOLDER, { recursive: true }); await batasiFolder(FOLDER); }
  try {
    const r = await cadangkanAwan(bacaSetelan(), FOLDER);
    catat(`BERHASIL ${path.basename(r.berkas)}`);
    log(`Cadangan teruji: ${r.berkas} (${r.tenant} perusahaan, ${r.orang} orang, ${r.audit} catatan audit).`);
  } catch (e) { catat(`GAGAL ${e.message}`); throw e; }
}
async function jadwal() {
  if (process.platform !== 'win32') throw new Error('Perintah ini hanya untuk Windows. Di sistem lain pakai cron: npm run awan -- cadangkan');
  bacaSetelan();
  const ps = `$ErrorActionPreference='Stop'
$a=New-ScheduledTaskAction -Execute $env:HR_NODE -Argument ('"'+$env:HR_SKRIP+'" cadangkan') -WorkingDirectory $env:HR_AKAR
$t=New-ScheduledTaskTrigger -Daily -At 12:00
$s=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 2)
Register-ScheduledTask -TaskName 'HumanResources System - cadangan Supabase' -Action $a -Trigger $t -Settings $s -Force | Out-Null`;
  await promisify(execFile)('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { env: { ...process.env, HR_NODE: process.execPath, HR_SKRIP: fileURLToPath(import.meta.url), HR_AKAR: akar } });
  log(`Terjadwal tiap hari pukul 12.00, atau begitu komputer menyala bila terlewat. Hasilnya di ${path.join(FOLDER, 'riwayat.log')}.`);
}
async function pulihkan(berkas) {
  if (!berkas || !fs.existsSync(berkas)) throw new Error('Sebutkan berkas cadangan, misalnya: npm run awan -- pulihkan data\\cadangan-supabase\\utama-20261212-010000.jsonl.gz');
  const s = bacaSetelan(), kunci = path.join(path.dirname(berkas), 'kunci-terakhir.jsonl.gz');
  const kosong = await dengan(s.kunci, async (c) => { await c.query(SKEMA_KUNCI); return !(await c.query('select 1 from kunci_orang limit 1')).rowCount; });
  if (kosong && !fs.existsSync(kunci)) throw new Error(`Basis data kunci kosong dan ${kunci} tidak ada. Tanpa itu data sensitif tidak bisa dibaca. Letakkan kunci-terakhir.jsonl.gz di folder yang sama, lalu ulangi.`);
  if (kosong) await pulihkanKunci(s.kunci, kunci); // sebelum data utama, supaya perintah ini bisa diulang bila putus di tengah. Yang masih berisi selalu lebih baru.
  await pulihkanUtama(s.pemilik, berkas);
  await siapkan(s);
  await dengan(s.pemilik, (c) => c.query('update auth_lokal.sesi set dicabut = true')); // sesi lama dari cadangan tidak boleh hidup lagi
  const r = await ringkas(s.pemilik);
  log(`Pulih: ${r.tenant} perusahaan, ${r.orang} orang.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const perintah = {
    pasang: async () => { await siapkan(bacaSetelan()); log('Skema, peran aplikasi, dan segel audit otomatis terpasang.'); },
    admin: async () => { log(`Super Admin "Admin" ${await siapkanAdmin(bacaSetelan().pemilik, { reset: process.argv.includes('--reset'), batasJam: 1 })}. Bila baru dibuat atau direset: kata sandi Admin123, berlaku 1 jam, wajib diganti.`); },
    'pulihkan-akun': async () => console.log(kabarPulih(await pulihkanAkun(bacaSetelan().pemilik, process.argv[3], process.argv[4]))),
    cadangkan, jadwal, pulihkan: () => pulihkan(process.argv[3] && path.resolve(process.argv[3])),
  }[process.argv[2]];
  if (!perintah) { console.error('Perintah: pasang | admin [--reset] | pulihkan-akun <kode> <NIK> | cadangkan | jadwal | pulihkan <berkas>'); process.exit(1); }
  perintah().then(() => {}, (e) => { console.error('\nGAGAL:', e.message); process.exit(1); });
}

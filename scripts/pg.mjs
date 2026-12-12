// PostgreSQL 17 asli tanpa Docker, dipakai pengembangan, uji, dan mode mandiri.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sambungan } from '../src/lib/basisdata.mjs';

export const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirMigrasi = path.join(akar, 'supabase', 'migrations');

/**
 * Sandi bawaan `lokal` hanya untuk klaster pengembangan di 127.0.0.1.
 * aman=true (mode mandiri): tulisan benar-benar sampai ke disk, dan WAL disimpan cukup untuk cadangan daring.
 */
export async function nyalakan({ dir, port, sandi = 'lokal', aman = false }) {
  const galat = [];
  const s = new EmbeddedPostgres({
    databaseDir: dir, port, user: 'postgres', password: sandi, persistent: true, authMethod: aman ? 'scram-sha-256' : 'password',
    initdbFlags: ['--encoding=UTF8', '--locale=C', ...(aman ? ['--data-checksums'] : [])],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1', '-c', `shared_buffers=${aman ? '128MB' : '64MB'}`,
      ...(aman ? ['-c', 'wal_keep_size=512MB', '-c', 'max_connections=40', '-c', 'log_min_messages=warning'] : ['-c', 'fsync=off'])],
    onLog: (m) => { galat.push(String(m)); if (galat.length > 30) galat.shift(); }, onError: (e) => galat.push(String(e)),
  });
  if (!fs.existsSync(path.join(dir, 'PG_VERSION'))) await s.initialise();
  else await hentikan(dir); // sisa proses dari jendela yang ditutup paksa
  try { await s.start(); } catch (e) { throw new Error(`PostgreSQL gagal menyala di ${dir}: ${e?.message ?? ''}\n${galat.slice(-8).join('')}`, { cause: e }); }
  return s;
}
/** Mematikan klaster dengan rapi (checkpoint dulu); aman dipanggil bila sudah mati. */
export function hentikan(dir) {
  if (!fs.existsSync(path.join(dir, 'postmaster.pid'))) return Promise.resolve();
  const induk = path.join(akar, 'node_modules', '@embedded-postgres');
  const ctl = fs.readdirSync(induk).map((p) => path.join(induk, p, 'native', 'bin', process.platform === 'win32' ? 'pg_ctl.exe' : 'pg_ctl')).find((p) => fs.existsSync(p));
  return new Promise((r) => execFile(ctl, ['stop', '-D', dir, '-m', 'fast', '-w', '-t', '60'], () => r()));
}
export const url = (port, db, user = 'postgres', sandi = 'lokal') => `postgres://${user}:${encodeURIComponent(sandi)}@127.0.0.1:${port}/${db}`;

const berkasMigrasi = () => fs.readdirSync(dirMigrasi).filter((x) => x.endsWith('.sql')).sort();
async function riwayat(c) {
  await c.query('create schema if not exists migrasi; create table if not exists migrasi.riwayat(berkas text primary key, pada timestamptz not null default now())');
  return new Set((await c.query('select berkas from migrasi.riwayat')).rows.map((r) => r.berkas));
}
/** Migrasi yang belum dijalankan; dipakai untuk mencadangkan dulu sebelum mengubah skema. */
export async function migrasiTertunda(conn) {
  const c = new pg.Client(sambungan(conn));
  await c.connect();
  try { const sudah = await riwayat(c); return { tertunda: berkasMigrasi().filter((f) => !sudah.has(f)), kosong: sudah.size === 0 }; } finally { await c.end(); }
}
/** hanya: daftar berkas yang boleh dijalankan; pemulihan cadangan memasang skema persis seperti saat dicadangkan. */
export async function migrasi(conn, hanya) {
  const c = new pg.Client(sambungan(conn));
  await c.connect();
  try {
    const sudah = await riwayat(c);
    for (const f of berkasMigrasi()) {
      if (sudah.has(f) || (hanya && !hanya.includes(f))) continue;
      await c.query('begin');
      try {
        await c.query(fs.readFileSync(path.join(dirMigrasi, f), 'utf8'));
        await c.query('insert into migrasi.riwayat(berkas) values ($1)', [f]);
        await c.query('commit');
      } catch (e) {
        await c.query('rollback');
        throw new Error(`${f}: ${e.message}${e.position ? ` (posisi ${e.position})` : ''}`, { cause: e });
      }
    }
  } finally { await c.end(); }
}

export async function buatDb(port, nama, sandi = 'lokal') {
  const c = new pg.Client(url(port, 'postgres', 'postgres', sandi));
  await c.connect();
  try { await c.query(`create database "${nama}"`); } finally { await c.end(); }
  return url(port, nama, 'postgres', sandi);
}

// Windows kadang menahan berkas sebentar sesudah server berhenti; sisa folder sementara tidak menggagalkan uji.
export function hapusDir(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch { /* dibiarkan */ }
}

// Cadangan fisik daring (pg_backup_start/stop): aplikasi tetap jalan. Setiap cadangan diuji dengan dinyalakan sungguhan.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import pg from 'pg';
import { sambungan } from '../src/lib/basisdata.mjs';
import { hapusDir, hentikan, nyalakan, url } from './pg.mjs';

const KOSONGKAN = new Set(['pg_wal', 'pg_replslot', 'pg_dynshmem', 'pg_notify', 'pg_serial', 'pg_snapshots', 'pg_stat_tmp', 'pg_subtrans']);
const LEWATI = new Set(['postmaster.pid', 'postmaster.opts', 'pg_internal.init']);
/** Salin paralel (32 berkas): ribuan berkas kecil satu per satu memakan menit di Windows. mentah = salinan persis, untuk cadangan yang sudah jadi. */
export async function salin(dari, ke, mentah = false) {
  const berkas = [];
  const jelajah = async (a, b, tingkat) => {
    await fs.promises.mkdir(b, { recursive: true });
    for (const e of await fs.promises.readdir(a, { withFileTypes: true })) {
      if (!mentah && (LEWATI.has(e.name) || e.name.startsWith('pgsql_tmp'))) continue;
      const x = path.join(a, e.name), y = path.join(b, e.name);
      if (!e.isDirectory()) berkas.push([x, y]);
      else if (!mentah && tingkat === 0 && KOSONGKAN.has(e.name)) await fs.promises.mkdir(y, { recursive: true });
      else await jelajah(x, y, tingkat + 1);
    }
  };
  await jelajah(dari, ke, 0);
  let i = 0;
  await Promise.all(Array.from({ length: 32 }, async () => {
    while (i < berkas.length) {
      const [x, y] = berkas[i++];
      try { await fs.promises.copyFile(x, y); } catch (e) { if (mentah || e.code !== 'ENOENT') throw e; } // tabel dihapus saat menyalin: WAL yang memulihkan
    }
  }));
}
async function salinWal(dari, ke) {
  for (const e of await fs.promises.readdir(dari, { withFileTypes: true })) if (e.isFile() && /^[0-9A-F]{24}$|\.history$/.test(e.name)) await fs.promises.copyFile(path.join(dari, e.name), path.join(ke, e.name));
  await fs.promises.mkdir(path.join(ke, 'archive_status'), { recursive: true });
}
/** Menyalin klaster yang sedang menyala ke `tujuan` (folder baru). */
export async function cadangkan({ dir, port, sandi, tujuan }) {
  if (fs.existsSync(tujuan)) throw new Error(`Folder cadangan sudah ada: ${tujuan}`);
  const c = new pg.Client(url(port, 'postgres', 'postgres', sandi)), sementara = tujuan + '.belum-selesai';
  await c.connect();
  try {
    await fs.promises.rm(sementara, { recursive: true, force: true });
    await c.query(`select pg_backup_start('hr', true)`);
    await salin(dir, sementara);
    const [r] = (await c.query('select labelfile from pg_backup_stop(false)')).rows;
    await fs.promises.writeFile(path.join(sementara, 'backup_label'), r.labelfile);
    await salinWal(path.join(dir, 'pg_wal'), path.join(sementara, 'pg_wal'));
    await fs.promises.rename(sementara, tujuan); // nama akhir hanya ada bila lengkap
  } finally { await c.end(); }
  return tujuan;
}
/** Menyalakan SALINAN cadangan dan memeriksanya; cadangan aslinya tidak disentuh. */
export async function ujiCadangan({ folder, sandi, port, periksa }) {
  const tmp = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'hr-uji-cadangan-')), dir = path.join(tmp, 'pg');
  try {
    await salin(folder, dir, true);
    if (process.platform !== 'win32') await fs.promises.chmod(dir, 0o700);
    await nyalakan({ dir, port, sandi, aman: true });
    return await periksa(port);
  } finally { await hentikan(dir); hapusDir(tmp); }
}
/** Ringkasan isi dan keutuhan segel audit. */
export async function ringkas(conn) {
  const c = new pg.Client(sambungan(conn));
  await c.connect();
  try {
    const [r] = (await c.query(`select (select count(*)::int from inti.tenant) tenant, (select count(*)::int from inti.orang) orang, (select count(*)::int from audit.log) audit, (select max(berkas) from migrasi.riwayat) migrasi,
      (select count(*)::int from inti.tenant t where audit.periksa_segel(t.tenant_id) is not null) segel_rusak`)).rows;
    return r;
  } finally { await c.end(); }
}
export function pangkas(folder, simpan) {
  const semua = fs.readdirSync(folder).filter((x) => /^utama-\d{8}-\d{6}$/.test(x)).sort();
  for (const x of semua.slice(0, Math.max(0, semua.length - simpan))) hapusDir(path.join(folder, x));
}
/** Hanya pengguna Windows ini, SYSTEM, dan Administrators yang bisa membuka folder data. */
export async function batasiFolder(dir) {
  if (process.platform === 'win32') await promisify(execFile)('icacls', [dir, '/inheritance:r', '/grant:r', `${process.env.USERDOMAIN}\\${process.env.USERNAME}:(OI)(CI)F`, '*S-1-5-18:(OI)(CI)F', '*S-1-5-32-544:(OI)(CI)F']);
}
export const cap = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

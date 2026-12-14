import 'server-only';
import { attachDatabasePool } from '@vercel/functions/db-connections';
import pg from 'pg';
import { sambungan } from './basisdata.mjs';
import { rapikan } from './kata';

export type Klaim = { sub: string; session_id: string; aal: 'aal1' | 'aal2' };
export type Kueri = <T = Record<string, unknown>>(sql: string, p?: unknown[]) => Promise<T[]>;

// Tanggal bisnis tetap teks YYYY-MM-DD agar tidak bergeser zona.
pg.types.setTypeParser(1082, (v) => v);

/** Semua pool dibuat di sini. Di Vercel koneksi menganggur ditutup sebelum instansnya dibekukan; di tempat lain attachDatabasePool tidak berbuat apa-apa. */
export function buatPool(setelan: pg.PoolConfig, nama: string) {
  const p = new pg.Pool({ idleTimeoutMillis: 5000, connectionTimeoutMillis: 10_000, ...setelan });
  const catat = (e: Error) => console.error(`koneksi ${nama} putus`, e.message);
  p.on('error', catat); // koneksi menganggur
  p.on('connect', (c) => c.on('error', catat)); // koneksi yang sedang dipakai; tanpa pendengar ini seluruh proses mati
  attachDatabasePool(p);
  return p;
}

const global_ = globalThis as unknown as { _pool?: pg.Pool };
export function pool() {
  const url = process.env.DATABASE_URL ?? (process.env.NODE_ENV !== 'production' ? 'postgres://postgres:lokal@127.0.0.1:54320/hr' : undefined);
  if (!url) throw new Error('DATABASE_URL belum diisi');
  // 5 per instans: pooler Supabase terkecil menerima 200 klien untuk semua instans Vercel bersama.
  return (global_._pool ??= buatPool({ ...sambungan(url), max: process.env.VERCEL ? 5 : 10, options: '-c search_path=inti,extensions -c statement_timeout=15000' }, 'basis data'));
}

/** Satu transaksi sebagai peran `authenticated` dengan claim pengguna; RLS berlaku penuh. */
export async function sebagai<T>(k: Klaim, fn: (q: Kueri) => Promise<T>, batasMs?: number): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query('begin');
    await c.query(`select set_config('request.jwt.claims', $1, true), set_config('app.kanal', 'WEB', true)`, [JSON.stringify(k)]);
    if (batasMs) await c.query(`select set_config('statement_timeout', $1, true)`, [String(batasMs)]);
    await c.query('set local role authenticated');
    const r = await fn(async <B,>(sql: string, p?: unknown[]) => (await c.query(sql, p as unknown[])).rows as B[]);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally { c.release(); }
}

/** Hanya untuk layar masuk pengembangan. */
export async function sebagaiPemilikDev<T>(fn: (q: Kueri) => Promise<T>): Promise<T> {
  if (process.env.NODE_ENV === 'production') throw new Error('tidak tersedia di produksi');
  const c = await pool().connect();
  try { return await fn(async <B,>(sql: string, p?: unknown[]) => (await c.query(sql, p as unknown[])).rows as B[]); } finally { c.release(); }
}

const PESAN: Record<string, string> = {
  '42501': 'Anda tidak berwenang melakukan ini dengan jabatan aktif sekarang.',
  '23P01': 'Kursi atau fitur ini sudah dipegang pada tanggal tersebut. Copot dulu atau pilih tanggal lain.',
  '23505': 'Data ini sudah ada.',
  '22023': 'Isian atau tanggal tidak berlaku.',
  '0A000': 'Pemindahan langsung antar kursi kritis belum tersedia. Ajukan Copot dulu, lalu Lantik.',
};
/** Pesan basis data yang masih memakai istilah teknis. */
const ISTILAH: Record<string, string> = {
  'CADANGAN tanpa kursi utama lain': 'mode cadangan membutuhkan kursi utama lain', 'cakupan di luar entitas kursi': 'cakupan berada di luar PT kursi ini', 'fitur tanpa subcakupan': 'fitur ini tidak memakai cakupan tambahan',
  'hibah kursi harus dipindah atau diakhiri dulu': 'fitur kursi ini harus dipindah atau dicabut dulu', 'mode tidak sesuai katalog': 'mode ini tidak diizinkan untuk fitur tersebut', 'modul INTI selalu aktif': 'modul data inti selalu aktif',
  'modul belum boleh go-live': 'modul ini belum bisa diaktifkan', 'pemegang Lantik tidak boleh menyetujui hibah': 'pemegang hak melantik tidak boleh menyetujui pemberian fitur', 'tenant template tidak cocok': 'template ini milik perusahaan lain', 'unit anak beda entitas dari induk': 'unit harus berada di PT yang sama dengan unit di atasnya',
};
const kalimat = (s: string) => { const t = ISTILAH[s] ?? rapikan(s); return t.charAt(0).toUpperCase() + t.slice(1) + '.'; };
/** Pesan galat manusiawi (N10); detail teknis hanya di log server. */
export function pesanGalat(e: unknown): string {
  const x = e as { code?: string; message?: string };
  if (x.code === '23514' && x.message) return kalimat(x.message);
  if (x.code === '22023' && x.message?.startsWith('isian ')) return kalimat(x.message);
  if (x.code && PESAN[x.code]) return PESAN[x.code]!;
  console.error(e);
  return 'Terjadi kendala. Coba lagi; bila berulang, hubungi Admin HRD.';
}

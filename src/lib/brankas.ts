import 'server-only';
import path from 'node:path';
import pg from 'pg';
import { sambungan } from './basisdata.mjs';
import { brankas, kmsAplikasi, type Brankas } from './kunci';

// Database kunci terpisah (hr_kunci) supaya tidak ikut cadangan dan PITR basis data utama.
const g = globalThis as unknown as { _brankas?: Brankas };
export function brankasApp(): Brankas {
  if (g._brankas) return g._brankas;
  const dev = process.env.NODE_ENV !== 'production';
  const url = process.env.KUNCI_DATABASE_URL ?? (dev ? 'postgres://postgres:lokal@127.0.0.1:54320/hr_kunci' : undefined);
  if (!url) throw new Error('KUNCI_DATABASE_URL belum diisi');
  const pool = new pg.Pool({ ...sambungan(url), max: 4 });
  pool.on('error', (e) => console.error('koneksi brankas kunci putus', e.message));
  return (g._brankas = brankas(pool, kmsAplikasi(path.join(process.cwd(), '.kunci', 'induk'))));
}

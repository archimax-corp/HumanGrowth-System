import 'server-only';
import path from 'node:path';
import { sambungan } from './basisdata.mjs';
import { buatPool } from './db';
import { brankas, kmsAplikasi, type Brankas } from './kunci';

// Database kunci terpisah (hr_kunci) supaya tidak ikut cadangan dan PITR basis data utama.
const g = globalThis as unknown as { _brankas?: Brankas };
export function brankasApp(): Brankas {
  if (g._brankas) return g._brankas;
  const dev = process.env.NODE_ENV !== 'production';
  const url = process.env.KUNCI_DATABASE_URL ?? (dev ? 'postgres://postgres:lokal@127.0.0.1:54320/hr_kunci' : undefined);
  if (!url) throw new Error('KUNCI_DATABASE_URL belum diisi');
  const pool = buatPool({ ...sambungan(url), max: process.env.VERCEL ? 2 : 4 }, 'brankas kunci');
  return (g._brankas = brankas(pool, kmsAplikasi(path.join(process.cwd(), '.kunci', 'induk'))));
}

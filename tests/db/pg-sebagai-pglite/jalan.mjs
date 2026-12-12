import path from 'node:path'; import { promisify } from 'node:util'; import { execFile } from 'node:child_process';
import { akar, buatDb } from '../../../scripts/pg.mjs';
const jalan = promisify(execFile);                // bukan spawnSync: pipa log server bisa penuh lalu macet
const pengganti = akar.split(path.sep).join('/') + '/tests/db/pg-sebagai-pglite';
export async function ujiPrd(port, berkas, arg = []) {
  const d = path.join(akar, 'docs', 'riset', 'uji');
  const UJI_PG_URL = await buatDb(port, 'prd_' + berkas.replace(/\W/g, '_'));
  const { stdout } = await jalan(process.execPath, [path.join(d, berkas), pengganti, ...arg], { cwd: d, env: { ...process.env, UJI_PG_URL }, timeout: 90000, maxBuffer: 1 << 24 });
  return { lulus: (stdout.match(/^LULUS (?!\d+ TIDAK SESUAI)/gm) ?? []).length, beda: stdout.match(/^BEDA.*$/gm) ?? [] };
}

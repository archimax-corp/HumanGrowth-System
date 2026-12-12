// Cek cepat: semua migrasi terpasang bersih di klaster kosong.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { nyalakan, migrasi, buatDb, hapusDir } from './pg.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-mig-'));
const s = await nyalakan({ dir, port: 54392 });
try {
  await migrasi(await buatDb(54392, 'm'));
  console.log('migrasi OK');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await s.stop();
  hapusDir(dir);
}

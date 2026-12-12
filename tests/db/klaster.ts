import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { nyalakan, migrasi, buatDb, hapusDir } from '../../scripts/pg.mjs';

declare module 'vitest' {
  interface ProvidedContext { port: number }
}

export default async function (project: TestProject) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-uji-'));
  const port = 54393;
  const s = await nyalakan({ dir, port });
  try {
    await migrasi(await buatDb(port, 'cetakan'));
  } catch (e) {
    await s.stop();
    hapusDir(dir);
    throw e;
  }
  project.provide('port', port);
  return async () => { await s.stop(); hapusDir(dir); };
}

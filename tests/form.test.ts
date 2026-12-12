import fs from 'node:fs';
import { expect, it } from 'vitest';
import config from '../next.config';

// Form onSubmit tanpa method/action jatuh ke GET bila dikirim sebelum hidrasi: isian (sandi, data diri) masuk ke URL dan log.
it('setiap form onSubmit memakai POST', () => {
  const salah: string[] = [];
  for (const p of fs.globSync('src/**/*.tsx')) for (const m of fs.readFileSync(p, 'utf8').matchAll(/<form\b[\s\S]*?onSubmit/g))
    if (!/method="post"|action=\{/.test(m[0])) salah.push(p);
  expect(salah).toEqual([]);
});

// Tanpa worker-src blob:, pembaca .xlsx di browser menunggu selamanya tanpa pesan galat.
it('CSP mengizinkan worker blob untuk impor Excel', async () => {
  const csp = (await config.headers!())[0]!.headers.find((h) => h.key === 'Content-Security-Policy')!.value;
  expect(csp).toMatch(/worker-src 'self' blob:/);
});

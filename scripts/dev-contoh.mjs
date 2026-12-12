// npm run dev:contoh -> server pengembangan dengan pilihan akun contoh tanpa sandi (hanya 127.0.0.1).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const p = spawn(process.execPath, [path.join(akar, 'node_modules/next/dist/bin/next'), 'dev', '-H', '127.0.0.1'], { cwd: akar, stdio: 'inherit', env: { ...process.env, HR_DEV_MASUK: '1' } });
p.on('exit', (k) => process.exit(k ?? 0));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => p.kill(s));

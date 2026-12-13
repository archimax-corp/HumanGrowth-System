import net from 'node:net';
import { expect, it, vi } from 'vitest';
import { buatPool } from '@/lib/db';

vi.mock('server-only', () => ({}));
it('basis data yang putus di tengah kueri hanya menggagalkan kueri itu, bukan mematikan proses', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  // Server tiruan: menerima login tanpa sandi, lalu memutus sambungan pada kueri pertama.
  const server = net.createServer((s) => { let n = 0; s.on('error', () => {}); s.on('data', () => { if (n++) s.destroy(); else s.write(Buffer.from('520000000800000000' + '5a0000000549', 'hex')); }); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const lolos: unknown[] = [], tangkap = (e: unknown) => lolos.push(e);
  process.on('uncaughtException', tangkap);
  const pool = buatPool({ connectionString: `postgres://a:b@127.0.0.1:${(server.address() as net.AddressInfo).port}/x` }, 'uji');
  const c = await pool.connect();
  await expect(c.query('select 1')).rejects.toThrow();
  await new Promise((r) => setTimeout(r, 50));
  c.release();
  await pool.end(); server.close(); process.off('uncaughtException', tangkap);
  expect(lolos).toEqual([]);
});

import net from 'node:net';
import { expect, it } from 'vitest';
import { portWebBebas } from '../scripts/mandiri.mjs';

it.each(['127.0.0.1', '::1', '0.0.0.0'])('port yang didengar program lain di %s tidak dianggap bebas', async (host) => {
  const s = net.createServer(); await new Promise<void>((r) => s.listen(0, host, r));
  const port = (s.address() as net.AddressInfo).port;
  try { expect(await portWebBebas(port)).toBe(false); } finally { await new Promise((r) => s.close(r)); }
  expect(await portWebBebas(port)).toBe(true);
});

import { createHash } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import { buatBukti } from '@/lib/bukti';

const b = buatBukti('https://uji.supabase.co/', 'kunci-publik');
const jawab = (isi: unknown, status = 200) => { const f = vi.fn(async (_u: string, _o: RequestInit) => new Response(JSON.stringify(isi), { status })); vi.stubGlobal('fetch', f); return f; };
const google = (d: object) => ({ provider: 'google', identity_data: d });
afterEach(() => vi.unstubAllGlobals());

it('tanpa setelan tidak menghubungi siapa pun', async () => {
  const f = jawab({});
  for (const [u, k] of [[undefined, undefined], ['ISI_NANTI_URL', 'x'], ['https://uji.supabase.co', 'ISI_NANTI_KUNCI']]) expect(await buatBukti(u, k).cara()).toEqual({ google: false, email: false });
  expect(f).not.toHaveBeenCalled();
});
it('cara masuk mengikuti setelan proyek, dan mati bila tidak terbaca', async () => {
  jawab({ external: { google: true, email: false } });
  expect(await buatBukti('https://uji.supabase.co', 'k').cara()).toEqual({ google: true, email: false });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  jawab({}, 500);
  expect(await buatBukti('https://uji.supabase.co', 'k').cara()).toEqual({ google: false, email: false });
});
it('Google: PKCE S256, lalu email hanya dari satu identitas Google yang terverifikasi', async () => {
  const { rahasia, url } = b.google('https://hr.test/masuk/google/selesai'), p = new URL(url).searchParams;
  expect(p.get('code_challenge')).toBe(createHash('sha256').update(rahasia).digest('base64url'));
  expect(p.get('redirect_to')).toBe('https://hr.test/masuk/google/selesai');
  const f = jawab({ user: { email: 'korban@x.test', identities: [google({ email: 'Saya@x.test', email_verified: true }), { provider: 'email', identity_data: { email: 'korban@x.test', email_verified: true } }] } });
  expect(await b.googleSah('kode', rahasia)).toBe('saya@x.test');
  expect(JSON.parse(String(f.mock.calls[0]![1].body))).toEqual({ auth_code: 'kode', code_verifier: rahasia });
  for (const i of [[], [google({ email: 'a@x.test', email_verified: false })], [google({ email: 'a@x.test' })], [google({ email: 'a@x.test', email_verified: true }), google({ email: 'b@x.test', email_verified: true })]]) {
    jawab({ user: { email: 'a@x.test', identities: i } }); expect(await b.googleSah('k', 'r')).toBeNull();
  }
  jawab({}, 400); expect(await b.googleSah('k', 'r')).toBeNull();
});
it('kode email: harus untuk email yang sama; gangguan layanan bukan kode salah', async () => {
  jawab({ user: { email: 'a@x.test' } });
  expect([await b.kodeSah('a@x.test', '123456'), await b.kodeSah('b@x.test', '123456')]).toEqual([true, false]);
  jawab({}, 403); expect(await b.kodeSah('a@x.test', '1')).toBe(false);
  jawab({}, 429); await expect(b.kodeSah('a@x.test', '1')).rejects.toThrow('429');
});

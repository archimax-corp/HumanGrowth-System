import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// scrypt N=2^15, r=8, p=3 (OWASP); ±32 MB per pemeriksaan, jadi paling banyak 4 bersamaan.
const N = 32768, R = 8, P = 3;
let jalan = 0;
const antre: (() => void)[] = [];
async function turunkan(sandi: string, garam: Buffer): Promise<Buffer> {
  if (jalan >= 4) await new Promise<void>((r) => antre.push(r)); else jalan++;
  try {
    return await new Promise((ok, gagal) => scrypt(sandi.normalize('NFKC'), garam, 32, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? gagal(e) : ok(k))));
  } finally { const b = antre.shift(); if (b) b(); else jalan--; }
}
export async function hashSandi(sandi: string) {
  const garam = randomBytes(16);
  return `s1$${garam.toString('base64')}$${(await turunkan(sandi, garam)).toString('base64')}`;
}
const TIRUAN = `s1$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(32).toString('base64')}`;
/** Hash kosong tetap dihitung supaya lama jawaban tidak membocorkan ada-tidaknya akun. */
export async function cocokSandi(sandi: string, hash: string | null): Promise<boolean> {
  const [v, g, h] = (hash ?? TIRUAN).split('$');
  if (v !== 's1' || !g || !h || sandi.length > 200) return false;
  const a = await turunkan(sandi, Buffer.from(g, 'base64')), b = Buffer.from(h, 'base64');
  return a.length === b.length && timingSafeEqual(a, b) && hash !== null;
}
const UMUM = ['password', 'admin123', 'qwerty', '12345678', 'rahasia', 'indonesia', 'bismillah', 'sayang', 'karyawan', 'contoh123', 'welcome', 'letmein'];
/** Pesan untuk pengguna, atau null bila boleh dipakai. */
export function periksaSandi(s: string, terlarang: string[] = []): string | null {
  const k = s.normalize('NFKC').toLowerCase();
  if (s.length < 10) return 'Kata sandi minimal 10 karakter.';
  if (s.length > 200) return 'Kata sandi maksimal 200 karakter.';
  if (new Set(k).size < 5) return 'Kata sandi terlalu berulang.';
  if (UMUM.some((u) => k.includes(u) && k.length < u.length + 5)) return 'Kata sandi terlalu umum.';
  if (terlarang.some((t) => t.length >= 4 && k.includes(t.toLowerCase()))) return 'Kata sandi tidak boleh memuat nama, NIK, atau kode perusahaan.';
  return null;
}

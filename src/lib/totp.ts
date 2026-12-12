import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// RFC 6238: SHA-1, 30 detik, 6 digit (bentuk yang dipahami semua aplikasi autentikator).
const ABJAD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const rahasiaBaru = () => randomBytes(20);
export function base32(b: Buffer): string {
  let bit = 0, nilai = 0, s = '';
  for (const x of b) { nilai = (nilai << 8) | x; bit += 8; while (bit >= 5) { s += ABJAD[(nilai >>> (bit - 5)) & 31]; bit -= 5; } nilai &= (1 << bit) - 1; }
  return bit ? s + ABJAD[(nilai << (5 - bit)) & 31] : s;
}
export const langkah = (ms = Date.now()) => Math.floor(ms / 30_000);
export function kode(rahasia: Buffer, l: number): string {
  const b = Buffer.alloc(8);
  b.writeBigUInt64BE(BigInt(l));
  const h = createHmac('sha1', rahasia).update(b).digest(), o = h[19]! & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
/** Langkah waktu yang cocok (±1 untuk selisih jam) dan belum pernah dipakai, atau null. */
export function cocok(rahasia: Buffer, masukan: string, terakhir: number, ms = Date.now()): number | null {
  const m = masukan.replace(/\s/g, '');
  if (!/^\d{6}$/.test(m)) return null;
  const kini = langkah(ms);
  for (const l of [kini, kini - 1, kini + 1]) if (l > terakhir && timingSafeEqual(Buffer.from(kode(rahasia, l)), Buffer.from(m))) return l;
  return null;
}
export const uri = (rahasia: Buffer, akun: string) => `otpauth://totp/${encodeURIComponent('HumanResources System:' + akun)}?secret=${base32(rahasia)}&issuer=${encodeURIComponent('HumanResources System')}`;

import type { Brankas } from './kunci';
import { JENIS, type JenisSensitif } from './samar';
export { JENIS, samarkan, type JenisSensitif } from './samar';

const PTKP = /^(TK|K|K\/I)\/[0-3]$/;

/** Menormalkan dan memeriksa format; melempar pesan untuk pengguna. */
export function periksa(jenis: JenisSensitif, mentah: string): string {
  const s = mentah.normalize('NFC').trim(), angka = s.replace(/[\s.\-]/g, '');
  switch (jenis) {
    case 'NIK_KTP': if (!/^\d{16}$/.test(angka)) throw new GalatIsian('NIK KTP harus 16 digit.'); return angka;
    case 'NPWP': if (!/^(\d{15}|\d{16})$/.test(angka)) throw new GalatIsian('NPWP harus 15 atau 16 digit.'); return angka;
    case 'REKENING': if (!/^\d{5,20}$/.test(angka)) throw new GalatIsian('Nomor rekening harus 5–20 digit.'); return angka;
    case 'STATUS_PTKP': if (!PTKP.test(s)) throw new GalatIsian('Status PTKP: TK/0–3, K/0–3, atau K/I/0–3.'); return s;
    case 'DATA_ASAL': throw new GalatIsian('Data asal impor tidak bisa diubah.');
    default: if (!s || s.length > 200) throw new GalatIsian('Isian kosong atau terlalu panjang.'); return s;
  }
}
export class GalatIsian extends Error {}

export async function siapkan(b: Brankas, tenant: string, orang: string, jenis: JenisSensitif, mentah: string) {
  const v = periksa(jenis, mentah), k = await b.kunci(tenant, orang, 'SENSITIF', jenis, v);
  return {
    isi: k.isi, kunciId: k.kunciId, akhir2: JENIS[jenis].samar ? v.slice(-2) : null,
    indeks: jenis === 'NIK_KTP' || jenis === 'NPWP' ? await b.indeks(tenant, jenis, v) : null,
  };
}

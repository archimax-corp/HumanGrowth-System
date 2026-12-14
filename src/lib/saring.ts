export type Nilai = string | number | null | undefined;
export type AturanDaftar<T> = {
  /** Teks yang dicari. */
  teks: (b: T) => Nilai[];
  saring?: { label: string; nilai: (b: T) => Nilai; pilihan?: { v: string; t: string }[] }[];
  /** Pilihan pertama adalah urutan awal; arah -1 berarti terbesar dulu. */
  urut: { label: string; nilai: (b: T) => Nilai; arah?: 1 | -1 }[];
};
/** Semua kata harus ada, urutannya bebas. Baris tanpa nilai selalu di akhir urutan. */
export function saringUrut<T>(baris: readonly T[], a: AturanDaftar<T>, cari: string, pilih: string[], urut: number): T[] {
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean), u = a.urut[urut] ?? a.urut[0]!, kosong = (x: Nilai) => x === null || x === undefined || x === '';
  return baris.filter((b) => {
    if (a.saring?.some((s, i) => pilih[i] && String(s.nilai(b) ?? '') !== pilih[i])) return false;
    const isi = kata.length ? a.teks(b).filter((x) => !kosong(x)).join(' ').toLowerCase() : '';
    return kata.every((k) => isi.includes(k));
  }).sort((x, y) => {
    const p = u.nilai(x), q = u.nilai(y);
    if (kosong(p) || kosong(q)) return Number(kosong(p)) - Number(kosong(q));
    return (typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q), 'id', { numeric: true })) * (u.arah ?? 1);
  });
}

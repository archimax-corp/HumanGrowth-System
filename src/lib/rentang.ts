export type Rentang = { dari: string; sampai: string };
const iso = (t: number, b: number, h: number) => new Date(Date.UTC(t, b, h)).toISOString().slice(0, 10);
const sah = (s: unknown): s is string => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/** Pilihan cepat; "Tahun ini" adalah rentang awal. */
export function pilihanRentang(hari: string): (Rentang & { label: string })[] {
  const t = Number(hari.slice(0, 4)), b = Number(hari.slice(5, 7)) - 1;
  return [
    { label: 'Bulan ini', dari: iso(t, b, 1), sampai: iso(t, b + 1, 0) }, { label: 'Bulan lalu', dari: iso(t, b - 1, 1), sampai: iso(t, b, 0) },
    { label: '3 bulan terakhir', dari: iso(t, b - 2, 1), sampai: iso(t, b + 1, 0) }, { label: 'Tahun ini', dari: iso(t, 0, 1), sampai: iso(t, 11, 31) }, { label: 'Tahun lalu', dari: iso(t - 1, 0, 1), sampai: iso(t - 1, 11, 31) },
  ];
}
/** Rentang dari alamat. Yang tidak sah atau terbalik diganti tahun berjalan. */
export function bacaRentang(dari: unknown, sampai: unknown, hari: string): Rentang {
  if (sah(dari) && sah(sampai) && dari <= sampai) return { dari, sampai };
  const { dari: d, sampai: s } = pilihanRentang(hari)[3]!;
  return { dari: d, sampai: s };
}
/** Tanggal pertama setiap bulan yang tersentuh rentang. */
export function bulanRentang({ dari, sampai }: Rentang): string[] {
  const t = Number(dari.slice(0, 4)), b = Number(dari.slice(5, 7)) - 1, n = (Number(sampai.slice(0, 4)) - t) * 12 + Number(sampai.slice(5, 7)) - 1 - b;
  return Array.from({ length: n + 1 }, (_, i) => iso(t, b + i, 1));
}
export const labelRentang = ({ dari, sampai }: Rentang) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).formatRange(new Date(dari), new Date(sampai));

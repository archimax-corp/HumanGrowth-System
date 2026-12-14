import type { Bidang } from '@/komponen/dialog-isian';
import { ALASAN, BULAN, KELOMPOK, STATUS, TINGKAT, type Permintaan } from '@/lib/mpp';

export type Opsi = { v: string; t: string }[];
export const opsi = (o: Record<string, string>): Opsi => Object.entries(o).map(([v, t]) => ({ v, t }));
/** Bulan dari setahun sebelum sampai setahun sesudah. */
export const pilihanBulan = (pusat: string): Opsi => [-1, 0, 1].flatMap((g) => BULAN.map((b, i) => { const t = Number(pusat.slice(0, 4)) + g; return { v: `${t}-${String(i + 1).padStart(2, '0')}-01`, t: `${b} ${t}` }; }));
export const dengan = (daftar: string[], ada?: string | null): Opsi => [...new Set(ada ? [ada, ...daftar] : daftar)].map((x) => ({ v: x, t: x }));

export function borang(kursi: Opsi, hari: string, p?: Permintaan): Bidang[] {
  const bulan = pilihanBulan(p?.bulan ?? hari);
  const lama = p?.kursi_id && !kursi.some((k) => k.v === p.kursi_id) ? [{ v: p.kursi_id, t: `${p.jabatan} · ${p.unit}` }] : []; // kursi yang sudah ditutup
  return [
    { nama: 'kursi', label: 'Kursi jabatan', pilihan: [...lama, ...kursi], awal: p?.kursi_id ?? undefined, wajib: p?.asal !== 'IMPOR', ket: p?.asal === 'IMPOR' ? 'Riwayat impor boleh tanpa kursi.' : 'Unit dan nama jabatan mengikuti kursi ini.' },
    ...(p && !p.kursi_id ? [{ nama: 'jabatan', label: 'Nama jabatan', awal: p.jabatan } satisfies Bidang] : []),
    { nama: 'kelompok', label: 'Kelompok', pilihan: opsi(KELOMPOK), awal: p?.kelompok },
    { nama: 'bulan', label: 'Bulan permintaan', pilihan: bulan, awal: p?.bulan ?? `${hari.slice(0, 7)}-01` },
    { nama: 'jumlah', label: 'Jumlah diminta', jenis: 'angka', min: 0, maks: 100_000, awal: String(p?.jumlah ?? 1) },
    { nama: 'status', label: 'Status', pilihan: opsi(STATUS), awal: p?.status ?? 'MENUNGGU' },
    { nama: 'target', label: 'Target yang disetujui', jenis: 'angka', min: 0, maks: 100_000, awal: String(p?.target ?? 0), ket: 'Hanya dihitung bila statusnya Disetujui.' },
    { nama: 'bulan_target', label: 'Bulan target terpenuhi', pilihan: bulan, awal: p?.bulan_target ?? undefined, wajib: false },
    { nama: 'bulan_selesai', label: 'Bulan selesai', pilihan: bulan, awal: p?.bulan_selesai ?? undefined, wajib: false },
    { nama: 'tingkat', label: 'Tingkat jabatan', pilihan: dengan(TINGKAT, p?.tingkat), awal: p?.tingkat ?? undefined, wajib: false },
    { nama: 'alasan', label: 'Alasan kebutuhan', pilihan: dengan(ALASAN, p?.alasan), awal: p?.alasan ?? undefined, wajib: false },
    { nama: 'lokasi', label: 'Lokasi kerja', awal: p?.lokasi ?? undefined, wajib: false, maks: 100 },
    { nama: 'realisasi_manual', label: 'Realisasi manual', jenis: 'angka', min: 0, maks: 100_000, awal: p?.realisasi_manual?.toString(), wajib: false, ket: 'Kosongkan supaya mengikuti jumlah pelamar yang diterima.' },
    { nama: 'catatan', label: 'Catatan', awal: p?.catatan ?? undefined, wajib: false, maks: 2000, ket: 'Jangan menulis nama atau nomor HP pelamar.' },
  ];
}

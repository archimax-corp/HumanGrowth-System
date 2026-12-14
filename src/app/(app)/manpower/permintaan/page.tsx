import type { Metadata } from 'next';
import { hitung } from '@/lib/mpp';
import { denganSesi } from '@/lib/sesi';
import { ambilCatatan, ambilKursi, ambilPermintaan, hakMpp, hariIni, pilihTahun } from '../data';
import { Kepala } from '../kepala';
import { Daftar, Tambah } from './daftar';

export const metadata: Metadata = { title: 'Permintaan karyawan' };
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp();
  const d = await denganSesi(async (q) => ({ p: await ambilPermintaan(q), c: await ambilCatatan(q), kursi: hak.kelola ? await ambilKursi(q) : [], hari: await hariIni(q) }));
  const { tahun, ada } = pilihTahun((await searchParams).tahun, d.p, d.hari);
  const baris = hitung(d.p, d.c, tahun).daftar.map(({ p, c, target, realisasi }) => ({ id: p.id, tiket: p.tiket, unit: p.unit, kelompok: p.kelompok, tingkat: p.tingkat, jabatan: p.jabatan, bulan: p.bulan, status: p.status, jumlah: p.jumlah, target, realisasi, pelamar: c.masuk }));
  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <Kepala judul="Permintaan karyawan" tahun={tahun} ada={ada} hak={hak}>{hak.kelola && <Tambah kursi={d.kursi} hari={d.hari} />}</Kepala>
      <Daftar baris={baris} />
    </div>
  );
}

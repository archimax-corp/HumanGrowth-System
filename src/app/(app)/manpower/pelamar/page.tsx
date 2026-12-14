import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { denganSesi } from '@/lib/sesi';
import { ambilPelamar, ambilTiket, hakMpp, hariIni, pilihTahun } from '../data';
import { Kepala } from '../kepala';
import { DaftarPelamar, TambahPelamar } from './daftar';

export const metadata: Metadata = { title: 'Data pelamar' };
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp(), s = await searchParams;
  if (!hak.kelola) redirect('/manpower');
  const d = await denganSesi(async (q) => ({ p: await ambilPelamar(q), tiket: await ambilTiket(q), hari: await hariIni(q) }));
  const { tahun, ada } = pilihTahun(s.tahun, d.p, d.hari), cari = typeof s.cari === 'string' ? s.cari : '';
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <Kepala judul="Data pelamar" tahun={tahun} ada={ada} hak={hak}><TambahPelamar tiket={d.tiket} hari={d.hari} /></Kepala>
      <DaftarPelamar key={`${tahun} ${cari}`} baris={d.p.filter((x) => Number(x.bulan.slice(0, 4)) === tahun)} tiket={d.tiket} hari={d.hari} cariAwal={cari} impor={hak.seluruh} />
    </div>
  );
}

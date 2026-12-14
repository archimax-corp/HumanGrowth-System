import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { denganSesi } from '@/lib/sesi';
import { ambilBatch, ambilProgram, hakMpp, hariIni, pilihTahun } from '../../data';
import { Kepala } from '../../kepala';
import { Bagian } from '../bagian';
import { DaftarBatch, TambahBatch } from './daftar';

export const metadata: Metadata = { title: 'Hasil training' };
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp();
  if (!hak.lihatSeluruh) redirect('/manpower/pengembangan');
  const d = await denganSesi(async (q) => ({ b: await ambilBatch(q), p: await ambilProgram(q), hari: await hariIni(q) }));
  const { tahun, ada } = pilihTahun((await searchParams).tahun, d.b, d.hari);
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <Kepala judul="Data People Development" tahun={tahun} ada={ada} hak={hak}>{hak.seluruh && <TambahBatch program={d.p} hari={d.hari} />}</Kepala>
      <Bagian aktif="hasil" tahun={tahun} />
      <DaftarBatch baris={d.b.filter((x) => Number(x.bulan.slice(0, 4)) === tahun)} program={d.p} impor={hak.seluruh} />
    </div>
  );
}

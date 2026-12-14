import type { Metadata } from 'next';
import { denganSesi } from '@/lib/sesi';
import { ambilProgram, ambilUnit, hakMpp, hariIni, pilihTahun } from '../data';
import { Kepala } from '../kepala';
import { DaftarProgram, TambahProgram } from './daftar';

export const metadata: Metadata = { title: 'Data People Development' };
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp();
  const d = await denganSesi(async (q) => ({ p: await ambilProgram(q), unit: hak.kelola ? await ambilUnit(q) : [], hari: await hariIni(q) }));
  const { tahun, ada } = pilihTahun((await searchParams).tahun, d.p.map((x) => ({ bulan: x.tanggal_rencana })), d.hari);
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <Kepala judul="Data People Development" tahun={tahun} ada={ada} hak={hak}>{hak.kelola && <TambahProgram unit={d.unit} hari={d.hari} seluruh={hak.seluruh} />}</Kepala>
      <DaftarProgram key={tahun} baris={d.p.filter((x) => Number(x.tanggal_rencana.slice(0, 4)) === tahun)} unit={d.unit} hari={d.hari} hak={hak} />
    </div>
  );
}

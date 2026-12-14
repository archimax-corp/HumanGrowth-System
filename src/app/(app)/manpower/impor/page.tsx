import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { denganSesi } from '@/lib/sesi';
import { hakMpp, hariIni } from '../data';
import { Kepala, Pil } from '../kepala';
import { FormImpor } from './form';
import { FormHasil, FormProgram } from './training';

export const metadata: Metadata = { title: 'Impor Manpower Plan' };
export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp(), s = (await searchParams).jenis, jenis = s === 'rencana' || s === 'hasil' ? s : 'mpp';
  if (!hak.seluruh) redirect('/manpower');
  const d = await denganSesi(async (q) => ({
    unit: await q<{ v: string; t: string }>(`select u.unit_id v, u.nama t from unit_organisasi_versi u join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari where u.dicatat_sampai = 'infinity' order by u.nama`),
    sudah: await q<{ tahun: number; n: number }>({ mpp: `select extract(year from bulan)::int tahun, count(*)::int n from mpp_permintaan where asal = 'IMPOR' group by 1`, rencana: `select extract(year from tanggal_rencana)::int tahun, count(*)::int n from mpp_program where asal = 'IMPOR' group by 1 order by 1`,
      hasil: `select extract(year from bulan)::int tahun, count(*)::int n from mpp_batch where asal = 'IMPOR' group by 1 order by 1` }[jenis]), ini: Number((await hariIni(q)).slice(0, 4)),
  }));
  return <div className="mx-auto grid max-w-4xl gap-6"><Kepala judul="Impor Manpower Plan" hak={hak} />
    <Pil label="Jenis berkas" isi={[['mpp', 'Permintaan dan pelamar'], ['rencana', 'Rencana training'], ['hasil', 'Hasil training']].map(([v, teks]) => ({ ke: `/manpower/impor?jenis=${v}`, teks: teks!, aktif: jenis === v }))} />
    {jenis === 'rencana' ? <FormProgram unit={d.unit} sudah={d.sudah} /> : jenis === 'hasil' ? <FormHasil sudah={d.sudah} /> : <FormImpor {...d} />}</div>;
}

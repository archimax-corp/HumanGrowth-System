import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { denganSesi } from '@/lib/sesi';
import { hakMpp, hariIni } from '../data';
import { Kepala } from '../kepala';
import { FormImpor } from './form';

export const metadata: Metadata = { title: 'Impor Manpower Plan' };
export default async function Halaman() {
  const hak = await hakMpp();
  if (!hak.seluruh) redirect('/manpower');
  const d = await denganSesi(async (q) => ({
    unit: await q<{ v: string; t: string }>(`select u.unit_id v, u.nama t from unit_organisasi_versi u join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari where u.dicatat_sampai = 'infinity' order by u.nama`),
    sudah: await q<{ tahun: number; n: number }>(`select extract(year from bulan)::int tahun, count(*)::int n from mpp_permintaan where asal = 'IMPOR' group by 1`), ini: Number((await hariIni(q)).slice(0, 4)),
  }));
  return <div className="mx-auto grid max-w-4xl gap-6"><Kepala judul="Impor Manpower Plan" hak={hak} /><FormImpor {...d} /></div>;
}

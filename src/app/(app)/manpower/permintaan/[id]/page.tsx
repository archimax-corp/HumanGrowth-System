import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { jumlahkan, KELOMPOK, namaBulan, resmi, STATUS } from '@/lib/mpp';
import { denganSesi } from '@/lib/sesi';
import { ambilCatatan, ambilKursi, ambilPermintaan, hakMpp, hariIni } from '../../data';
import { Rinci } from './rinci';

export const metadata: Metadata = { title: 'Rincian permintaan' };
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const hak = await hakMpp(), { id } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const d = await denganSesi(async (q) => ({
    p: (await ambilPermintaan(q)).find((x) => x.id === id.toLowerCase()), c: await ambilCatatan(q, id), kursi: hak.kelola ? await ambilKursi(q) : [], hari: await hariIni(q),
    orang: (await q('select 1 from mpp_orang where permintaan_id = $1 limit 1', [id])).length > 0,
    boleh: hak.kelola && (await q(`select 1 from mpp_permintaan where permintaan_id = $1 and unit_id in (select mpp_unit_saya('MPP.KELOLA'))`, [id])).length > 0,
  }));
  if (!d.p) notFound();
  const p = d.p, r = resmi(p, jumlahkan(d.c).diterima);
  const isi: [string, string | number | null][] = [
    ['Status', STATUS[p.status]], ['Kelompok', KELOMPOK[p.kelompok]], ['Jumlah diminta', p.jumlah], ['Target', p.target],
    ['Realisasi', p.status === 'DISETUJUI' ? `${r.realisasi}${p.realisasi_manual === null ? '' : ' (diisi manual)'}` : 'Dihitung sesudah disetujui'],
    ['Bulan permintaan', namaBulan(p.bulan)], ['Bulan target', namaBulan(p.bulan_target)], ['Bulan selesai', namaBulan(p.bulan_selesai)], ['Tingkat jabatan', p.tingkat], ['Lokasi kerja', p.lokasi], ['Alasan', p.alasan], ['Kanal utama', p.sumber],
    ['Asal data', p.asal === 'IMPOR' ? `Riwayat impor${p.kursi_id ? '' : ', tanpa kursi'}` : 'Dibuat di aplikasi'], ['Catatan', p.catatan],
  ];
  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <div>
        <Link href={`/manpower/permintaan?tahun=${p.bulan.slice(0, 4)}`} className="inline-flex min-h-10 items-center text-sm text-biru underline-offset-2 hover:underline">Permintaan karyawan</Link>
        <h1 className="text-3xl font-semibold text-balance">{p.jabatan}</h1><p className="text-teks-2">{p.unit} · {p.tiket}</p>
      </div>
      <dl className="kartu grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{isi.filter(([, v]) => v !== null).map(([l, v]) => <div key={l} className="min-w-0"><dt className="text-sm text-teks-2">{l}</dt><dd className="font-medium break-words">{v}</dd></div>)}</dl>
      <Rinci p={p} catatan={d.c} kursi={d.kursi} hari={d.hari} kelola={d.boleh} orang={d.orang} />
    </div>
  );
}

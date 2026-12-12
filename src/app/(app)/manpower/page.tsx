import type { Metadata } from 'next';
import Link from 'next/link';
import { hitung, rasio } from '@/lib/mpp';
import { denganSesi } from '@/lib/sesi';
import { ambilCatatan, ambilPermintaan, hakMpp, hariIni, pilihTahun } from './data';
import { PerBulan, PerUnit, TahapSeleksi } from './grafik';
import { Kepala, UbahTarget } from './kepala';

export const metadata: Metadata = { title: 'Manpower Plan' };
const persen = (x: number) => `${(Math.round(x * 1000) / 10).toLocaleString('id-ID')}%`;

export default async function Halaman({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const hak = await hakMpp();
  const d = await denganSesi(async (q) => ({ p: await ambilPermintaan(q), c: await ambilCatatan(q), target: Number((await q<{ t: string }>('select target t from mpp_target'))[0]?.t ?? 0.85), hari: await hariIni(q) }));
  const { tahun, ada } = pilihTahun((await searchParams).tahun, d.p, d.hari), h = hitung(d.p, d.c, tahun), kpi = rasio(h.total);
  const angka = [['Permintaan', h.total.permintaan], ['Target', h.total.target], ['Realisasi', h.total.realisasi], ['Pelamar', h.total.pelamar], ['Dipanggil', h.total.dipanggil], ['Diterima', h.total.diterima]] as const;
  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <Kepala judul="Manpower Plan" tahun={tahun} ada={ada} impor={hak.seluruh} />
      {!h.daftar.length ? <div className="kartu grid justify-items-start gap-3 p-6"><h2 className="text-xl font-semibold">Belum ada permintaan karyawan di tahun {tahun}</h2>
        <p className="max-w-prose text-teks-2">{hak.kelola ? 'Tambahkan permintaan satu per satu, atau masukkan riwayat dari berkas Excel Manpower Plan.' : 'Angka muncul sesudah HRD mencatat permintaan.'}</p>
        {hak.kelola && <div className="flex flex-wrap gap-2"><Link href="/manpower/permintaan" className="tombol lapis gradasi text-white">Tambah permintaan</Link>{hak.seluruh && <Link href="/manpower/impor" className="tombol lapis border border-garis text-biru">Impor dari Excel</Link>}</div>}</div>
      : <div className="grid gap-4 lg:grid-cols-2">
        <div className="kartu grid gap-6 p-5 lg:col-span-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center">
          <section aria-labelledby="kpi"><h2 id="kpi" className="text-teks-2">Realisasi dibanding target</h2>
            <p className="my-1 text-5xl font-semibold">{h.total.target ? persen(kpi) : 'Belum ada target'}</p>
            <div aria-hidden className="relative mt-3 h-2.5 rounded-full bg-wadah-hijau"><div className="h-full rounded-full bg-hijau" style={{ width: `${Math.min(kpi, 1) * 100}%` }} /><span className="absolute -inset-y-1 w-0.5 bg-teks" style={{ left: `calc(${d.target * 100}% - 1px)` }} /></div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm">{h.total.target > 0 && <span className="font-medium">{kpi >= d.target ? 'Tercapai' : 'Belum tercapai'}</span>}<span className="text-teks-2">Target {persen(d.target)}</span>{hak.seluruh && <UbahTarget target={d.target} />}</div></section>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">{angka.map(([l, v]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-3xl font-semibold">{v.toLocaleString('id-ID')}</dd></div>)}</dl>
        </div>
        <PerBulan d={h.bulan} />
        <PerUnit id="pu" judul="Per unit" d={h.unit} className="lg:row-span-2" />
        <PerUnit id="pk" judul="Departemen dan bisnis unit" d={h.kelompok} />
        <TahapSeleksi d={h.tahap} />
      </div>}
    </div>
  );
}

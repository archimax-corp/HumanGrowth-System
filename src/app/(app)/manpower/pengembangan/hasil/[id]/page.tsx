import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { namaBulan, type Peserta } from '@/lib/mpp';
import { denganSesi } from '@/lib/sesi';
import { ambilBatch, ambilProgram, hakMpp, hariIni } from '../../../data';
import { persen } from '../angka';
import { Rinci } from './rinci';

export const metadata: Metadata = { title: 'Rincian hasil training' };
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const hak = await hakMpp(), { id } = await params;
  if (!hak.lihatSeluruh) redirect('/manpower/pengembangan');
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const d = await denganSesi(async (q) => ({
    b: (await ambilBatch(q, id))[0], p: await ambilProgram(q), hari: await hariIni(q),
    peserta: await q<Peserta>('select peserta_id id, diubah_pada::text versi, nama, unit, jabatan, pre::float[] pre, post::float[] post, reaksi, perilaku, dampak, catatan from mpp_peserta where batch_id = $1 order by nama', [id]),
  }));
  const b = d.b;
  if (!b) notFound();
  const isi: [string, string | null | undefined][] = [['Kode batch', b.kode], ['Kloter', b.kloter], ['Pelaksanaan', b.tanggal ?? namaBulan(b.bulan)], ['Program di rencana', d.p.find((x) => x.id === b.program)?.nama ?? 'Belum tersambung'], ['Kategori', b.kategori], ['Penyelenggara', b.penyelenggara], ['Lokasi', b.lokasi], ['Nomor laporan', b.dokumen], ['Tujuan', b.tujuan], ['Standar', b.standar]];
  const angka: [string, string][] = [['Efektivitas', persen(b.lulus, b.dinilai)], ['Target', b.target === null ? 'Belum diisi' : persen(b.target, 1)], ['Mencapai standar', `${b.lulus} dari ${b.dinilai}`], ['Peserta', String(b.peserta)]];
  return (
    <div className="mx-auto grid max-w-7xl gap-6">
      <div><Link href={`/manpower/pengembangan/hasil?tahun=${b.bulan.slice(0, 4)}`} className="text-sm text-biru">Hasil training</Link><h1 className="text-3xl font-semibold">{b.nama}</h1></div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{angka.map(([l, v]) => <div key={l} className="kartu flex flex-col-reverse justify-end p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
      <dl className="kartu grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">{isi.filter(([, v]) => v).map(([l, v]) => <div key={l}><dt className="text-sm text-teks-2">{l}</dt><dd>{v}</dd></div>)}</dl>
      {hak.seluruh ? <Rinci batch={b} peserta={d.peserta} program={d.p} hari={d.hari} /> : <p className="text-sm text-teks-2">Nama dan nilai peserta hanya terlihat oleh pengelola Manpower Plan seluruh perusahaan.</p>}
    </div>
  );
}

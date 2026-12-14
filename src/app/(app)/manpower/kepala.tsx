'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { DialogIsian } from '@/komponen/dialog-isian';
import { aturTarget } from './aksi';

export function Kepala({ judul, tahun, ada, hak, children }: { judul: string; tahun?: number; ada?: number[]; hak: { kelola: boolean; seluruh: boolean }; children?: React.ReactNode }) {
  const jalur = usePathname(), router = useRouter(), [sibuk, mulai] = useTransition(), t = tahun ? `?tahun=${tahun}` : '';
  const bagian: [string, string][] = [['/manpower', 'Dasbor'], ['/manpower/permintaan', 'Permintaan'], ...(hak.kelola ? [['/manpower/pelamar', 'Data Pelamar'] as [string, string]] : []), ['/manpower/pengembangan', 'Data People Development'], ...(hak.seluruh ? [['/manpower/impor', 'Impor'] as [string, string]] : [])];
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-semibold">{judul}</h1>
        <div className="flex flex-wrap items-center gap-2">{ada && <label className="flex items-center gap-2 text-sm text-teks-2">Tahun<select className="isian text-base text-teks" value={tahun} disabled={sibuk} onChange={(e) => { const v = e.target.value; mulai(() => router.push(`${jalur}?tahun=${v}`)); }}>{ada.map((x) => <option key={x}>{x}</option>)}</select></label>}{children}</div></div>
      <nav aria-label="Bagian Manpower Plan" className="flex gap-1 overflow-x-auto border-b border-garis-tipis">
        {bagian.map(([h, l]) => <Link key={h} href={h === '/manpower/impor' ? h : h + t} aria-current={jalur === h ? 'page' : undefined} className="lapis inline-flex min-h-12 shrink-0 items-center border-b-2 border-transparent px-4 font-medium text-teks-2 aria-[current=page]:border-hijau aria-[current=page]:text-teks">{l}</Link>)}
      </nav>
    </div>
  );
}
export function UbahTarget({ target }: { target: number }) {
  const [buka, setBuka] = useState(false);
  return <><button type="button" onClick={() => setBuka(true)} className="lapis min-h-10 rounded-full px-3 text-sm font-medium text-biru">Ubah target</button>
    {buka && <DialogIsian tutup={() => setBuka(false)} isi={{ judul: 'Target pemenuhan', tombol: 'Simpan', kirim: aturTarget, bidang: [{ nama: 'target', label: 'Target (%)', jenis: 'angka', min: 1, maks: 100, awal: String(Math.round(target * 100)) }] }} />}</>;
}

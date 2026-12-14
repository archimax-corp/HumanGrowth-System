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
        <div className="flex flex-wrap items-center gap-2">{ada && <label className="flex items-center gap-2 text-sm text-teks-2">Tahun<select className="isian text-base text-teks" value={tahun} disabled={sibuk} onChange={(e) => { const v = e.target.value; mulai(() => { const q = new URLSearchParams(location.search); q.set('tahun', v); router.push(`${jalur}?${q}`); }); }}>{ada.map((x) => <option key={x}>{x}</option>)}</select></label>}{children}</div></div>
      <nav aria-label="Bagian Manpower Plan" className="flex gap-1 overflow-x-auto border-b border-garis-tipis">
        {bagian.map(([h, l]) => <Link key={h} href={h === '/manpower/impor' ? h : h + t} aria-current={jalur === h || (h !== '/manpower' && jalur.startsWith(`${h}/`)) ? 'page' : undefined} className="lapis inline-flex min-h-12 shrink-0 items-center border-b-2 border-transparent px-4 font-medium text-teks-2 aria-[current=page]:border-hijau aria-[current=page]:text-teks">{l}</Link>)}
      </nav>
    </div>
  );
}
export function Pil({ label, isi }: { label: string; isi: { ke: string; teks: string; aktif: boolean }[] }) {
  return <nav aria-label={label} className="flex flex-wrap gap-2">{isi.map((x) => <Link key={x.ke} href={x.ke} aria-current={x.aktif ? 'page' : undefined} className="lapis inline-flex min-h-11 items-center rounded-full border border-garis px-4 font-medium text-teks-2 aria-[current=page]:border-hijau aria-[current=page]:bg-wadah-hijau aria-[current=page]:text-di-wadah-hijau">{x.teks}</Link>)}</nav>;
}
/** Saringan dasbor disimpan di alamat, jadi semua angka dan grafik ikut. */
export function SaringDasbor({ kelompok, unit, pilihan }: { kelompok: string; unit: string; pilihan: { kelompok: { v: string; t: string }[]; unit: string[] } }) {
  const jalur = usePathname(), router = useRouter(), [sibuk, mulai] = useTransition();
  const atur = (x: Record<string, string>) => mulai(() => { const q = new URLSearchParams(location.search); for (const [k, v] of Object.entries(x)) if (v) q.set(k, v); else q.delete(k); router.push(`${jalur}?${q}`, { scroll: false }); });
  return (
    <div role="search" className="grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap">
      <label className="grid min-w-0 gap-1 text-sm text-teks-2 sm:w-52">Kelompok<select className="isian truncate text-base text-teks" value={kelompok} disabled={sibuk} onChange={(e) => atur({ kelompok: e.target.value, unit: '' })}><option value="">Semua kelompok</option>{pilihan.kelompok.map((p) => <option key={p.v} value={p.v}>{p.t}</option>)}</select></label>
      <label className="grid min-w-0 gap-1 text-sm text-teks-2 sm:w-64">Unit<select className="isian truncate text-base text-teks" value={unit} disabled={sibuk} onChange={(e) => atur({ unit: e.target.value })}><option value="">Semua unit</option>{pilihan.unit.map((u) => <option key={u}>{u}</option>)}</select></label>
      {(kelompok || unit) && <button type="button" disabled={sibuk} onClick={() => atur({ kelompok: '', unit: '' })} className="lapis min-h-12 rounded-full px-4 text-sm font-medium text-biru">Hapus saringan</button>}
    </div>
  );
}
export function UbahTarget({ target }: { target: number }) {
  const [buka, setBuka] = useState(false);
  return <><button type="button" onClick={() => setBuka(true)} className="lapis min-h-10 rounded-full px-3 text-sm font-medium text-biru">Ubah target</button>
    {buka && <DialogIsian tutup={() => setBuka(false)} isi={{ judul: 'Target pemenuhan', tombol: 'Simpan', kirim: aturTarget, bidang: [{ nama: 'target', label: 'Target (%)', jenis: 'angka', min: 1, maks: 100, awal: String(Math.round(target * 100)) }] }} />}</>;
}

'use client';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Hasil } from '@/lib/mpp';
import { Kosong, useSaring } from './saring';

const SERI = [['permintaan', 'Permintaan', 'bg-grafik-1'], ['target', 'Target', 'bg-grafik-2'], ['realisasi', 'Realisasi', 'bg-grafik-3']] as const;
const n = (x: number) => x.toLocaleString('id-ID'), persen = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('id-ID')}%` : 'Tanpa target');

function Legenda() {
  return <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-teks-2">{SERI.map(([k, l, w]) => <li key={k} className="flex items-center gap-2"><span aria-hidden className={`size-3 rounded-sm ${w}`} />{l}</li>)}</ul>;
}
type Baris = Record<string, string | number>;
/** Kartu grafik; setiap grafik punya tabel dengan angka yang sama. */
function Bingkai({ id, judul, ket, alat, kolom, baris, children, className = '' }: { alat?: React.ReactNode; id: string; judul: string; ket?: string; kolom: [string, string][]; baris: Baris[]; children: React.ReactNode; className?: string }) {
  const [tabel, setTabel] = useState(false);
  return (
    <section aria-labelledby={id} className={`kartu grid min-w-0 content-start gap-4 p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div><h2 id={id} className="text-lg font-semibold">{judul}</h2>{ket && <p className="max-w-prose text-sm text-teks-2">{ket}</p>}</div>
        <button type="button" onClick={() => setTabel(!tabel)} className="lapis min-h-10 shrink-0 rounded-full px-3 text-sm font-medium text-biru">{tabel ? 'Lihat grafik' : 'Lihat tabel'}<span className="sr-only"> {judul}</span></button>
      </div>
      {alat}
      {tabel ? (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Tabel ${judul}`}>
          <table className="w-full text-sm">
            <thead className="text-teks-2"><tr>{kolom.map(([k, l], i) => <th key={k} scope="col" className={`px-2 py-2 font-medium ${i ? 'text-right' : 'text-left'}`}>{l}</th>)}</tr></thead>
            <tbody>{baris.map((b) => <tr key={String(b.label)} className="border-t border-garis-tipis">{kolom.map(([k], i) => i
              ? <td key={k} className="px-2 py-2 text-right tabular-nums">{typeof b[k] === 'number' ? n(b[k]) : b[k]}</td>
              : <th key={k} scope="row" className="px-2 py-2 text-left font-medium">{b[k]}</th>)}</tr>)}</tbody>
          </table>
        </div>
      ) : children}
    </section>
  );
}
const RINCI: [string, string][] = [['permintaan', 'Permintaan'], ['target', 'Target'], ['realisasi', 'Realisasi'], ['pelamar', 'Pelamar'], ['dipanggil', 'Dipanggil'], ['diterima', 'Diterima']];

export function PerBulan({ d }: { d: Hasil['bulan'] }) {
  const [aktif, setAktif] = useState<number | null>(null), puncak = Math.max(1, ...d.flatMap((b) => [b.permintaan, b.target, b.realisasi]));
  const langkah = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 5000, 10_000, 50_000].find((s) => puncak / s <= 4) ?? 100_000, atas = Math.ceil(puncak / langkah) * langkah;
  const a = aktif === null ? null : d[aktif]!;
  return (
    <Bingkai id="pb" judul="Per bulan" ket="Permintaan dan target menurut bulan permintaan, realisasi menurut bulan mulai bekerja." className="lg:col-span-2" kolom={[['label', 'Bulan'], ...RINCI]} baris={d}>
      <Legenda />
      <div className="relative ml-8 h-56" onMouseLeave={() => setAktif(null)}>
        {Array.from({ length: atas / langkah + 1 }, (_, i) => i * langkah).map((g) => (
          <div key={g} aria-hidden className="absolute inset-x-0 border-t border-garis-tipis" style={{ bottom: `${(g / atas) * 100}%` }}><span className="absolute -left-8 w-6 -translate-y-1/2 text-right text-xs tabular-nums text-teks-2">{n(g)}</span></div>
        ))}
        <ul className="absolute inset-0 grid grid-cols-12">
          {d.map((b, i) => (
            <li key={b.label} className="h-full">
              <button type="button" onMouseEnter={() => setAktif(i)} onFocus={() => setAktif(i)} onBlur={() => setAktif(null)} onClick={() => setAktif(i)}
                aria-label={`${b.label}: permintaan ${n(b.permintaan)}, target ${n(b.target)}, realisasi ${n(b.realisasi)}, pelamar ${n(b.pelamar)}`}
                className={`flex h-full w-full items-end justify-center gap-0.5 rounded-t-lg px-px ${aktif === i ? 'bg-permukaan-3/60' : ''}`}>
                {SERI.map(([k, , w]) => <motion.span key={k} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} className={`w-full max-w-3 origin-bottom rounded-t ${w}`} style={{ height: `${(b[k] / atas) * 100}%` }} />)}
              </button>
            </li>
          ))}
        </ul>
        {a && (
          <div aria-hidden className={`pointer-events-none absolute top-0 z-10 min-w-40 rounded-xl border border-garis-tipis bg-permukaan p-3 text-sm shadow-3 ${aktif! < 6 ? 'right-0' : 'left-0'}`}>
            <p className="font-semibold">{a.label}</p>
            {SERI.map(([k, l, w]) => <p key={k} className="flex items-center gap-2"><span className={`size-2.5 rounded-sm ${w}`} />{l}<span className="ml-auto pl-4 font-semibold tabular-nums">{n(a[k])}</span></p>)}
            <p className="flex text-teks-2">Pelamar<span className="ml-auto tabular-nums">{n(a.pelamar)}</span></p>
          </div>
        )}
      </div>
      <ol aria-hidden className="ml-8 grid grid-cols-12 text-center text-xs text-teks-2">{d.map((b) => <li key={b.label}><span className="sm:hidden">{b.label[0]}</span><span className="hidden sm:inline">{b.label.slice(0, 3)}</span></li>)}</ol>
    </Bingkai>
  );
}

export function PerUnit({ judul, id, d: semua, className, cari }: { judul: string; id: string; d: Hasil['unit']; className?: string; cari?: boolean }) {
  const { tampil: d, alat } = useSaring(semua, {
    teks: (b) => [b.label],
    urut: [...(cari ? [{ label: 'Target terbesar', nilai: (b: Hasil['unit'][number]) => b.target, arah: -1 as const }] : [{ label: 'Urutan tetap', nilai: () => 0 }]), { label: 'Nama A ke Z', nilai: (b) => b.label }, { label: 'Terpenuhi tertinggi', nilai: (b) => (b.target ? b.realisasi / b.target : null), arah: -1 }, { label: 'Terpenuhi terendah', nilai: (b) => (b.target ? b.realisasi / b.target : null) }, { label: 'Pelamar terbanyak', nilai: (b) => b.pelamar, arah: -1 }],
  }, 'Cari unit');
  const puncak = Math.max(1, ...semua.flatMap((b) => [b.permintaan, b.target, b.realisasi]));
  return (
    <Bingkai id={id} judul={judul} kolom={[['label', 'Unit'], ...RINCI.slice(0, 3), ['pct', 'Terpenuhi'], ...RINCI.slice(3)]} baris={d.map((b) => ({ ...b, pct: persen(b.realisasi, b.target) }))} className={className} alat={cari && semua.length > 1 ? alat : undefined}>
      <Legenda />
      {!d.length && <Kosong />}
      <ul className="grid gap-4">{d.map((b) => (
        <li key={b.label} className="grid gap-1">
          <p className="flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0 font-medium">{b.label}</span><span className="shrink-0 tabular-nums text-teks-2">{b.target ? `${persen(b.realisasi, b.target)} terpenuhi` : 'Tanpa target'}</span></p>
          <div className="grid gap-0.5">{SERI.map(([k, l, w]) => (
            <div key={k} title={`${l}: ${n(b[k])}`} className="flex items-center gap-2">
              <motion.span aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} className={`h-2.5 origin-left rounded-r ${w}`} style={{ width: `calc((100% - 3rem) * ${b[k] / puncak})` }} />
              <span className="text-xs leading-none tabular-nums text-teks-2"><span className="sr-only">{l} </span>{n(b[k])}</span>
            </div>
          ))}</div>
        </li>
      ))}</ul>
    </Bingkai>
  );
}

export function TahapSeleksi({ d }: { d: Hasil['tahap'] }) {
  const puncak = Math.max(1, ...d.map((x) => x.jumlah));
  return (
    <Bingkai id="ts" judul="Tahap seleksi" ket="Jumlah pelamar yang sampai di tiap tahap." kolom={[['label', 'Tahap'], ['departemen', 'Departemen'], ['bisnis', 'Bisnis unit'], ['jumlah', 'Total']]} baris={d}>
      <ul className="grid gap-3">{d.map((b) => (
        <li key={b.label} className="grid gap-1" title={`Departemen ${n(b.departemen)}, bisnis unit ${n(b.bisnis)}`}>
          <p className="flex justify-between text-sm"><span className="font-medium">{b.label}</span><span className="tabular-nums">{n(b.jumlah)}</span></p>
          <motion.span aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} className="h-3 origin-left rounded-r bg-grafik-1" style={{ width: `${(b.jumlah / puncak) * 100}%` }} />
        </li>
      ))}</ul>
    </Bingkai>
  );
}

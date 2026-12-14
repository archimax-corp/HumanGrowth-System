'use client';
import { useRouter } from 'next/navigation';
import { Popover } from 'radix-ui';
import { useState, useTransition } from 'react';
import { Ikon } from '@/komponen/ikon';
import type { Rentang } from '@/lib/rentang';

/** Pemilih rentang tanggal Beranda; pilihan disimpan di alamat halaman. */
export function PilihRentang({ kini, label, pilihan }: { kini: Rentang; label: string; pilihan: (Rentang & { label: string })[] }) {
  const router = useRouter(), [buka, setBuka] = useState(false), [salah, setSalah] = useState(false), [sibuk, mulai] = useTransition();
  const pakai = (r: Rentang) => { setBuka(false); mulai(() => router.push(`/?dari=${r.dari}&sampai=${r.sampai}`, { scroll: false })); };
  return (
    <Popover.Root open={buka} onOpenChange={(b) => { setBuka(b); setSalah(false); }}>
      <Popover.Trigger aria-busy={sibuk} className="lapis inline-flex min-h-11 items-center gap-2 rounded-full border border-garis-tipis bg-permukaan px-4 text-sm font-medium shadow-1">
        <Ikon nama="kalender" className="size-4 text-teks-2" /><span className="sr-only">Rentang tanggal: </span>{sibuk ? 'Memuat…' : label}<Ikon nama="kanan" className="size-3.5 rotate-90 text-teks-2" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={16} aria-label="Pilih rentang tanggal" className="z-40 grid w-80 max-w-[calc(100vw-2rem)] gap-4 rounded-2xl border border-garis-tipis bg-permukaan p-4 shadow-3">
          <div className="flex flex-wrap gap-2">{pilihan.map((p) => {
            const aktif = p.dari === kini.dari && p.sampai === kini.sampai;
            return <button key={p.label} type="button" aria-pressed={aktif} onClick={() => pakai(p)} className={`lapis min-h-10 rounded-full border px-3 text-sm font-medium ${aktif ? 'border-hijau bg-wadah-hijau text-di-wadah-hijau' : 'border-garis-tipis'}`}>{p.label}</button>;
          })}</div>
          <form method="post" className="grid gap-3 border-t border-garis-tipis pt-4" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget), dari = String(f.get('dari')), sampai = String(f.get('sampai'));
            if (dari > sampai) setSalah(true); else pakai({ dari, sampai });
          }}>
            <div className="grid grid-cols-2 gap-3">{([['dari', 'Dari'], ['sampai', 'Sampai']] as const).map(([k, l]) => (
              <label key={k} className="grid min-w-0 gap-1 text-sm text-teks-2">{l}<input type="date" name={k} required min="2000-01-01" max="2099-12-31" defaultValue={kini[k]} className="isian px-2 text-sm text-teks" /></label>))}</div>
            {salah && <p role="alert" className="text-sm text-galat">Tanggal “Dari” harus sebelum tanggal “Sampai”.</p>}
            <button className="tombol lapis gradasi text-white">Terapkan</button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

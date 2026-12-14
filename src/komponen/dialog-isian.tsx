'use client';
import { Dialog } from 'radix-ui';
import { useState, useTransition } from 'react';

export type Bidang = { nama: string; label: string; jenis?: 'teks' | 'angka' | 'tanggal' | 'centang'; pilihan?: { v: string; t: string }[]; awal?: string; wajib?: boolean; min?: number; maks?: number; langkah?: number; ket?: string };
export type Isian = { judul: string; ket?: string; tombol: string; bahaya?: boolean; bidang: Bidang[]; kirim: (v: Record<string, string>) => Promise<{ ok: boolean; pesan?: string }> };

/** Dialog formulir umum; isian tidak hilang saat ditolak. */
export function DialogIsian({ isi, tutup }: { isi: Isian; tutup: (pesan?: string) => void }) {
  const [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  return (
    <Dialog.Root open onOpenChange={(b) => !b && tutup()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-teks/40" />
        <Dialog.Content {...(isi.ket ? {} : { 'aria-describedby': undefined })} className="fixed inset-x-3 bottom-3 z-50 max-h-[92dvh] overflow-auto rounded-3xl bg-permukaan p-6 shadow-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[30rem] sm:-translate-x-1/2 sm:-translate-y-1/2">
          <Dialog.Title className="text-xl font-semibold">{isi.judul}</Dialog.Title>
          {isi.ket && <Dialog.Description className="mt-1 text-sm text-teks-2">{isi.ket}</Dialog.Description>}
          <form method="post" className="mt-5 grid gap-4" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget), v = Object.fromEntries(isi.bidang.map((b) => [b.nama, b.jenis === 'centang' ? String(f.get(b.nama) === 'on') : String(f.get(b.nama) ?? '').trim()]));
            mulai(async () => { const r = await isi.kirim(v); if (r.ok) tutup(r.pesan); else setPesan(r.pesan ?? 'Gagal.'); });
          }}>
            {isi.bidang.map((b) => b.jenis === 'centang'
              ? <label key={b.nama} className="flex min-h-12 items-center gap-3 text-sm font-medium"><input type="checkbox" name={b.nama} defaultChecked={b.awal === 'true'} className="size-5 accent-hijau" />{b.label}</label>
              : <label key={b.nama} className="grid gap-1 text-sm font-medium">{b.label}
                  {b.pilihan
                    ? <select name={b.nama} defaultValue={b.awal ?? ''} required={b.wajib !== false} className="isian text-base font-normal">{(b.wajib === false || !b.awal) && <option value="" disabled={b.wajib !== false}>{b.wajib === false ? 'Tidak ada' : 'Pilih'}</option>}{b.pilihan.map((p) => <option key={p.v} value={p.v}>{p.t}</option>)}</select>
                    : <input name={b.nama} type={b.jenis === 'tanggal' ? 'date' : b.jenis === 'angka' ? 'number' : 'text'} defaultValue={b.awal} required={b.wajib !== false} min={b.min} max={b.maks} step={b.langkah} maxLength={b.jenis ? undefined : (b.maks ?? 200)} className="isian text-base font-normal" />}
                  {b.ket && <span className="text-xs font-normal text-teks-2">{b.ket}</span>}</label>)}
            <p aria-live="assertive" className="text-sm text-galat">{pesan}</p>
            <div className="flex justify-end gap-2"><Dialog.Close className="tombol lapis text-biru">Batal</Dialog.Close><button disabled={sibuk} className={`tombol lapis text-white ${isi.bahaya ? 'bg-galat' : 'gradasi'}`}>{sibuk ? 'Memproses…' : isi.tombol}</button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

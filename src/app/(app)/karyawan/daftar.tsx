'use client';
import { useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useMemo, useState, useTransition } from 'react';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { tambahOrang } from './aksi';

export function AksiDaftar() {
  const router = useRouter(), [buka, setBuka] = useState(false), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  useAksi(useMemo<Aksi[]>(() => [
    { id: 'karyawan-buka', jenis: 'karyawan', label: 'Buka data karyawan', jalan: (o) => router.push(`/karyawan/${o.id}`) },
    { id: 'karyawan-tambah', jenis: 'area', label: 'Tambah orang…', jalan: () => setBuka(true) },
  ], [router]));
  return (
    <Dialog.Root open={buka} onOpenChange={(b) => { setBuka(b); setPesan(''); }}>
      <Dialog.Trigger className="tombol lapis gradasi text-white">Tambah orang</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-teks/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(28rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-permukaan p-6 shadow-3">
          <Dialog.Title className="text-xl font-semibold">Tambah orang</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-teks-2">Hubungan kerja diisi sesudah ini, di halaman orangnya.</Dialog.Description>
          <form method="post" className="mt-5 grid gap-4" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            mulai(async () => { const r = await tambahOrang(String(f.get('nama')), String(f.get('nik'))); if (r.ok) router.push(`/karyawan/${r.id}`); else setPesan(r.pesan); });
          }}>
            <label className="grid gap-1 text-sm font-medium">Nama<input name="nama" required maxLength={200} className="isian text-base font-normal" /></label>
            <label className="grid gap-1 text-sm font-medium">NIK karyawan (nomor induk internal)<input name="nik" required maxLength={50} className="isian text-base font-normal" /></label>
            <p aria-live="polite" className="text-sm text-galat">{pesan}</p>
            <div className="flex justify-end gap-2"><Dialog.Close className="tombol lapis text-biru">Batal</Dialog.Close><button disabled={sibuk} className="tombol lapis gradasi text-white">Simpan</button></div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

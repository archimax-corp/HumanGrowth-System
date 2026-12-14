'use client';
import { useState, useTransition } from 'react';
import { DialogIsian, type Isian } from '@/komponen/dialog-isian';
import { kata, namaFitur } from '@/lib/kata';
import { cabutFitur, usulFitur, usulPeran } from '../struktur/aksi';

type Opsi = { v: string; t: string };
export type DataHak = { kursi: Opsi[]; fitur: { kode: string; aksi: string; mode: string; kelas: string }[]; cakupan: Opsi[]; hari: string };
const PERAN = [{ v: 'ADMIN_HRD', t: 'Admin HRD: mengatur struktur, karyawan, akun' }, { v: 'STAF_HRD', t: 'Staf HRD: melihat dan mengisi data karyawan' }, { v: 'DATA_SENSITIF', t: 'Data sensitif: membuka NIK, NPWP, rekening' }, { v: 'AUDITOR', t: 'Auditor: melihat pengecualian aturan' }];

export function UsulHak({ d, peran }: { d: DataHak; peran: { kursi: string; nama: string; peran: string }[] }) {
  const [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  const ket = 'Dikirim ke penyetuju. Anda tidak bisa mengubah hak kursi sendiri.';
  return (
    <section aria-labelledby="uh" className="mt-6 grid gap-4">
      <h2 id="uh" className="sr-only">Atur hak kursi</h2>
      <div className="flex flex-wrap gap-2">
        <button className="tombol lapis gradasi text-white" onClick={() => setIsi({ judul: 'Usulkan fitur kursi', ket, tombol: 'Kirim usulan', kirim: usulFitur, bidang: [
          { nama: 'kursi', label: 'Kursi', pilihan: d.kursi }, { nama: 'fitur', label: 'Fitur', pilihan: d.fitur.map((f) => ({ v: `${f.kode}|${f.aksi}`, t: namaFitur(f.kode) + (d.fitur.filter((x) => x.kode === f.kode).length > 1 ? ` · ${kata(f.aksi)}` : '') })).sort((a, b) => a.t.localeCompare(b.t, 'id')) },
          { nama: 'cakupan', label: 'Cakupan', pilihan: d.cakupan, awal: d.cakupan[0]?.v }, { nama: 'mode', label: 'Mode', awal: 'EKSKLUSIF', pilihan: [{ v: 'EKSKLUSIF', t: 'Hanya kursi ini' }, { v: 'CADANGAN', t: 'Cadangan saat pemegang utama berhalangan' }, { v: 'BERSAMA', t: 'Bersama (hanya fitur yang mengizinkan)' }] },
          { nama: 'alasan', label: 'Alasan (wajib untuk mode bersama)', wajib: false, maks: 300 }, { nama: 'mulai', label: 'Berlaku mulai', jenis: 'tanggal', awal: d.hari }] })}>Usulkan fitur</button>
        <button className="tombol lapis border border-garis text-biru" onClick={() => setIsi({ judul: 'Usulkan peran kursi', ket, tombol: 'Kirim usulan', kirim: usulPeran, bidang: [{ nama: 'kursi', label: 'Kursi', pilihan: d.kursi }, { nama: 'peran', label: 'Peran', pilihan: PERAN }] })}>Usulkan peran</button>
      </div>
      <p aria-live="polite" className={pesan ? 'rounded-lg bg-wadah-biru p-3 text-sm text-di-wadah-biru' : 'sr-only'}>{pesan}</p>
      {peran.length > 0 && <div className="kartu p-4"><h3 className="font-semibold">Peran per kursi</h3>
        <ul className="mt-2 text-sm">{peran.map((p) => <li key={p.kursi + p.peran} className="flex flex-wrap items-center justify-between gap-2 border-t border-garis-tipis py-1"><span>{p.nama}: {kata(p.peran)}</span>
          <button disabled={sibuk} aria-label={`Usulkan cabut peran ${kata(p.peran)} dari ${p.nama}`} className="lapis min-h-10 rounded-full px-3 font-semibold text-biru" onClick={() => mulai(async () => setPesan((await usulPeran({ kursi: p.kursi, peran: p.peran, beri: 'false' })).pesan ?? ''))}>Cabut</button></li>)}</ul></div>}
      {isi && <DialogIsian key={isi.judul} isi={isi} tutup={(p) => { setIsi(null); if (p) setPesan(p); }} />}
    </section>
  );
}
export function Cabut({ versi, label }: { versi: string; label: string }) {
  const [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  return <span className="flex items-center gap-2">{!pesan && <button disabled={sibuk} aria-label={`Usulkan cabut ${label}`} className="lapis min-h-10 rounded-full px-3 font-semibold text-biru" onClick={() => mulai(async () => setPesan((await cabutFitur(versi)).pesan ?? ''))}>Cabut</button>}<span aria-live="polite">{pesan}</span></span>;
}

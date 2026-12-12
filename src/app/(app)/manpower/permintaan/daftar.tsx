'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useMemo, useState } from 'react';
import { DialogIsian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { namaBulan, STATUS, type Status } from '@/lib/mpp';
import { simpanPermintaan } from '../aksi';
import { borang, type Opsi } from './borang';

export function Tambah({ kursi, hari }: { kursi: Opsi; hari: string }) {
  const [buka, setBuka] = useState(false), router = useRouter();
  useAksi(useMemo<Aksi[]>(() => [{ id: 'mpp-tambah', jenis: 'area', label: 'Tambah permintaan', jalan: () => setBuka(true) }], []));
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className="tombol lapis gradasi text-white">Tambah permintaan</button>
      {buka && <DialogIsian tutup={() => setBuka(false)} isi={{
        judul: 'Permintaan karyawan', ket: kursi.length ? 'Nomor tiket dibuat otomatis.' : 'Belum ada kursi jabatan. Buat dulu di Atur struktur.', tombol: 'Simpan', bidang: borang(kursi, hari),
        kirim: async (v) => { const r = await simpanPermintaan(null, null, v); if (r.ok && r.id) router.push(`/manpower/permintaan/${r.id}`); return r; },
      }} />}
    </>
  );
}

export type Baris = { id: string; tiket: string; unit: string; jabatan: string; bulan: string; status: Status; jumlah: number; target: number; realisasi: number; pelamar: number };
export function Daftar({ baris }: { baris: Baris[] }) {
  const router = useRouter(), [cari, setCari] = useState(''), [status, setStatus] = useState(''), kunci = useDeferredValue(cari.trim().toLowerCase());
  useAksi(useMemo<Aksi[]>(() => [{ id: 'mpp-buka', jenis: 'permintaan', label: 'Buka permintaan', jalan: (o) => router.push(`/manpower/permintaan/${o.id}`) }], [router]));
  const tampil = baris.filter((b) => (!status || b.status === status) && (!kunci || `${b.tiket} ${b.unit} ${b.jabatan}`.toLowerCase().includes(kunci)));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-60"><span className="sr-only">Cari permintaan</span><input type="search" className="isian" placeholder="Cari tiket, unit, atau jabatan" value={cari} onChange={(e) => setCari(e.target.value)} /></label>
        <label><span className="sr-only">Status</span><select className="isian" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Semua status</option>{Object.entries(STATUS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      </div>
      <p aria-live="polite" className="text-sm text-teks-2">{tampil.length.toLocaleString('id-ID')} permintaan</p>
      {tampil.length > 0 && (
        <ul className="kartu divide-y divide-garis-tipis overflow-hidden">{tampil.map((b) => (
          <li key={b.id}>
            <Link href={`/manpower/permintaan/${b.id}`} {...objek('permintaan', b.id, b.tiket)} className="lapis grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <span className="min-w-0"><span className="block font-medium">{b.jabatan}</span><span className="block text-sm text-teks-2">{b.unit} · {b.tiket} · {namaBulan(b.bulan)}</span></span>
              <span className="text-sm sm:text-right">
                {b.status === 'DISETUJUI' ? <><strong className="font-semibold tabular-nums">{b.realisasi} dari {b.target}</strong> terpenuhi</> : <>{STATUS[b.status]}, <span className="tabular-nums">{b.jumlah}</span> diminta</>}
                <span className="block tabular-nums text-teks-2">{b.pelamar.toLocaleString('id-ID')} pelamar</span>
              </span>
            </Link>
          </li>
        ))}</ul>
      )}
    </div>
  );
}

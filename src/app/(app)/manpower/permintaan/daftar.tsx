'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DialogIsian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { KELOMPOK, namaBulan, STATUS, type Kelompok, type Status } from '@/lib/mpp';
import { simpanPermintaan } from '../aksi';
import { Kosong, useSaring } from '../saring';
import { borang, opsi, type Opsi } from './borang';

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

export type Baris = { id: string; tiket: string; unit: string; kelompok: Kelompok; tingkat: string | null; jabatan: string; bulan: string; status: Status; jumlah: number; target: number; realisasi: number; pelamar: number };
export function Daftar({ baris }: { baris: Baris[] }) {
  const router = useRouter();
  useAksi(useMemo<Aksi[]>(() => [{ id: 'mpp-buka', jenis: 'permintaan', label: 'Buka permintaan', jalan: (o) => router.push(`/manpower/permintaan/${o.id}`) }], [router]));
  const { tampil, alat } = useSaring(baris, {
    teks: (b) => [b.tiket, b.unit, b.jabatan, b.tingkat, namaBulan(b.bulan)],
    saring: [{ label: 'Status', nilai: (b) => b.status, pilihan: opsi(STATUS) }, { label: 'Kelompok', nilai: (b) => b.kelompok, pilihan: opsi(KELOMPOK) }, { label: 'Unit', nilai: (b) => b.unit }, { label: 'Tingkat jabatan', nilai: (b) => b.tingkat }],
    urut: [{ label: 'Bulan terbaru', nilai: (b) => b.bulan, arah: -1 }, { label: 'Bulan terlama', nilai: (b) => b.bulan }, { label: 'Jabatan A ke Z', nilai: (b) => b.jabatan }, { label: 'Unit A ke Z', nilai: (b) => b.unit }, { label: 'Kekurangan terbanyak', nilai: (b) => b.target - b.realisasi, arah: -1 }, { label: 'Pelamar terbanyak', nilai: (b) => b.pelamar, arah: -1 }, { label: 'Jumlah diminta terbanyak', nilai: (b) => b.jumlah, arah: -1 }],
  }, 'Cari tiket, unit, atau jabatan');
  return (
    <div className="grid gap-4">
      {alat}
      <p aria-live="polite" className="text-sm text-teks-2">{tampil.length.toLocaleString('id-ID')} permintaan</p>
      {!tampil.length && baris.length > 0 && <Kosong />}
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

'use client';
import { useMemo, useState } from 'react';
import { DialogIsian, type Isian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { bedakan, tanggal } from '@/lib/kata';
import { tambahKursi, tambahPt, tambahUnit, tutupKursi, ubahKursi, ubahUnit } from './aksi';

export type Pt = { id: string; nama: string; hari: string };
export type Unit = { id: string; nama: string; induk: string | null; pt: string; wajib_akun: boolean; terjadwal: boolean; mulai: string };
export type Kursi = { id: string; kode: string; nama: string; direksi: boolean; unit: string; atasan: string | null; kuota: number; mulai: string; sampai: string | null; isi: number };
const Tombol = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => <button aria-label={label} onClick={onClick} className="lapis min-h-10 rounded-full px-3 text-sm font-semibold text-biru">{children}</button>;

export function Struktur({ pt, unit, kursi }: { pt: Pt[]; unit: Unit[]; kursi: Kursi[] }) {
  const [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState('');
  const buka = useMemo(() => {
    const hari = (id: string) => pt.find((p) => p.id === id)?.hari ?? pt[0]?.hari ?? '';
    const opsiUnit = (p?: string, kecuali?: string) => unit.filter((u) => (!p || u.pt === p) && u.id !== kecuali).map((u) => ({ v: u.id, t: pt.length > 1 ? `${u.nama} (${pt.find((x) => x.id === u.pt)?.nama})` : u.nama }));
    const opsiKursi = (kecuali?: string) => bedakan(kursi.filter((k) => k.id !== kecuali).map((k) => ({ v: k.id, kode: k.kode, t: `${k.nama} · ${unit.find((u) => u.id === k.unit)?.nama ?? ''}` })));
    const bidangKursi = (u: Unit, k?: Kursi): Isian['bidang'] => [
      ...(k ? [] : [{ nama: 'kode', label: 'Kode kursi', maks: 40, ket: 'Unik dan tetap, misalnya BDG-01.' }]), { nama: 'nama', label: 'Nama jabatan', awal: k?.nama }, { nama: 'unit', label: 'Unit', pilihan: opsiUnit(), awal: u.id },
      { nama: 'atasan', label: 'Atasan langsung', pilihan: opsiKursi(k?.id), awal: k?.atasan ?? '', wajib: false }, { nama: 'kuota', label: 'Jumlah orang', jenis: 'angka', min: 1, maks: 100000, awal: String(k?.kuota ?? 1), ket: '1 = satu kursi satu orang. Lebih dari 1 untuk jabatan massal.' },
      { nama: 'mulai', label: 'Berlaku mulai', jenis: 'tanggal', awal: hari(u.pt) }];
    return {
      pt: () => setIsi({ judul: 'Tambah perusahaan (PT)', tombol: 'Simpan', kirim: tambahPt, bidang: [{ nama: 'nama', label: 'Nama PT' }, { nama: 'tz', label: 'Zona waktu', awal: 'Asia/Jakarta', pilihan: [{ v: 'Asia/Jakarta', t: 'WIB' }, { v: 'Asia/Makassar', t: 'WITA' }, { v: 'Asia/Jayapura', t: 'WIT' }] }] }),
      unitBaru: (p: string, induk?: string) => setIsi({ judul: 'Tambah unit', tombol: 'Simpan', kirim: (v) => tambahUnit({ ...v, entitas: p }), bidang: [{ nama: 'nama', label: 'Nama unit' }, { nama: 'induk', label: 'Di bawah unit', pilihan: opsiUnit(p), awal: induk ?? '', wajib: false }, { nama: 'mulai', label: 'Berlaku mulai', jenis: 'tanggal', awal: hari(p) }, { nama: 'wajib_akun', label: 'Semua orang di unit ini wajib punya akun (misalnya HRD)', jenis: 'centang' }] }),
      unitUbah: (u: Unit) => setIsi({ judul: `Ubah unit ${u.nama}`, ket: 'Riwayat lama tetap tersimpan.', tombol: 'Simpan', kirim: (v) => ubahUnit(u.id, v), bidang: [{ nama: 'nama', label: 'Nama unit', awal: u.nama }, { nama: 'induk', label: 'Di bawah unit', pilihan: opsiUnit(u.pt, u.id), awal: u.induk ?? '', wajib: false }, { nama: 'mulai', label: 'Berlaku mulai', jenis: 'tanggal', awal: hari(u.pt) }, { nama: 'wajib_akun', label: 'Semua orang di unit ini wajib punya akun', jenis: 'centang', awal: String(u.wajib_akun) }] }),
      kursiBaru: (u: Unit) => setIsi({ judul: `Tambah kursi di ${u.nama}`, tombol: 'Simpan', kirim: tambahKursi, bidang: bidangKursi(u) }),
      kursiUbah: (k: Kursi) => { const u = unit.find((x) => x.id === k.unit); if (u) setIsi({ judul: `Ubah kursi ${k.nama}`, ket: 'Nama berubah seketika; unit, atasan, dan jumlah berlaku mulai tanggalnya.', tombol: 'Simpan', kirim: (v) => ubahKursi(k.id, v), bidang: bidangKursi(u, k) }); },
      kursiTutup: (k: Kursi) => setIsi({ judul: `Tutup kursi ${k.nama}`, ket: 'Kursi harus kosong, tanpa bawahan, dan tanpa fitur atau peran. Riwayatnya tetap ada.', tombol: 'Tutup kursi', kirim: (v) => tutupKursi(k.id, v), bidang: [{ nama: 'mulai', label: 'Tidak berlaku lagi mulai', jenis: 'tanggal', awal: hari(unit.find((x) => x.id === k.unit)?.pt ?? '') }] }),
    };
  }, [pt, unit, kursi]);
  useAksi(useMemo<Aksi[]>(() => {
    const u = (o: { id?: string }) => unit.find((x) => x.id === o.id), k = (o: { id?: string }) => kursi.find((x) => x.id === o.id);
    return [
      { id: 'st-kursi', jenis: 'unit', label: 'Tambah kursi…', jalan: (o) => { const x = u(o); if (x) buka.kursiBaru(x); } }, { id: 'st-anak', jenis: 'unit', label: 'Tambah unit di bawahnya…', jalan: (o) => { const x = u(o); if (x) buka.unitBaru(x.pt, x.id); } },
      { id: 'st-ubah', jenis: 'unit', label: 'Ubah unit…', jalan: (o) => { const x = u(o); if (x) buka.unitUbah(x); } },
      { id: 'st-kubah', jenis: 'kursi-struktur', label: 'Ubah kursi…', jalan: (o) => { const x = k(o); if (x) buka.kursiUbah(x); } }, { id: 'st-ktutup', jenis: 'kursi-struktur', label: 'Tutup kursi…', jalan: (o) => { const x = k(o); if (x) buka.kursiTutup(x); } },
    ];
  }, [unit, kursi, buka]));

  const Cabang = (p: string, induk: string | null, tingkat: number): React.ReactNode => {
    const anak = unit.filter((u) => u.pt === p && (u.induk === induk || (induk === null && !!u.induk && !unit.some((x) => x.id === u.induk))));
    return anak.length > 0 && (
      <ul className={tingkat ? 'ml-3 border-l border-garis-tipis pl-3 sm:ml-5 sm:pl-5' : 'mt-3'}>
        {anak.map((u) => (
          <li key={u.id} className="py-2">
            <div className="kartu p-3" {...objek('unit', u.id, u.nama)}>
              <p className="flex flex-wrap items-center gap-x-2"><strong className="flex-1">{u.nama}{u.wajib_akun && <span className="ml-2 text-xs font-normal text-teks-2">wajib akun</span>}{u.terjadwal && <span className="ml-2 text-xs font-normal text-teks-2">mulai {tanggal(u.mulai)}</span>}</strong>
                <Tombol label={`Tambah kursi di ${u.nama}`} onClick={() => buka.kursiBaru(u)}>Tambah kursi</Tombol><Tombol label={`Tambah unit di bawah ${u.nama}`} onClick={() => buka.unitBaru(u.pt, u.id)}>Tambah unit</Tombol><Tombol label={`Ubah unit ${u.nama}`} onClick={() => buka.unitUbah(u)}>Ubah</Tombol></p>
              <ul>{kursi.filter((k) => k.unit === u.id).map((k) => (
                <li key={k.id} className="flex flex-wrap items-center gap-x-3 border-t border-garis-tipis py-1 text-sm" {...objek('kursi-struktur', k.id, k.nama)}>
                  <span className="min-w-48 flex-1">{k.nama} <span className="text-teks-2">Kode {k.kode}</span>{k.sampai && <span className="text-peringatan"> · sampai {tanggal(k.sampai)}</span>}</span>
                  <span className="text-teks-2">{k.isi} dari {k.kuota} terisi</span><Tombol label={`Ubah kursi ${k.nama}`} onClick={() => buka.kursiUbah(k)}>Ubah</Tombol>{!k.isi && !k.sampai && <Tombol label={`Tutup kursi ${k.nama}`} onClick={() => buka.kursiTutup(k)}>Tutup</Tombol>}</li>))}</ul>
            </div>
            {tingkat < 30 && Cabang(p, u.id, tingkat + 1)}
          </li>))}
      </ul>);
  };
  return (
    <div className="mt-6 grid gap-8">
      <p aria-live="polite" className={pesan ? 'rounded-lg bg-wadah-hijau p-3 text-di-wadah-hijau' : 'sr-only'}>{pesan}</p>
      {pt.map((p) => <section key={p.id} aria-labelledby={'pt-' + p.id}><div className="flex flex-wrap items-center justify-between gap-2"><h2 id={'pt-' + p.id} className="text-xl font-semibold">{p.nama}</h2><button className="tombol lapis border border-garis text-biru" onClick={() => buka.unitBaru(p.id)}>Tambah unit</button></div>
        {Cabang(p.id, null, 0) || <p className="mt-2 text-teks-2">Belum ada unit.</p>}</section>)}
      <button className="tombol lapis justify-self-start border border-garis text-biru" onClick={buka.pt}>Tambah perusahaan (PT)</button>
      {isi && <DialogIsian key={isi.judul} isi={isi} tutup={(p) => { setIsi(null); if (p) setPesan(p); }} />}
    </div>
  );
}

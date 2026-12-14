'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DialogIsian, type Bidang, type Isian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { tanggal } from '@/lib/kata';
import { capaianProgram, JENIS_PROGRAM, KATEGORI_PROGRAM, PELAKSANAAN, PENYELENGGARA, STATUS, type Batch, type Program } from '@/lib/mpp';
import { hapusProgram, simpanProgram } from '../aksi';
import { dengan, opsi, type Opsi } from '../permintaan/borang';
import { Kosong, useSaring } from '../saring';
import { TambahBatch } from './hasil/daftar';

type Hak = { kelola: boolean; seluruh: boolean };
const persen = (a: number, b: number) => `${(Math.round((a / b) * 1000) / 10).toLocaleString('id-ID')}%`;
function borang(unit: Opsi, hari: string, seluruh: boolean, p?: Program): Bidang[] {
  const lama = p?.unit_id && !unit.some((u) => u.v === p.unit_id) ? [{ v: p.unit_id, t: p.unit ?? '' }] : []; // unit yang sudah ditutup
  return [
    { nama: 'nama', label: 'Nama program', awal: p?.nama }, { nama: 'kategori', label: 'Kategori', pilihan: dengan(KATEGORI_PROGRAM, p?.kategori), awal: p?.kategori ?? undefined, wajib: false },
    { nama: 'jenis', label: 'Jenis rencana', pilihan: opsi(JENIS_PROGRAM), awal: p?.jenis ?? 'RENCANA' }, { nama: 'unit', label: 'Unit sasaran', pilihan: [...(seluruh ? [{ v: 'SEMUA', t: 'Semua unit' }] : []), ...lama, ...unit], awal: p?.unit_id ?? (seluruh ? 'SEMUA' : undefined) },
    { nama: 'sasaran', label: 'Jabatan sasaran', awal: p?.sasaran ?? undefined, wajib: false }, { nama: 'penyelenggara', label: 'Penyelenggara', pilihan: dengan(PENYELENGGARA, p?.penyelenggara), awal: p?.penyelenggara ?? undefined, wajib: false },
    { nama: 'persetujuan', label: 'Persetujuan', pilihan: opsi(STATUS), awal: p?.persetujuan ?? 'MENUNGGU' }, { nama: 'tanggal_rencana', label: 'Tanggal rencana', jenis: 'tanggal', awal: p?.tanggal_rencana ?? hari },
    { nama: 'pelaksanaan', label: 'Pelaksanaan', pilihan: opsi(PELAKSANAAN), awal: p?.pelaksanaan ?? 'TERJADWAL' }, { nama: 'tanggal_realisasi', label: 'Tanggal terlaksana', jenis: 'tanggal', awal: p?.tanggal_realisasi ?? undefined, wajib: false },
    { nama: 'target_peserta', label: 'Target peserta', jenis: 'angka', min: 0, maks: 100_000, awal: String(p?.target_peserta ?? 0) }, { nama: 'hadir', label: 'Peserta hadir', jenis: 'angka', min: 0, maks: 100_000, awal: p?.hadir?.toString(), wajib: false },
    { nama: 'bukti', label: 'Tautan bukti atau lampiran', awal: p?.bukti ?? undefined, wajib: false, maks: 2000 }, { nama: 'catatan', label: 'Catatan', awal: p?.catatan ?? undefined, wajib: false, maks: 2000 },
  ];
}

export function TambahProgram({ unit, hari, seluruh }: { unit: Opsi; hari: string; seluruh: boolean }) {
  const [buka, setBuka] = useState(false);
  return <><button type="button" onClick={() => setBuka(true)} className="tombol lapis gradasi text-white">Tambah program</button>
    {buka && <DialogIsian tutup={() => setBuka(false)} isi={{ judul: 'Tambah program', tombol: 'Simpan', bidang: borang(unit, hari, seluruh), kirim: (v) => simpanProgram(null, null, v) }} />}</>;
}

export function DaftarProgram({ baris, batch, unit, hari, hak }: { baris: Program[]; batch: Batch[]; unit: Opsi; hari: string; hak: Hak }) {
  const [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState('');
  const boleh = (p: Program) => hak.kelola && (p.unit_id ? hak.seluruh || unit.some((u) => u.v === p.unit_id) : hak.seluruh);
  const ubah = (p: Program) => setIsi({ judul: `Ubah ${p.nama}`, tombol: 'Simpan', bidang: borang(unit, hari, hak.seluruh, p), kirim: (v) => simpanProgram(p.id, p.versi, v) });
  const hapus = (p: Program) => setIsi({ judul: `Hapus ${p.nama}?`, ket: 'Program ini dihapus permanen.', tombol: 'Hapus program', bahaya: true, bidang: [], kirim: () => hapusProgram(p.id) });
  useAksi(useMemo<Aksi[]>(() => {
    const jalan = (id: string | undefined, f: (p: Program) => void) => { const p = baris.find((x) => x.id === id); if (p && boleh(p)) f(p); };
    return hak.kelola ? [{ id: 'pd-ubah', jenis: 'program', label: 'Ubah program…', jalan: (o) => jalan(o.id, ubah) }, { id: 'pd-hapus', jenis: 'program', label: 'Hapus program…', jalan: (o) => jalan(o.id, hapus) }] : [];
  }, [baris, unit, hari, hak])); // eslint-disable-line react-hooks/exhaustive-deps
  const hasil = (p: Program) => {
    const x = p.kode_batch && batch.find((b) => b.kode === p.kode_batch);
    if (x) return <Link href={`/manpower/pengembangan/hasil/${x.id}`} className="font-medium text-biru underline-offset-2 hover:underline">{x.dinilai ? `${x.lulus} dari ${x.dinilai} lulus` : 'Belum dinilai'}</Link>;
    return hak.seluruh && p.pelaksanaan.startsWith('TERLAKSANA') ? <TambahBatch program={baris} hari={hari} dari={p} /> : <span className="text-teks-2">{p.kode_batch ? `Menunggu ${p.kode_batch}` : 'Belum ada'}</span>;
  };
  const { tampil, alat } = useSaring(baris, {
    teks: (b) => [b.nama, b.kategori, b.unit ?? 'Semua unit', b.sasaran, b.penyelenggara, b.kode_batch],
    saring: [{ label: 'Pelaksanaan', nilai: (b) => b.pelaksanaan, pilihan: opsi(PELAKSANAAN) }, { label: 'Persetujuan', nilai: (b) => b.persetujuan, pilihan: opsi(STATUS) }, { label: 'Kategori', nilai: (b) => b.kategori }, { label: 'Unit sasaran', nilai: (b) => b.unit ?? 'Semua unit' }, { label: 'Jenis', nilai: (b) => b.jenis, pilihan: opsi(JENIS_PROGRAM) }],
    urut: [{ label: 'Rencana terbaru', nilai: (b) => b.tanggal_rencana, arah: -1 }, { label: 'Rencana terlama', nilai: (b) => b.tanggal_rencana }, { label: 'Nama A ke Z', nilai: (b) => b.nama }, { label: 'Peserta hadir terbanyak', nilai: (b) => b.hadir, arah: -1 }, { label: 'Target peserta terbanyak', nilai: (b) => b.target_peserta, arah: -1 }],
  }, 'Cari program, kategori, unit, atau jabatan');
  const c = capaianProgram(baris);
  const angka: [string, string][] = [['Program direncanakan', String(c.rencana)], ['Terlaksana sesuai jadwal', String(c.terlaksana)], ['Pencapaian', c.rencana ? persen(c.terlaksana, c.rencana) : 'Belum ada rencana'], ['Peserta hadir', baris.reduce((a, b) => a + (b.hadir ?? 0), 0).toLocaleString('id-ID')]];
  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{angka.map(([l, v]) => <div key={l} className="kartu flex flex-col-reverse justify-end p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
      <p className="text-sm text-teks-2">Pencapaian dihitung dari program sesuai rencana yang sudah disetujui.</p>
      {alat}
      <p aria-live="polite" className="text-sm text-teks-2">{pesan && <span className="mr-2 font-medium text-di-wadah-hijau">{pesan}</span>}{tampil.length.toLocaleString('id-ID')} program</p>
      {!baris.length && <div className="kartu grid justify-items-start gap-3 p-6"><h2 className="text-xl font-semibold">Belum ada program</h2>{hak.seluruh && <Link href="/manpower/impor?jenis=rencana" className="tombol lapis border border-garis text-biru">Impor dari Excel</Link>}</div>}
      {!tampil.length && baris.length > 0 && <Kosong />}
      {tampil.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel program People Development">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-permukaan-2 text-teks-2"><tr>{['Program', 'Sasaran', 'Rencana', 'Pelaksanaan', 'Persetujuan', 'Peserta', 'Hasil', 'Penyelenggara', 'Catatan', ...(hak.kelola ? ['Aksi'] : [])].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{tampil.map((b) => (
              <tr key={b.id} {...objek('program', b.id, b.nama)} className="border-t border-garis-tipis align-top">
                <th scope="row" className="w-72 min-w-72 px-4 py-3 font-medium">{b.nama}<span className="block font-normal text-teks-2">{b.kategori}</span></th>
                <td className="w-48 min-w-48 px-4 py-3">{b.unit_id ? b.unit : 'Semua unit'}<span className="block text-teks-2">{b.sasaran}</span></td>
                <td className="whitespace-nowrap px-4 py-3">{tanggal(b.tanggal_rencana)}<span className="block text-teks-2">{JENIS_PROGRAM[b.jenis]}</span></td>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{PELAKSANAAN[b.pelaksanaan]}{b.tanggal_realisasi && <span className="block font-normal text-teks-2">{tanggal(b.tanggal_realisasi)}</span>}</td>
                <td className="whitespace-nowrap px-4 py-3">{STATUS[b.persetujuan]}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{b.hadir === null ? `Target ${b.target_peserta}` : `${b.hadir} dari ${b.target_peserta}`}{b.hadir !== null && b.target_peserta > 0 && <span className="block text-teks-2">{persen(b.hadir, b.target_peserta)} hadir</span>}</td>
                <td className="whitespace-nowrap px-4 py-3">{hasil(b)}</td>
                <td className="whitespace-nowrap px-4 py-3">{b.penyelenggara}</td>
                <td className="w-72 min-w-72 max-w-72 px-4 py-3 break-words text-teks-2">{b.catatan}{b.bukti && (/^https?:\/\//i.test(b.bukti) ? <a href={b.bukti} target="_blank" rel="noopener noreferrer" className="block text-biru underline-offset-2 hover:underline">Buka bukti</a> : <span className="block">Bukti: {b.bukti}</span>)}</td>
                {hak.kelola && <td className="whitespace-nowrap px-1 py-1">{boleh(b) && <><button type="button" onClick={() => ubah(b)} aria-label={`Ubah ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-biru">Ubah</button><button type="button" onClick={() => hapus(b)} aria-label={`Hapus ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-galat">Hapus</button></>}</td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {isi && <DialogIsian isi={isi} tutup={(t) => { setIsi(null); if (t) setPesan(t); }} />}
    </div>
  );
}

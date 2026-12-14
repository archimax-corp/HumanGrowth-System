'use client';
import Link from 'next/link';
import { useState } from 'react';
import { DialogIsian, type Bidang } from '@/komponen/dialog-isian';
import { tanggal } from '@/lib/kata';
import { efektivitas, KATEGORI_BATCH, namaBulan, type Batch, type Program } from '@/lib/mpp';
import { simpanBatch } from '../../aksi';
import { dengan, pilihanBulan } from '../../permintaan/borang';
import { Kosong, useSaring } from '../../saring';
import { persen } from './angka';

export function borangBatch(program: Program[], hari: string, b?: Batch, dari?: Program): Bidang[] {
  const bulan = b?.bulan ?? `${(dari?.tanggal_realisasi ?? dari?.tanggal_rencana ?? hari).slice(0, 7)}-01`;
  return [
    { nama: 'program', label: 'Program di rencana training', pilihan: program.map((p) => ({ v: p.id, t: `${p.nama} · ${namaBulan(p.tanggal_rencana)}` })), awal: b?.program ?? dari?.id, wajib: false },
    { nama: 'nama', label: 'Nama pelatihan', awal: b?.nama ?? dari?.nama }, { nama: 'bulan', label: 'Bulan pelaksanaan', pilihan: pilihanBulan(bulan), awal: bulan },
    { nama: 'tanggal', label: 'Tanggal pelaksanaan', awal: b?.tanggal ?? (dari?.tanggal_realisasi ? tanggal(dari.tanggal_realisasi) : undefined), wajib: false, maks: 100, ket: 'Boleh rentang, misalnya 17-18 Juni 2026.' }, { nama: 'kloter', label: 'Kloter atau kelompok', awal: b?.kloter ?? undefined, wajib: false, maks: 100 },
    { nama: 'kategori', label: 'Kategori', pilihan: dengan(KATEGORI_BATCH, b?.kategori), awal: b?.kategori ?? undefined, wajib: false }, { nama: 'penyelenggara', label: 'Penyelenggara atau trainer', awal: b?.penyelenggara ?? dari?.penyelenggara ?? undefined, wajib: false, maks: 100 },
    { nama: 'lokasi', label: 'Lokasi atau metode', awal: b?.lokasi ?? undefined, wajib: false }, { nama: 'tujuan', label: 'Tujuan pelatihan', awal: b?.tujuan ?? undefined, wajib: false, maks: 2000 }, { nama: 'standar', label: 'Standar peningkatan kompetensi', awal: b?.standar ?? undefined, wajib: false, maks: 2000 },
    { nama: 'target', label: 'Target efektivitas (%)', jenis: 'angka', min: 0, maks: 100, awal: b ? (b.target === null ? undefined : String(Math.round(b.target * 100))) : '85', wajib: false }, { nama: 'dokumen', label: 'Nomor laporan', awal: b?.dokumen ?? undefined, wajib: false, maks: 100 },
  ];
}
/** Dengan `dari`, isian awal mengikuti program itu dan batch langsung tersambung ke rencananya. */
export function TambahBatch({ program, hari, dari }: { program: Program[]; hari: string; dari?: Program }) {
  const [buka, setBuka] = useState(false);
  return <><button type="button" onClick={() => setBuka(true)} aria-label={dari ? `Catat hasil ${dari.nama}` : undefined} className={dari ? 'lapis -ml-3 min-h-10 rounded-full px-3 font-medium text-biru' : 'tombol lapis gradasi text-white'}>{dari ? 'Catat hasil' : 'Tambah hasil training'}</button>
    {buka && <DialogIsian tutup={() => setBuka(false)} isi={{ judul: 'Tambah hasil training', ket: 'Kode batch dibuat otomatis. Peserta dan nilainya diisi sesudah ini.', tombol: 'Simpan', bidang: borangBatch(program, hari, undefined, dari), kirim: (v) => simpanBatch(null, null, v) }} />}</>;
}

export function DaftarBatch({ baris, program, impor }: { baris: Batch[]; program: Program[]; impor: boolean }) {
  const t = efektivitas(baris), capai = (b: Batch) => (b.dinilai ? b.lulus / b.dinilai : null);
  const { tampil, alat } = useSaring(baris, {
    teks: (b) => [b.nama, b.kode, b.kloter, b.kategori, b.penyelenggara, b.lokasi, b.tanggal, program.find((p) => p.id === b.program)?.nama],
    saring: [{ label: 'Target', nilai: (b) => { const c = capai(b); return c === null ? 'Belum dinilai' : b.target === null ? null : c >= b.target ? 'Tercapai' : 'Belum tercapai'; } }, { label: 'Kategori', nilai: (b) => b.kategori }, { label: 'Penyelenggara', nilai: (b) => b.penyelenggara }],
    urut: [{ label: 'Pelaksanaan terbaru', nilai: (b) => b.bulan, arah: -1 }, { label: 'Pelaksanaan terlama', nilai: (b) => b.bulan }, { label: 'Efektivitas tertinggi', nilai: capai, arah: -1 }, { label: 'Efektivitas terendah', nilai: capai }, { label: 'Nama A ke Z', nilai: (b) => b.nama }, { label: 'Peserta terbanyak', nilai: (b) => b.peserta, arah: -1 }],
  }, 'Cari pelatihan, kode batch, atau kloter');
  if (!baris.length) return <div className="kartu grid justify-items-start gap-3 p-6"><h2 className="text-xl font-semibold">Belum ada hasil training</h2><p className="max-w-prose text-teks-2">Hasil berisi peserta, nilai pre-test dan post-test, serta siapa yang mencapai standar.</p>{impor && <Link href="/manpower/impor?jenis=hasil" className="tombol lapis border border-garis text-biru">Impor dari Excel</Link>}</div>;
  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Efektivitas', persen(t.lulus, t.dinilai)], ['Peserta', t.peserta.toLocaleString('id-ID')], ['Sudah dinilai', t.dinilai.toLocaleString('id-ID')], ['Mencapai standar', t.lulus.toLocaleString('id-ID')]].map(([l, v]) => <div key={l} className="kartu flex flex-col-reverse justify-end p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
      <p className="max-w-prose text-sm text-teks-2">Efektivitas adalah peserta yang mencapai standar dibanding yang sudah dinilai. Mencapai standar berarti nilai post-test minimal 75 dan jenjangnya naik dari pre-test.</p>
      {alat}
      <p aria-live="polite" className="text-sm text-teks-2">{tampil.length.toLocaleString('id-ID')} batch</p>
      {!tampil.length && <Kosong />}
      {tampil.length > 0 && <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel hasil training">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-permukaan-2 text-teks-2"><tr>{['Pelatihan', 'Kloter', 'Pelaksanaan', 'Efektivitas', 'Mencapai standar', 'Peserta', 'Program di rencana'].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{tampil.map((b) => (
            <tr key={b.id} className="border-t border-garis-tipis align-top">
              <th scope="row" className="w-72 min-w-72 px-4 py-3 font-medium"><Link href={`/manpower/pengembangan/hasil/${b.id}`} className="text-biru underline-offset-2 hover:underline">{b.nama}</Link><span className="block font-normal text-teks-2">{b.kode}</span></th>
              <td className="px-4 py-3">{b.kloter}</td>
              <td className="whitespace-nowrap px-4 py-3">{b.tanggal ?? namaBulan(b.bulan)}</td>
              <td className="whitespace-nowrap px-4 py-3 font-medium tabular-nums">{persen(b.lulus, b.dinilai)}{b.target !== null && <span className="block font-normal text-teks-2">Target {persen(b.target, 1)}</span>}</td>
              <td className="whitespace-nowrap px-4 py-3 tabular-nums">{b.lulus} dari {b.dinilai}</td>
              <td className="whitespace-nowrap px-4 py-3 tabular-nums">{b.peserta}</td>
              <td className="w-64 min-w-64 px-4 py-3">{program.find((p) => p.id === b.program)?.nama ?? <span className="text-teks-2">Belum tersambung</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>}
    </div>
  );
}

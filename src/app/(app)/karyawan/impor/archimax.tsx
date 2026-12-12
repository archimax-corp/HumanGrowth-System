'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { Atur, HasilArchimax } from '@/lib/impor-archimax';
import { Alasan } from '../alasan';
import { ambilFoto, imporJson, type BalasArchimax } from './aksi';

const KELOMPOK = { KONTRAK: 'Punya tanggal akhir kontrak', TETAP: 'Tanpa tanggal akhir kontrak', DIREKSI: 'Direktur dan komisaris' } as const;
const JENIS = [['PKWT_WAKTU', 'Kontrak berdasarkan jangka waktu'], ['PKWT_PROYEK', 'Kontrak berdasarkan selesainya pekerjaan'], ['PKWTT', 'Karyawan Tetap (PKWTT)'], ['TENAGA_AHLI', 'Tenaga ahli / konsultan'], ['DIREKSI_KOMISARIS', 'Direksi / Komisaris']];
const n = (x: number) => x.toLocaleString('id-ID');

export function FormArchimax({ berkas }: { berkas: File }) {
  const [balas, setBalas] = useState<BalasArchimax | null>(null), [atur, setAtur] = useState<Atur>({ entitas: null, divisi: {}, jenis: {}, beda: [], alasan: {} }), [sibuk, mulai] = useTransition(), sudah = useRef(false);
  const kirim = (mode: 'pratinjau' | 'jalan', a: Atur) => mulai(async () => {
    const f = new FormData();
    f.set('mode', mode); f.set('atur', JSON.stringify(a));
    try {
      f.set('berkas', new File([await new Response(berkas.stream().pipeThrough(new CompressionStream('gzip'))).blob()], berkas.name));
      setBalas(await imporJson(f));
    } catch { setBalas({ ok: false, pesan: 'Sambungan terputus. Periksa riwayat impor sebelum mencoba lagi.' }); }
  });
  // berkas langsung diperiksa begitu dipilih
  useEffect(() => { if (!sudah.current) { sudah.current = true; kirim('pratinjau', atur); } });
  const ubah = (x: Partial<Atur>, periksa = false) => { const a = { ...atur, ...x }; setAtur(a); if (periksa) kirim('pratinjau', a); };
  const h: HasilArchimax | null = balas?.ok ? balas.hasil : null;
  const lengkap = (h?.pelanggaran ?? []).every((p) => p.mode !== 'PERINGATAN' || (atur.alasan[p.kode]?.kategori && (atur.alasan[p.kode]?.teks.trim().length ?? 0) >= 20));
  return (
    <div className="grid gap-5" aria-busy={sibuk}>
      <p aria-live="polite" className={sibuk ? 'text-sm text-teks-2' : 'sr-only'}>{sibuk ? 'Memeriksa berkas…' : 'Selesai diperiksa.'}</p>
      {balas && !balas.ok && <div className="grid gap-3 rounded-lg bg-permukaan-3 p-4 text-galat" role="alert">{balas.pesan}<button type="button" className="tombol lapis justify-self-start border border-garis text-biru" disabled={sibuk} onClick={() => kirim('pratinjau', atur)}>Periksa ulang</button></div>}
      {h?.tersimpan && <p role="status" className="rounded-lg bg-wadah-hijau p-4 text-di-wadah-hijau"><strong>Selesai.</strong> {n(h.baru)} orang baru masuk, {n(h.cocok.length)} orang yang sudah ada dilengkapi, {n(h.unit)} unit dan {n(h.kursi)} kursi dibuat.{!!h.usulan && ` ${n(h.usulan)} penempatan menunggu orang kedua.`}</p>}
      {h && !h.tersimpan && <>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">{([['Orang baru', h.baru], ['Sudah ada', h.cocok.length], ['Unit baru', h.unit], ['Kursi baru', h.kursi], ['Foto', h.foto]] as const).map(([l, v]) => <div key={l} className="kartu p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{n(v)}</dd></div>)}</dl>
        {!!h.galat.length && <section aria-labelledby="ga" className="grid gap-2"><h2 id="ga" className="font-semibold text-galat">{n(h.galat.length)} masalah harus dibereskan. Belum ada data yang masuk.</h2>
          <ul className="kartu max-h-80 divide-y divide-garis-tipis overflow-auto text-sm">{h.galat.slice(0, 200).map((g, i) => <li key={i} className="px-4 py-2">Baris {g.baris}{g.nik && ` · ${g.nik}`}: {g.pesan}</li>)}</ul></section>}
        {!!h.catatan.length && <section aria-labelledby="ca"><h2 id="ca" className="font-semibold">Perlu Anda ketahui</h2><ul className="mt-2 list-disc pl-5 text-sm text-teks-2">{h.catatan.map((c) => <li key={c}>{c}</li>)}</ul></section>}
        {h.perusahaan.length > 1 && <label className="grid max-w-md gap-1 text-sm font-medium">Perusahaan tujuan<select className="isian text-base font-normal" value={h.entitas} disabled={sibuk} onChange={(e) => ubah({ entitas: e.target.value }, true)}>{h.perusahaan.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}</select></label>}
        <section aria-labelledby="dv" className="grid gap-3"><div><h2 id="dv" className="text-xl font-semibold">Nama divisi</h2><p className="max-w-prose text-sm text-teks-2">Berkas Archimax hanya menyimpan kode divisi. Nama di bawah ditebak dari jabatannya; betulkan bila perlu. Nama yang sama dengan unit yang sudah ada akan memakai unit itu.</p></div>
          <ul className="grid gap-3 sm:grid-cols-2">{h.divisi.map((d) => <li key={d.id} className="kartu grid gap-1 p-4"><label className="grid gap-1 text-sm font-medium">Divisi ({n(d.jumlah)} orang)<input className="isian text-base font-normal" maxLength={200} value={atur.divisi[d.id] ?? d.saran} onChange={(e) => ubah({ divisi: { ...atur.divisi, [d.id]: e.target.value } })} /></label><p className="text-xs text-teks-2">{d.jabatan.slice(0, 6).join(', ')}{d.jabatan.length > 6 && `, dan ${d.jabatan.length - 6} lainnya`}</p></li>)}</ul></section>
        <section aria-labelledby="jn" className="grid gap-3"><div><h2 id="jn" className="text-xl font-semibold">Jenis hubungan kerja</h2><p className="max-w-prose text-sm text-teks-2">Archimax tidak mencatat jenis kontrak, jadi ditentukan dari ada tidaknya tanggal akhir kontrak. Tiap orang tetap bisa diubah sesudahnya.</p></div>
          <div className="grid gap-3 sm:grid-cols-3">{(Object.keys(KELOMPOK) as (keyof typeof KELOMPOK)[]).filter((k) => h.kelompok[k]).map((k) => <label key={k} className="grid content-between gap-1 text-sm font-medium">{KELOMPOK[k]} ({n(h.kelompok[k])})<select className="isian text-base font-normal" value={h.jenis[k]} disabled={sibuk} onChange={(e) => ubah({ jenis: { ...atur.jenis, [k]: e.target.value } }, true)}>{JENIS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>)}</div></section>
        {!!h.cocok.length && <section aria-labelledby="co" className="grid gap-2"><h2 id="co" className="text-xl font-semibold">Orang yang sudah ada</h2><p className="text-sm text-teks-2">Hanya isian yang masih kosong yang dilengkapi. Tidak ada yang ditimpa.</p>
          <ul className="kartu divide-y divide-garis-tipis text-sm">{h.cocok.map((c) => <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"><span>{c.namaLama} ({c.nikLama}){c.sendiri && ' · Anda'}</span><span className="text-teks-2">{c.dasar === 'ASAL' ? 'Pernah diimpor' : c.dasar === 'NIK' ? 'NIK sama' : `Nama sama, NIK di berkas ${c.nik}`}</span>{c.dasar === 'NAMA' && <button type="button" className="lapis min-h-10 rounded-full px-3 font-semibold text-biru" disabled={sibuk} aria-label={`${c.namaLama}: ini orang yang berbeda`} onClick={() => ubah({ beda: [...atur.beda, c.id] }, true)}>Ini orang lain</button>}</li>)}</ul></section>}
        {h.pelanggaran.map((l) => <Alasan key={l.kode} l={l} jumlah={l.jumlah} v={atur.alasan[l.kode]} ubah={(v) => ubah({ alasan: { ...atur.alasan, [l.kode]: v } })} />)}
        <div className="flex flex-wrap items-center justify-end gap-3"><p className="text-sm text-teks-2">Jabatan dicatat mulai hari ini. Tanggal mulai bekerja tetap seperti di berkas.</p>
          <button type="button" className="tombol lapis gradasi text-white" disabled={sibuk || !lengkap || h.galat.length > 0} onClick={() => kirim('jalan', atur)}>{sibuk ? 'Memproses…' : `Masukkan ${n(h.jumlah)} orang`}</button></div>
      </>}
    </div>
  );
}

export function AmbilFoto({ menunggu, gagal }: { menunggu: number; gagal: number }) {
  const router = useRouter(), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  const jalan = () => mulai(async () => {
    let dapat = 0, lewat = 0;
    for (;;) {
      const r = await ambilFoto();
      if (!r.ok) { setPesan(r.pesan); break; }
      dapat += r.berhasil; lewat += r.gagal;
      setPesan(`${n(dapat)} foto tersimpan${lewat ? `, ${n(lewat)} gagal` : ''}.`);
      if (!r.sisa) break;
    }
    router.refresh();
  });
  return (
    <section aria-labelledby="fo" className="kartu grid gap-3 p-5">
      <h2 id="fo" className="text-xl font-semibold">Foto karyawan</h2>
      <p className="max-w-prose text-sm text-teks-2">Foto masih berada di penyimpanan Archimax. Salin ke sini supaya tetap ada walau Archimax ditutup. Server akan mengunduhnya lewat internet.{gagal > 0 && ` ${n(gagal)} foto tidak bisa diambil.`}</p>
      <div className="flex flex-wrap items-center gap-3">{menunggu > 0 && <button type="button" className="tombol lapis gradasi text-white" disabled={sibuk} onClick={jalan}>{sibuk ? 'Menyalin…' : `Salin ${n(menunggu)} foto`}</button>}<span aria-live="polite" className="text-sm">{pesan}</span></div>
    </section>
  );
}

'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { bacaBerkas, hitung, KELOMPOK, LEMBAR, type HasilBaca, type Kelompok, type Lembar } from '@/lib/mpp';
import { imporMpp, type Balas } from '../aksi';

const n = (x: number) => x.toLocaleString('id-ID'), BATAS = 10 * 1024 * 1024;
type Tujuan = { unit: string; kelompok: Kelompok | '' };
export function FormImpor({ unit, ini, sudah }: { unit: { v: string; t: string }[]; ini: number; sudah: { tahun: number; n: number }[] }) {
  const [tahun, setTahun] = useState(ini), [lembar, setLembar] = useState<Lembar[] | null>(null), [h, setH] = useState<HasilBaca | null>(null), [tujuan, setTujuan] = useState<Record<string, Tujuan>>({});
  const [pesan, setPesan] = useState(''), [balas, setBalas] = useState<Balas | null>(null), [sibuk, mulai] = useTransition();
  const pilih = (f: File | undefined) => mulai(async () => {
    setBalas(null); setH(null); setLembar(null); setPesan('');
    if (!f) return;
    if (f.size > BATAS) { setPesan('Berkas lebih dari 10 MB.'); return; }
    try {
      const { readSheet } = await import('read-excel-file/browser'), l: Lembar[] = [];
      for (const sheet of LEMBAR) l.push({ sheet, data: await readSheet(f, sheet) }); // lembar lain (akun, karyawan) tidak dibuka
      const r = bacaBerkas(l, tahun);
      setLembar(l); setH(r);
      setTujuan(Object.fromEntries(r.unit.map((u) => {
        const cocok = unit.filter((x) => x.t.trim().toLowerCase() === u.nama.toLowerCase());
        return [u.nama, { unit: cocok.length === 1 ? cocok[0]!.v : '', kelompok: u.kelompok ?? '' }];
      })));
    } catch { setPesan(`Berkas tidak bisa dibaca. Pastikan bentuknya .xlsx dan punya lembar ${LEMBAR.join(', ')}.`); }
  });
  const kirim = () => mulai(async () => {
    try { setBalas(await imporMpp(tahun, h!.target, h!.permintaan.map((p) => ({ ...p, unit: tujuan[p.unit]!.unit, kelompok: tujuan[p.unit]!.kelompok as Kelompok })))); }
    catch { setBalas({ ok: false, pesan: 'Sambungan terputus. Buka Permintaan untuk memeriksa sebelum mencoba lagi.' }); }
  });
  if (balas?.ok) return <div role="status" className="grid justify-items-start gap-4 rounded-2xl bg-wadah-hijau p-6 text-di-wadah-hijau"><p><strong>Selesai.</strong> {n(Number(balas.id))} permintaan tahun {tahun} masuk.</p><Link href={`/manpower?tahun=${tahun}`} className="tombol lapis gradasi text-white">Lihat dasbor</Link></div>;

  const ganti = sudah.find((s) => s.tahun === tahun)?.n ?? 0, siap = !!h && !h.masalah.length && h.permintaan.length > 0 && h.unit.every((u) => tujuan[u.nama]?.unit && tujuan[u.nama]?.kelompok);
  const a = h && hitung(h.permintaan.map((p, i) => ({ ...p, id: String(i), asal: 'IMPOR', kursi_id: null, versi: '' })), h.permintaan.flatMap((p, i) => p.pelamar.map((c) => ({ ...c, id: String(i) }))), tahun).total;
  return (
    <div className="grid gap-6" aria-busy={sibuk}>
      <p className="max-w-prose text-teks-2">Pilih berkas Excel Manpower Plan Fulfillment. Berkas dibaca di browser ini saja. Yang masuk ke aplikasi: permintaan dari Master Data, dan pelamar dari dua lembar Pelamar beserta nama, nomor HP, dan tautan CV-nya. Data pelamar hanya terlihat oleh pengelola Manpower Plan. Lembar lain tidak dibuka.</p>
      <div className="grid gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <label className="grid gap-1 text-sm font-medium">Tahun data<input type="number" min={2000} max={2100} className="isian text-base font-normal" value={tahun} disabled={sibuk} onChange={(e) => { const t = Number(e.target.value); setTahun(t); if (lembar) setH(bacaBerkas(lembar, t)); }} /></label>
        <label className="grid gap-1 text-sm font-medium">Berkas (.xlsx)<input type="file" accept=".xlsx" className="isian text-base font-normal" disabled={sibuk} onChange={(e) => pilih(e.target.files?.[0])} /></label>
      </div>
      <p role="status" className="text-sm text-teks-2 empty:hidden">{sibuk ? 'Memproses…' : ''}</p>
      {(pesan || balas) && <p role="alert" className="rounded-lg bg-permukaan-3 p-4 text-galat">{pesan || balas!.pesan}</p>}
      {h && a && <>
        {!!h.masalah.length && (
          <section aria-labelledby="ms" className="grid gap-2"><h2 id="ms" className="font-semibold text-galat">{n(h.masalah.length)} masalah harus dibereskan di berkas. Belum ada data yang masuk.</h2>
            <ul className="kartu max-h-80 divide-y divide-garis-tipis overflow-auto text-sm">{h.masalah.slice(0, 200).map((m, i) => <li key={i} className="px-4 py-2">{m}</li>)}</ul></section>
        )}
        <section aria-labelledby="rk" className="grid gap-3">
          <div><h2 id="rk" className="text-xl font-semibold">Cocokkan dengan berkas</h2><p className="text-sm text-teks-2">Angka ini harus sama dengan ringkasan di bagian atas Master Data.</p></div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{([['Tiket', h.permintaan.length], ['Permintaan', a.permintaan], ['Target', a.target], ['Realisasi', a.realisasi], ['Pelamar', a.pelamar], ['Dipanggil', a.dipanggil], ['Diterima', a.diterima]] as const).map(([l, v]) => <div key={l} className="kartu p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{n(v)}</dd></div>)}</dl>
        </section>
        {!!h.catatan.length && <ul className="list-disc pl-5 text-sm text-teks-2">{h.catatan.map((c) => <li key={c}>{c}</li>)}</ul>}
        <section aria-labelledby="un" className="grid gap-3">
          <div><h2 id="un" className="text-xl font-semibold">Unit tujuan</h2><p className="max-w-prose text-sm text-teks-2">Nama yang persis sama sudah terisi. Sisanya pilih sendiri; unit yang belum ada dibuat dulu di <Link href="/struktur" className="text-biru underline">Atur struktur</Link>, lalu ulangi dari awal.</p></div>
          <ul className="kartu divide-y divide-garis-tipis">{h.unit.map((u) => {
            const t = tujuan[u.nama] ?? { unit: '', kelompok: '' }, set = (x: Partial<Tujuan>) => setTujuan({ ...tujuan, [u.nama]: { ...t, ...x } });
            return (
              <li key={u.nama} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_11rem] sm:items-center">
                <p><span className="block font-medium">{u.nama}</span><span className="text-sm text-teks-2">{n(u.jumlah)} tiket</span></p>
                <select aria-label={`Unit tujuan untuk ${u.nama}`} className="isian" value={t.unit} disabled={sibuk} onChange={(e) => set({ unit: e.target.value })}><option value="" disabled>Pilih unit</option>{unit.map((x) => <option key={x.v} value={x.v}>{x.t}</option>)}</select>
                <select aria-label={`Kelompok untuk ${u.nama}`} className="isian" value={t.kelompok} disabled={sibuk} onChange={(e) => set({ kelompok: e.target.value as Kelompok })}><option value="" disabled>Pilih kelompok</option>{Object.entries(KELOMPOK).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </li>
            );
          })}</ul>
        </section>
        {ganti > 0 && <p className="rounded-lg bg-wadah-biru p-4 text-di-wadah-biru">Riwayat impor tahun {tahun} ({n(ganti)} permintaan) akan diganti seluruhnya, termasuk data pelamarnya dan perubahan yang dibuat sesudah impor. Permintaan yang dibuat langsung di aplikasi tidak berubah.</p>}
        <div className="flex justify-end"><button type="button" disabled={!siap || sibuk} onClick={kirim} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : `Masukkan ${n(h.permintaan.length)} permintaan`}</button></div>
      </>}
    </div>
  );
}

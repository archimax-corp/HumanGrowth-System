'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { bacaHasil, bacaProgram, capaianProgram, LEMBAR_HASIL, lulus, type BatchBerkas, type HasilProgram, type Lembar } from '@/lib/mpp';
import { imporHasil, imporProgram, type Balas } from '../aksi';

const n = (x: number) => x.toLocaleString('id-ID'), persen = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('id-ID')}%` : 'Belum ada'), BATAS = 10 * 1024 * 1024, SEMUA = 'SEMUA';
type Sudah = { tahun: number; n: number }[];

/** Alur yang sama untuk kedua berkas: pilih, periksa, cocokkan, masukkan. */
function useBerkas<H extends { masalah: string[] }>(lembar: readonly string[], baca: (l: Lembar[]) => H, sesudah?: (h: H) => void) {
  const [h, setH] = useState<H | null>(null), [pesan, setPesan] = useState(''), [balas, setBalas] = useState<Balas | null>(null), [sibuk, mulai] = useTransition();
  const pilih = (f: File | undefined) => mulai(async () => {
    setBalas(null); setH(null); setPesan('');
    if (!f) return;
    if (f.size > BATAS) { setPesan('Berkas lebih dari 10 MB.'); return; }
    try {
      const { readSheet } = await import('read-excel-file/browser'), l: Lembar[] = [];
      for (const sheet of lembar) l.push({ sheet, data: await readSheet(f, sheet) }); // lembar lain (termasuk akun) tidak dibuka
      const r = baca(l);
      setH(r); sesudah?.(r);
    } catch { setPesan(`Berkas tidak bisa dibaca. Pastikan bentuknya .xlsx dan punya lembar ${lembar.join(', ')}.`); }
  });
  const kirim = (f: () => Promise<Balas>) => mulai(async () => { try { setBalas(await f()); } catch { setBalas({ ok: false, pesan: 'Sambungan terputus. Buka Data People Development untuk memeriksa sebelum mencoba lagi.' }); } });
  return { h, pesan, balas, sibuk, pilih, kirim };
}
function Pilih({ b, ket, kosong }: { b: { h: { masalah: string[] } | null; pesan: string; balas: Balas | null; sibuk: boolean; pilih: (f: File | undefined) => void }; ket: string; kosong: string | false }) {
  const galat = b.pesan || b.balas?.pesan || (b.h && !b.h.masalah.length && kosong);
  return <>
    <p className="max-w-prose text-teks-2">{ket}</p>
    <label className="grid gap-1 text-sm font-medium">Berkas (.xlsx)<input type="file" accept=".xlsx" className="isian text-base font-normal" disabled={b.sibuk} onChange={(e) => b.pilih(e.target.files?.[0])} /></label>
    <p role="status" className="text-sm text-teks-2 empty:hidden">{b.sibuk ? 'Memproses…' : ''}</p>
    {galat && <p role="alert" className="rounded-lg bg-permukaan-3 p-4 text-galat">{galat}</p>}
    {!!b.h?.masalah.length && (
      <section aria-labelledby="ms" className="grid gap-2"><h2 id="ms" className="font-semibold text-galat">{n(b.h.masalah.length)} masalah harus dibereskan di berkas. Belum ada data yang masuk.</h2>
        <ul className="kartu max-h-80 divide-y divide-garis-tipis overflow-auto text-sm">{b.h.masalah.slice(0, 200).map((m, i) => <li key={i} className="px-4 py-2">{m}</li>)}</ul></section>
    )}
  </>;
}
const Ringkas = ({ isi }: { isi: [string, string][] }) => (
  <section aria-labelledby="rk" className="grid gap-3">
    <div><h2 id="rk" className="text-xl font-semibold">Cocokkan dengan berkas</h2><p className="text-sm text-teks-2">Angka ini harus sama dengan ringkasan di bagian atas Master Data.</p></div>
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{isi.map(([l, v]) => <div key={l} className="kartu p-4"><dt className="text-sm text-teks-2">{l}</dt><dd className="text-2xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
  </section>
);
function Kirim({ ganti, apa, siap, sibuk, jalan, teks }: { ganti: Sudah; apa: string; siap: boolean; sibuk: boolean; jalan: () => void; teks: string }) {
  return <>
    {ganti.length > 0 && <p className="rounded-lg bg-wadah-biru p-4 text-di-wadah-biru">{apa} hasil impor sebelumnya akan diganti seluruhnya, termasuk perubahan sesudah impor: {ganti.map((g) => `tahun ${g.tahun} (${n(g.n)})`).join(', ')}. Yang dibuat langsung di aplikasi tidak berubah.</p>}
    <div className="flex justify-end"><button type="button" disabled={!siap || sibuk} onClick={jalan} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : teks}</button></div>
  </>;
}
const Selesai = ({ teks, ke, tombol }: { teks: string; ke: string; tombol: string }) => <div role="status" className="grid justify-items-start gap-4 rounded-2xl bg-wadah-hijau p-6 text-di-wadah-hijau"><p><strong>Selesai.</strong> {teks}</p><Link href={ke} className="tombol lapis gradasi text-white">{tombol}</Link></div>;

export function FormProgram({ unit, sudah }: { unit: { v: string; t: string }[]; sudah: Sudah }) {
  const [tujuan, setTujuan] = useState<Record<string, string>>({});
  const b = useBerkas<HasilProgram>(['Master Data'], bacaProgram, (r) => setTujuan(Object.fromEntries(r.unit.map((u) => {
    const cocok = unit.filter((x) => x.t.trim().toLowerCase() === u.nama.toLowerCase());
    return [u.nama, /^semua unit/i.test(u.nama) ? SEMUA : cocok.length === 1 ? cocok[0]!.v : ''];
  })))), h = b.h, tahun = [...new Set(h?.program.map((p) => Number(p.tanggal_rencana.slice(0, 4))))].sort();
  if (b.balas?.ok) return <Selesai teks={`${n(Number(b.balas.id))} program masuk.`} ke={`/manpower/pengembangan?tahun=${tahun.at(-1)}`} tombol="Lihat rencana training" />;
  const c = h && capaianProgram(h.program);
  return (
    <div className="grid gap-6" aria-busy={b.sibuk}>
      <Pilih b={b} kosong={!h?.program.length && 'Lembar Master Data belum berisi program.'} ket="Pilih berkas Excel Training Plan Achievement. Yang dibaca hanya lembar Master Data. Isi kolom catatan terlihat oleh semua yang boleh melihat Manpower Plan." />
      {h && c && !h.masalah.length && h.program.length > 0 && <>
        <Ringkas isi={[['Program', n(h.program.length)], ['Direncanakan dan disetujui', n(c.rencana)], ['Terlaksana sesuai jadwal', n(c.terlaksana)], ['Pencapaian', persen(c.terlaksana, c.rencana)]]} />
        <section aria-labelledby="un" className="grid gap-3">
          <div><h2 id="un" className="text-xl font-semibold">Unit sasaran</h2><p className="max-w-prose text-sm text-teks-2">Nama yang persis sama sudah terisi. Sisanya pilih sendiri; unit yang belum ada dibuat dulu di <Link href="/struktur" className="text-biru underline">Atur struktur</Link>, lalu ulangi dari awal.</p></div>
          <ul className="kartu divide-y divide-garis-tipis">{h.unit.map((u) => (
            <li key={u.nama} className="grid gap-3 p-4 sm:grid-cols-2 sm:items-center">
              <p><span className="block font-medium">{u.nama}</span><span className="text-sm text-teks-2">{n(u.jumlah)} program</span></p>
              <select aria-label={`Unit sasaran untuk ${u.nama}`} className="isian" value={tujuan[u.nama] ?? ''} disabled={b.sibuk} onChange={(e) => setTujuan({ ...tujuan, [u.nama]: e.target.value })}><option value="" disabled>Pilih unit</option><option value={SEMUA}>Semua unit</option>{unit.map((x) => <option key={x.v} value={x.v}>{x.t}</option>)}</select>
            </li>
          ))}</ul>
        </section>
        <Kirim apa="Program" ganti={sudah.filter((s) => tahun.includes(s.tahun))} siap={h.unit.every((u) => tujuan[u.nama])} sibuk={b.sibuk} teks={`Masukkan ${n(h.program.length)} program`}
          jalan={() => b.kirim(() => imporProgram(h.program.map((p) => ({ ...p, unit: tujuan[p.unit] === SEMUA ? null : tujuan[p.unit]! }))))} />
      </>}
    </div>
  );
}

export function FormHasil({ sudah }: { sudah: Sudah }) {
  const b = useBerkas<{ batch: BatchBerkas[]; masalah: string[] }>(LEMBAR_HASIL, bacaHasil), h = b.h, tahun = [...new Set(h?.batch.map((x) => Number(x.bulan.slice(0, 4))))].sort();
  if (b.balas?.ok) return <Selesai teks={`${n(Number(b.balas.id))} batch training masuk.`} ke={`/manpower/pengembangan/hasil?tahun=${tahun.at(-1)}`} tombol="Lihat hasil training" />;
  const p = h?.batch.flatMap((x) => x.peserta) ?? [], dinilai = p.filter((x) => lulus(x.pre, x.post) !== null).length, capai = p.filter((x) => lulus(x.pre, x.post)).length;
  return (
    <div className="grid gap-6" aria-busy={b.sibuk}>
      <Pilih b={b} kosong={!h?.batch.length && 'Lembar Master Data belum berisi batch training.'} ket="Pilih berkas Excel Training Effectiveness. Yang dibaca: Master Data, Peserta Training, dan Parameter Pre & Post Test. Nama dan nilai peserta hanya terlihat oleh pengelola Manpower Plan seluruh perusahaan." />
      {h && !h.masalah.length && h.batch.length > 0 && <>
        <Ringkas isi={[['Batch training', n(h.batch.length)], ['Peserta', n(p.length)], ['Dinilai', n(dinilai)], ['Mencapai standar', n(capai)], ['Efektivitas', persen(capai, dinilai)]]} />
        <p className="max-w-prose text-sm text-teks-2">Batch tersambung ke rencana lewat kolom Link Batch KPI #5 di berkas Training Plan Achievement. Urutan impor kedua berkas bebas.</p>
        <Kirim apa="Batch" ganti={sudah.filter((s) => tahun.includes(s.tahun))} siap sibuk={b.sibuk} teks={`Masukkan ${n(h.batch.length)} batch`} jalan={() => b.kirim(() => imporHasil(h.batch))} />
      </>}
    </div>
  );
}

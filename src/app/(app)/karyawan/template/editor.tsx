'use client';
import { useState, useTransition } from 'react';
import { objek } from '@/komponen/objek';
import { simpanTemplate, tambahLabel, terapkanUlang, type BarisUlang } from '../aksi';
import { namaAturan, tampil } from '@/lib/kata';
import { Isian, kelompokkan, type Field, type Paket } from '../paket';
import type { Tpl } from './page';

type P = { tpl: Tpl[]; field: Field[]; hari: string; label: { nama: string; jenis: string }[]; jenis: { kode: string; label: string }[]; bolehUbah: boolean };
export function Editor({ tpl, field, hari, label, jenis, bolehUbah }: P) {
  const [mode, setMode] = useState<{ t: Tpl; jenis: 'salin' | 'ubah' | 'ulang' } | null>(null);
  return (
    <div className="mt-6 grid gap-10">
      <ul className="grid gap-3">
        {tpl.map((t) => (
          <li key={t.id} className="kartu p-4" {...objek('template', t.id, t.nama)}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="min-w-56 flex-1"><strong>{t.nama}</strong> <span className="text-sm text-teks-2">Versi {t.nomor}</span><span className="block text-sm text-teks-2">{t.jenis_label} · dipakai {t.pemakai.length >= 200 ? '200+' : t.pemakai.length}</span></p>
              {bolehUbah && <span className="flex flex-wrap gap-1">
                <Tombol label={`Salin ${t.nama}`} onClick={() => setMode({ t, jenis: 'salin' })}>Salin</Tombol>
                {!t.bawaan && <Tombol label={`Ubah ${t.nama}`} onClick={() => setMode({ t, jenis: 'ubah' })}>Ubah</Tombol>}
                {t.pemakai.length > 0 && <Tombol label={`Terapkan ulang ${t.nama}`} onClick={() => setMode({ t, jenis: 'ulang' })}>Terapkan ulang</Tombol>}
              </span>}
            </div>
            {mode?.t.id === t.id && (mode.jenis === 'ulang'
              ? <Ulang t={t} hari={hari} tutup={() => setMode(null)} />
              : <Form key={mode.jenis} t={t} baru={mode.jenis === 'salin'} field={field} tutup={() => setMode(null)} />)}
          </li>
        ))}
      </ul>
      <section aria-labelledby="lb">
        <h2 id="lb" className="text-xl font-semibold">Label jenis perusahaan</h2>
        <p className="mt-1 max-w-prose text-sm text-teks-2">Nama tampilan sendiri, misalnya &quot;Kontrak Proyek Tol&quot;. Wajib dipetakan ke satu jenis dasar supaya aturannya tetap berlaku.</p>
        <ul className="mt-3 text-sm">{label.map((l) => <li key={l.nama} className="py-1">{l.nama} <span className="text-teks-2">({l.jenis})</span></li>)}</ul>
        {bolehUbah && <Label jenis={jenis} />}
      </section>
    </div>
  );
}
const Tombol = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => <button aria-label={label} onClick={onClick} className="lapis min-h-12 rounded-full px-4 text-sm font-semibold text-biru">{children}</button>;

function Form({ t, baru, field, tutup }: { t: Tpl; baru: boolean; field: Field[]; tutup: () => void }) {
  const [v, setV] = useState<Paket>(t.nilai), [kode, setKode] = useState(''), [nama, setNama] = useState(baru ? t.nama.replace(/^Bawaan: /, '') : t.nama), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  return (
    <form method="post" className="mt-4 grid gap-5 border-t border-garis-tipis pt-4" onSubmit={(e) => {
      e.preventDefault();
      const nilai = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? x.map((y) => y.trim()).filter(Boolean) : x]));
      mulai(async () => { const r = await simpanTemplate(baru ? null : t.id, kode, nama, t.jenis, nilai); if (r.ok) tutup(); else setPesan(r.pesan); });
    }}>
      {baru && <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium">Kode untuk impor Excel<input required pattern="[A-Z0-9_]{3,40}" title="Huruf besar, angka, garis bawah; 3–40 karakter" value={kode} onChange={(e) => setKode(e.target.value.toUpperCase())} className="isian" /></label>
        <label className="grid gap-1 text-sm font-medium">Nama<input required value={nama} maxLength={100} onChange={(e) => setNama(e.target.value)} className="isian" /></label></div>}
      {kelompokkan(field).map(([kel, isi]) => (
        <fieldset key={kel}><legend className="font-semibold">{kel}</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{isi.map((f) => {
            const x = v[f.kode], aturan = typeof x === 'string' && x.startsWith('@');
            return <div key={f.kode} className="grid content-start gap-1 text-sm"><label htmlFor={'f-' + f.kode} className="font-medium">{f.label}</label><Isian f={f} v={x} ubah={(n) => setV({ ...v, [f.kode]: n })} />{aturan && <button type="button" className="min-h-6 justify-self-start text-xs text-biru underline" onClick={() => setV({ ...v, [f.kode]: null })}>Ganti dengan nilai tetap</button>}</div>;
          })}</div></fieldset>
      ))}
      <p aria-live="polite" className="text-sm text-galat">{pesan}</p>
      <div className="flex justify-end gap-2"><button type="button" className="tombol lapis text-biru" onClick={tutup}>Batal</button><button disabled={sibuk} className="tombol lapis gradasi text-white">{baru ? 'Buat template' : `Simpan sebagai versi ${t.nomor + 1}`}</button></div>
    </form>
  );
}

function Ulang({ t, hari, tutup }: { t: Tpl; hari: string; tutup: () => void }) {
  const [pilih, setPilih] = useState(() => new Set(t.pemakai.filter((p) => p.versi_lama).map((p) => p.hk))), [berlaku, setBerlaku] = useState(hari), [timpa, setTimpa] = useState(false);
  const [hasil, setHasil] = useState<BarisUlang[] | null>(null), [selesai, setSelesai] = useState(false), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  const nama = (hk: string) => t.pemakai.find((p) => p.hk === hk)?.nama ?? hk;
  const jalan = (kering: boolean) => mulai(async () => { const r = await terapkanUlang(t.versi, [...pilih], berlaku, timpa, kering); if (r.ok) { setHasil(r.hasil); setSelesai(!kering); setPesan(''); } else setPesan(r.pesan); });
  const ubah = <T,>(f: (x: T) => void) => (x: T) => { f(x); setHasil(null); };
  return (
    <div className="mt-4 grid gap-4 border-t border-garis-tipis pt-4">
      <fieldset disabled={selesai}><legend className="text-sm font-semibold">Karyawan</legend>
        <div className="mt-2 grid gap-1 sm:grid-cols-2">{t.pemakai.map((p) => <label key={p.hk} className="flex min-h-10 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-hijau" checked={pilih.has(p.hk)} onChange={(e) => ubah(setPilih)(new Set(e.target.checked ? [...pilih, p.hk] : [...pilih].filter((x) => x !== p.hk)))} />{p.nama}{p.versi_lama && <span className="text-xs text-peringatan">versi lama</span>}</label>)}</div>
        <div className="mt-3 flex flex-wrap items-end gap-4"><label className="grid gap-1 text-sm font-medium">Berlaku mulai<input type="date" value={berlaku} onChange={(e) => ubah(setBerlaku)(e.target.value)} className="isian" /></label>
          <label className="flex min-h-12 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-hijau" checked={timpa} onChange={(e) => ubah(setTimpa)(e.target.checked)} />Timpa juga isian manual</label></div>
      </fieldset>
      <div aria-live="polite" className="grid gap-3">
        {hasil?.map((h) => (
          <div key={h.hubungan_kerja_id} className="rounded-lg bg-permukaan-2 p-3 text-sm">
            <p className="font-medium">{nama(h.hubungan_kerja_id)}{selesai && (h.tersimpan ? ': diterapkan' : ': dilewati, perlu alasan di halaman orangnya')}</p>
            <ul>{h.selisih.map((s) => <li key={s.field}>{s.label}: {tampil(s.lama)} {s.dilewati ? `(tetap; ${s.dilewati === 'MANUAL' ? 'isian manual' : 'periode kontrak'})` : `menjadi ${tampil(s.baru)}`}</li>)}{!h.selisih.length && <li className="text-teks-2">Tidak ada selisih.</li>}</ul>
            {h.pelanggaran.map((l) => <p key={l.kode} className="text-peringatan">Peringatan, {namaAturan(l.kode).toLowerCase()}: {l.pesan}</p>)}
          </div>
        ))}
        {pesan && <p className="text-sm text-galat">{pesan}</p>}
      </div>
      <div className="flex justify-end gap-2"><button className="tombol lapis text-biru" onClick={tutup}>{selesai ? 'Tutup' : 'Batal'}</button>
        {!selesai && <><button disabled={sibuk || !pilih.size} className="tombol lapis border border-garis text-biru" onClick={() => jalan(true)}>Pratinjau</button><button disabled={sibuk || !hasil} className="tombol lapis gradasi text-white" onClick={() => jalan(false)}>Terapkan</button></>}</div>
    </div>
  );
}

function Label({ jenis }: { jenis: { kode: string; label: string }[] }) {
  const [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  return (
    <form method="post" className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); const el = e.currentTarget, f = new FormData(el); mulai(async () => { const r = await tambahLabel(String(f.get('nama')), String(f.get('jenis'))); if (r.ok) { el.reset(); setPesan(''); } else setPesan(r.pesan); }); }}>
      <label className="grid gap-1 text-sm font-medium">Nama label<input name="nama" required maxLength={100} className="isian" /></label>
      <label className="grid gap-1 text-sm font-medium">Jenis dasar<select name="jenis" required className="isian">{jenis.map((j) => <option key={j.kode} value={j.kode}>{j.label}</option>)}</select></label>
      <button disabled={sibuk} className="tombol lapis border border-garis text-biru">Tambah label</button><p aria-live="polite" className="text-sm text-galat">{pesan}</p>
    </form>
  );
}

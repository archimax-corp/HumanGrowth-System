'use client';
import { startTransition, useActionState, useState, useTransition } from 'react';
import { kata } from '@/lib/kata';
import { KodeAktivasi } from '@/komponen/kode-aktivasi';
import { aturModul, buatTenant, perpanjangWizard, undangUlang } from '../masuk/aksi';

export type Tenant = { tenant_id: string; kode: string; nama: string; modul: string[]; akun_aktif: number; wizard: string; undangan: { orang_id: string; nama: string; aktif: boolean; mfa: boolean }[] | null };
const WIZARD: Record<string, string> = { TANPA: 'Tanpa wizard', SELESAI: 'Penyiapan selesai', KEDALUWARSA: 'Undangan kedaluwarsa', BERJALAN: 'Menunggu dua undangan' };

export function Panel({ tenant, modul }: { tenant: Tenant[]; modul: string[] }) {
  return (
    <>
      <Baru />
      <section aria-labelledby="dt"><h2 id="dt" className="text-xl font-semibold">Perusahaan</h2>
        <ul className="mt-4 grid gap-4">{tenant.map((t) => <Baris key={t.tenant_id} t={t} modul={modul} />)}{!tenant.length && <li className="text-teks-2">Belum ada perusahaan.</li>}</ul></section>
    </>
  );
}
function Baris({ t, modul }: { t: Tenant; modul: string[] }) {
  const [sibuk, mulai] = useTransition(), [pesan, setPesan] = useState(''), [kode, setKode] = useState<{ nama: string; kode: string } | null>(null);
  return (
    <li className="kartu p-5">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4"><strong className="text-lg">{t.nama}</strong><span className="text-sm text-teks-2">{t.kode} · {t.akun_aktif} akun aktif · {WIZARD[t.wizard]}</span></p>
      {t.undangan?.map((u) => <p key={u.orang_id} className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm"><span>{u.nama}: {u.aktif ? (u.mfa ? 'akun dan MFA aktif' : 'akun aktif') : 'belum aktivasi'}</span>
        {!u.mfa && t.wizard === 'BERJALAN' && <button disabled={sibuk} className="lapis min-h-12 rounded-full px-4 font-semibold text-biru" onClick={() => mulai(async () => { const r = await undangUlang(t.tenant_id, u.orang_id); if (r.kode) setKode({ nama: u.nama, kode: r.kode }); else setPesan(r.pesan ?? ''); })}>Terbitkan ulang kode</button>}</p>)}
      {t.wizard === 'KEDALUWARSA' && <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm"><span>Batas 14 hari sudah lewat. Perpanjang supaya dua orang ini bisa menyelesaikan penyiapan.</span><button disabled={sibuk} className="lapis min-h-12 rounded-full px-4 font-semibold text-biru" onClick={() => mulai(async () => { const r = await perpanjangWizard(t.tenant_id); setPesan(r.pesan ?? ''); })}>Perpanjang 14 hari</button></p>}
      {kode && <KodeAktivasi {...kode} />}
      <fieldset className="mt-4"><legend className="text-sm font-semibold">Modul</legend><p className="text-sm text-teks-2">Centang langsung tersimpan, tanpa tombol Simpan.</p>
        <div className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{modul.map((m) => <label key={m} className="flex min-h-10 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-hijau" disabled={sibuk || m === 'INTI'} checked={t.modul.includes(m)} onChange={(e) => { const v = e.target.checked; mulai(async () => { const r = await aturModul(t.tenant_id, m, v); setPesan(r.pesan ?? ''); }); }} />{m === 'REKRUTMEN' ? 'Rekrutmen (Manpower Plan)' : kata(m)}</label>)}</div></fieldset>
      <p aria-live="polite" className="text-sm text-galat">{pesan}</p>
    </li>
  );
}
function Baru() {
  const [buka, setBuka] = useState(false), [h, kirim, sibuk] = useActionState(buatTenant, {});
  const isi = (name: string, label: string, lain: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label className="grid gap-1 text-sm font-medium">{label}<input name={name} maxLength={150} required {...lain} className="isian text-base font-normal" /></label>;
  if (h.undangan) return <section className="kartu grid gap-4 p-5"><h2 className="text-lg font-semibold">Perusahaan dibuat</h2><p>Kode perusahaan {h.perusahaan?.nama}: <strong className="font-mono text-lg">{h.perusahaan?.kode}</strong></p><p className="max-w-prose text-sm text-teks-2">Semua karyawan mengetik kode ini setiap kali masuk. Kode selalu terlihat di daftar perusahaan.</p><p className="max-w-prose text-sm text-teks-2">Serahkan tiap kode aktivasi langsung ke orangnya. Kode hanya tampil sekali dan berlaku 72 jam.</p>{h.undangan.map((u) => <KodeAktivasi key={u.kode} {...u} />)}</section>;
  if (!buka) return <button className="tombol lapis gradasi justify-self-start text-white" onClick={() => setBuka(true)}>Tambah perusahaan</button>;
  return (
    <form method="post" className="kartu grid gap-5 p-5" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => kirim(f)); }}>
      <p className="max-w-prose text-sm text-teks-2">Kode perusahaan dibuat otomatis: tahun, bulan, lalu nomor urut 4 angka. Contoh: 2026120001. Kodenya tampil sesudah perusahaan dibuat.</p>
      <div className="grid gap-4 sm:grid-cols-2">{isi('nama', 'Nama grup')}{isi('perusahaan', 'Nama PT pertama')}{isi('kontak', 'Kontak kepatuhan (email)', { type: 'email', required: false })}</div>
      <fieldset className="grid gap-4 sm:grid-cols-3"><legend className="mb-2 font-semibold">Undangan Manajer HRD</legend>{isi('hrd_nama', 'Nama')}{isi('hrd_nik', 'NIK karyawan')}{isi('hrd_email', 'Email (opsional)', { type: 'email', required: false })}</fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-3"><legend className="mb-2 font-semibold">Undangan Direktur Utama</legend>{isi('dir_nama', 'Nama')}{isi('dir_nik', 'NIK karyawan')}{isi('dir_email', 'Email (opsional)', { type: 'email', required: false })}</fieldset>
      <p aria-live="assertive" className="text-sm text-galat">{h.pesan}</p>
      <div className="flex justify-end gap-2"><button type="button" className="tombol lapis text-biru" onClick={() => setBuka(false)}>Batal</button><button disabled={sibuk} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : 'Buat perusahaan'}</button></div>
    </form>
  );
}

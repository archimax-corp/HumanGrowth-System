'use client';
import Link from 'next/link';
import { startTransition, useActionState, useEffect, useState, useTransition } from 'react';
import { aktivasi, gantiSandi, infoAktivasi, kirimKode, kodeMfa, masuk, mulaiMfa, pakaiKode, type Balas } from './aksi';

/** action = jalur POST sebelum JavaScript siap (tanpa itu sandi jatuh ke URL lewat GET); onSubmit = tidak mengosongkan isian saat ditolak. */
function Form({ aksi, tombol, children, sukses }: { aksi: (b: Balas, f: FormData) => Promise<Balas>; tombol: string; children: React.ReactNode; sukses?: React.ReactNode | ((b: Balas) => React.ReactNode) }) {
  const [h, kirim, sibuk] = useActionState<Balas, FormData>(aksi, {});
  if (h.ok && sukses) return <>{typeof sukses === 'function' ? sukses(h) : sukses}</>;
  return (
    <form action={kirim} className="grid max-w-md gap-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => kirim(f)); }}>
      {children}
      <p aria-live="assertive" className={`min-h-6 text-sm ${h.ok ? 'text-hijau' : 'text-galat'}`}>{h.pesan ?? (h.ok ? 'Tersimpan.' : '')}</p>
      <button disabled={sibuk} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : tombol}</button>
    </form>
  );
}
const Isi = ({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => <label className="grid gap-1 text-sm font-medium">{label}<input {...p} className="isian text-base font-normal" /></label>;
function Sandi({ label, name, baru }: { label: string; name: string; baru?: boolean }) {
  const [lihat, setLihat] = useState(false);
  return (
    <label className="grid gap-1 text-sm font-medium">{label}
      <span className="relative block"><input name={name} type={lihat ? 'text' : 'password'} required autoComplete={baru ? 'new-password' : 'current-password'} minLength={baru ? 10 : 1} maxLength={200} className="isian pr-24 text-base font-normal" />
        <button type="button" aria-pressed={lihat} aria-label={`Tampilkan ${label.toLowerCase()}`} onClick={() => setLihat(!lihat)} className="absolute inset-y-0 right-1 my-auto h-10 rounded-full px-3 text-sm font-semibold text-biru">{lihat ? 'Tutup' : 'Lihat'}</button></span>
    </label>
  );
}
const SandiBaru = () => <><Sandi label="Kata sandi baru" name="baru" baru /><p className="-mt-2 text-xs text-teks-2">Minimal 10 karakter, tidak memuat nama, NIK, atau kode perusahaan.</p><Sandi label="Ulangi kata sandi baru" name="ulang" baru /></>;

export function FormMasuk({ google, email }: { google: boolean; email: boolean }) {
  const [admin, setAdmin] = useState(false), [kode, setKode] = useState('');
  return (
    <div className="grid gap-4">
      <Form key={String(admin)} aksi={masuk} tombol="Masuk">
        {!admin && <Isi label="Kode perusahaan" name="kode" required autoCapitalize="none" autoComplete="organization" maxLength={32} onChange={(e) => setKode(e.target.value)} />}
        <Isi label={admin ? 'Nama pengguna' : 'NIK karyawan atau email'} name="nama" required autoCapitalize="none" autoComplete="username" maxLength={100} />
        <Sandi label="Kata sandi" name="sandi" />
      </Form>
      {!admin && (google || email) && (
        <div className="grid max-w-md gap-2 border-t border-garis-tipis pt-4">
          {/* bukan <Link>: prefetch akan memulai alur Google sebelum diklik */}
          {google && <a href={`/masuk/google${kode.trim() ? `?kode=${encodeURIComponent(kode.trim())}` : ''}`} className="tombol lapis border border-garis text-biru">Masuk dengan Google</a>}
          {email && <Link href="/masuk/email" className="tombol lapis border border-garis text-biru">Masuk dengan kode email</Link>}
        </div>
      )}
      <div className="grid max-w-md gap-1 text-sm">
        {!admin && (
          <p className="flex flex-wrap justify-between gap-x-5">
            <Link href="/masuk/email?lupa=1" className="inline-flex min-h-10 items-center text-biru underline underline-offset-2">Lupa kata sandi</Link>
            <Link href="/aktivasi" className="inline-flex min-h-10 items-center text-biru underline underline-offset-2">Aktivasi akun</Link>
          </p>
        )}
        <button type="button" onClick={() => setAdmin(!admin)} className="min-h-10 justify-self-center text-biru underline underline-offset-2">{admin ? 'Masuk sebagai karyawan' : 'Masuk sebagai Super Admin'}</button>
      </div>
    </div>
  );
}
export const FormKode = ({ tombol = 'Lanjut' }: { tombol?: string }) => (
  <Form aksi={kodeMfa} tombol={tombol}><Isi label="Kode 6 digit dari aplikasi autentikator" name="kode" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} autoFocus /></Form>
);
export const FormGanti = () => <Form aksi={gantiSandi} tombol="Ganti kata sandi"><Sandi label="Kata sandi sekarang" name="lama" /><SandiBaru /></Form>;
export function DaftarMfa() {
  const [d, setD] = useState<Balas | null>(null), [sibuk, mulai] = useTransition();
  if (!d?.qr) return <div className="grid gap-3"><button disabled={sibuk} onClick={() => mulai(async () => setD(await mulaiMfa()))} className="tombol lapis gradasi justify-self-start text-white">Siapkan MFA</button><p aria-live="assertive" className="text-sm text-galat">{d?.pesan}</p></div>;
  return (
    <div className="grid max-w-md gap-4">
      <p className="text-sm">Pindai dengan aplikasi autentikator, atau ketik kuncinya.</p>
      {/* SVG dibuat server dari kunci acak; tidak ada masukan pengguna di dalamnya selain nama yang sudah di-encode ke QR */}
      <div role="img" aria-label="Kode QR untuk aplikasi autentikator" className="w-52 rounded-xl border border-garis-tipis p-2" dangerouslySetInnerHTML={{ __html: d.qr }} />
      <p className="font-mono text-sm break-all">{d.rahasia}</p>
      <FormKode tombol="Aktifkan MFA" />
    </div>
  );
}
export function FormEmail({ lupa }: { lupa: boolean }) {
  const [email, setEmail] = useState(''), [kode, setKode] = useState('');
  return (
    <Form aksi={kirimKode} tombol="Kirim kode" sukses={
      <Form aksi={pakaiKode} tombol={lupa ? 'Lanjut' : 'Masuk'} sukses={(b) => <FormAktivasi awal={b.kode} />}>
        <p className="rounded-lg bg-wadah-biru p-3 text-sm text-di-wadah-biru">Bila <strong>{email}</strong> terdaftar, kodenya sedang dikirim. Periksa juga folder spam.</p>
        <input type="hidden" name="email" value={email} /><input type="hidden" name="kode" value={kode} /><input type="hidden" name="lupa" value={lupa ? '1' : ''} />
        <Isi label="Kode dari email" name="otp" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,12}" maxLength={12} autoFocus />
        <button type="button" onClick={() => window.location.reload()} className="min-h-10 justify-self-start text-sm text-biru underline underline-offset-2">Ganti email atau minta kode baru</button>
      </Form>}>
      <Isi label="Email akun" name="email" type="email" required autoComplete="email" maxLength={200} onChange={(e) => setEmail(e.target.value)} />
      <Isi label="Kode perusahaan (hanya bila email dipakai di beberapa perusahaan)" name="kode" autoCapitalize="none" autoComplete="organization" maxLength={32} onChange={(e) => setKode(e.target.value)} />
    </Form>
  );
}
export function FormAktivasi({ awal }: { awal?: string }) {
  const [t, setT] = useState(''), [info, setInfo] = useState<Awaited<ReturnType<typeof infoAktivasi>> | undefined>(undefined), [sibuk, mulai] = useTransition();
  const cek = (x: string) => mulai(async () => setInfo(await infoAktivasi(x.trim())));
  // Kode di fragmen (#) tidak pernah terkirim ke log server; dihapus dari bilah alamat setelah dibaca.
  useEffect(() => { const x = awal ?? window.location.hash.slice(1); if (x) { if (!awal) window.history.replaceState(null, '', window.location.pathname); queueMicrotask(() => { setT(x); cek(x); }); } }, [awal]);
  if (!info) return (
    <form method="post" className="grid max-w-md gap-4" onSubmit={(e) => { e.preventDefault(); cek(t); }}>
      <Isi label="Kode aktivasi" value={t} onChange={(e) => setT(e.target.value)} required autoComplete="off" maxLength={100} />
      <p aria-live="assertive" className="min-h-6 text-sm text-galat">{info === null && 'Kode tidak berlaku atau sudah dipakai. Minta yang baru ke HRD.'}</p>
      <button disabled={sibuk} className="tombol lapis gradasi text-white">Lanjut</button>
    </form>
  );
  return (
    <Form aksi={aktivasi} tombol="Simpan kata sandi" sukses={<div className="grid gap-4"><p className="rounded-lg bg-wadah-hijau p-4 text-di-wadah-hijau">Kata sandi tersimpan. Masuk dengan kode perusahaan <strong>{info.tenant_kode}</strong> dan NIK <strong>{info.nik}</strong>.</p><Link href="/masuk" className="tombol lapis gradasi justify-self-start text-white">Ke halaman masuk</Link></div>}>
      <p>Halo, <strong>{info.nama}</strong> dari {info.tenant_nama}.</p>
      <input type="hidden" name="token" value={t.trim()} /><input type="hidden" name="username" autoComplete="username" value={info.nik} readOnly />
      <SandiBaru />
    </Form>
  );
}

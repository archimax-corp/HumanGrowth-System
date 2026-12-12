'use client';
import { useState, useTransition } from 'react';
import { kelolaAkun } from '@/app/masuk/aksi';
import { KodeAktivasi } from '@/komponen/kode-aktivasi';
import { kata } from '@/lib/kata';

export type KeadaanAkun = { status: string; email: string | null; mfa: boolean; terkunci: boolean; belum_aktivasi: boolean; pulih_menunggu: boolean };
type Aksi = Parameters<typeof kelolaAkun>[1];
const TANYA: Partial<Record<Aksi, { label: string; min: number; tombol: string }>> = {
  buat: { label: 'Email (opsional, bisa dipakai masuk)', min: 0, tombol: 'Buat akun' }, nonaktif: { label: 'Alasan menonaktifkan (minimal 10 karakter)', min: 10, tombol: 'Nonaktifkan sekarang' },
  email: { label: 'Email untuk masuk dan lupa kata sandi (kosongkan untuk menghapus)', min: 0, tombol: 'Simpan email' },
  aktif: { label: 'Alasan mengaktifkan (minimal 10 karakter)', min: 10, tombol: 'Aktifkan' }, pulih: { label: 'Alasan dan cara verifikasi orangnya (minimal 20 karakter)', min: 20, tombol: 'Ajukan ke orang kedua' }, reset: { label: '', min: 0, tombol: 'Terbitkan kode baru' },
};
export function Akun({ orang, nama, akun }: { orang: string; nama: string; akun: KeadaanAkun | null }) {
  const [tanya, setTanya] = useState<Aksi | null>(null), [kode, setKode] = useState(''), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  const jalan = (a: Aksi, isi = '') => mulai(async () => { const r = await kelolaAkun(orang, a, isi); setPesan(r.pesan ?? ''); if (r.ok) { setTanya(null); setKode(r.kode ?? ''); } });
  const T = ({ a, children }: { a: Aksi; children: React.ReactNode }) => <button disabled={sibuk} className="lapis min-h-12 rounded-full px-4 text-sm font-semibold text-biru" onClick={() => { setPesan(''); if (a === 'buka') jalan(a); else setTanya(tanya === a ? null : a); }}>{children}</button>;
  const q = tanya && TANYA[tanya];
  return (
    <section aria-labelledby="ak"><h2 id="ak" className="text-xl font-semibold">Akun masuk</h2>
      <div className="kartu mt-4 p-4">
        <p>{!akun ? 'Belum punya akun.' : <>{akun.belum_aktivasi && akun.status === 'AKTIF' ? 'Menunggu aktivasi' : kata(akun.status)}{akun.email && ` · ${akun.email}`} · MFA {akun.mfa ? 'aktif' : 'belum aktif'}{akun.terkunci && ' · terkunci sementara'}{akun.pulih_menunggu && ' · pemulihan MFA menunggu orang kedua'}</>}</p>
        <div className="mt-2 flex flex-wrap">
          {!akun && <T a="buat">Buat akun</T>}
          {akun?.status === 'AKTIF' && <><T a="reset">{akun.belum_aktivasi ? 'Terbitkan ulang kode' : 'Reset kata sandi'}</T><T a="email">Ubah email</T>{akun.terkunci && <T a="buka">Buka kunci</T>}{akun.mfa && !akun.pulih_menunggu && <T a="pulih">Pulihkan MFA</T>}<T a="nonaktif">Nonaktifkan</T></>}
          {akun?.status === 'NONAKTIF' && <T a="aktif">Aktifkan</T>}
        </div>
        {q && tanya && <form method="post" className="mt-2 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); jalan(tanya, String(new FormData(e.currentTarget).get('v') ?? '')); }}>
          {q.label ? <label className="grid min-w-64 flex-1 gap-1 text-sm">{q.label}<input key={tanya} name="v" autoFocus required={q.min > 0} minLength={q.min} maxLength={500} defaultValue={tanya === 'email' ? akun?.email ?? '' : ''} type={tanya === 'buat' || tanya === 'email' ? 'email' : 'text'} className="isian" /></label> : <p className="min-w-64 flex-1 text-sm">Kode lama mati. Orangnya membuat kata sandi sendiri; HRD tidak melihatnya.</p>}
          <button disabled={sibuk} className="tombol lapis gradasi text-white">{q.tombol}</button></form>}
        {kode && <KodeAktivasi nama={nama} kode={kode} />}
        <p aria-live="assertive" className="text-sm text-galat">{pesan}</p>
      </div>
    </section>
  );
}

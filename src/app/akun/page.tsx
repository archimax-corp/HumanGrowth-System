import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sesiWajib } from '@/lib/sesi';
import { keluar } from '../masuk/aksi';
import { Bingkai } from '../masuk/bingkai';
import { DaftarMfa, FormGanti } from '../masuk/form';

export const metadata: Metadata = { title: 'Keamanan akun' };
export default async function Halaman() {
  const s = await sesiWajib();
  if (s.mfa_aktif && s.aal !== 'aal2') redirect('/masuk/mfa');
  if (s.wajib_ganti) return <Bingkai judul="Ganti kata sandi dulu"><p className="max-w-md rounded-lg bg-wadah-biru p-4 text-di-wadah-biru">Kata sandi bawaan diketahui umum. Fungsi lain terbuka sesudah diganti.</p><FormGanti /><Keluar /></Bingkai>;
  return (
    <Bingkai judul="Keamanan akun">
      <p className="text-teks-2">{s.nama}</p>
      <section className="grid gap-3"><h2 className="text-lg font-semibold">Verifikasi dua langkah</h2>{s.mfa_aktif ? <p className="text-hijau">Aktif. Pemulihan butuh dua orang.</p> : <><p className="max-w-md text-sm text-teks-2">Opsional, tetapi disarankan untuk Super Admin, HRD, dan Direktur: kata sandi yang bocor saja tidak cukup untuk masuk. Pakai aplikasi autentikator di ponsel.</p><DaftarMfa /></>}</section>
      <section className="grid gap-3"><h2 className="text-lg font-semibold">Ganti kata sandi</h2><p className="max-w-md text-sm text-teks-2">Perangkat lain otomatis keluar.</p><FormGanti /></section>
      <Link href={s.jenis === 'PLATFORM' ? '/platform' : '/'} className="inline-flex min-h-10 items-center text-biru underline underline-offset-2">Kembali ke aplikasi</Link>
    </Bingkai>
  );
}
const Keluar = () => <form action={keluar}><button className="min-h-10 text-sm text-biru underline underline-offset-2">Keluar</button></form>;

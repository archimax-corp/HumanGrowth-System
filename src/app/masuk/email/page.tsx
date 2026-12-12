import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { bukti } from '@/lib/sesi';
import { Bingkai } from '../bingkai';
import { FormEmail } from '../form';

export const metadata: Metadata = { title: 'Kode email' };
export default async function Halaman({ searchParams }: { searchParams: Promise<{ lupa?: string }> }) {
  await connection();
  const lupa = !!(await searchParams).lupa, { email } = await bukti().cara();
  return (
    <Bingkai judul={lupa ? 'Lupa kata sandi' : 'Masuk dengan kode email'}>
      {lupa && email && <p className="max-w-md text-sm text-teks-2">Kata sandi baru berlaku untuk masuk dengan NIK maupun email. Kata sandi akun Google tidak ikut berubah. Semua perangkat akan keluar.</p>}
      {email ? <FormEmail lupa={lupa} /> : <p className="max-w-md rounded-lg bg-wadah-biru p-4 text-di-wadah-biru">Kode lewat email belum tersedia. {lupa ? 'Minta HRD menekan Reset kata sandi di halaman karyawan Anda; Anda akan menerima kode aktivasi baru.' : 'Masuk dengan kata sandi.'}</p>}
      <Link href="/masuk" className="inline-flex min-h-10 items-center text-sm text-biru underline underline-offset-2">Kembali ke halaman masuk</Link>
    </Bingkai>
  );
}

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { sesiWajib } from '@/lib/sesi';
import { keluar } from '../aksi';
import { Bingkai } from '../bingkai';
import { FormKode } from '../form';

export const metadata: Metadata = { title: 'Verifikasi dua langkah' };
export default async function Halaman() {
  const s = await sesiWajib();
  if (!s.mfa_aktif || s.aal === 'aal2') redirect('/');
  return (
    <Bingkai judul="Verifikasi dua langkah">
      <FormKode />
      <p className="max-w-md text-sm text-teks-2">Ponsel hilang? Hubungi Admin HRD. Pemulihan disetujui dua orang.</p>
      <form action={keluar}><button className="min-h-10 text-sm text-biru underline underline-offset-2">Batal dan keluar</button></form>
    </Bingkai>
  );
}

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { bukti } from '@/lib/sesi';

export async function GET(r: NextRequest) {
  if (!(await bukti().cara()).google) redirect('/masuk?galat=google');
  // Host hanya menentukan alamat kembali; Supabase menolak alamat di luar daftar Redirect URLs.
  const asal = `${r.headers.get('x-forwarded-proto')?.split(',')[0] ?? 'http'}://${r.headers.get('host')}`;
  const { rahasia, url } = bukti().google(`${asal}/masuk/google/selesai`);
  (await cookies()).set('hr_google', JSON.stringify([rahasia, (r.nextUrl.searchParams.get('kode') ?? '').slice(0, 40)]), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/masuk/google', maxAge: 600 });
  redirect(url);
}

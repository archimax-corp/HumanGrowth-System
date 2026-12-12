import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { GalatMasuk } from '@/lib/auth';
import { auth, bukti, ipKlien, mulaiSesi } from '@/lib/sesi';

export async function GET(r: NextRequest) {
  const c = await cookies(), simpanan = c.get('hr_google')?.value, kodeGoogle = r.nextUrl.searchParams.get('code');
  c.delete({ name: 'hr_google', path: '/masuk/google' });
  let tujuan = '/masuk?galat=google';
  try {
    if (simpanan && kodeGoogle) {
      const [rahasia, kode] = JSON.parse(simpanan) as [string, string], email = await bukti().googleSah(kodeGoogle, rahasia);
      if (email) tujuan = await mulaiSesi(await auth().emailTerbukti({ email, kode, cara: 'GOOGLE', ip: await ipKlien(), agen: r.headers.get('user-agent') ?? '' }));
    }
  } catch (e) {
    if (e instanceof GalatMasuk) tujuan = `/masuk?galat=${e.message.includes('beberapa') ? 'ganda' : 'belum'}`;
    else console.error('Masuk dengan Google gagal:', (e as Error).message);
  }
  redirect(tujuan);
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { denganPlatform } from '@/lib/sesi';
import { keluar } from '../masuk/aksi';
import { Panel, type Tenant } from './panel';

export const metadata: Metadata = { title: 'Panel Super Admin' };
export const dynamic = 'force-dynamic';
export default async function Halaman() {
  const d = await denganPlatform(async (q) => ({ tenant: await q<Tenant>('select * from platform.daftar_tenant()'), modul: (await q<{ m: string }>('select * from platform.daftar_modul() m')).map((x) => x.m) }));
  return (
    <div className="min-h-dvh">
      <header className="gradasi flex flex-wrap items-center justify-between gap-3 px-4 py-4 text-white md:px-8"><h1 className="text-xl font-semibold">Panel Super Admin</h1>
        <span className="flex items-center gap-4"><Link href="/akun" className="inline-flex min-h-12 items-center underline underline-offset-4">Keamanan akun</Link><form action={keluar}><button className="lapis min-h-12 rounded-full px-4 font-semibold">Keluar</button></form></span></header>
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8">
        <p className="max-w-prose text-teks-2">Panel ini mengatur perusahaan dan modul. Data karyawan tidak bisa dibaca dari sini.</p>
        <Panel {...d} />
      </main>
    </div>
  );
}

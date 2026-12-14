'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Dialog } from 'radix-ui';
import { useEffect, useMemo, useState, useTransition } from 'react';
import type { Konteks } from '@/lib/sesi';
import { pilihKursi } from '@/app/aksi';
import { keluar } from '@/app/masuk/aksi';
import { Ikon, type NamaIkon } from './ikon';
import { MenuKonteks, useAksi, type Aksi } from './menu-konteks';
import { objek } from './objek';

const NAV: { href: string; label: string; ikon: NamaIkon; perlu?: string }[] = [
  { href: '/', label: 'Beranda', ikon: 'beranda' },
  { href: '/bagan', label: 'Bagan', ikon: 'bagan' },
  { href: '/karyawan', label: 'Karyawan', ikon: 'orang' },
  { href: '/manpower', label: 'Manpower', ikon: 'rencana', perlu: 'MPP.' },
  { href: '/fitur', label: 'Fitur jabatan', ikon: 'fitur' },
  { href: '/tugas', label: 'Tugas', ikon: 'tugas' },
];

const navSaya = (k: Konteks) => NAV.filter((n) => !n.perlu || k.fitur.some((f) => f.kode_fitur.startsWith(n.perlu!)));

export function Cangkang({ k, children }: { k: Konteks; children: React.ReactNode }) {
  return <MenuKonteks><Isi k={k}>{children}</Isi></MenuKonteks>;
}

function Isi({ k, children }: { k: Konteks; children: React.ReactNode }) {
  const jalur = usePathname(), router = useRouter();
  const [cari, setCari] = useState(false);
  const [sibuk, mulai] = useTransition();
  useAksi(useMemo<Aksi[]>(() => [
    { id: 'cari', jenis: 'area', label: 'Cari menu', pintasan: 'Ctrl+K', jalan: () => setCari(true) },
    { id: 'muat', jenis: 'area', label: 'Muat ulang data', jalan: () => router.refresh() },
    { id: 'nav-buka', jenis: 'nav', label: 'Buka', jalan: (o) => router.push(o.id!) },
    ...k.kursi.map((x) => ({ id: `kursi-${x.kursi_id}`, jenis: 'pengalih', label: `Pakai jabatan ${x.nama}`, jalan: () => mulai(() => pilihKursi(x.kursi_id)) })),
  ], [router, k.kursi]));
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCari(true); } };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);
  const aktif = (h: string) => (h === '/' ? jalur === '/' : jalur.startsWith(h));

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <a href="#utama" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-permukaan focus:p-3">Lewati ke isi</a>
      <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-garis-tipis bg-permukaan py-2 md:sticky md:top-0 md:h-dvh md:w-24 md:shrink-0 md:flex-col md:justify-start md:gap-2 md:border-r md:border-t-0 md:py-6">
        {navSaya(k).map((n) => (
          <Link key={n.href} href={n.href} aria-current={aktif(n.href) ? 'page' : undefined} {...objek('nav', n.href, n.label)}
            className="group flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-center text-xs font-medium text-teks-2 aria-[current=page]:text-teks md:flex-none">
            <span className="relative grid h-8 w-14 place-items-center rounded-full group-hover:bg-permukaan-3">
              {aktif(n.href) && <motion.span layoutId="nav-aktif" className="absolute inset-0 rounded-full bg-wadah-hijau" />}
              <Ikon nama={n.ikon} className="relative size-5" />
            </span>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="gradasi sticky top-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-white shadow-1 md:px-8">
          <div className="min-w-0 flex-1 basis-full sm:basis-0">
            <p className="truncate text-sm">{k.saya.tenant}</p>
            <p className="truncate text-lg font-semibold leading-tight">{k.aktif?.nama ?? 'Belum memilih jabatan'}</p>
          </div>
          <button onClick={() => setCari(true)} className="lapis grid size-12 place-items-center rounded-full" aria-label="Cari menu (Ctrl+K)"><Ikon nama="cari" /></button>
          {k.kursi.length > 0 && (
            <label className="flex min-w-0 flex-1 items-center gap-2 text-sm sm:flex-none" {...objek('pengalih', undefined, 'Jabatan aktif')}>
              <span className="sr-only">Jabatan aktif</span>
              <select value={k.aktif?.kursi_id ?? ''} disabled={sibuk} onChange={(e) => { const v = e.target.value; mulai(() => pilihKursi(v)); }}
                className="min-h-12 w-full rounded-full sm:max-w-56 border border-white bg-permukaan px-4 text-sm text-teks focus-visible:outline-white">
                {!k.aktif && <option value="" disabled>Pilih jabatan</option>}
                {k.kursi.map((x) => <option key={x.kursi_id} value={x.kursi_id}>{x.nama}</option>)}
              </select>
            </label>
          )}
          <Link href="/akun" className="lapis grid size-12 place-items-center rounded-full" aria-label="Keamanan akun"><Ikon nama="kunci" /></Link>
          <form action={keluar}><button className="lapis grid size-12 place-items-center rounded-full" aria-label={`Keluar (${k.saya.nama})`}><Ikon nama="keluar" /></button></form>
        </header>
        <motion.main id="utama" tabIndex={-1} key={jalur} initial={{ y: 12 }} animate={{ y: 0 }} className="flex-1 px-4 pb-28 pt-6 outline-none has-[.latar-abu]:bg-permukaan-2 md:px-8 md:pb-12">
          {children}
        </motion.main>
      </div>
      <Pencarian buka={cari} setBuka={setCari} k={k} />
    </div>
  );
}

// shortcut: pencarian baru mencakup menu dan jabatan sendiri; orang dan kursi menyusul bersama F5.5.
function Pencarian({ buka, setBuka, k }: { buka: boolean; setBuka: (b: boolean) => void; k: Konteks }) {
  const router = useRouter(), [t, setT] = useState('');
  const hasil = navSaya(k).map((n) => ({ kunci: n.href, label: n.label, ket: 'Menu', jalan: () => router.push(n.href) }))
    .concat(k.kursi.map((x) => ({ kunci: x.kursi_id, label: x.nama, ket: 'Jabatan saya', jalan: () => void pilihKursi(x.kursi_id) })))
    .filter((x) => x.label.toLowerCase().includes(t.toLowerCase()));
  return (
    <Dialog.Root open={buka} onOpenChange={(b) => { setBuka(b); setT(''); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-teks/40" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-[12vh] z-50 w-[min(36rem,92vw)] -translate-x-1/2 rounded-2xl bg-permukaan p-4 shadow-3">
          <Dialog.Title className="sr-only">Cari</Dialog.Title>
          <form method="post" onSubmit={(e) => { e.preventDefault(); if (hasil[0]) { hasil[0].jalan(); setBuka(false); } }}>
            <input autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="Cari menu atau jabatan" aria-label="Cari menu atau jabatan" className="isian" />
          </form>
          <ul className="mt-3 max-h-80 overflow-auto">
            {hasil.map((x) => (
              <li key={x.kunci}><button onClick={() => { x.jalan(); setBuka(false); }} className="lapis flex min-h-12 w-full items-center justify-between rounded-lg px-3 text-left">{x.label}<span className="text-xs text-teks-2">{x.ket}</span></button></li>
            ))}
            {!hasil.length && <li className="p-3 text-teks-2">Tidak ditemukan.</li>}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

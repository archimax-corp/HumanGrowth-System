import type { Metadata } from 'next';
import Link from 'next/link';
import { Ikon } from '@/komponen/ikon';
import { tanggal } from '@/lib/kata';
import { bacaRentang, labelRentang, pilihanRentang } from '@/lib/rentang';
import { denganSesi, konteks } from '@/lib/sesi';
import { hariIni } from './manpower/data';
import { ambilRekap, Rekap } from './rekap';
import { PilihRentang } from './rentang';
import { Wizard } from './wizard';

export const metadata: Metadata = { title: 'Beranda' };

const PIL = 'inline-flex min-h-11 items-center gap-2 rounded-full border border-garis-tipis bg-permukaan px-4 text-sm font-medium shadow-1';
export default async function Beranda({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const s = await searchParams, k = await konteks(), hrd = k.peran.some((p) => p === 'ADMIN_HRD' || p === 'STAF_HRD'), mpp = k.fitur.some((f) => f.kode_fitur === 'MPP.LIHAT' || f.kode_fitur === 'MPP.KELOLA');
  const d = await denganSesi(async (q) => { const hari = await hariIni(q), r = bacaRentang(s.dari, s.sampai, hari); return { hari, rentang: r, w: (await q<{ berjalan: boolean; sudah: boolean }>('select berjalan, sudah from wizard_saya()'))[0], r: k.aktif ? await ambilRekap(q, hrd, mpp, r) : null }; });
  return (
    <div className="latar-abu mx-auto grid max-w-7xl gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0"><h1 className="text-2xl font-semibold text-balance sm:text-3xl">Selamat datang, {k.saya.nama.split(' ')[0]}</h1>
          {d.r && <p className="text-teks-2">Rekap {k.saya.tenant}, {hrd ? 'seluruh perusahaan' : 'hanya jabatan Anda dan yang di bawahnya'}. Data karyawan per {tanggal(d.hari)}.</p>}</div>
        <div className="flex flex-wrap gap-2">
          {d.r?.mpp && <PilihRentang key={d.rentang.dari + d.rentang.sampai} kini={d.rentang} label={labelRentang(d.rentang)} pilihan={pilihanRentang(d.hari)} />}
          <Link href={`/karyawan/${k.saya.orang_id}`} className={`lapis text-biru ${PIL}`}><Ikon nama="orang" className="size-4" />Data saya</Link>
        </div>
      </div>
      {d.w?.berjalan && <Wizard sudah={d.w.sudah} />}
      {!k.aktif && <p className="rounded-xl bg-wadah-biru p-4 text-di-wadah-biru">{k.kursi.length ? 'Pilih jabatan aktif di bagian atas untuk melihat rekap dan memakai fitur jabatan.' : 'Anda belum memangku jabatan. Hak karyawan tetap tersedia.'}</p>}
      {d.r && <Rekap d={d.r} hrd={hrd} />}
    </div>
  );
}

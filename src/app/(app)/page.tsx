import type { Metadata } from 'next';
import Link from 'next/link';
import { Ikon } from '@/komponen/ikon';
import { Wizard } from './wizard';
import { objek } from '@/komponen/objek';
import { CAKUPAN, namaFitur } from '@/lib/kata';
import { denganSesi, konteks } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Beranda' };

export default async function Beranda() {
  const k = await konteks();
  const [n] = await denganSesi((q) => q<{ bawahan: number; kosong: number; usulan: number }>(`select
    (select count(distinct m.orang_id)::int from masa_jabatan_versi m where m.kursi_id in (select jangkauan_saya()) and m.kursi_id not in (select kursi_id from kursi_aktif_saya())
       and m.dicatat_sampai = 'infinity' and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari)) bawahan,
    (select count(*)::int from jangkauan_saya() j where not exists (select 1 from masa_jabatan_versi m where m.kursi_id = j and m.dicatat_sampai = 'infinity'
       and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari))) kosong,
    (select count(*)::int from usulan_jabatan where disetujui_pada is null and dibuat_pada > now() - interval '14 days') usulan`));
  const [w] = await denganSesi((q) => q<{ berjalan: boolean; sudah: boolean }>('select berjalan, sudah from wizard_saya()'));
  const angka = [
    { label: 'Orang di bawah jabatan ini', nilai: n!.bawahan, href: '/bagan' },
    { label: 'Kursi kosong di jangkauan', nilai: n!.kosong, href: '/bagan' },
    { label: 'Usulan jabatan menunggu', nilai: n!.usulan, href: '/tugas' },
  ];
  return (
    <div className="mx-auto grid max-w-6xl gap-8">
      <h1 className="text-3xl font-semibold text-balance">Halo, {k.saya.nama.split(' ')[0]}</h1>
      <Link href={`/karyawan/${k.saya.orang_id}`} className="-mt-5 inline-flex min-h-10 items-center justify-self-start text-biru underline-offset-2 hover:underline">Data saya</Link>
      {w?.berjalan && <Wizard sudah={w.sudah} />}
      {!k.aktif && <p className="rounded-xl bg-wadah-biru p-4 text-di-wadah-biru">{k.kursi.length ? 'Pilih jabatan aktif di bagian atas untuk memakai fitur jabatan.' : 'Anda belum memangku jabatan. Hak karyawan tetap tersedia.'}</p>}
      {k.aktif && (
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-garis-tipis bg-garis-tipis sm:grid-cols-3">
          {angka.map((a) => (
            <Link key={a.label} href={a.href} className="lapis flex flex-col-reverse gap-1 bg-permukaan p-5" {...objek('nav', a.href, a.label)}>
              <dt className="text-sm text-teks-2">{a.label}</dt><dd className="text-4xl font-semibold tabular-nums text-hijau">{a.nilai}</dd>
            </Link>
          ))}
        </dl>
      )}
      <section aria-labelledby="fk">
        <h2 id="fk" className="text-xl font-semibold">Fitur khusus jabatan ini</h2>
        <p className="mt-1 max-w-prose text-teks-2">Melekat pada kursi. Saat Anda digantikan, fitur pindah ke pengganti.</p>
        {k.fitur.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {k.fitur.map((f) => (
              <li key={f.kode_fitur + f.cakupan_jenis} className="kartu flex items-start gap-3 p-4" {...objek('fitur', f.kode_fitur, namaFitur(f.kode_fitur))}>
                <span className="mt-0.5 text-hijau"><Ikon nama="kunci" /></span>
                <span className="min-w-0"><span className="block font-medium">{namaFitur(f.kode_fitur)}</span><span className="text-sm text-teks-2">{f.mode === 'EKSKLUSIF' ? 'Hanya jabatan ini' : f.mode === 'CADANGAN' ? 'Cadangan, sedang aktif' : 'Dipegang bersama'}, {CAKUPAN[f.cakupan_jenis]}</span></span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-teks-2">Jabatan aktif ini belum memegang fitur khusus.</p>}
      </section>
    </div>
  );
}

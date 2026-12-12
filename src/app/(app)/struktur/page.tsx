import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { denganSesi, konteks } from '@/lib/sesi';
import { Struktur, type Kursi, type Pt, type Unit } from './struktur';

export const metadata: Metadata = { title: 'Atur struktur' };
export default async function Halaman() {
  const k = await konteks();
  if (!k.peran.includes('ADMIN_HRD')) redirect('/bagan');
  const d = await denganSesi(async (q) => ({
    pt: await q<Pt>('select p.entitas_id id, p.nama, h.hari from perusahaan p join hari_ini_entitas_saya() h using (entitas_id) order by p.nama'),
    unit: await q<Unit>(`select u.unit_id id, u.nama, u.induk_id induk, u.entitas_id pt, u.wajib_akun, lower(u.berlaku) > h.hari terjadwal, lower(u.berlaku) mulai from unit_organisasi_versi u join hari_ini_entitas_saya() h using (entitas_id)
      where u.dicatat_sampai = 'infinity' and (u.berlaku @> h.hari or (lower(u.berlaku) > h.hari and not exists (select 1 from unit_organisasi_versi x where x.unit_id = u.unit_id and x.dicatat_sampai = 'infinity' and x.berlaku @> h.hari))) order by u.nama`),
    kursi: await q<Kursi>(`select k.kursi_id id, k.kode, k.nama, k.direksi, v.unit_id unit, v.kursi_atasan_id atasan, v.kuota, lower(v.berlaku) mulai, upper(v.berlaku) - 1 sampai,
        (select count(*)::int from masa_jabatan_versi m where m.kursi_id = k.kursi_id and m.dicatat_sampai = 'infinity' and m.berlaku @> h.hari) isi
      from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity' join hari_ini_entitas_saya() h on h.entitas_id = (select u.entitas_id from unit_organisasi_versi u where u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' limit 1)
      where v.berlaku @> h.hari or (lower(v.berlaku) > h.hari and not exists (select 1 from kursi_versi x where x.kursi_id = k.kursi_id and x.dicatat_sampai = 'infinity' and x.berlaku @> h.hari)) order by k.kode`),
  }));
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/bagan" className="inline-flex min-h-10 items-center text-sm text-biru underline-offset-2 hover:underline">Bagan organisasi</Link>
      <h1 className="text-3xl font-semibold">Atur struktur</h1>
      <p className="mt-1 max-w-prose text-teks-2">Urutannya: perusahaan, unit, lalu kursi jabatan. Orang ditempatkan lewat Lantik di bagan, dan haknya diatur di Fitur jabatan.</p>
      <Struktur {...d} />
    </div>
  );
}

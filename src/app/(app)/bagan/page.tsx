import type { Metadata } from 'next';
import Link from 'next/link';
import { Bagan, type Simpul } from './bagan';
import { denganSesi, konteks } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Bagan organisasi' };

export default async function Halaman() {
  const k = await konteks();
  const bolehLantik = k.fitur.some((f) => f.kode_fitur === 'JABATAN.LANTIK');
  const d = await denganSesi(async (q) => ({
    simpul: await q<Simpul>(`
      select k.kursi_id id, k.kode, k.nama, v.kursi_atasan_id atasan, v.kuota, u.nama unit,
        coalesce((select jsonb_agg(jsonb_build_object('orang_id', m.orang_id, 'nama', o.nama, 'jenis', m.jenis) order by m.jenis, o.nama)
          from masa_jabatan_versi m left join orang o on o.orang_id = m.orang_id
          where m.kursi_id = k.kursi_id and m.dicatat_sampai = 'infinity' and m.berlaku @> h.hari), '[]') pemangku,
        k.kursi_id in (select jangkauan_saya()) or (select lihat_semua_orang()) terlihat
      from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity'
      join unit_organisasi_versi u on u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity'
      join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and v.berlaku @> h.hari and u.berlaku @> h.hari
      order by k.nama`),
    orang: bolehLantik ? await q<{ id: string; nama: string; nik: string }>('select orang_id id, nama, nik_karyawan nik from orang where orang_id <> orang_saya() order by nama') : [],
    hari: (await q<{ hari: string }>('select max(hari) hari from hari_ini_entitas_saya()'))[0]!.hari,
  }));
  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-semibold">Bagan organisasi</h1>{k.peran.includes('ADMIN_HRD') && <Link href="/struktur" className="tombol lapis border border-garis text-biru">Atur struktur</Link>}</div>
      <p className="mt-1 max-w-prose text-teks-2">{bolehLantik ? 'Klik kanan sebuah kursi, atau pakai tombol di kanannya, untuk melantik, menunjuk pelaksana tugas (Plt.), atau mencopot.' : 'Nama pemangku hanya tampil untuk jabatan di bawah Anda.'}</p>
      <Bagan simpul={d.simpul} orang={d.orang} hari={d.hari} bolehLantik={bolehLantik} />
    </div>
  );
}

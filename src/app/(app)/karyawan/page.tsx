import type { Metadata } from 'next';
import Link from 'next/link';
import { objek } from '@/komponen/objek';
import { denganSesi, konteks } from '@/lib/sesi';
import { AksiDaftar } from './daftar';
import { kata } from '@/lib/kata';

export const metadata: Metadata = { title: 'Karyawan' };
const BATAS = 50;

export default async function Halaman({ searchParams }: { searchParams: Promise<{ q?: string; hal?: string }> }) {
  const { q: cari = '', hal = '1' } = await searchParams, k = await konteks();
  const ke = Math.max(1, Math.trunc(Number(hal)) || 1), hrd = k.peran.some((p) => p === 'ADMIN_HRD' || p === 'STAF_HRD');
  const pola = '%' + cari.slice(0, 100).replace(/[\\%_]/g, '\\$&') + '%';
  const baris = await denganSesi((q) => q<{ id: string; nama: string; nik: string; jabatan: string | null; jenis: string | null; label: string | null; status: string | null }>(`
    with o as materialized (select orang_id, nama, nik_karyawan from orang where nama ilike $1 or nik_karyawan ilike $1 order by nama, orang_id limit $2 offset $3),
    s as materialized (select * from status_kepegawaian_saya((select array_agg(orang_id) from o)))
    select o.orang_id id, o.nama, o.nik_karyawan nik,
      (select string_agg(k.nama || case when m.jenis = 'DEFINITIF' then '' else ' (' || initcap(m.jenis::text) || '.)' end, ', ' order by k.nama) from masa_jabatan_versi m join kursi k using (kursi_id)
        where m.orang_id = o.orang_id and m.dicatat_sampai = 'infinity' and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari)) jabatan,
      (select string_agg(j.label, ', ') from s join jenis_dasar j on j.kode = s.jenis_dasar where s.orang_id = o.orang_id) jenis,
      (select string_agg(s.label, ', ') from s where s.orang_id = o.orang_id) label,
      (select string_agg(s.status, ', ') from s where s.orang_id = o.orang_id) status
    from o order by o.nama, o.orang_id`, [pola, BATAS + 1, (ke - 1) * BATAS]));
  const lanjut = baris.length > BATAS, url = (h: number) => `/karyawan?${new URLSearchParams({ ...(cari && { q: cari }), hal: String(h) })}`;
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold">Karyawan</h1>
        {hrd && <div className="flex flex-wrap gap-2"><Link href="/karyawan/template" className="tombol lapis border border-garis text-biru">Template status</Link>{k.fitur.some((f) => f.kode_fitur === 'IMPOR.JALANKAN') && <Link href="/karyawan/impor" className="tombol lapis border border-garis text-biru">Impor</Link>}<AksiDaftar /></div>}
      </div>
      <form role="search" className="mt-5 flex gap-2"><input name="q" defaultValue={cari} aria-label="Cari nama atau NIK karyawan" placeholder="Cari nama atau NIK karyawan" className="isian max-w-md" /><button className="tombol lapis border border-garis text-biru">Cari</button></form>
      <div className="mt-5 overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Daftar karyawan">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-permukaan-2 text-teks-2"><tr>{['Nama', 'NIK', 'Jabatan', 'Jenis', 'Status'].map((h) => <th key={h} scope="col" className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {baris.slice(0, BATAS).map((b) => (
              <tr key={b.id} className="border-t border-garis-tipis hover:bg-permukaan-2" {...objek('karyawan', b.id, b.nama)}>
                <th scope="row" className="font-medium"><Link href={`/karyawan/${b.id}`} className="block min-h-12 px-4 py-3 text-biru underline-offset-2 hover:underline">{b.nama}</Link></th>
                <td className="px-4 py-3 tabular-nums">{b.nik}</td><td className="px-4 py-3">{b.jabatan ?? 'Tanpa jabatan'}</td>
                <td className="px-4 py-3">{b.jenis ? (b.label ? `${b.label} (${b.jenis})` : b.jenis) : 'Belum ada'}</td><td className="px-4 py-3">{b.status ? b.status.split(', ').map(kata).join(', ') : 'Belum ada'}</td>
              </tr>
            ))}
            {!baris.length && <tr><td colSpan={5} className="px-4 py-6 text-teks-2">Tidak ada karyawan yang cocok di jangkauan Anda.</td></tr>}
          </tbody>
        </table>
      </div>
      <nav aria-label="Halaman" className="mt-4 flex gap-2">
        {ke > 1 && <Link className="tombol lapis border border-garis text-biru" href={url(ke - 1)}>Sebelumnya</Link>}
        {lanjut && <Link className="tombol lapis border border-garis text-biru" href={url(ke + 1)}>Berikutnya</Link>}
      </nav>
    </div>
  );
}

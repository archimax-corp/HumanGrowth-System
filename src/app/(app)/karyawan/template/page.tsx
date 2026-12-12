import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { denganSesi, konteks } from '@/lib/sesi';
import type { Field, Paket } from '../paket';
import { Editor } from './editor';

export const metadata: Metadata = { title: 'Template status pekerja' };
export type Tpl = { id: string; versi: string; nomor: number; kode: string; nama: string; jenis: string; jenis_label: string; bawaan: boolean; nilai: Paket; pemakai: { hk: string; nama: string; versi_lama: boolean }[] };

export default async function Halaman() {
  const k = await konteks();
  if (!k.peran.some((p) => p === 'ADMIN_HRD' || p === 'STAF_HRD')) redirect('/karyawan');
  const d = await denganSesi(async (q) => ({
    // shortcut: pemakai dibatasi 200 per template; penerapan massal besar lewat impor (F5.4).
    tpl: await q<Tpl>(`select t.template_id id, v.template_versi_id versi, v.nomor, t.kode, t.nama, t.jenis_dasar jenis, j.label jenis_label, t.tenant_id is null bawaan, v.nilai,
        (select coalesce(jsonb_agg(x), '[]') from (select h.hubungan_kerja_id hk, o.nama, h.template_versi_id <> v.template_versi_id versi_lama from hubungan_kerja_versi h join orang o on o.orang_id = h.orang_id
          join hari_ini_entitas_saya() e on e.entitas_id = h.entitas_id and h.berlaku @> e.hari
          where h.dicatat_sampai = 'infinity' and h.status <> 'BERHENTI' and h.jenis_dasar = t.jenis_dasar and h.template_versi_id in (select y.template_versi_id from template_status_pekerja_versi y where y.template_id = t.template_id) order by o.nama limit 200) x) pemakai
      from template_status_pekerja t join jenis_dasar j on j.kode = t.jenis_dasar
      join lateral (select * from template_status_pekerja_versi v where v.template_id = t.template_id order by nomor desc limit 1) v on true
      order by t.tenant_id nulls last, j.urutan, t.nama`),
    field: await q<Field>(`select kode, kelompok, label, tipe, pilihan, min, maks, periode from katalog_field_paket where kode <> 'tanggal_selesai' order by urutan`),
    hari: (await q<{ h: string }>('select max(hari) h from hari_ini_entitas_saya()'))[0]!.h,
    label: await q<{ nama: string; jenis: string }>('select l.nama, j.label jenis from label_jenis l join jenis_dasar j on j.kode = l.jenis_dasar order by 1'),
    jenis: await q<{ kode: string; label: string }>('select kode, label from jenis_dasar order by urutan'),
  }));
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/karyawan" className="inline-flex min-h-10 items-center text-sm text-biru underline-offset-2 hover:underline">Semua karyawan</Link>
      <h1 className="text-3xl font-semibold">Template status pekerja</h1>
      <p className="mt-1 max-w-prose text-teks-2">Nilai disalin ke karyawan saat dipakai. Mengubah template tidak mengubah karyawan yang sudah ada, kecuali lewat Terapkan ulang.</p>
      <Editor {...d} bolehUbah={k.peran.includes('ADMIN_HRD')} />
    </div>
  );
}

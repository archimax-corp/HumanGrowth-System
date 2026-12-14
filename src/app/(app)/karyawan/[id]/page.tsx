import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { denganSesi, konteks } from '@/lib/sesi';
import { JENIS_JABATAN, kata } from '@/lib/kata';
import type { Field } from '../paket';
import { Akun, type KeadaanAkun } from './akun';
import { Profil, type DataProfil } from './profil';
import { Sensitif } from './sensitif';
import { StatusPekerja, type Hubungan, type Template } from './status';

export const metadata: Metadata = { title: 'Data karyawan' };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const k = await konteks(), sendiri = k.saya.orang_id === id;
  const admin = k.peran.includes('ADMIN_HRD') && !sendiri;
  const hrd = k.peran.some((p) => p === 'ADMIN_HRD' || p === 'STAF_HRD');
  const d = await denganSesi(async (q) => {
    const [orang] = await q<{ nama: string; nik: string; email_kerja: string | null; telepon_kerja: string | null }>('select nama, nik_karyawan nik, email_kerja, telepon_kerja from orang where orang_id = $1', [id]);
    if (!orang) return null;
    const penuh = hrd || sendiri;
    return {
      orang,
      foto: !!(await q('select 1 from orang_foto where orang_id = $1 and isi is not null', [id]))[0],
      status: await q<{ jenis: string; label: string | null; status: string }>('select j.label jenis, s.label, s.status from status_kepegawaian_saya(array[$1::uuid]) s join jenis_dasar j on j.kode = s.jenis_dasar', [id]),
      jabatan: await q<{ nama: string; jenis: string; mulai: string }>(`select k.nama, m.jenis, lower(m.berlaku) mulai from masa_jabatan_versi m join kursi k using (kursi_id) where m.orang_id = $1 and m.dicatat_sampai = 'infinity' and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari) order by k.nama`, [id]),
      penuh,
      profil: penuh ? (await q<DataProfil>('select jenis_kelamin, tanggal_lahir, tka, email_pribadi, telepon_pribadi, alamat, nama_panggilan, tempat_lahir, kewarganegaraan, status_perkawinan, jumlah_anak, jumlah_pasangan, alamat_domisili, pendidikan_terakhir, nama_institusi, pengalaman_kerja, golongan, kontak_darurat_nama, kontak_darurat_hp, nik_lama, id_mesin_absen from orang_profil where orang_id = $1', [id]))[0] : undefined,
      hubungan: penuh ? await q<Hubungan>(`select v.hubungan_kerja_id id, v.versi_id, h.mulai mulai_kerja, v.entitas_id, p.nama entitas, lower(v.berlaku) dari, (upper(v.berlaku) - 1) sampai, v.jenis_dasar jenis, j.label jenis_label, l.nama label, v.label_id, v.template_versi_id, v.status, v.alasan_berhenti, v.paket, v.manual,
          exists (select 1 from hari_ini_entitas_saya() x where x.entitas_id = v.entitas_id and v.berlaku @> x.hari) kini, coalesce((select min(a.nilai->>'awal_bulan') from aturan a where a.kode = 'PKWT_DURASI' and a.berlaku @> h.mulai) is null and j.pkwt, false) tinjauan,
          exists (select 1 from usulan_hubungan u where u.hubungan_kerja_id = v.hubungan_kerja_id and u.diputus_pada is null and u.dibuat_pada > now() - interval '14 days') menunggu,
          (select coalesce(jsonb_agg(jsonb_build_object('kode', e.kode_aturan, 'kategori', e.kategori, 'alasan', e.alasan)), '[]') from pengecualian_kepatuhan e where e.hubungan_versi_id = v.versi_id) pengecualian
        from hubungan_kerja_versi v join hubungan_kerja h using (hubungan_kerja_id) join perusahaan p on p.entitas_id = v.entitas_id join jenis_dasar j on j.kode = v.jenis_dasar left join label_jenis l on l.label_id = v.label_id
        where v.orang_id = $1 and v.dicatat_sampai = 'infinity' order by lower(v.berlaku) desc`, [id]) : [],
      field: penuh ? await q<Field>('select kode, kelompok, label, tipe, pilihan, min, maks, periode from katalog_field_paket order by urutan') : [],
      jenis: penuh ? await q<{ kode: string; label: string; kelompok: string }>('select kode, label, kelompok from jenis_dasar order by urutan') : [],
      label: hrd ? await q<{ id: string; nama: string; jenis: string }>('select label_id id, nama, jenis_dasar jenis from label_jenis order by nama') : [],
      template: penuh ? await q<Template>(`select v.template_versi_id id, t.nama || ' · versi ' || v.nomor nama, t.jenis_dasar jenis, v.nomor = max(v.nomor) over (partition by t.template_id) terbaru from template_status_pekerja_versi v join template_status_pekerja t using (template_id) order by t.tenant_id nulls first, t.nama, v.nomor desc`) : [],
      entitas: hrd ? await q<{ id: string; nama: string; hari: string }>('select p.entitas_id id, p.nama, h.hari from perusahaan p join hari_ini_entitas_saya() h using (entitas_id) order by p.nama') : [],
      akun: admin ? ((await q<KeadaanAkun>('select * from keadaan_akun($1)', [id]))[0] ?? null) : null,
      sensitif: penuh ? await q<{ jenis: string; akhir2: string | null }>('select * from sensitif_tersamar($1)', [id]) : [],
    };
  });
  if (!d) notFound();
  return (
    <div className="mx-auto grid max-w-5xl gap-10">
      <header>
        {hrd && <Link href="/karyawan" className="inline-flex min-h-10 items-center text-sm text-biru underline-offset-2 hover:underline">Semua karyawan</Link>}
        <div className="flex flex-wrap items-center gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {d.foto && <img src={`/karyawan/${id}/foto`} alt={`Foto ${d.orang.nama}`} width={96} height={96} className="size-24 rounded-full border border-garis-tipis object-cover" />}
        <div className="min-w-0"><h1 className="text-3xl font-semibold">{d.orang.nama}</h1>
        <p className="mt-1 text-teks-2">{d.orang.nik}{d.status.map((s) => ` · ${s.label ? `${s.label} (${s.jenis})` : s.jenis}, ${kata(s.status).toLowerCase()}`)}</p>
        <p className="text-teks-2">{d.jabatan.length ? d.jabatan.map((j) => j.nama + (j.jenis === 'DEFINITIF' ? '' : ` (${JENIS_JABATAN[j.jenis]})`)).join(', ') : 'Tanpa jabatan'}</p></div></div>
      </header>
      {d.penuh ? (
        <>
          <StatusPekerja orang={id} hubungan={d.hubungan} field={d.field} jenis={d.jenis} label={d.label} template={d.template} entitas={d.entitas} bolehUbah={hrd && !sendiri} />
          <Profil orang={id} dasar={d.orang} profil={d.profil ?? null} bolehUbah={hrd && !sendiri} bolehHapus={admin} />
          {admin && <Akun orang={id} nama={d.orang.nama} akun={d.akun} />}
          <Sensitif orang={id} isi={d.sensitif} sendiri={sendiri} bolehBuka={sendiri || k.peran.includes('DATA_SENSITIF')} bolehUbah={!sendiri && k.peran.includes('DATA_SENSITIF')} />
        </>
      ) : <p className="max-w-prose text-teks-2">Atasan melihat nama, jabatan, jenis, dan status kepegawaian. Kontrak dan data pribadi hanya untuk HRD dan pemiliknya.</p>}
    </div>
  );
}

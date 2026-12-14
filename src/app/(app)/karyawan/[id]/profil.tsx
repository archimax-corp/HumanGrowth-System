'use client';
import { useState, useTransition } from 'react';
import { DialogIsian } from '@/komponen/dialog-isian';
import { hapusOrang, simpanProfil } from '../aksi';

export type DataProfil = { jenis_kelamin: string | null; tanggal_lahir: string | null; tka: boolean; email_pribadi: string | null; telepon_pribadi: string | null; alamat: string | null } & Record<(typeof TEKS)[number][0], string | null> & { status_perkawinan: string | null; jumlah_anak: number | null; jumlah_pasangan: number | null };
const TEKS = [['nama_panggilan', 'Nama panggilan'], ['tempat_lahir', 'Tempat lahir'], ['kewarganegaraan', 'Kewarganegaraan'], ['pendidikan_terakhir', 'Pendidikan terakhir'], ['nama_institusi', 'Nama institusi'], ['golongan', 'Golongan / grade'], ['nik_lama', 'NIK karyawan lama'], ['id_mesin_absen', 'ID mesin absen'], ['kontak_darurat_nama', 'Nama kontak darurat'], ['kontak_darurat_hp', 'Nomor kontak darurat']] as const;
const KAWIN = [['BELUM_MENIKAH', 'Belum menikah'], ['MENIKAH', 'Menikah'], ['CERAI_HIDUP', 'Cerai hidup'], ['CERAI_MATI', 'Cerai mati']];
type Dasar = { nama: string; nik: string; email_kerja: string | null; telepon_kerja: string | null };

export function Profil({ orang, dasar, profil, bolehUbah, bolehHapus }: { orang: string; dasar: Dasar; profil: DataProfil | null; bolehUbah: boolean; bolehHapus: boolean }) {
  const [pesan, setPesan] = useState(''), [hapus, setHapus] = useState(false), [sibuk, mulai] = useTransition();
  const teks = (name: string, label: string, v: string | null | undefined, type = 'text') => <label className="grid gap-1 text-sm font-medium">{label}<input name={name} type={type} defaultValue={v ?? ''} maxLength={500} className="isian text-base font-normal disabled:bg-permukaan-2" /></label>;
  return (
    <section aria-labelledby="dd">
      <h2 id="dd" className="text-xl font-semibold">Data diri</h2>
      <p className="mt-1 text-sm text-teks-2">Template status pekerja tidak pernah mengubah bagian ini.</p>
      <form method="post" className="kartu mt-4 p-5" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        mulai(async () => { const r = await simpanProfil(orang, { ...Object.fromEntries(f), tka: f.get('tka') === 'ya' }); setPesan(r.ok ? 'Tersimpan.' : r.pesan); });
      }}>
        <fieldset disabled={!bolehUbah || sibuk} className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Data diri</legend>
          {teks('nama', 'Nama', dasar.nama)}
          <label className="grid gap-1 text-sm font-medium">Jenis kelamin<select name="jenis_kelamin" defaultValue={profil?.jenis_kelamin ?? ''} className="isian text-base font-normal"><option value="">Belum diisi</option><option value="P">Perempuan</option><option value="L">Laki-laki</option></select></label>
          {teks('tanggal_lahir', 'Tanggal lahir', profil?.tanggal_lahir, 'date')}
          <label className="grid gap-1 text-sm font-medium">Tenaga kerja asing (TKA)<select name="tka" defaultValue={profil?.tka ? 'ya' : 'tidak'} className="isian text-base font-normal"><option value="tidak">Tidak</option><option value="ya">Ya</option></select></label>
          {teks('email_kerja', 'Surel kerja', dasar.email_kerja, 'email')}{teks('telepon_kerja', 'Telepon kerja', dasar.telepon_kerja, 'tel')}
          {teks('email_pribadi', 'Surel pribadi', profil?.email_pribadi, 'email')}{teks('telepon_pribadi', 'Telepon pribadi', profil?.telepon_pribadi, 'tel')}
          {TEKS.map(([k, l]) => <div key={k} className="contents">{teks(k, l, profil?.[k])}</div>)}
          <label className="grid gap-1 text-sm font-medium">Status perkawinan<select name="status_perkawinan" defaultValue={profil?.status_perkawinan ?? ''} className="isian text-base font-normal"><option value="">Belum diisi</option>{KAWIN.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          {([['jumlah_pasangan', 'Jumlah pasangan', 4], ['jumlah_anak', 'Jumlah anak', 30]] as const).map(([k, l, m]) => <label key={k} className="grid gap-1 text-sm font-medium">{l}<input name={k} type="number" min={0} max={m} defaultValue={profil?.[k] ?? ''} className="isian text-base font-normal disabled:bg-permukaan-2" /></label>)}
          <div className="sm:col-span-2">{teks('alamat', 'Alamat KTP', profil?.alamat)}</div>
          <div className="sm:col-span-2">{teks('alamat_domisili', 'Alamat domisili', (profil as Record<string, unknown> | null)?.alamat_domisili as string | null)}</div>
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">Pengalaman kerja<textarea name="pengalaman_kerja" rows={3} maxLength={2000} defaultValue={((profil as Record<string, unknown> | null)?.pengalaman_kerja as string | null) ?? ''} className="isian text-base font-normal disabled:bg-permukaan-2" /></label>
        </fieldset>
        {bolehUbah && <div className="mt-4 flex flex-wrap items-center justify-end gap-3">{bolehHapus && <button type="button" disabled={sibuk} onClick={() => setHapus(true)} className="tombol lapis mr-auto border border-galat text-galat">Hapus karyawan</button>}<span aria-live="polite" className="text-sm">{pesan}</span><button disabled={sibuk} className="tombol lapis gradasi text-white">Simpan data diri</button></div>}
      </form>
      {hapus && <DialogIsian tutup={() => setHapus(false)} isi={{ judul: `Hapus ${dasar.nama}?`, tombol: 'Hapus karyawan', bahaya: true, kirim: (v) => hapusOrang(orang, v.nik ?? ''),
        ket: 'Karyawan ini hilang dari semua daftar, dicopot dari jabatannya, dan tidak bisa masuk lagi. Fotonya dihapus. Riwayat kerja dan catatan audit tetap tersimpan. Penghapusan tidak bisa dibatalkan dari aplikasi. Untuk karyawan yang berhenti bekerja, ubah statusnya menjadi Berhenti.',
        bidang: [{ nama: 'nik', label: `Ketik NIK ${dasar.nik} untuk melanjutkan` }] }} />}
    </section>
  );
}

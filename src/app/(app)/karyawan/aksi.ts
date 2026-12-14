'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { brankasApp } from '@/lib/brankas';
import { pesanGalat } from '@/lib/db';
import { KunciMusnah } from '@/lib/kunci';
import { GalatIsian, JENIS, siapkan, type JenisSensitif } from '@/lib/sensitif';
import { denganSesi } from '@/lib/sesi';
import type { Paket } from './paket';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, TGL = /^\d{4}-\d{2}-\d{2}$/;
export type Balas<T = object> = ({ ok: true } & T) | { ok: false; pesan: string };
async function coba<T extends object>(fn: () => Promise<T>): Promise<Balas<T>> {
  try { return { ok: true, ...(await fn()) }; } catch (e) {
    const x = e as { digest?: string; code?: string; constraint?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    if (e instanceof GalatIsian || e instanceof KunciMusnah) return { ok: false, pesan: e.message };
    if (x.code === '23P01' && x.constraint?.startsWith('hubungan_kerja')) return { ok: false, pesan: 'Orang ini sudah punya hubungan kerja aktif di perusahaan itu pada tanggal tersebut.' };
    if (x.code === '23505' && x.constraint?.includes('nik_karyawan')) return { ok: false, pesan: 'NIK karyawan sudah dipakai.' };
    if (x.code === '23505' && x.constraint?.startsWith('usulan_hubungan')) return { ok: false, pesan: 'Masih ada usulan ganti jenis yang menunggu untuk karyawan ini.' };
    return { ok: false, pesan: pesanGalat(e) };
  }
}
const perlu = (b: unknown) => { if (!b) throw new GalatIsian('Isian belum lengkap.'); };

export async function tambahOrang(nama: string, nik: string) {
  return coba(async () => {
    perlu(nama?.trim() && nik?.trim());
    const [r] = await denganSesi((q) => q<{ id: string }>('select buat_orang($1,$2) id', [nama.trim().slice(0, 200), nik.trim().slice(0, 50)]));
    revalidatePath('/karyawan');
    return { id: r!.id };
  });
}
export async function ambilTemplate(tv: string, mulai: string) {
  return coba(async () => {
    perlu(UUID.test(tv) && TGL.test(mulai));
    const [r] = await denganSesi((q) => q<{ p: Paket | null }>('select isi_template($1,$2) p', [tv, mulai]));
    perlu(r!.p);
    return { paket: r!.p! };
  });
}
export type Pelanggaran = { kode: string; mode: string; pesan: string; dasar: string; kategori: string[] };
export type HasilSimpan = { ok: boolean; tersimpan: boolean; pelanggaran: Pelanggaran[]; butuh_alasan?: string[]; perlu_persetujuan?: boolean; usulan_id?: string; paket?: Paket; manual: string[] };
export async function simpanHubungan(kunci: string, isi: Record<string, unknown>, kering: boolean) {
  return coba(async () => {
    perlu(UUID.test(kunci) && TGL.test(String(isi.berlaku)));
    const [r] = await denganSesi((q) => q<{ h: HasilSimpan }>('select simpan_hubungan($1,$2,$3) h', [kunci, JSON.stringify(isi), kering]));
    if (!kering) revalidatePath('/karyawan', 'layout');
    return { hasil: r!.h };
  });
}
export async function simpanProfil(orang: string, isi: Record<string, unknown>) {
  return coba(async () => {
    perlu(UUID.test(orang));
    await denganSesi((q) => q('select simpan_profil($1,$2)', [orang, JSON.stringify(isi)]));
    revalidatePath('/karyawan', 'layout');
    return {};
  });
}
export async function hapusOrang(orang: string, nik: string) {
  return coba(async () => {
    perlu(UUID.test(orang) && nik);
    await denganSesi((q) => q('select hapus_orang($1,$2)', [orang, nik]));
    revalidatePath('/', 'layout');
    redirect('/karyawan');
  });
}
export async function simpanSensitif(orang: string, jenis: JenisSensitif, nilai: string) {
  return coba(async () => {
    perlu(UUID.test(orang) && jenis in JENIS);
    // Wewenang diperiksa sebelum kunci dibuat; RPC memeriksa lagi.
    const [s] = await denganSesi((q) => q<{ t: string; boleh: boolean }>(`select tenant_saya() t, exists (select 1 from peran_saya() p where p = 'DATA_SENSITIF') and $1::uuid <> orang_saya() and exists (select 1 from orang where orang_id = $1) boleh`, [orang]));
    if (!s?.boleh) throw new GalatIsian('Anda tidak berwenang mengubah data ini.');
    const d = await siapkan(brankasApp(), s.t, orang, jenis, nilai);
    const [r] = await denganSesi((q) => q<{ h: string }>('select simpan_sensitif($1,$2,$3,$4,$5,$6) h', [orang, jenis, d.isi, d.kunciId, d.akhir2, d.indeks]));
    if (r!.h === 'DUPLIKAT') throw new GalatIsian(`${JENIS[jenis].label} ini sudah tercatat pada orang lain.`);
    if (r!.h === 'BATAS_LAJU') throw new GalatIsian('Batas akses data sensitif per jam tercapai. Coba lagi nanti.');
    revalidatePath('/karyawan', 'layout');
    return {};
  });
}
export async function bukaSensitif(orang: string, jenis: JenisSensitif, alasan: string) {
  return coba(async () => {
    perlu(UUID.test(orang) && jenis in JENIS);
    // Transaksi log sudah commit sebelum dekripsi.
    const { t, r } = await denganSesi(async (q) => ({
      t: (await q<{ t: string }>('select tenant_saya() t'))[0]!.t,
      r: (await q<{ hasil: string; isi: Buffer | null; kunci_id: string }>('select * from buka_sensitif($1,$2,$3)', [orang, jenis, alasan.slice(0, 300)]))[0],
    }));
    if (r?.hasil === 'BATAS_LAJU') throw new GalatIsian('Batas akses data sensitif per jam tercapai. Coba lagi nanti.');
    if (!r?.isi) throw new GalatIsian('Data belum diisi.');
    return { nilai: await brankasApp().buka(t, orang, 'SENSITIF', jenis, r.kunci_id, r.isi) };
  });
}
export async function putusUsulan(id: string, setuju: boolean) {
  return coba(async () => {
    perlu(UUID.test(id));
    await denganSesi((q) => q('select putus_usulan_hubungan($1,$2)', [id, setuju]));
    revalidatePath('/', 'layout');
    return {};
  });
}
export async function simpanTemplate(id: string | null, kode: string, nama: string, jenis: string, nilai: Paket) {
  return coba(async () => {
    perlu(id ? UUID.test(id) : /^[A-Z0-9_]{3,40}$/.test(kode) && nama.trim());
    await denganSesi((q) => q('select simpan_template($1,$2,$3,$4,$5)', [id, kode, nama, jenis, JSON.stringify(nilai)]));
    revalidatePath('/karyawan', 'layout');
    return {};
  });
}
export type BarisUlang = { hubungan_kerja_id: string; orang_id: string; tersimpan: boolean; ok: boolean; pelanggaran: Pelanggaran[]; selisih: { field: string; label: string; lama: unknown; baru: unknown; dilewati: string | null }[] };
export async function terapkanUlang(tv: string, hk: string[], berlaku: string, timpa: boolean, kering: boolean) {
  return coba(async () => {
    perlu(UUID.test(tv) && TGL.test(berlaku) && hk.length && hk.every((x) => UUID.test(x)));
    const [r] = await denganSesi((q) => q<{ h: BarisUlang[] }>('select terapkan_ulang_template($1,$2,$3,$4,$5) h', [tv, hk, berlaku, timpa, kering]));
    if (!kering) revalidatePath('/karyawan', 'layout');
    return { hasil: r!.h };
  });
}
export async function tambahLabel(nama: string, jenis: string) {
  return coba(async () => {
    perlu(nama.trim());
    await denganSesi((q) => q('select buat_label($1,$2)', [nama.trim().slice(0, 100), jenis]));
    revalidatePath('/karyawan', 'layout');
    return {};
  });
}

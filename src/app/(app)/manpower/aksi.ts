'use server';
import { revalidatePath } from 'next/cache';
import { pesanGalat } from '@/lib/db';
import { DAFTAR_TAHAP, type TiketBerkas } from '@/lib/mpp';
import { denganSesi } from '@/lib/sesi';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, BLN = /^\d{4}-(0[1-9]|1[0-2])-01$/;
type V = Record<string, string>;
export type Balas = { ok: boolean; pesan?: string; id?: string };
async function jalan(sql: string, p: unknown[], pesan: string): Promise<Balas> {
  try {
    const r = await denganSesi((q) => q<{ r: unknown }>(sql, p), 60_000);
    revalidatePath('/manpower', 'layout');
    return { ok: true, pesan, id: r[0]?.r == null ? undefined : String(r[0].r) };
  } catch (e) {
    const x = e as { digest?: string; code?: string; constraint?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    if (x.code === '23514' && x.constraint) return { ok: false, pesan: x.constraint.startsWith('mpp_pelamar') ? 'Jumlah tiap tahap tidak boleh melebihi pelamar yang masuk.' : 'Ada isian di luar batas.' };
    return { ok: false, pesan: pesanGalat(e) };
  }
}
const id = (s?: string) => (s && UUID.test(s) ? s : null), bln = (s?: string) => (s && BLN.test(s) ? s : null), n = (s?: string) => (s && /^\d{1,6}$/.test(s) ? Number(s) : 0);

export const simpanPermintaan = async (tiket: string | null, versi: string | null, v: V) => jalan('select mpp_simpan($1,$2,$3) r', [id(tiket ?? ''), versi, JSON.stringify({
  kursi: id(v.kursi), jabatan: v.jabatan, bulan: bln(v.bulan), bulan_target: bln(v.bulan_target), bulan_selesai: bln(v.bulan_selesai), kelompok: v.kelompok, tingkat: v.tingkat, lokasi: v.lokasi, alasan: v.alasan,
  jumlah: n(v.jumlah), status: v.status, target: n(v.target), realisasi_manual: v.realisasi_manual ? n(v.realisasi_manual) : null, catatan: v.catatan })], 'Permintaan tersimpan.');
export const hapusPermintaan = async (tiket: string) => jalan('select mpp_hapus($1)', [id(tiket)], 'Permintaan dihapus.');
export const catatPelamar = async (tiket: string, v: V) => jalan('select mpp_catat($1,$2,$3)', [id(tiket), bln(v.bulan), JSON.stringify(Object.fromEntries([...DAFTAR_TAHAP, 'bergabung'].map((k) => [k, n(v[k])])))], 'Catatan pelamar tersimpan.');
export const aturTarget = async (v: V) => jalan('select mpp_atur_target($1)', [n(v.target) / 100], 'Target diubah.');
/** Berkas dibaca di browser; yang sampai ke server hanya permintaan dan angka per tahap. Batas isi dijaga database. */
export async function imporMpp(tahun: number, target: number | null, permintaan: TiketBerkas[]): Promise<Balas> {
  if (!Array.isArray(permintaan) || !permintaan.every((p) => p && UUID.test(p.unit) && Array.isArray(p.pelamar))) return { ok: false, pesan: 'Pilih unit tujuan untuk semua unit di berkas.' };
  return jalan('select mpp_impor($1,$2) r', [Math.trunc(Number(tahun)), JSON.stringify({ target_kpi: target, permintaan })], 'Riwayat masuk.');
}

'use server';
import { revalidatePath } from 'next/cache';
import { pesanGalat } from '@/lib/db';
import { ASPEK, DAFTAR_TAHAP, type BatchBerkas, type ProgramBerkas, type TiketBerkas } from '@/lib/mpp';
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
const id = (s?: string) => (s && UUID.test(s) ? s : null), bln = (s?: string) => (s && BLN.test(s) ? s : null), tgl = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null), n = (s?: string) => (s && /^\d{1,6}$/.test(s) ? Number(s) : 0);

export const simpanPermintaan = async (tiket: string | null, versi: string | null, v: V) => jalan('select mpp_simpan($1,$2,$3) r', [id(tiket ?? ''), versi, JSON.stringify({
  kursi: id(v.kursi), jabatan: v.jabatan, bulan: bln(v.bulan), bulan_target: bln(v.bulan_target), bulan_selesai: bln(v.bulan_selesai), kelompok: v.kelompok, tingkat: v.tingkat, lokasi: v.lokasi, alasan: v.alasan,
  jumlah: n(v.jumlah), status: v.status, target: n(v.target), realisasi_manual: v.realisasi_manual ? n(v.realisasi_manual) : null, catatan: v.catatan })], 'Permintaan tersimpan.');
export const hapusPermintaan = async (tiket: string) => jalan('select mpp_hapus($1)', [id(tiket)], 'Permintaan dihapus.');
export const catatPelamar = async (tiket: string, v: V) => jalan('select mpp_catat($1,$2,$3)', [id(tiket), bln(v.bulan), JSON.stringify(Object.fromEntries([...DAFTAR_TAHAP, 'bergabung'].map((k) => [k, n(v[k])])))], 'Catatan pelamar tersimpan.');
export const simpanPelamar = async (pelamar: string | null, versi: string | null, v: V) => jalan('select mpp_orang_simpan($1,$2,$3) r', [id(pelamar ?? ''), versi, JSON.stringify({
  permintaan: id(v.permintaan), bulan: bln(v.bulan), nama: v.nama, hp: v.hp, posisi: v.posisi, sumber: v.sumber, undangan: v.undangan, administrasi: v.administrasi, wawancara1: v.wawancara1, wawancara2: v.wawancara2, hasil: v.hasil, bulan_gabung: bln(v.bulan_gabung), cv: v.cv, catatan: v.catatan })], 'Data pelamar tersimpan.');
export const hapusPelamar = async (pelamar: string) => jalan('select mpp_orang_hapus($1)', [id(pelamar)], 'Pelamar dihapus.');
export const simpanProgram = async (program: string | null, versi: string | null, v: V) => jalan('select mpp_program_simpan($1,$2,$3) r', [id(program ?? ''), versi, JSON.stringify({
  nama: v.nama, kategori: v.kategori, jenis: v.jenis, unit: id(v.unit), sasaran: v.sasaran, penyelenggara: v.penyelenggara, persetujuan: v.persetujuan, pelaksanaan: v.pelaksanaan, tanggal_rencana: tgl(v.tanggal_rencana), tanggal_realisasi: tgl(v.tanggal_realisasi),
  target_peserta: n(v.target_peserta), hadir: v.hadir ? n(v.hadir) : null, bukti: v.bukti, catatan: v.catatan })], 'Program tersimpan.');
export const hapusProgram = async (program: string) => jalan('select mpp_program_hapus($1)', [id(program)], 'Program dihapus.');
export const simpanBatch = async (batch: string | null, versi: string | null, v: V) => jalan('select mpp_batch_simpan($1,$2,$3) r', [id(batch ?? ''), versi, JSON.stringify({
  program: id(v.program), bulan: bln(v.bulan), nama: v.nama, kloter: v.kloter, kategori: v.kategori, tanggal: v.tanggal, penyelenggara: v.penyelenggara, lokasi: v.lokasi, tujuan: v.tujuan, standar: v.standar, dokumen: v.dokumen, target: v.target ? n(v.target) / 100 : null })], 'Batch tersimpan.');
export const hapusBatch = async (batch: string) => jalan('select mpp_batch_hapus($1)', [id(batch)], 'Batch dihapus.');
export async function simpanPeserta(batch: string, peserta: string | null, versi: string | null, v: V): Promise<Balas> {
  const nilai = (t: string) => ASPEK.map((_, i) => v[`${t}${i}`] ?? ''), pre = nilai('pre'), post = nilai('post');
  if ([pre, post].some((x) => x.some(Boolean) && !x.every((s) => s && Number(s) >= 0 && Number(s) <= 100))) return { ok: false, pesan: 'Isi kelima nilai dengan angka 0 sampai 100, atau kosongkan semuanya bila tesnya belum dilakukan.' };
  const angka = (x: string[]) => (x.some(Boolean) ? x.map(Number) : null);
  return jalan('select mpp_peserta_simpan($1,$2,$3,$4) r', [id(batch), id(peserta ?? ''), versi, JSON.stringify({ nama: v.nama, unit: v.unit, jabatan: v.jabatan, pre: angka(pre), post: angka(post), reaksi: v.reaksi, perilaku: v.perilaku, dampak: v.dampak, catatan: v.catatan })], 'Data peserta tersimpan.');
}
export const hapusPeserta = async (peserta: string) => jalan('select mpp_peserta_hapus($1)', [id(peserta)], 'Peserta dihapus.');
export async function imporProgram(program: (Omit<ProgramBerkas, 'unit'> & { unit: string | null })[]): Promise<Balas> {
  if (!Array.isArray(program) || !program.every((p) => p && (p.unit === null || UUID.test(p.unit)))) return { ok: false, pesan: 'Pilih unit sasaran untuk semua unit di berkas.' };
  return jalan('select mpp_program_impor($1) r', [JSON.stringify(program)], 'Program masuk.');
}
export async function imporHasil(batch: BatchBerkas[]): Promise<Balas> {
  if (!Array.isArray(batch) || !batch.every((b) => b && Array.isArray(b.peserta))) return { ok: false, pesan: 'Berkas tidak berisi hasil training yang sah.' };
  return jalan('select mpp_hasil_impor($1) r', [JSON.stringify(batch)], 'Hasil training masuk.');
}
export const aturTarget = async (v: V) => jalan('select mpp_atur_target($1)', [n(v.target) / 100], 'Target diubah.');
/** Berkas dibaca di browser; yang sampai ke server permintaan dan data pelamarnya, bukan lembar lain. Batas isi dijaga database. */
export async function imporMpp(tahun: number, target: number | null, permintaan: TiketBerkas[]): Promise<Balas> {
  if (!Array.isArray(permintaan) || !permintaan.every((p) => p && UUID.test(p.unit) && Array.isArray(p.pelamar) && Array.isArray(p.orang))) return { ok: false, pesan: 'Pilih unit tujuan untuk semua unit di berkas.' };
  return jalan('select mpp_impor($1,$2) r', [Math.trunc(Number(tahun)), JSON.stringify({ target_kpi: target, permintaan })], 'Riwayat masuk.');
}

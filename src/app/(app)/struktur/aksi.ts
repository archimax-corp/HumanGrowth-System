'use server';
import { revalidatePath } from 'next/cache';
import { pesanGalat } from '@/lib/db';
import { denganSesi } from '@/lib/sesi';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, TGL = /^\d{4}-\d{2}-\d{2}$/;
type V = Record<string, string>;
type Balas = { ok: boolean; pesan?: string };
async function jalan(sql: string, p: unknown[], pesan: string): Promise<Balas> {
  try {
    await denganSesi((q) => q(sql, p));
    revalidatePath('/', 'layout');
    return { ok: true, pesan };
  } catch (e) {
    const x = e as { digest?: string; code?: string; constraint?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    if (x.code === '23505') return { ok: false, pesan: x.constraint?.startsWith('kursi') ? 'Kode kursi sudah dipakai.' : 'Sudah ada atau sudah diusulkan.' };
    if (x.code === '23P01') return { ok: false, pesan: 'Bentrok dengan pemegang lain: fitur eksklusif hanya boleh dipegang satu kursi pada satu cakupan.' };
    return { ok: false, pesan: pesanGalat(e) };
  }
}
const id = (s: string | undefined) => (s && UUID.test(s) ? s : null), tgl = (s: string | undefined) => (s && TGL.test(s) ? s : null), kuota = (s: string | undefined) => Math.min(100000, Math.max(1, Math.trunc(Number(s)) || 1));

export const tambahPt = async (v: V) => jalan('select buat_perusahaan($1,$2)', [v.nama?.slice(0, 200), v.tz], 'Perusahaan ditambahkan.');
export const tambahUnit = async (v: V) => jalan('select buat_unit($1,$2,$3,$4,$5)', [v.nama?.slice(0, 200), id(v.entitas), id(v.induk), tgl(v.mulai), v.wajib_akun === 'true'], 'Unit ditambahkan.');
export const ubahUnit = async (unit: string, v: V) => jalan('select ubah_unit($1,$2,$3,$4,$5)', [id(unit), v.nama?.slice(0, 200), id(v.induk), v.wajib_akun === 'true', tgl(v.mulai)], 'Unit diubah.');
export const tambahKursi = async (v: V) => jalan('select buat_kursi($1,$2,$3,$4,$5,$6)', [v.kode?.slice(0, 40), v.nama?.slice(0, 200), id(v.unit), id(v.atasan), tgl(v.mulai), kuota(v.kuota)], 'Kursi ditambahkan.');
export const ubahKursi = async (kursi: string, v: V) => jalan('select ubah_kursi($1,$2,$3,$4,$5,$6)', [id(kursi), v.nama?.slice(0, 200), id(v.unit), id(v.atasan), kuota(v.kuota), tgl(v.mulai)], 'Kursi diubah.');
export const tutupKursi = async (kursi: string, v: V) => jalan('select tutup_kursi($1,$2)', [id(kursi), tgl(v.mulai)], 'Kursi akan ditutup.');

// ---------- Hak kursi ----------
export const usulPeran = async (v: V) => jalan('select usul_peran($1,$2,$3)', [id(v.kursi), v.peran, v.beri !== 'false'], 'Usulan terkirim ke penyetuju.');
export async function usulFitur(v: V): Promise<Balas> {
  const [kode, aksi] = (v.fitur ?? '').split('|'), [jenis, cakupan] = (v.cakupan ?? '').split('|');
  if (!kode || !aksi || !jenis || !id(cakupan)) return { ok: false, pesan: 'Isian belum lengkap.' };
  return jalan(`select usul_fitur_kursi($1,$2,$3,$4::mode_fitur,$5,$6::jenis_cakupan,$7,'*',$8)`, [id(v.kursi), kode, aksi, v.mode, v.alasan || null, jenis, cakupan, tgl(v.mulai)], 'Usulan terkirim ke penyetuju.');
}
export const cabutFitur = async (versi: string) => jalan('select usul_cabut_fitur($1)', [id(versi)], 'Usulan pencabutan terkirim ke penyetuju.');
export async function putusHak(jenis: string, usulan: string, setuju: boolean) {
  const f = { PERAN: 'putus_usulan_peran', FITUR: 'putus_usulan_fitur', CABUT: 'putus_cabut_fitur' }[jenis];
  return f && id(usulan) ? jalan(`select ${f}($1,$2)`, [usulan, setuju], setuju ? 'Disetujui.' : 'Ditolak.') : { ok: false, pesan: 'Usulan tidak dikenal.' };
}

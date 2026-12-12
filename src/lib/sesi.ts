import 'server-only';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { buatBukti, type Bukti } from './bukti';
import { buatAuth, sidikToken, tokenBaru, type Auth, type Sesi } from './auth';
import { pool, sebagai, sebagaiPemilikDev, type Klaim, type Kueri } from './db';
import { kmsAplikasi } from './kunci';

const produksi = process.env.NODE_ENV === 'production';
const NAMA = produksi ? '__Host-hr_sesi' : 'hr_sesi';
const g = globalThis as unknown as { _auth?: Auth; _bukti?: Bukti };
export const auth = () => (g._auth ??= buatAuth(pool(), kmsAplikasi(path.join(process.cwd(), '.kunci', 'induk'))));
export const bukti = () => (g._bukti ??= buatBukti(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));

export async function pasangToken(token: string) {
  (await cookies()).set(NAMA, token, { httpOnly: true, secure: produksi, sameSite: 'lax', path: '/', maxAge: 12 * 3600 });
}
export const token = async () => (await cookies()).get(NAMA)?.value ?? null;
export async function tutupSesi() {
  const t = await token();
  if (t) await auth().tutup(t);
  (await cookies()).delete(NAMA);
}
export const sesi = cache(async (): Promise<Sesi | null> => { const t = await token(); return t && t.length < 100 ? auth().lihat(t) : null; });

/** IP untuk batas laju. Di belakang proxy tepercaya, entri TERAKHIR X-Forwarded-For ditulis proxy itu sendiri. */
export async function ipKlien() {
  const x = (await headers()).get('x-forwarded-for')?.split(',').map((s) => s.trim()).filter(Boolean);
  return (x?.at(-1) ?? 'tanpa-ip').slice(0, 64);
}

export const klaimDari = (s: Sesi): Klaim => ({ sub: s.auth_user_id, session_id: s.session_id, aal: s.aal });
export async function sesiWajib(): Promise<Sesi> { const s = await sesi(); if (!s) redirect('/masuk'); return s; }

/** Menjalankan kueri sebagai pengguna; langkah keamanan yang belum selesai dialihkan lebih dulu. */
export async function denganSesi<T>(fn: (q: Kueri) => Promise<T>, batasMs?: number): Promise<T> {
  const s = await sesiWajib();
  if (s.wajib_ganti) redirect('/akun?ganti=1');
  if (s.mfa_aktif && s.aal !== 'aal2') redirect('/masuk/mfa');
  if (s.jenis === 'PLATFORM') redirect('/platform');
  const r = await sebagai(klaimDari(s), async (q) => {
    const [a] = await q<{ ok: boolean }>('select sentuh_sesi() ok');
    if (!a?.ok) return null;
    if (s.aal !== 'aal2' && (await q<{ w: boolean }>('select wajib_mfa_saya() w'))[0]!.w) return 'MFA' as const;
    return { isi: await fn(q) };
  }, batasMs);
  if (r === 'MFA') redirect('/akun?mfa=1');
  if (!r) redirect('/masuk?habis=1');
  return r.isi;
}
/** Kueri panel Super Admin. */
export async function denganPlatform<T>(fn: (q: Kueri) => Promise<T>): Promise<T> {
  const s = await sesiWajib();
  if (s.jenis !== 'PLATFORM') redirect('/');
  if (s.wajib_ganti) redirect('/akun?ganti=1');
  if (s.mfa_aktif && s.aal !== 'aal2') redirect('/masuk/mfa');
  if (!s.mfa_aktif) redirect('/akun?mfa=1');
  return sebagai(klaimDari(s), fn);
}
/** Sesudah masuk: buka tenant dan pilih jabatan bila hanya satu (rangkap memilih sendiri, F15.6). */
export async function bukaTenant(s: Sesi) {
  if (s.jenis !== 'TENANT' || !s.tenant_kode) return;
  await sebagai(klaimDari(s), (q) => q('select masuk_tenant($1)', [s.tenant_kode]));
  if (s.mfa_aktif && s.aal !== 'aal2') return;
  await sebagai(klaimDari(s), async (q) => {
    const kursi = await q<{ kursi_id: string }>(`select distinct kursi_id from masa_jabatan_versi m where orang_id = orang_saya() and dicatat_sampai = 'infinity'
      and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari)`);
    if (kursi.length === 1) await q('select pilih_kursi_aktif($1)', [kursi[0]!.kursi_id]);
  });
}
/** Memasang sesi yang baru dibuka; mengembalikan halaman tujuannya. */
export async function mulaiSesi(t: string) {
  await pasangToken(t);
  const s = (await auth().lihat(t))!;
  if (s.jenis === 'TENANT') await bukaTenant(s);
  return s.wajib_ganti ? '/akun?ganti=1' : s.mfa_aktif ? '/masuk/mfa' : s.jenis === 'PLATFORM' ? '/akun?mfa=1' : '/';
}

/** Masuk tanpa sandi ke akun contoh. Hanya bila HR_DEV_MASUK=1 dan bukan produksi. */
export const masukDevBoleh = () => !produksi && process.env.HR_DEV_MASUK === '1';
export async function bukaSesiDev(sub: string) {
  if (!masukDevBoleh()) throw new Error('Masuk pengembangan dimatikan');
  const t = tokenBaru();
  await sebagaiPemilikDev(async (q) => {
    await q(`insert into auth_lokal.identitas (auth_user_id, jenis) values ($1,'TENANT') on conflict do nothing`, [sub]);
    await q(`insert into auth_lokal.sesi (session_id, auth_user_id, token_hash, aal, agen) values ($1,$2,$3,'aal2','dev')`, [randomUUID(), sub, sidikToken(t)]);
  });
  await pasangToken(t);
  await bukaTenant((await auth().lihat(t))!);
}

export type Kursi = { kursi_id: string; nama: string; kode: string };
export const konteks = cache(() => denganSesi(async (q) => {
  const [saya] = await q<{ nama: string; tenant: string; orang_id: string }>('select o.nama, t.nama tenant, o.orang_id from orang o cross join tenant t where o.orang_id = orang_saya()');
  const kursi = await q<Kursi>(`select distinct k.kursi_id, k.nama, k.kode from masa_jabatan_versi m join kursi k using (kursi_id)
    where m.orang_id = orang_saya() and m.dicatat_sampai = 'infinity' and exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari) order by k.nama`);
  const [aktif] = await q<{ kursi_id: string }>('select kursi_id from kursi_aktif_saya()');
  const fitur = await q<{ kode_fitur: string; aksi: string; mode: string; cakupan_jenis: string }>(`select kode_fitur, aksi, mode, cakupan_jenis from fitur_khusus_saya('WEB') order by 1`);
  const peran = (await q<{ p: string }>('select peran_saya() p')).map((x) => x.p);
  return { saya: saya!, kursi, aktif: kursi.find((k) => k.kursi_id === aktif?.kursi_id) ?? null, fitur, peran };
}));
export type Konteks = Awaited<ReturnType<typeof konteks>>;

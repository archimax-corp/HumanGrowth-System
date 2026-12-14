'use server';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { GalatMasuk, tokenBaru, sidikToken } from '@/lib/auth';
import { EMAIL } from '@/lib/bukti';
import { pesanGalat, sebagaiPemilikDev } from '@/lib/db';
import { auth, bukaSesiDev, bukaTenant, bukti, denganPlatform, denganSesi, ipKlien, masukDevBoleh, mulaiSesi, pasangToken, sesiWajib, token, tutupSesi } from '@/lib/sesi';
import { revalidatePath } from 'next/cache';
import { renderSVG } from 'uqr';

export type Balas = { pesan?: string; ok?: boolean; kode?: string; rahasia?: string; qr?: string };
const teks = (f: FormData, n: string, maks = 200) => String(f.get(n) ?? '').slice(0, maks);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
async function coba<B extends Balas>(fn: () => Promise<B | void>): Promise<B | Balas> {
  try { return (await fn()) ?? { ok: true }; } catch (e) {
    const x = e as { digest?: string; code?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    if (e instanceof GalatMasuk) return { pesan: e.message };
    return { pesan: x.code === '42501' ? 'Sesi tidak sah lagi. Masuk ulang.' : pesanGalat(e) };
  }
}
export async function masuk(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const t = await auth().masuk({ kode: teks(f, 'kode', 40), nama: teks(f, 'nama', 100), sandi: teks(f, 'sandi', 300), ip: await ipKlien(), agen: (await headers()).get('user-agent') ?? '' });
    redirect(await mulaiSesi(t));
  });
}
const emailDari = (f: FormData) => {
  const e = teks(f, 'email').trim().toLowerCase();
  if (!EMAIL.test(e)) throw new GalatMasuk('Alamat email tidak benar.');
  return e;
};
/** Jawabannya sama untuk email terdaftar dan tidak; pengiriman sesudah jawaban supaya lamanya pun tidak membocorkan. */
export async function kirimKode(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const e = emailDari(f);
    if (!(await bukti().cara()).email) throw new GalatMasuk('Kode lewat email belum tersedia. Hubungi HRD.');
    if (await auth().emailMulai(e, await ipKlien(), true)) after(() => bukti().kirimKode(e).catch((x: Error) => console.error(x.message)));
  });
}
export async function pakaiKode(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const email = emailDari(f), ip = await ipKlien(), kode = teks(f, 'otp', 20).replace(/\s/g, ''), lupa = teks(f, 'lupa') === '1';
    await auth().emailMulai(email, ip, false);
    if (!/^\d{6,10}$/.test(kode) || !(await bukti().kodeSah(email, kode))) throw new GalatMasuk('Kode salah atau kedaluwarsa. Minta kode baru bila perlu.');
    const t = await auth().emailTerbukti({ email, kode: teks(f, 'kode', 40), cara: lupa ? 'LUPA' : 'EMAIL', ip, agen: (await headers()).get('user-agent') ?? '' });
    if (lupa) return { ok: true, kode: t };
    redirect(await mulaiSesi(t));
  });
}
export async function masukDev(f: FormData) {
  const sub = teks(f, 'sub');
  if (!masukDevBoleh() || !UUID.test(sub)) redirect('/masuk');
  const [ada] = await sebagaiPemilikDev((q) => q('select 1 from akun_identitas where auth_user_id = $1', [sub]));
  if (!ada) redirect('/masuk');
  await bukaSesiDev(sub);
  redirect('/');
}
export async function keluar() { await tutupSesi(); redirect('/masuk'); }
export async function kodeMfa(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const s = await sesiWajib(), t = await auth().mfaPeriksa((await token())!, teks(f, 'kode', 10));
    await pasangToken(t);
    const baru = (await auth().lihat(t))!;
    if (baru.jenis === 'TENANT') await bukaTenant(baru);
    redirect(s.jenis === 'PLATFORM' ? '/platform' : '/');
  });
}
export async function mulaiMfa(): Promise<Balas> {
  return coba(async () => {
    const s = await sesiWajib();
    if (s.wajib_ganti) throw new GalatMasuk('Ganti kata sandi dulu.');
    const r = await auth().mfaMulai((await token())!, s);
    return { ok: true, rahasia: r.rahasia.match(/.{1,4}/g)!.join(' '), qr: renderSVG(r.uri, { border: 2 }) };
  });
}
export async function gantiSandi(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const s = await sesiWajib(), baru = teks(f, 'baru', 300);
    if (baru !== teks(f, 'ulang', 300)) throw new GalatMasuk('Ulangan kata sandi tidak sama.');
    await pasangToken(await auth().gantiSandi((await token())!, teks(f, 'lama', 300), baru, [...s.nama.split(/\s+/), s.tenant_kode ?? '']));
    if (s.wajib_ganti) redirect('/');
    revalidatePath('/akun');
  });
}
export async function infoAktivasi(t: string) { return t.length < 100 ? auth().infoToken(t) : null; }
export async function aktivasi(_: Balas, f: FormData): Promise<Balas> {
  return coba(async () => {
    const baru = teks(f, 'baru', 300);
    if (baru !== teks(f, 'ulang', 300)) throw new GalatMasuk('Ulangan kata sandi tidak sama.');
    await auth().aktivasi(teks(f, 'token', 100), baru);
  });
}

// ---------- Akun oleh HRD ----------
export async function kelolaAkun(orang: string, aksi: 'buat' | 'email' | 'reset' | 'aktif' | 'nonaktif' | 'buka' | 'pulih', isi: string): Promise<Balas> {
  return coba(async () => {
    if (!UUID.test(orang)) throw new GalatMasuk('Orang tidak dikenal.');
    if ((aksi === 'buat' || aksi === 'email') && isi.trim() && !EMAIL.test(isi.trim())) throw new GalatMasuk('Alamat email tidak benar.');
    const t = tokenBaru();
    await denganSesi(async (q) => {
      if (aksi === 'email') await q('select ubah_email_akun($1,$2)', [orang, isi.slice(0, 200)]);
      if (aksi === 'buat') await q('select buat_akun($1,$2,$3)', [orang, isi.slice(0, 200), sidikToken(t)]);
      if (aksi === 'reset') await q('select reset_sandi($1,$2)', [orang, sidikToken(t)]);
      if (aksi === 'aktif' || aksi === 'nonaktif') await q('select ubah_status_akun($1,$2,$3)', [orang, aksi === 'aktif', isi.slice(0, 500)]);
      if (aksi === 'buka') await q('select buka_kunci($1)', [orang]);
      if (aksi === 'pulih') await q('select ajukan_pulih_mfa($1,$2)', [orang, isi.slice(0, 500)]);
    });
    revalidatePath('/karyawan', 'layout');
    return { ok: true, kode: aksi === 'buat' || aksi === 'reset' ? t : undefined };
  });
}
export async function putusPulih(id: string, setuju: boolean): Promise<Balas> {
  return coba(async () => { if (!UUID.test(id)) return; await denganSesi((q) => q('select putus_pulih_mfa($1,$2)', [id, setuju])); revalidatePath('/tugas'); });
}
export async function setujuiWizard(): Promise<Balas> {
  return coba(async () => { await denganSesi((q) => q('select wizard_setujui()')); revalidatePath('/', 'layout'); });
}

// ---------- Panel Super Admin ----------
type BalasTenant = Balas & { perusahaan?: { nama: string; kode: string }; undangan?: { nama: string; kode: string }[] };
export async function buatTenant(_: BalasTenant, f: FormData): Promise<BalasTenant> {
  const s = (n: string) => teks(f, n).trim(), th = tokenBaru(), td = tokenBaru();
  return coba(async () => {
    const p = { nama: s('nama'), kontak: s('kontak'), perusahaan: s('perusahaan'), hrd: { nama: s('hrd_nama'), nik: s('hrd_nik'), email: s('hrd_email') }, direksi: { nama: s('dir_nama'), nik: s('dir_nik'), email: s('dir_email') } };
    if (![p.nama, p.perusahaan, p.hrd.nama, p.hrd.nik, p.direksi.nama, p.direksi.nik].every(Boolean)) throw new GalatMasuk('Isian belum lengkap.');
    const kode = await denganPlatform(async (q) => {
      const [t] = await q<{ id: string }>('select platform.buat_tenant($1,$2,$3) id', [JSON.stringify(p), sidikToken(th), sidikToken(td)]);
      return (await q<{ kode: string }>('select kode from platform.daftar_tenant() where tenant_id = $1', [t!.id]))[0]!.kode;
    });
    revalidatePath('/platform');
    return { ok: true, perusahaan: { nama: p.nama, kode }, undangan: [{ nama: p.hrd.nama, kode: th }, { nama: p.direksi.nama, kode: td }] };
  });
}
export async function undangUlang(tenant: string, orang: string): Promise<Balas> {
  return coba(async () => { const t = tokenBaru(); await denganPlatform((q) => q('select platform.undang_ulang($1,$2,$3)', [tenant, orang, sidikToken(t)])); return { ok: true, kode: t }; });
}
export async function perpanjangWizard(tenant: string): Promise<Balas> {
  return coba(async () => { if (!UUID.test(tenant)) return; await denganPlatform((q) => q('select platform.perpanjang_wizard($1)', [tenant])); revalidatePath('/platform'); });
}
export async function aturModul(tenant: string, modul: string, aktif: boolean): Promise<Balas> {
  return coba(async () => { await denganPlatform((q) => q('select platform.atur_modul($1,$2,$3)', [tenant, modul, aktif])); revalidatePath('/platform'); });
}

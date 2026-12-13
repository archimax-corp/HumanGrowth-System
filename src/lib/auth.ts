import { createHash, randomBytes } from 'node:crypto';
import type pg from 'pg';
import type { Kms } from './kunci';
import { cocokSandi, hashSandi, periksaSandi } from './sandi';
import * as totp from './totp';

export type Sesi = { session_id: string; auth_user_id: string; aal: 'aal1' | 'aal2'; jenis: 'TENANT' | 'PLATFORM'; wajib_ganti: boolean; mfa_aktif: boolean; nama: string; tenant_kode: string | null };
export class GalatMasuk extends Error {}
export const tokenBaru = () => randomBytes(32).toString('base64url');
export const sidikToken = (t: string) => createHash('sha256').update(t).digest();
const MFA_RUANG = 'auth';

/** Login bawaan. Semua kueri berjalan sebagai peran `masuk`, yang hanya boleh menjalankan fungsi auth_lokal. */
export function buatAuth(pool: pg.Pool, kms: Kms) {
  async function jalan<T>(fn: (q: <R>(s: string, p?: unknown[]) => Promise<R[]>) => Promise<T>, ip = ''): Promise<T> {
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query(`select set_config('app.kanal', 'WEB', true), set_config('app.ip', $1, true)`, [ip]);
      await c.query('set local role masuk');
      const r = await fn(async <R,>(s: string, p?: unknown[]) => (await c.query(s, p as unknown[])).rows as R[]);
      await c.query('commit');
      return r;
    } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
  }
  const tolak = () => new GalatMasuk('Data masuk salah, atau akun terkunci sementara karena terlalu banyak percobaan.');
  return {
    async masuk(i: { kode: string; nama: string; sandi: string; ip: string; agen: string }) {
      // Transaksi pertama commit sebelum sandi diperiksa, jadi hitungan gagal tidak hilang walau permintaan diputus.
      const [m] = await jalan((q) => q<{ hasil: string; auth_user_id: string | null; sandi: string | null }>('select * from auth_lokal.mulai($1,$2,$3)', [i.kode.trim(), i.nama.trim(), i.ip]), i.ip);
      if (m!.hasil === 'BATAS') throw new GalatMasuk('Terlalu banyak percobaan dari jaringan ini. Coba lagi 15 menit lagi.');
      if (!(await cocokSandi(i.sandi, m!.sandi)) || !m!.auth_user_id) throw tolak();
      const token = tokenBaru();
      await jalan((q) => q('select auth_lokal.buka($1,$2,$3,$4,$5)', [m!.auth_user_id, m!.sandi, sidikToken(token), i.ip, i.agen]), i.ip);
      return token;
    },
    /** Menghitung upaya; true bila email dimiliki akun aktif. */
    async emailMulai(email: string, ip: string, kirim: boolean) {
      const [r] = await jalan((q) => q<{ h: string }>('select auth_lokal.email_mulai($1,$2,$3) h', [email, ip, kirim]), ip);
      if (r!.h === 'BATAS') throw new GalatMasuk('Terlalu banyak percobaan. Coba lagi satu jam lagi.');
      return r!.h === 'ADA';
    },
    /** Panggil hanya sesudah email terbukti. Hasilnya token sesi, atau token ganti sandi untuk LUPA. */
    async emailTerbukti(i: { email: string; kode: string; cara: 'GOOGLE' | 'EMAIL' | 'LUPA'; ip: string; agen: string }) {
      const token = tokenBaru();
      const [r] = await jalan((q) => q<{ h: string }>('select auth_lokal.email_terbukti($1,$2,$3,$4,$5,$6) h', [i.email, i.kode, i.cara, sidikToken(token), i.ip, i.agen]), i.ip);
      if (r!.h === 'GANDA') throw new GalatMasuk('Email ini dipakai di beberapa perusahaan. Isi kode perusahaan, lalu ulangi.');
      if (r!.h !== 'OK') throw new GalatMasuk('Email ini belum terdaftar pada akun aktif. Minta HRD mengisinya di data karyawan Anda.');
      return token;
    },
    lihat: async (token: string): Promise<Sesi | null> => (await jalan((q) => q<Sesi>('select * from auth_lokal.lihat($1)', [sidikToken(token)])))[0] ?? null,
    tutup: (token: string) => jalan((q) => q('select auth_lokal.tutup($1)', [sidikToken(token)])),
    async gantiSandi(token: string, lama: string, baru: string, terlarang: string[]) {
      const salah = periksaSandi(baru, terlarang);
      if (salah) throw new GalatMasuk(salah);
      if (lama === baru) throw new GalatMasuk('Kata sandi baru harus berbeda.');
      const [r] = await jalan((q) => q<{ s: string | null }>('select auth_lokal.sandi_saya($1) s', [sidikToken(token)]));
      if (!(await cocokSandi(lama, r!.s))) throw new GalatMasuk('Kata sandi lama salah, atau akun terkunci sementara. Belum pernah membuat kata sandi? Keluar, lalu pakai Lupa kata sandi.');
      const t = tokenBaru(), h = await hashSandi(baru);
      await jalan((q) => q('select auth_lokal.ganti_sandi($1,$2,$3,$4)', [sidikToken(token), r!.s, h, sidikToken(t)]));
      return t;
    },
    async mfaMulai(token: string, s: Sesi) {
      const rahasia = totp.rahasiaBaru();
      await jalan(async (q) => q('select auth_lokal.mfa_calon($1,$2)', [sidikToken(token), await kms.bungkus(MFA_RUANG, rahasia, s.auth_user_id)]));
      return { rahasia: totp.base32(rahasia), uri: totp.uri(rahasia, s.tenant_kode ? `${s.nama} (${s.tenant_kode})` : s.nama) };
    },
    async mfaPeriksa(token: string, kode: string) {
      const [m] = await jalan((q) => q<{ hasil: string; auth_user_id: string; rahasia: Buffer; langkah: string }>('select * from auth_lokal.mfa_lihat($1)', [sidikToken(token)]));
      if (m!.hasil === 'TERKUNCI') throw new GalatMasuk('Terlalu banyak kode salah. Tunggu beberapa menit.');
      if (m!.hasil !== 'PERIKSA') throw new GalatMasuk('MFA belum disiapkan.');
      const l = totp.cocok(await kms.buka(MFA_RUANG, m!.rahasia, m!.auth_user_id), kode, Number(m!.langkah));
      if (l === null) throw new GalatMasuk('Kode salah atau sudah dipakai. Tunggu kode berikutnya.');
      const t = tokenBaru();
      await jalan((q) => q('select auth_lokal.mfa_sah($1,$2,$3,$4)', [sidikToken(token), m!.rahasia, l, sidikToken(t)]));
      return t;
    },
    infoToken: async (token: string) => (await jalan((q) => q<{ nama: string; nik: string; tenant_kode: string; tenant_nama: string }>('select * from auth_lokal.token_info($1)', [sidikToken(token)])))[0] ?? null,
    async aktivasi(token: string, sandi: string) {
      const i = await this.infoToken(token);
      if (!i) throw new GalatMasuk('Kode aktivasi tidak berlaku atau sudah dipakai. Minta yang baru ke HRD.');
      const salah = periksaSandi(sandi, [i.nik, i.tenant_kode, ...i.nama.split(/\s+/)]);
      if (salah) throw new GalatMasuk(salah);
      await jalan(async (q) => q('select auth_lokal.aktivasi($1,$2)', [sidikToken(token), await hashSandi(sandi)]));
    },
  };
}
export type Auth = ReturnType<typeof buatAuth>;

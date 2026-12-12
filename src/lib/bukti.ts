import { createHash, randomBytes } from 'node:crypto';

type Pengguna = { email?: string; identities?: { provider: string; identity_data?: { email?: string; email_verified?: boolean } }[] };
export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Supabase Auth hanya dipakai membuktikan kepemilikan email. Sesi dan tokennya dibuang; kata sandi tidak pernah dikirim ke sana. */
export function buatBukti(alamat: string | undefined, kunci: string | undefined) {
  const dasar = alamat && kunci && /^https?:\/\//.test(alamat) && !kunci.startsWith('ISI_NANTI') ? `${alamat.replace(/\/+$/, '')}/auth/v1` : null;
  let cara = { google: false, email: false }, sampai = 0;
  const panggil = (jalur: string, isi?: object, ms = 10_000) => fetch(dasar + jalur, {
    method: isi ? 'POST' : 'GET', headers: { apikey: kunci!, 'content-type': 'application/json' }, body: isi && JSON.stringify(isi), cache: 'no-store', signal: AbortSignal.timeout(ms),
  });
  const pengguna = async (jalur: string, isi: object) => {
    const r = await panggil(jalur, isi);
    if (r.ok) return ((await r.json()) as { user?: Pengguna }).user ?? null;
    if (r.status === 429 || r.status >= 500) throw new Error(`Supabase Auth menjawab ${r.status}`);
    return null;
  };
  return {
    /** Cara masuk yang benar-benar menyala di Supabase, supaya tombol mati tidak tampil. */
    async cara() {
      if (!dasar || Date.now() < sampai) return cara;
      try {
        const r = await panggil('/settings', undefined, 3000);
        if (!r.ok) throw new Error(`Supabase Auth menjawab ${r.status}`);
        const { external: x } = (await r.json()) as { external?: { google?: boolean; email?: boolean } };
        cara = { google: x?.google === true, email: x?.email === true }; sampai = Date.now() + 300_000;
      } catch (e) { console.error('Setelan Supabase Auth tidak terbaca:', (e as Error).message); cara = { google: false, email: false }; sampai = Date.now() + 30_000; }
      return cara;
    },
    google(kembali: string) {
      const rahasia = randomBytes(48).toString('base64url');
      return { rahasia, url: `${dasar}/authorize?${new URLSearchParams({ provider: 'google', redirect_to: kembali, code_challenge: createHash('sha256').update(rahasia).digest('base64url'), code_challenge_method: 's256' })}` };
    },
    /** Email diambil dari identitas Google-nya, bukan dari user.email yang bisa berasal dari pendaftaran lain. */
    async googleSah(kode: string, rahasia: string) {
      const i = ((await pengguna('/token?grant_type=pkce', { auth_code: kode, code_verifier: rahasia }))?.identities ?? []).filter((x) => x.provider === 'google');
      return i.length === 1 && i[0]!.identity_data?.email_verified === true ? i[0]!.identity_data.email?.toLowerCase() ?? null : null;
    },
    async kirimKode(email: string) {
      const r = await panggil('/otp', { email, create_user: true });
      if (!r.ok) throw new Error(`Kode email tidak terkirim: Supabase Auth menjawab ${r.status}`);
    },
    kodeSah: async (email: string, kode: string) => (await pengguna('/verify', { type: 'email', email, token: kode }))?.email?.toLowerCase() === email,
  };
}
export type Bukti = ReturnType<typeof buatBukti>;

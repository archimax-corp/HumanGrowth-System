'use server';
import { revalidatePath } from 'next/cache';
import { pesanGalat } from '@/lib/db';
import { denganSesi } from '@/lib/sesi';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, TGL = /^\d{4}-\d{2}-\d{2}$/;

export async function pilihKursi(id: string) {
  if (!UUID.test(id)) return;
  await denganSesi((q) => q('select pilih_kursi_aktif($1)', [id]));
  revalidatePath('/', 'layout');
}

export type Hasil = { ok: boolean; pesan: string; pratinjau?: boolean };
export async function aksiJabatan(_: Hasil | null, f: FormData): Promise<Hasil> {
  const s = (n: string) => String(f.get(n) ?? '').trim();
  const [kunci, aksi, kursi, orang, mulai] = [s('kunci'), s('aksi'), s('kursi'), s('orang'), s('mulai')];
  if (!['LANTIK', 'COPOT', 'PLT'].includes(aksi) || !UUID.test(kursi) || !UUID.test(orang) || !TGL.test(mulai) || !UUID.test(kunci)) return { ok: false, pesan: 'Lengkapi orang dan tanggal berlaku.' };
  const kering = s('mode') === 'pratinjau';
  try {
    const [r] = await denganSesi((q) => q<{ h: { langsung: boolean } }>('select aksi_jabatan($1,$2,$3,$4,$5,null,null,$6,$7,$8) h', [kunci, aksi, kursi, orang, mulai, s('sk') || null, s('catatan') || null, kering]));
    if (kering) return { ok: true, pratinjau: true, pesan: r!.h.langsung ? 'Bisa langsung berlaku pada tanggal itu.' : 'Kursi ini kritis: akan menjadi usulan yang disetujui orang kedua.' };
    revalidatePath('/', 'layout');
    return { ok: true, pesan: r!.h.langsung ? 'Berhasil. Berita Acara terbit.' : 'Usulan terkirim. Menunggu persetujuan orang kedua.' };
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e;
    return { ok: false, pesan: pesanGalat(e) };
  }
}
export async function setujuiUsulan(_: Hasil | null, f: FormData): Promise<Hasil> {
  const id = String(f.get('usulan') ?? '');
  if (!UUID.test(id)) return { ok: false, pesan: 'Usulan tidak dikenal.' };
  try {
    await denganSesi((q) => q('select setujui_jabatan($1)', [id]));
    revalidatePath('/', 'layout');
    return { ok: true, pesan: 'Disetujui. Berita Acara terbit.' };
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e;
    return { ok: false, pesan: pesanGalat(e) };
  }
}
export async function konfirmasiBa(f: FormData) {
  const id = String(f.get('id') ?? '');
  if (UUID.test(id)) await denganSesi((q) => q('select konfirmasi_ba($1)', [id]));
  revalidatePath('/tugas');
}

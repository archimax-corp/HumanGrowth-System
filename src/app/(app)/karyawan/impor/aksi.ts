'use server';
import { createHash, randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { brankasApp } from '@/lib/brankas';
import { pesanGalat } from '@/lib/db';
import { bacaArchimax, bongkar } from '@/lib/archimax';
import { baca, BATAS_BERKAS, type Galat } from '@/lib/impor';
import { Batal, imporArchimax, unduhFoto, type Atur, type HasilArchimax } from '@/lib/impor-archimax';
import { GalatIsian, JENIS } from '@/lib/sensitif';
import { denganSesi } from '@/lib/sesi';
import type { AlasanIsi } from '../alasan';
import type { Pelanggaran } from '../aksi';

export type HasilImpor = { ok: boolean; pesan?: string; tersimpan?: boolean; jumlah?: number; usulan?: number; galat?: Galat[]; pelanggaran?: (Pelanggaran & { jumlah: number })[]; butuh_alasan?: string[] };
const BATAS_MS = 270_000;

export async function impor(f: FormData): Promise<HasilImpor> {
  let batal: (() => Promise<unknown>) | undefined;
  try {
    const berkas = f.get('berkas'), kering = f.get('mode') !== 'jalan';
    if (!(berkas instanceof File) || !berkas.size) throw new GalatIsian('Pilih berkas Excel dulu.');
    if (berkas.size > BATAS_BERKAS) throw new GalatIsian('Berkas lebih dari 4 MB.');
    const alasan = JSON.parse(String(f.get('alasan') || '{}')) as Record<string, AlasanIsi>;
    const isi = Buffer.from(await berkas.arrayBuffer()), sidik = createHash('sha256').update(isi).digest('hex');
    // Wewenang dan laju diperiksa sebelum berkas dibongkar.
    const { t, boleh, sensitif } = await denganSesi(async (q) => ({
      t: (await q<{ t: string }>('select tenant_saya() t'))[0]!.t, boleh: (await q<{ b: boolean }>('select catat_impor($1,$2,$3) b', [sidik, 0, kering]))[0]!.b,
      sensitif: (await q<{ b: boolean }>(`select exists (select 1 from peran_saya() p where p = 'DATA_SENSITIF') b`))[0]!.b,
    }));
    if (!boleh) throw new GalatIsian('Batas impor per jam tercapai. Coba lagi nanti.');
    const { baris, galat } = await baca(isi);
    if (!baris.length) return { ok: true, tersimpan: false, jumlah: galat.length, galat, pelanggaran: [], butuh_alasan: [], usulan: 0 };
    if (!sensitif && baris.some((b) => b.sensitif.length)) throw new GalatIsian('Kolom data sensitif hanya untuk pemegang peran DATA_SENSITIF. Kosongkan kolom itu.');

    const br = brankasApp(), id = baris.map(() => randomUUID()), punya = id.filter((_, i) => baris[i]!.sensitif.length);
    const nyata = !kering && !galat.length;
    // Pratinjau memakai ciphertext tiruan: kunci per orang baru dibuat saat benar-benar dijalankan.
    const segel = nyata && punya.length ? await br.kunciMassal(t, 'SENSITIF', punya) : null;
    if (segel) batal = () => br.buang(t, punya);
    const tiruan = Buffer.alloc(40), kirim = await Promise.all(baris.map(async (b, i) => ({
      ...b, orang_id: id[i], sensitif: await Promise.all(b.sensitif.map(async (s) => {
        const c = segel ? segel(id[i]!, s.jenis, s.nilai) : { isi: tiruan, kunciId: id[i]! };
        return { jenis: s.jenis, isi: c.isi.toString('base64'), kunci_id: c.kunciId, akhir2: JENIS[s.jenis].samar ? s.nilai.slice(-2) : null, indeks: s.jenis === 'NIK_KTP' || s.jenis === 'NPWP' ? (await br.indeks(t, s.jenis, s.nilai)).toString('base64') : null };
      })),
    })));
    const [r] = await denganSesi((q) => q<{ h: Required<Omit<HasilImpor, 'ok' | 'pesan'>> }>('select impor_karyawan($1,$2,$3,$4,$5) h', [sidik, berkas.name, JSON.stringify(kirim), JSON.stringify(alasan), !nyata]), BATAS_MS);
    const h = r!.h;
    if (h.tersimpan) { batal = undefined; revalidatePath('/karyawan', 'layout'); }
    return { ok: true, ...h, jumlah: baris.length + galat.length, galat: [...galat, ...h.galat].sort((a, b) => a.baris - b.baris) };
  } catch (e) {
    const x = e as { digest?: string; code?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    // Koneksi putus saat commit: hasilnya tidak pasti, jadi kunci jangan dibuang.
    if (!x.code || /^(08|57)/.test(x.code) || !/^[0-9A-Z]{5}$/.test(x.code)) { if (!(e instanceof GalatIsian)) batal = undefined; }
    return { ok: false, pesan: e instanceof GalatIsian ? e.message : x.code === '57014' ? 'Impor terlalu lama dan dibatalkan. Pecah berkas menjadi lebih kecil.' : pesanGalat(e) };
  } finally {
    await batal?.().catch((e) => console.error('kunci impor batal belum dibuang', e));
  }
}

export type BalasArchimax = { ok: true; hasil: HasilArchimax } | { ok: false; pesan: string };
/** Cadangan karyawan Archimax. Pratinjau menjalankan transaksi yang sama lalu membatalkannya. */
export async function imporJson(f: FormData): Promise<BalasArchimax> {
  let batal: (() => Promise<unknown>) | undefined;
  try {
    const berkas = f.get('berkas'), nyata = f.get('mode') === 'jalan';
    if (!(berkas instanceof File) || !berkas.size) throw new GalatIsian('Pilih berkas dulu.');
    if (berkas.size > 5 * 1024 * 1024) throw new GalatIsian('Berkas lebih dari 5 MB.');
    const a = JSON.parse(String(f.get('atur') || '{}')) as Partial<Atur>, atur: Atur = { entitas: a.entitas ?? null, divisi: a.divisi ?? {}, jenis: a.jenis ?? {}, beda: a.beda ?? [], alasan: a.alasan ?? {} };
    const isi = bongkar(Buffer.from(await berkas.arrayBuffer())), sidik = createHash('sha256').update(isi).digest('hex');
    const { t, boleh, hari } = await denganSesi(async (q) => ({
      t: (await q<{ t: string }>('select tenant_saya() t'))[0]!.t, boleh: (await q<{ b: boolean }>('select catat_impor($1,$2,$3) b', [sidik, 0, !nyata]))[0]!.b,
      hari: (await q<{ h: string }>('select max(hari) h from hari_ini_entitas_saya()'))[0]!.h,
    }));
    if (!boleh) throw new GalatIsian('Batas impor per jam tercapai. Coba lagi nanti.');
    const b = bacaArchimax(isi, hari), br = brankasApp();
    const hasil = await denganSesi((q) => imporArchimax(q, b, atur, { sidik, berkas: berkas.name, brankas: nyata ? br : null, kunciBaru: (id) => { batal = () => br.buang(t, id); } }), BATAS_MS);
    batal = undefined;
    revalidatePath('/', 'layout');
    return { ok: true, hasil };
  } catch (e) {
    if (e instanceof Batal) return { ok: true, hasil: e.hasil };
    const x = e as { digest?: string; code?: string };
    if (x.digest?.startsWith('NEXT_REDIRECT')) throw e;
    if (!(e instanceof GalatIsian) && (!/^[0-9A-Z]{5}$/.test(x.code ?? '') || /^(08|57)/.test(x.code!))) batal = undefined; // hasil commit tidak pasti
    return { ok: false, pesan: e instanceof GalatIsian ? e.message : x.code === '57014' ? 'Impor terlalu lama dan dibatalkan.' : pesanGalat(e) };
  } finally {
    await batal?.().catch((e) => console.error('kunci impor batal belum dibuang', e));
  }
}
/** Menyalin sekelompok foto dari penyimpanan Archimax ke basis data sendiri; dipanggil berulang sampai habis. */
export async function ambilFoto(): Promise<{ ok: true; berhasil: number; gagal: number; sisa: boolean } | { ok: false; pesan: string }> {
  try {
    const daftar = await denganSesi((q) => q<{ orang_id: string; url: string }>('select * from foto_menunggu(8)'));
    let hilang = false;
    const isi = await Promise.all(daftar.map(async (d) => ({ ...d, r: await unduhFoto(d.url).catch((e: Error) => { hilang ||= (e.cause as { code?: string } | undefined)?.code === 'ENOTFOUND'; return null; }) })));
    const dapat = isi.filter((x) => x.r);
    if (daftar.length && !dapat.length) return { ok: false, pesan: hilang ? 'Server lama tempat foto Archimax disimpan sudah tidak aktif, jadi fotonya belum bisa disalin. Aktifkan lagi project Supabase lamanya, lalu coba lagi.' : 'Penyimpanan foto Archimax tidak terjangkau. Periksa internet, lalu coba lagi.' };
    await denganSesi(async (q) => { for (const { orang_id, r } of dapat) await q('select simpan_foto($1,$2,$3,$4)', 'isi' in r! ? [orang_id, r.isi, r.tipe, null] : [orang_id, null, null, r!.gagal]); });
    revalidatePath('/karyawan', 'layout');
    return { ok: true, berhasil: dapat.filter((x) => 'isi' in x.r!).length, gagal: dapat.filter((x) => 'gagal' in x.r!).length, sisa: daftar.length > 0 };
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e;
    return { ok: false, pesan: pesanGalat(e) };
  }
}

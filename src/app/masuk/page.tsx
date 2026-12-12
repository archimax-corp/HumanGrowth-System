import type { Metadata } from 'next';
import { connection } from 'next/server';
import { sebagaiPemilikDev } from '@/lib/db';
import { bukti, masukDevBoleh } from '@/lib/sesi';
import { masukDev } from './aksi';
import { Bingkai } from './bingkai';
import { FormMasuk } from './form';

export const metadata: Metadata = { title: 'Masuk' };

const GALAT: Record<string, string> = {
  google: 'Masuk dengan Google dibatalkan atau gagal. Coba lagi, atau pakai cara lain.',
  belum: 'Email Google ini belum terdaftar pada akun aktif. Minta HRD mengisinya di data karyawan Anda.',
  ganda: 'Email Google ini dipakai di beberapa perusahaan. Isi kode perusahaan, lalu tekan Masuk dengan Google lagi.',
};

export default async function Masuk({ searchParams }: { searchParams: Promise<{ habis?: string; galat?: string }> }) {
  await connection();
  const { habis, galat } = await searchParams, cara = await bukti().cara();
  const akun = masukDevBoleh() ? await sebagaiPemilikDev((q) => q<{ sub: string; nama: string; jabatan: string | null }>(`
    select i.auth_user_id sub, o.nama, (select string_agg(k.nama, ', ' order by k.nama) from masa_jabatan_versi m join kursi k using (tenant_id, kursi_id)
      where (m.tenant_id, m.orang_id) = (o.tenant_id, o.orang_id) and m.dicatat_sampai = 'infinity' and m.berlaku @> timezone(t.tz, now())::date) jabatan
    from akun_identitas i join akun a using (tenant_id, akun_id) join orang o using (tenant_id, orang_id) join tenant t using (tenant_id)
    where a.status = 'AKTIF' and t.kode = 'contoh' order by o.nama`)) : [];
  return (
    <Bingkai judul="Masuk">
      {habis && <p role="status" className="max-w-md rounded-lg bg-wadah-biru p-3 text-di-wadah-biru">Sesi berakhir karena tidak aktif 30 menit atau sudah tidak sah. Masuk lagi.</p>}
      {galat && Object.hasOwn(GALAT, galat) && <p role="alert" className="max-w-md text-sm text-galat">{GALAT[galat]}</p>}
      <FormMasuk {...cara} />
      {akun.length > 0 && (
        <details className="max-w-xl">
          <summary className="min-h-10 cursor-pointer py-2 text-sm text-biru">Akun contoh tanpa sandi (mode pengembangan)</summary>
          <ul className="mt-2 grid gap-2">
            {akun.map((a) => <li key={a.sub}><form action={masukDev}><input type="hidden" name="sub" value={a.sub} />
              <button className="lapis kartu flex min-h-14 w-full flex-wrap items-center justify-between gap-x-4 px-4 py-2 text-left"><span className="font-medium">{a.nama}</span><span className="text-sm text-teks-2">{a.jabatan ?? 'Tanpa jabatan'}</span></button></form></li>)}
          </ul>
        </details>
      )}
    </Bingkai>
  );
}

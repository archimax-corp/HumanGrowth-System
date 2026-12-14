import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { tanggal } from '@/lib/kata';
import { denganSesi, konteks } from '@/lib/sesi';
import { AmbilFoto } from './archimax';
import { FormImpor } from './form';

export const metadata: Metadata = { title: 'Impor karyawan' };
export const maxDuration = 300;

export default async function Halaman() {
  const k = await konteks();
  if (!k.fitur.some((f) => f.kode_fitur === 'IMPOR.JALANKAN')) redirect('/karyawan');
  const riwayat = await denganSesi((q) => q<{ id: string; berkas: string; jumlah: number; oleh: string | null; pada: string }>(`select b.batch_id id, b.berkas, b.jumlah, o.nama oleh, to_char(timezone('Asia/Jakarta', b.pada), 'YYYY-MM-DD HH24:MI') pada from batch_impor b left join orang o on o.orang_id = b.oleh order by b.pada desc limit 20`));
  const [foto] = await denganSesi((q) => q<{ n: number; gagal: number }>('select count(*) filter (where gagal is null)::int n, count(gagal)::int gagal from orang_foto where isi is null and url_asal is not null'));
  return (
    <div className="mx-auto grid max-w-4xl gap-8">
      <header>
        <Link href="/karyawan" className="inline-flex min-h-10 items-center text-sm text-biru underline-offset-2 hover:underline">Semua karyawan</Link>
        <h1 className="text-3xl font-semibold">Impor karyawan</h1>
        <p className="mt-1 max-w-prose text-teks-2">Semua baris masuk, atau tidak satu pun. Maksimal 10.000 baris sekali impor: 4 MB untuk Excel, 5 MB untuk JSON.</p>
      </header>
      <FormImpor />
      {!!foto && foto.n + foto.gagal > 0 && <AmbilFoto menunggu={foto.n} gagal={foto.gagal} />}
      <section aria-labelledby="ri">
        <h2 id="ri" className="text-xl font-semibold">Riwayat impor</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {riwayat.map((r) => <li key={r.id} className="kartu flex flex-wrap justify-between gap-x-4 px-4 py-3"><span className="font-medium">{r.berkas}</span><span className="text-teks-2">{r.jumlah.toLocaleString('id-ID')} orang · {r.oleh ?? ''} · {tanggal(r.pada)} WIB</span></li>)}
          {!riwayat.length && <li className="text-teks-2">Belum ada impor.</li>}
        </ul>
      </section>
    </div>
  );
}

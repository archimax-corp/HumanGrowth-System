import Link from 'next/link';

export default function TidakAda() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <section className="grid max-w-prose justify-items-start gap-3 p-6">
        <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="text-teks-2">Alamatnya salah, datanya sudah tidak ada, atau jabatan Anda tidak berhak melihatnya.</p>
        <Link href="/" className="tombol lapis gradasi text-white">Ke beranda</Link>
      </section>
    </main>
  );
}

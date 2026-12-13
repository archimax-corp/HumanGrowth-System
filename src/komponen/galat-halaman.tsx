'use client';

/** Dipakai semua error.tsx. Pesan asli galat server tidak sampai ke browser; digest mencocokkannya dengan log server. */
export function GalatHalaman({ error, retry }: { error: unknown; retry: () => void }) {
  const kode = (error as { digest?: string } | null)?.digest;
  return (
    <section role="alert" className="grid max-w-prose justify-items-start gap-3 p-6">
      <h1 className="text-2xl font-semibold">Halaman ini gagal dimuat</h1>
      <p className="text-teks-2">Server atau basis data sedang tidak menjawab. Tunggu sebentar, lalu coba lagi. Bila tadi Anda sedang menyimpan sesuatu, periksa dulu apakah sudah masuk.</p>
      <button type="button" className="tombol lapis gradasi text-white" onClick={() => retry()}>Coba lagi</button>
      {kode && <p className="text-sm text-teks-2">Masih gagal? Sebutkan kode {kode} kepada pengelola aplikasi.</p>}
    </section>
  );
}

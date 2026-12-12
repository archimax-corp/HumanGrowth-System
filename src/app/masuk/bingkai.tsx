// AGPL-3.0 pasal 13: pengguna layanan ditawari kode sumbernya.
const url = process.env.HR_SUMBER_URL;
const sumber = url && /^https?:\/\//.test(url) ? url : null;

export function Bingkai({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="gradasi flex flex-col justify-end gap-3 p-8 text-white md:p-14">
        <p className="max-w-md text-3xl font-semibold leading-tight text-balance md:text-5xl">Data tetap di kursi, siapa pun yang duduk.</p>
        <p className="max-w-md text-base">HumanResources System</p>
      </section>
      <section className="flex flex-col justify-center gap-5 p-6 md:p-14"><h1 className="text-2xl font-semibold">{judul}</h1>{children}
        <p className="text-xs text-teks-2">© 2026 Hikimori Project. Perangkat lunak bebas berlisensi AGPL-3.0, tanpa jaminan{sumber && <>. <a href={sumber} rel="noopener noreferrer" className="inline-flex min-h-6 items-center text-biru underline underline-offset-2">Kode sumber</a></>}</p>
      </section>
    </main>
  );
}

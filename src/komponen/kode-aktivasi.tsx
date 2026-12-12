'use client';
import { useState } from 'react';

/** Kode sekali pakai; hanya tampil sekali. */
export function KodeAktivasi({ nama, kode }: { nama: string; kode: string }) {
  const [salin, setSalin] = useState(false);
  return (
    <div className="mt-3 grid gap-2 rounded-xl bg-wadah-hijau p-4 text-di-wadah-hijau" role="status">
      <p className="text-sm font-medium">Kode aktivasi untuk {nama}. Serahkan langsung, jangan lewat grup.</p>
      <code className="break-all text-sm">{kode}</code>
      <button type="button" className="lapis min-h-12 justify-self-start rounded-full px-4 text-sm font-semibold" onClick={async () => { await navigator.clipboard.writeText(`${window.location.origin}/aktivasi#${kode}`); setSalin(true); }}>{salin ? 'Tautan tersalin' : 'Salin tautan aktivasi'}</button>
    </div>
  );
}

'use client';
import { useState, useTransition } from 'react';
import { setujuiWizard } from '@/app/masuk/aksi';

/** Persetujuan silang hibah awal (F1.5): HRD menyetujui fitur Direktur dan sebaliknya. */
export function Wizard({ sudah }: { sudah: boolean }) {
  const [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  return (
    <section className="kartu grid gap-3 p-5" aria-labelledby="wz"><h2 id="wz" className="text-lg font-semibold">Penyiapan perusahaan</h2>
      <p className="max-w-prose text-teks-2">Anda menyetujui fitur awal kursi orang satunya, dan orang itu menyetujui fitur kursi Anda. Keduanya wajib ber-MFA.</p>
      {sudah ? <p className="text-hijau">Persetujuan Anda tercatat. Menunggu orang satunya.</p> : <button disabled={sibuk} className="tombol lapis gradasi justify-self-start text-white" onClick={() => mulai(async () => setPesan((await setujuiWizard()).pesan ?? ''))}>Setujui fitur awal</button>}
      <p aria-live="polite" className="text-sm text-galat">{pesan}</p></section>
  );
}

'use client';
import { useActionState, useState, useTransition } from 'react';
import { putusPulih } from '@/app/masuk/aksi';
import { putusUsulan } from '../karyawan/aksi';
import { putusHak } from '../struktur/aksi';
import { setujuiUsulan, type Hasil } from '@/app/aksi';

export function Setujui({ id, label }: { id: string; label: string }) {
  const [hasil, kirim, sibuk] = useActionState<Hasil | null, FormData>(setujuiUsulan, null);
  return (
    <form action={kirim} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="usulan" value={id} />
      <span aria-live="polite" className={`text-sm ${hasil?.ok ? 'text-hijau' : 'text-galat'}`}>{hasil?.pesan}</span>
      <button disabled={sibuk} aria-label={label} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : 'Setujui'}</button>
    </form>
  );
}

type Putus = (id: string, setuju: boolean) => Promise<{ ok?: boolean; pesan?: string }>;
function Dua({ id, nama, hal, aksi }: { id: string; nama: string; hal: string; aksi: Putus }) {
  const [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  const putus = (setuju: boolean) => mulai(async () => { const r = await aksi(id, setuju); if (!r.ok) setPesan(r.pesan ?? ''); });
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span aria-live="polite" className="text-sm text-galat">{pesan}</span>
      <button disabled={sibuk} onClick={() => putus(false)} aria-label={`Tolak ${hal} ${nama}`} className="tombol lapis border border-garis text-biru">Tolak</button>
      <button disabled={sibuk} onClick={() => putus(true)} aria-label={`Setujui ${hal} ${nama}`} className="tombol lapis gradasi text-white">Setujui</button>
    </span>
  );
}
export const PutusUsulan = (p: { id: string; nama: string }) => <Dua {...p} hal="ganti jenis" aksi={putusUsulan} />;
export const PutusPulih = (p: { id: string; nama: string }) => <Dua {...p} hal="pemulihan MFA" aksi={putusPulih} />;
export const PutusHak = ({ jenis, ...p }: { id: string; jenis: string; nama: string }) => <Dua {...p} hal="hak kursi" aksi={(id, setuju) => putusHak(jenis, id, setuju)} />;

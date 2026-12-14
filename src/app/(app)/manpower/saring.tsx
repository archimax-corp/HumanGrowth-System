'use client';
import { useDeferredValue, useState } from 'react';
import { saringUrut, type AturanDaftar } from '@/lib/saring';

const LABEL = 'grid min-w-0 gap-1 text-sm text-teks-2', ISIAN = 'isian truncate text-base text-teks';
/** Cari, saring, dan urutkan untuk semua daftar Manpower. `kunci` berubah setiap kali pilihan berubah. */
export function useSaring<T>(baris: readonly T[], aturan: AturanDaftar<T>, petunjuk: string, cariAwal = '') {
  const [cari, setCari] = useState(cariAwal), [pilih, setPilih] = useState<string[]>([]), [urut, setUrut] = useState(0), tunda = useDeferredValue(cari);
  const alat = baris.length > 0 && (
    <div role="search" className="grid gap-3">
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_15rem]">
        <label className={LABEL}>Cari<input type="search" className="isian text-base text-teks" placeholder={petunjuk} value={cari} onChange={(e) => setCari(e.target.value)} /></label>
        <label className={LABEL}>Urutkan<select className={ISIAN} value={urut} onChange={(e) => setUrut(Number(e.target.value))}>{aturan.urut.map((u, i) => <option key={u.label} value={i}>{u.label}</option>)}</select></label>
      </div>
      {aturan.saring && <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">{aturan.saring.map((s, i) => {
        const pilihan = s.pilihan ?? [...new Set(baris.map((b) => String(s.nilai(b) ?? '')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id', { numeric: true })).map((v) => ({ v, t: v }));
        return <label key={s.label} className={LABEL}>{s.label}<select className={ISIAN} value={pilih[i] ?? ''} onChange={(e) => setPilih(aturan.saring!.map((_, j) => (j === i ? e.target.value : pilih[j] ?? '')))}><option value="">Semua</option>{pilihan.map((p) => <option key={p.v} value={p.v}>{p.t}</option>)}</select></label>;
      })}</div>}
      {(cari || pilih.some(Boolean)) && <button type="button" onClick={() => { setCari(''); setPilih([]); }} className="lapis min-h-10 justify-self-start rounded-full px-3 text-sm font-medium text-biru">Hapus pencarian dan saringan</button>}
    </div>
  );
  return { tampil: saringUrut(baris, aturan, tunda, pilih, urut), alat, kunci: JSON.stringify([tunda, pilih, urut]) };
}
export const Kosong = () => <p className="kartu p-6 text-teks-2">Tidak ada yang cocok. Ubah kata pencarian atau hapus saringan.</p>;

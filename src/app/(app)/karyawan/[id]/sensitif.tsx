'use client';
import { useEffect, useState, useTransition } from 'react';
import { JENIS, samarkan, type JenisSensitif } from '@/lib/samar';
import { objek } from '@/komponen/objek';
import { namaKolom } from '@/lib/kata';
import { bukaSensitif, simpanSensitif } from '../aksi';

type P = { orang: string; isi: { jenis: string; akhir2: string | null }[]; sendiri: boolean; bolehBuka: boolean; bolehUbah: boolean };
export function Sensitif(p: P) {
  return (
    <section aria-labelledby="ds">
      <h2 id="ds" className="text-xl font-semibold">Data sensitif</h2>
      <p className="mt-1 max-w-prose text-sm text-teks-2">Tersimpan terenkripsi dan tampil tersamar. {p.sendiri ? 'Setiap pembukaan tercatat.' : 'Setiap pembukaan butuh alasan, tercatat, dan dibatasi per jam.'}</p>
      <ul className="kartu mt-4 divide-y divide-garis-tipis">{(Object.keys(JENIS) as JenisSensitif[]).filter((j) => j !== 'DATA_ASAL' || p.isi.some((x) => x.jenis === j)).map((j) => <Baris key={j} {...p} jenis={j} ada={p.isi.find((x) => x.jenis === j)} />)}</ul>
    </section>
  );
}

const DataAsal = ({ isi }: { isi: string }) => <dl className="grid max-h-96 gap-x-4 overflow-auto text-sm sm:grid-cols-[auto_1fr]" tabIndex={0}>{Object.entries(JSON.parse(isi) as Record<string, unknown>).map(([k, v]) => <div key={k} className="contents"><dt className="text-teks-2">{namaKolom(k)}</dt><dd className="break-all">{v === null ? '-' : v === true ? 'Ya' : v === false ? 'Tidak' : String(v)}</dd></div>)}</dl>;
function Baris({ orang, jenis, ada, sendiri, bolehBuka, bolehUbah }: P & { jenis: JenisSensitif; ada?: { akhir2: string | null } }) {
  const [mode, setMode] = useState<'' | 'buka' | 'ubah'>(''), [nilai, setNilai] = useState<string | null>(null), [pesan, setPesan] = useState(''), [sibuk, mulai] = useTransition();
  // nilai terbuka disembunyikan lagi setelah 30 detik (data asal 54 kolom: 3 menit)
  useEffect(() => { if (nilai === null) return; const t = setTimeout(() => setNilai(null), jenis === 'DATA_ASAL' ? 180_000 : 30_000); return () => clearTimeout(t); }, [nilai, jenis]);
  const buka = (alasan: string) => mulai(async () => { const r = await bukaSensitif(orang, jenis, alasan); if (r.ok) { setNilai(r.nilai); setMode(''); setPesan(''); } else setPesan(r.pesan); });
  const L = JENIS[jenis].label;
  return (
    <li className="px-4 py-3" {...objek('sensitif', jenis, L)}>
      <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1">
        <span className="w-32 text-sm text-teks-2">{L}</span>
        <span aria-live="polite" className="min-w-40 flex-1 tabular-nums">{nilai !== null ? (jenis === 'DATA_ASAL' ? <DataAsal isi={nilai} /> : nilai) : (ada ? samarkan(jenis, ada.akhir2) : 'Belum diisi')}</span>
        {ada && bolehBuka && (nilai !== null
          ? <button className="lapis min-h-12 rounded-full px-4 text-sm font-semibold text-biru" aria-label={`Sembunyikan ${L}`} onClick={() => setNilai(null)}>Sembunyikan</button>
          : <button disabled={sibuk} className="lapis min-h-12 rounded-full px-4 text-sm font-semibold text-biru" aria-label={`Tampilkan ${L}`} onClick={() => (sendiri ? buka('') : setMode(mode === 'buka' ? '' : 'buka'))}>Tampilkan</button>)}
        {bolehUbah && jenis !== 'DATA_ASAL' && <button className="lapis min-h-12 rounded-full px-4 text-sm font-semibold text-biru" aria-label={`Ubah ${L}`} onClick={() => setMode(mode === 'ubah' ? '' : 'ubah')}>{ada ? 'Ubah' : 'Isi'}</button>}
      </div>
      {mode && (
        <form method="post" className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          const v = String(new FormData(e.currentTarget).get('v'));
          if (mode === 'buka') buka(v);
          else mulai(async () => { const r = await simpanSensitif(orang, jenis, v); if (r.ok) { setMode(''); setNilai(null); setPesan(''); } else setPesan(r.pesan); });
        }}>
          <input key={mode} name="v" required autoFocus autoComplete="off" minLength={mode === 'buka' ? 10 : 1} maxLength={mode === 'buka' ? 300 : 200} aria-label={mode === 'buka' ? `Alasan membuka ${L}` : `${L} baru`} placeholder={mode === 'buka' ? 'Alasan membuka (minimal 10 karakter)' : jenis === 'STATUS_PTKP' ? 'Misalnya K/1' : L} className="isian min-w-56 flex-1" />
          <button disabled={sibuk} className="tombol lapis gradasi text-white">{mode === 'buka' ? 'Buka' : 'Simpan'}</button>
        </form>
      )}
      <p aria-live="polite" className="text-sm text-galat">{pesan}</p>
    </li>
  );
}

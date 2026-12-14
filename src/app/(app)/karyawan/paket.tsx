'use client';
import { kata, namaAturan } from '@/lib/kata';

export type Nilai = string | number | boolean | string[] | null;
export type Paket = Record<string, Nilai>;
export type Field = { kode: string; kelompok: string; label: string; tipe: string; pilihan: string[] | null; min: string | null; maks: string | null; periode: boolean };

/** Isian satu field paket; rujukan aturan ("@KODE.kunci") hanya muncul di editor template. */
export function Isian({ f, v, ubah, disabled, penjelas }: { f: Field; v: Nilai | undefined; ubah: (v: Nilai) => void; disabled?: boolean; penjelas?: string }) {
  const p = { id: 'f-' + f.kode, disabled, 'aria-describedby': penjelas, className: 'isian text-base font-normal disabled:bg-permukaan-2' };
  if (typeof v === 'string' && v.startsWith('@')) return <input {...p} value={`Mengikuti aturan: ${namaAturan(v.slice(1).split('.')[0]!)}`} readOnly disabled />;
  switch (f.tipe) {
    case 'YA_TIDAK': return <select {...p} value={v === true ? 'ya' : v === false ? 'tidak' : ''} onChange={(e) => ubah(e.target.value === '' ? null : e.target.value === 'ya')}><option value="">Kosong</option><option value="ya">Ya</option><option value="tidak">Tidak</option></select>;
    case 'PILIHAN': return <select {...p} value={(v as string) ?? ''} onChange={(e) => ubah(e.target.value || null)}><option value="">Kosong</option>{f.pilihan!.map((x) => <option key={x} value={x}>{kata(x)}</option>)}</select>;
    case 'TANGGAL': return <input {...p} type="date" value={(v as string) ?? ''} onChange={(e) => ubah(e.target.value || null)} />;
    case 'DAFTAR': return <textarea {...p} rows={3} value={Array.isArray(v) ? v.join('\n') : ''} onChange={(e) => ubah(e.target.value ? e.target.value.split('\n') : null)} />;
    case 'TEKS': return <input {...p} maxLength={100} value={(v as string) ?? ''} onChange={(e) => ubah(e.target.value || null)} />;
    default: return <input {...p} type="number" min={f.min ?? undefined} max={f.maks ?? undefined} step={f.tipe === 'BULAT' ? 1 : 0.5} value={(v as number) ?? ''} onChange={(e) => ubah(e.target.value === '' ? null : Number(e.target.value))} />;
  }
}
export const kelompokkan = (f: Field[]) => [...Map.groupBy(f, (x) => x.kelompok)];

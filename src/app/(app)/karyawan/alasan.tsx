import { kata, namaAturan } from '@/lib/kata';
import type { Pelanggaran } from './aksi';

export type AlasanIsi = { kategori: string; teks: string };
/** Peringatan aturan beserta kategori dan alasannya (F10.5). */
export function Alasan({ l, v = { kategori: '', teks: '' }, ubah, jumlah }: { l: Pelanggaran; v?: AlasanIsi; ubah: (v: AlasanIsi) => void; jumlah?: number }) {
  const kurang = 20 - v.teks.trim().length;
  return (
    <div className="grid gap-2 rounded-xl border border-peringatan p-4 text-sm">
      <p><strong className="text-peringatan">{l.mode === 'INFO' ? 'Info' : 'Peringatan'}:</strong> {l.pesan}{jumlah !== undefined && ` (${jumlah.toLocaleString('id-ID')} baris)`}<span className="block text-teks-2">{namaAturan(l.kode)} · Dasar: {l.dasar} · perlu dicek</span></p>
      {l.mode === 'PERINGATAN' && <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <label className="grid content-start gap-1">Kategori<select value={v.kategori} onChange={(e) => ubah({ ...v, kategori: e.target.value })} className="isian"><option value="" disabled>Pilih kategori</option>{l.kategori.map((k) => <option key={k} value={k}>{kata(k)}</option>)}</select></label>
        <label className="grid gap-1">Alasan (minimal 20 karakter, tercatat)<textarea rows={2} maxLength={500} value={v.teks} onChange={(e) => ubah({ ...v, teks: e.target.value })} className="isian" />
          {(!v.kategori || kurang > 0) && <span className="text-peringatan">{[!v.kategori && 'Pilih kategori', kurang > 0 && `Alasan kurang ${kurang} karakter lagi`].filter(Boolean).join('. ')}. Lengkapi dulu sebelum menyimpan.</span>}</label>
      </div>}
    </div>
  );
}

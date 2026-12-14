'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { DialogIsian, type Bidang, type Isian } from '@/komponen/dialog-isian';
import { DAFTAR_TAHAP, jumlahkan, namaBulan, TAHAP, type Catatan, type Permintaan } from '@/lib/mpp';
import { catatPelamar, hapusPermintaan, simpanPermintaan } from '../../aksi';
import { borang, pilihanBulan, type Opsi } from '../borang';

const KOLOM = [...DAFTAR_TAHAP.map((t) => [t, TAHAP[t]] as const), ['bergabung', 'Bergabung'] as const];
export function Rinci({ p, catatan, kursi, hari, kelola, orang }: { p: Permintaan; catatan: Catatan[]; kursi: Opsi; hari: string; kelola: boolean; orang: boolean }) {
  const router = useRouter(), [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState(''), [galat, setGalat] = useState(''), [sibuk, mulai] = useTransition(), total = jumlahkan(catatan);
  const catat = (c?: Catatan) => {
    const bulan = c ? [{ v: c.bulan, t: namaBulan(c.bulan) }] : pilihanBulan(p.bulan).filter((b) => !catatan.some((x) => x.bulan === b.v)), kini = c?.bulan ?? `${hari.slice(0, 7)}-01`;
    setIsi({
      judul: 'Catat pelamar', ket: 'Isi jumlah orang, bukan nama. Tiap tahap dihitung pada bulan lamaran masuk, bergabung pada bulan mulai bekerja. Isi semua nol untuk menghapus catatan bulan ini.', tombol: 'Simpan', kirim: (v) => catatPelamar(p.id, v),
      bidang: [{ nama: 'bulan', label: 'Bulan', pilihan: bulan, awal: bulan.some((b) => b.v === kini) ? kini : undefined }, ...KOLOM.map(([k, l]): Bidang => ({ nama: k, label: l, jenis: 'angka', min: 0, maks: 100_000, awal: String(c?.[k] ?? 0) }))],
    });
  };
  const ubah = () => setIsi({ judul: `Ubah ${p.tiket}`, ket: p.asal === 'IMPOR' ? 'Riwayat impor: perubahan di sini hilang bila berkas tahun yang sama diimpor lagi.' : undefined, tombol: 'Simpan', bidang: borang(kursi, hari, p), kirim: (v) => simpanPermintaan(p.id, p.versi, v) });
  const hapus = () => {
    if (!window.confirm(`Hapus permintaan ${p.tiket}? Ini tidak bisa dibatalkan.`)) return;
    mulai(async () => { const r = await hapusPermintaan(p.id); if (r.ok) router.replace('/manpower/permintaan'); else setGalat(r.pesan ?? 'Gagal.'); });
  };
  return (
    <>
      {kelola && (
        <div className="flex flex-wrap gap-2">
          {orang ? <Link href={`/manpower/pelamar?tahun=${(catatan[0]?.bulan ?? p.bulan).slice(0, 4)}&cari=${encodeURIComponent(p.tiket)}`} className="tombol lapis gradasi text-white">Lihat data pelamar</Link>
            : <button type="button" className="tombol lapis gradasi text-white" onClick={() => catat()}>Catat pelamar</button>}
          <button type="button" className="tombol lapis border border-garis text-biru" onClick={ubah}>Ubah</button>
          {!catatan.length && <button type="button" disabled={sibuk} className="tombol lapis text-galat" onClick={hapus}>Hapus</button>}
        </div>
      )}
      <p role="status" className="text-sm text-di-wadah-hijau empty:hidden">{pesan}</p>
      <p role="alert" className="text-sm text-galat empty:hidden">{galat}</p>
      <section aria-labelledby="pl" className="grid gap-3">
        <h2 id="pl" className="text-xl font-semibold">Pelamar per bulan</h2>
        {!catatan.length ? <p className="text-teks-2">Belum ada catatan pelamar.</p> : (
          <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel pelamar per bulan">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="bg-permukaan-2 text-teks-2"><tr><th scope="col" className="px-4 py-2 text-left font-medium">Bulan</th>{KOLOM.map(([k, l]) => <th key={k} scope="col" className="px-3 py-2 text-right font-medium">{l}</th>)}{kelola && !orang && <th scope="col" className="px-3 py-2 font-medium">Aksi</th>}</tr></thead>
              <tbody>{catatan.map((c) => (
                <tr key={c.bulan} className="border-t border-garis-tipis">
                  <th scope="row" className="px-4 py-2 text-left font-medium">{namaBulan(c.bulan)}</th>{KOLOM.map(([k]) => <td key={k} className="px-3 py-2 text-right tabular-nums">{c[k]}</td>)}
                  {kelola && !orang && <td className="px-1 text-center"><button type="button" onClick={() => catat(c)} aria-label={`Ubah catatan ${namaBulan(c.bulan)}`} className="lapis min-h-10 rounded-full px-3 font-medium text-biru">Ubah</button></td>}
                </tr>
              ))}</tbody>
              <tfoot><tr className="border-t border-garis font-semibold"><th scope="row" className="px-4 py-2 text-left">Total</th>{KOLOM.map(([k]) => <td key={k} className="px-3 py-2 text-right tabular-nums">{total[k]}</td>)}{kelola && !orang && <td />}</tr></tfoot>
            </table>
          </div>
        )}
      </section>
      {isi && <DialogIsian isi={isi} tutup={(t) => { setIsi(null); if (t) { setPesan(t); setGalat(''); } }} />}
    </>
  );
}

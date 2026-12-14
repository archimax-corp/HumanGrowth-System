'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DialogIsian, type Bidang, type Isian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { ASPEK, DAMPAK, JENJANG, jenjang, lulus, PERILAKU, REAKSI, skor, terlemah, type Batch, type Peserta, type Program } from '@/lib/mpp';
import { hapusBatch, hapusPeserta, simpanBatch, simpanPeserta } from '../../../aksi';
import { dengan } from '../../../permintaan/borang';
import { Kosong, useSaring } from '../../../saring';
import { borangBatch } from '../daftar';

const f = (x: number | null) => (x === null ? 'Belum' : x.toLocaleString('id-ID'));
const nilai = (t: 'pre' | 'post', label: string, n?: number[] | null): Bidang[] => ASPEK.map((a, i) => ({ nama: `${t}${i}`, label: `${label}: ${a.nama}`, jenis: 'angka', min: 0, maks: 100, langkah: 0.01, awal: n?.[i]?.toString(), wajib: false }));
const borang = (p?: Peserta): Bidang[] => [
  { nama: 'nama', label: 'Nama lengkap', awal: p?.nama }, { nama: 'unit', label: 'Departemen atau bisnis unit', awal: p?.unit ?? undefined, wajib: false }, { nama: 'jabatan', label: 'Jabatan', awal: p?.jabatan ?? undefined, wajib: false },
  ...nilai('pre', 'Pre-test', p?.pre), ...nilai('post', 'Post-test', p?.post),
  { nama: 'reaksi', label: 'Reaksi peserta', pilihan: dengan(REAKSI, p?.reaksi), awal: p?.reaksi ?? undefined, wajib: false }, { nama: 'perilaku', label: 'Perilaku sesudah 30 sampai 90 hari', pilihan: dengan(PERILAKU, p?.perilaku), awal: p?.perilaku ?? undefined, wajib: false },
  { nama: 'dampak', label: 'Dampak ke KPI unit', pilihan: dengan(DAMPAK, p?.dampak), awal: p?.dampak ?? undefined, wajib: false }, { nama: 'catatan', label: 'Catatan atau tindak lanjut', awal: p?.catatan ?? undefined, wajib: false, maks: 2000 },
];

export function Rinci({ batch, peserta, program, hari }: { batch: Batch; peserta: Peserta[]; program: Program[]; hari: string }) {
  const router = useRouter(), [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState('');
  const buka = useMemo(() => ({
    tambah: () => setIsi({ judul: 'Tambah peserta', ket: 'Kosongkan kelima nilai bila tesnya belum dilakukan.', tombol: 'Simpan', bidang: borang(), kirim: (v) => simpanPeserta(batch.id, null, null, v) }),
    ubah: (p: Peserta) => setIsi({ judul: `Ubah ${p.nama}`, ket: 'Kosongkan kelima nilai bila tesnya belum dilakukan.', tombol: 'Simpan', bidang: borang(p), kirim: (v) => simpanPeserta(batch.id, p.id, p.versi, v) }),
    hapus: (p: Peserta) => setIsi({ judul: `Hapus ${p.nama}?`, ket: 'Data dan nilai peserta ini di batch ini dihapus permanen.', tombol: 'Hapus peserta', bahaya: true, bidang: [], kirim: () => hapusPeserta(p.id) }),
  }), [batch.id]);
  useAksi(useMemo<Aksi[]>(() => {
    const jalan = (id: string | undefined, g: (p: Peserta) => void) => { const p = peserta.find((x) => x.id === id); if (p) g(p); };
    return [{ id: 'ps-ubah', jenis: 'peserta', label: 'Ubah peserta…', jalan: (o) => jalan(o.id, buka.ubah) }, { id: 'ps-hapus', jenis: 'peserta', label: 'Hapus peserta…', jalan: (o) => jalan(o.id, buka.hapus) }];
  }, [peserta, buka]));
  const standar = (p: Peserta) => { const l = lulus(p.pre, p.post); return l === null ? 'Menunggu nilai' : l ? 'Tercapai' : 'Belum tercapai'; };
  const { tampil, alat } = useSaring(peserta, {
    teks: (p) => [p.nama, p.unit, p.jabatan],
    saring: [{ label: 'Standar', nilai: standar }, { label: 'Unit', nilai: (p) => p.unit }, { label: 'Perlu dilatih', nilai: (p) => terlemah(p.post) }],
    urut: [{ label: 'Nama A ke Z', nilai: (p) => p.nama }, { label: 'Post-test tertinggi', nilai: (p) => skor(p.post), arah: -1 }, { label: 'Post-test terendah', nilai: (p) => skor(p.post) }, { label: 'Kenaikan terbesar', nilai: (p) => { const a = skor(p.pre), b = skor(p.post); return a === null || b === null ? null : b - a; }, arah: -1 }, { label: 'Unit A ke Z', nilai: (p) => p.unit }],
  }, 'Cari nama, unit, atau jabatan');
  const hapusSemua = () => setIsi({ judul: 'Hapus hasil training ini?', ket: `Batch ${batch.kode} dan ${peserta.length} pesertanya dihapus permanen. Rencana trainingnya tetap ada.`, tombol: 'Hapus batch', bahaya: true, bidang: [], kirim: async () => { const r = await hapusBatch(batch.id); if (r.ok) router.push(`/manpower/pengembangan/hasil?tahun=${batch.bulan.slice(0, 4)}`); return r; } });
  return (
    <section aria-labelledby="ps" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="ps" className="text-xl font-semibold">Peserta</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={hapusSemua} className="tombol lapis text-galat">Hapus batch</button>
          <button type="button" onClick={() => setIsi({ judul: 'Ubah hasil training', tombol: 'Simpan', bidang: borangBatch(program, hari, batch), kirim: (v) => simpanBatch(batch.id, batch.versi, v) })} className="tombol lapis border border-garis text-biru">Ubah batch</button>
          <button type="button" onClick={buka.tambah} className="tombol lapis gradasi text-white">Tambah peserta</button>
        </div></div>
      <p aria-live="polite" className="text-sm font-medium text-di-wadah-hijau empty:hidden">{pesan}</p>
      {peserta.length > 0 && <>{alat}<p aria-live="polite" className="text-sm text-teks-2">{tampil.length.toLocaleString('id-ID')} peserta</p></>}
      {!peserta.length ? <p className="text-teks-2">Belum ada peserta.</p> : !tampil.length ? <Kosong /> : (
        <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel peserta training">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-permukaan-2 text-teks-2"><tr>{['Peserta', 'Pre-test', 'Post-test', 'Standar', 'Jenjang', 'Perlu dilatih', 'Reaksi', 'Perilaku', 'Dampak KPI', 'Catatan', 'Aksi'].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{tampil.map((p) => {
              const a = skor(p.pre), b = skor(p.post);
              return (
                <tr key={p.id} {...objek('peserta', p.id, p.nama)} className="border-t border-garis-tipis align-top">
                  <th scope="row" className="w-60 min-w-60 px-4 py-3 font-medium">{p.nama}<span className="block font-normal text-teks-2">{[p.jabatan, p.unit].filter(Boolean).join(' · ')}</span></th>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{f(a)}</td><td className="whitespace-nowrap px-4 py-3 tabular-nums">{f(b)}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{standar(p)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{b === null ? '' : JENJANG[jenjang(b)]}{a !== null && <span className="block text-teks-2">Awal {JENJANG[jenjang(a)]}</span>}</td>
                  <td className="w-48 min-w-48 px-4 py-3">{terlemah(p.post)}</td>
                  <td className="w-52 min-w-52 px-4 py-3">{p.reaksi}</td><td className="w-52 min-w-52 px-4 py-3">{p.perilaku}</td><td className="whitespace-nowrap px-4 py-3">{p.dampak}</td>
                  <td className="w-64 min-w-64 max-w-64 px-4 py-3 break-words text-teks-2">{p.catatan}</td>
                  <td className="whitespace-nowrap px-1 py-1"><button type="button" onClick={() => buka.ubah(p)} aria-label={`Ubah ${p.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-biru">Ubah</button><button type="button" onClick={() => buka.hapus(p)} aria-label={`Hapus ${p.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-galat">Hapus</button></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      )}
      {isi && <DialogIsian isi={isi} tutup={(t) => { setIsi(null); if (t) setPesan(t); }} />}
    </section>
  );
}

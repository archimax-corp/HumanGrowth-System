'use client';
import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { DialogIsian, type Bidang, type Isian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { ADMINISTRASI, HASIL, namaBulan, PROGRES, progres, SUMBER, UNDANGAN, WAWANCARA, type Pelamar } from '@/lib/mpp';
import { hapusPelamar, simpanPelamar } from '../aksi';
import { dengan, opsi, pilihanBulan, type Opsi } from '../permintaan/borang';

const SEKALI = 100;
function borang(tiket: Opsi, hari: string, p?: Pelamar): Bidang[] {
  const bulan = pilihanBulan(p?.bulan ?? hari);
  return [
    { nama: 'nama', label: 'Nama lengkap', awal: p?.nama }, { nama: 'hp', label: 'Nomor HP', awal: p?.hp ?? undefined, wajib: false, maks: 60 },
    { nama: 'permintaan', label: 'Permintaan karyawan', pilihan: tiket, awal: p?.permintaan }, { nama: 'posisi', label: 'Posisi yang diajukan', awal: p?.posisi ?? undefined, wajib: false, ket: 'Kosongkan bila sama dengan jabatan di permintaan.' },
    { nama: 'bulan', label: 'Bulan lamaran masuk', pilihan: bulan, awal: p?.bulan ?? `${hari.slice(0, 7)}-01` }, { nama: 'sumber', label: 'Sumber lamaran', pilihan: dengan(SUMBER, p?.sumber), awal: p?.sumber ?? undefined, wajib: false },
    { nama: 'undangan', label: 'Status undangan', pilihan: opsi(UNDANGAN), awal: p?.undangan ?? 'BELUM' }, { nama: 'administrasi', label: 'Hasil administrasi', pilihan: opsi(ADMINISTRASI), awal: p?.administrasi ?? 'PROSES' },
    { nama: 'wawancara1', label: 'Wawancara tahap 1', pilihan: opsi(WAWANCARA), awal: p?.wawancara1 ?? 'BELUM' }, { nama: 'wawancara2', label: 'Wawancara tahap 2', pilihan: opsi(WAWANCARA), awal: p?.wawancara2 ?? 'BELUM' },
    { nama: 'hasil', label: 'Hasil akhir', pilihan: opsi(HASIL), awal: p?.hasil ?? 'PROSES' }, { nama: 'bulan_gabung', label: 'Bulan bergabung', pilihan: bulan, awal: p?.bulan_gabung ?? undefined, wajib: false, ket: 'Isi bila diterima.' },
    { nama: 'cv', label: 'Tautan CV atau berkas', awal: p?.cv ?? undefined, wajib: false, maks: 2000 }, { nama: 'catatan', label: 'Keterangan', awal: p?.catatan ?? undefined, wajib: false, maks: 2000 },
  ];
}

export function TambahPelamar({ tiket, hari }: { tiket: Opsi; hari: string }) {
  const [buka, setBuka] = useState(false);
  return <><button type="button" onClick={() => setBuka(true)} className="tombol lapis gradasi text-white">Tambah pelamar</button>
    {buka && <DialogIsian tutup={() => setBuka(false)} isi={{ judul: 'Tambah pelamar', ket: tiket.length ? undefined : 'Belum ada permintaan karyawan. Buat dulu di tab Permintaan.', tombol: 'Simpan', bidang: borang(tiket, hari), kirim: (v) => simpanPelamar(null, null, v) }} />}</>;
}

export function DaftarPelamar({ baris, tiket, hari, cariAwal, impor }: { baris: Pelamar[]; tiket: Opsi; hari: string; cariAwal: string; impor: boolean }) {
  const [cari, setCari] = useState(cariAwal), [tahap, setTahap] = useState(''), [unit, setUnit] = useState(''), [batas, setBatas] = useState(SEKALI), [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState('');
  const kunci = useDeferredValue(cari.trim().toLowerCase());
  const buka = useMemo(() => ({
    ubah: (p: Pelamar) => setIsi({ judul: `Ubah ${p.nama}`, tombol: 'Simpan', bidang: borang(tiket, hari, p), kirim: (v) => simpanPelamar(p.id, p.versi, v) }),
    hapus: (p: Pelamar) => setIsi({ judul: `Hapus ${p.nama}?`, ket: 'Nama, nomor HP, dan progres pelamar ini dihapus permanen, dan jumlah di dasbor ikut berkurang.', tombol: 'Hapus pelamar', bahaya: true, bidang: [], kirim: () => hapusPelamar(p.id) }),
  }), [tiket, hari]);
  useAksi(useMemo<Aksi[]>(() => {
    const cariId = (id: string | undefined, f: (p: Pelamar) => void) => { const p = baris.find((x) => x.id === id); if (p) f(p); };
    return [{ id: 'pl-ubah', jenis: 'pelamar', label: 'Ubah pelamar…', jalan: (o) => cariId(o.id, buka.ubah) }, { id: 'pl-hapus', jenis: 'pelamar', label: 'Hapus pelamar…', jalan: (o) => cariId(o.id, buka.hapus) }];
  }, [baris, buka]));
  const semuaUnit = useMemo(() => [...new Set(baris.map((b) => b.unit))].sort((a, b) => a.localeCompare(b, 'id')), [baris]);
  const tampil = baris.filter((b) => (!tahap || progres(b) === tahap) && (!unit || b.unit === unit) && (!kunci || `${b.nama} ${b.hp ?? ''} ${b.posisi ?? ''} ${b.jabatan} ${b.tiket}`.toLowerCase().includes(kunci)));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-60"><span className="sr-only">Cari pelamar</span><input type="search" className="isian" placeholder="Cari nama, nomor HP, posisi, atau tiket" value={cari} onChange={(e) => { setCari(e.target.value); setBatas(SEKALI); }} /></label>
        <label><span className="sr-only">Unit</span><select className="isian" value={unit} onChange={(e) => { setUnit(e.target.value); setBatas(SEKALI); }}><option value="">Semua unit</option>{semuaUnit.map((u) => <option key={u}>{u}</option>)}</select></label>
        <label><span className="sr-only">Progres</span><select className="isian" value={tahap} onChange={(e) => { setTahap(e.target.value); setBatas(SEKALI); }}><option value="">Semua progres</option>{Object.entries(PROGRES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      </div>
      <p aria-live="polite" className="text-sm text-teks-2">{pesan && <span className="mr-2 font-medium text-di-wadah-hijau">{pesan}</span>}{tampil.length.toLocaleString('id-ID')} pelamar</p>
      {!baris.length && <div className="kartu grid justify-items-start gap-3 p-6"><h2 className="text-xl font-semibold">Belum ada data pelamar</h2><p className="max-w-prose text-teks-2">Tambahkan satu per satu, atau masukkan semuanya dari berkas Excel Manpower Plan Fulfillment.</p>{impor && <Link href="/manpower/impor" className="tombol lapis border border-garis text-biru">Impor dari Excel</Link>}</div>}
      {tampil.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel pelamar">
          <table className="w-full min-w-[92rem] text-left text-sm">
            <thead className="bg-permukaan-2 text-teks-2"><tr>{['Pelamar', 'Posisi', 'Lamaran masuk', 'Progres', 'Undangan', 'Administrasi', 'Wawancara 1', 'Wawancara 2', 'Hasil akhir', 'Keterangan', 'Aksi'].map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>{tampil.slice(0, batas).map((b) => (
              <tr key={b.id} {...objek('pelamar', b.id, b.nama)} className="border-t border-garis-tipis align-top">
                <th scope="row" className="min-w-48 px-3 py-3 font-medium">{b.nama}<span className="block font-normal text-teks-2 tabular-nums">{b.hp ?? 'Tanpa nomor HP'}</span>{/^https?:\/\//i.test(b.cv ?? '') && <a href={b.cv!} target="_blank" rel="noopener noreferrer" className="font-normal text-biru underline-offset-2 hover:underline">Buka CV</a>}</th>
                <td className="min-w-48 px-3 py-3">{b.posisi ?? b.jabatan}<span className="block text-teks-2">{b.unit} · {b.tiket}</span></td>
                <td className="whitespace-nowrap px-3 py-3">{namaBulan(b.bulan)}<span className="block text-teks-2">{b.sumber ?? ''}</span></td>
                <td className="whitespace-nowrap px-3 py-3 font-medium">{PROGRES[progres(b)]}</td>
                <td className="px-3 py-3">{UNDANGAN[b.undangan]}</td><td className="px-3 py-3">{ADMINISTRASI[b.administrasi]}</td><td className="px-3 py-3">{WAWANCARA[b.wawancara1]}</td><td className="px-3 py-3">{WAWANCARA[b.wawancara2]}</td>
                <td className="px-3 py-3">{HASIL[b.hasil]}{b.bulan_gabung && <span className="block text-teks-2">Bergabung {namaBulan(b.bulan_gabung)}</span>}</td>
                <td className="min-w-40 max-w-64 px-3 py-3 break-words text-teks-2">{b.catatan}{b.cv && !/^https?:\/\//i.test(b.cv) && <span className="block">CV: {b.cv}</span>}</td>
                <td className="whitespace-nowrap px-1 py-1"><button type="button" onClick={() => buka.ubah(b)} aria-label={`Ubah ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-biru">Ubah</button><button type="button" onClick={() => buka.hapus(b)} aria-label={`Hapus ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-galat">Hapus</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {tampil.length > batas && <button type="button" onClick={() => setBatas(batas + SEKALI)} className="tombol lapis justify-self-center border border-garis text-biru">Tampilkan {Math.min(SEKALI, tampil.length - batas)} lagi</button>}
      {isi && <DialogIsian isi={isi} tutup={(t) => { setIsi(null); if (t) setPesan(t); }} />}
    </div>
  );
}

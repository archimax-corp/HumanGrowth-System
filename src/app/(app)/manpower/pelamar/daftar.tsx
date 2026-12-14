'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DialogIsian, type Bidang, type Isian } from '@/komponen/dialog-isian';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { ADMINISTRASI, HASIL, namaBulan, PROGRES, progres, SUMBER, tahapPelamar, UNDANGAN, WAWANCARA, type Pelamar } from '@/lib/mpp';
import { hapusPelamar, simpanPelamar } from '../aksi';
import { Kosong, useSaring } from '../saring';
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
  const [lebih, setLebih] = useState({ kunci: '', batas: SEKALI }), [isi, setIsi] = useState<Isian | null>(null), [pesan, setPesan] = useState('');
  const buka = useMemo(() => ({
    ubah: (p: Pelamar) => setIsi({ judul: `Ubah ${p.nama}`, tombol: 'Simpan', bidang: borang(tiket, hari, p), kirim: (v) => simpanPelamar(p.id, p.versi, v) }),
    hapus: (p: Pelamar) => setIsi({ judul: `Hapus ${p.nama}?`, ket: 'Nama, nomor HP, dan progres pelamar ini dihapus permanen, dan jumlah di dasbor ikut berkurang.', tombol: 'Hapus pelamar', bahaya: true, bidang: [], kirim: () => hapusPelamar(p.id) }),
  }), [tiket, hari]);
  useAksi(useMemo<Aksi[]>(() => {
    const cariId = (id: string | undefined, f: (p: Pelamar) => void) => { const p = baris.find((x) => x.id === id); if (p) f(p); };
    return [{ id: 'pl-ubah', jenis: 'pelamar', label: 'Ubah pelamar…', jalan: (o) => cariId(o.id, buka.ubah) }, { id: 'pl-hapus', jenis: 'pelamar', label: 'Hapus pelamar…', jalan: (o) => cariId(o.id, buka.hapus) }];
  }, [baris, buka]));
  const { tampil, alat, kunci } = useSaring(baris, {
    teks: (b) => [b.nama, b.hp, b.posisi, b.jabatan, b.unit, b.tiket, b.sumber],
    saring: [{ label: 'Progres', nilai: progres, pilihan: opsi(PROGRES) }, { label: 'Unit', nilai: (b) => b.unit }, { label: 'Hasil akhir', nilai: (b) => b.hasil, pilihan: opsi(HASIL) }, { label: 'Sumber', nilai: (b) => b.sumber }, { label: 'Lamaran masuk', nilai: (b) => b.bulan, pilihan: [...new Set(baris.map((b) => b.bulan))].sort().map((v) => ({ v, t: namaBulan(v) })) }],
    urut: [{ label: 'Lamaran terbaru', nilai: (b) => b.bulan, arah: -1 }, { label: 'Lamaran terlama', nilai: (b) => b.bulan }, { label: 'Nama A ke Z', nilai: (b) => b.nama }, { label: 'Nama Z ke A', nilai: (b) => b.nama, arah: -1 }, { label: 'Posisi A ke Z', nilai: (b) => b.posisi ?? b.jabatan }, { label: 'Unit A ke Z', nilai: (b) => b.unit }, { label: 'Progres terjauh', nilai: (b) => tahapPelamar(b).capai.length, arah: -1 }],
  }, 'Cari nama, nomor HP, posisi, atau tiket', cariAwal);
  const batas = lebih.kunci === kunci ? lebih.batas : SEKALI; // pilihan baru mulai lagi dari atas
  return (
    <div className="grid gap-4">
      {alat}
      <p aria-live="polite" className="text-sm text-teks-2">{pesan && <span className="mr-2 font-medium text-di-wadah-hijau">{pesan}</span>}{tampil.length.toLocaleString('id-ID')} pelamar</p>
      {!baris.length && <div className="kartu grid justify-items-start gap-3 p-6"><h2 className="text-xl font-semibold">Belum ada data pelamar</h2><p className="max-w-prose text-teks-2">Tambahkan satu per satu, atau masukkan semuanya dari berkas Excel Manpower Plan Fulfillment.</p>{impor && <Link href="/manpower/impor" className="tombol lapis border border-garis text-biru">Impor dari Excel</Link>}</div>}
      {!tampil.length && baris.length > 0 && <Kosong />}
      {tampil.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Tabel pelamar">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-permukaan-2 text-teks-2"><tr>{['Pelamar', 'Posisi', 'Lamaran masuk', 'Progres', 'Undangan', 'Administrasi', 'Wawancara 1', 'Wawancara 2', 'Hasil akhir', 'Keterangan', 'Aksi'].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{tampil.slice(0, batas).map((b) => (
              <tr key={b.id} {...objek('pelamar', b.id, b.nama)} className="border-t border-garis-tipis align-top">
                <th scope="row" className="w-56 min-w-56 px-4 py-3 font-medium">{b.nama}<span className="block font-normal text-teks-2 tabular-nums">{b.hp ?? 'Tanpa nomor HP'}</span>{/^https?:\/\//i.test(b.cv ?? '') && <a href={b.cv!} target="_blank" rel="noopener noreferrer" className="font-normal text-biru underline-offset-2 hover:underline">Buka CV</a>}</th>
                <td className="w-64 min-w-64 px-4 py-3">{b.posisi ?? b.jabatan}<span className="block text-teks-2">{b.unit} · {b.tiket}</span></td>
                <td className="whitespace-nowrap px-4 py-3">{namaBulan(b.bulan)}<span className="block text-teks-2">{b.sumber ?? ''}</span></td>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{PROGRES[progres(b)]}</td>
                <td className="whitespace-nowrap px-4 py-3">{UNDANGAN[b.undangan]}</td><td className="whitespace-nowrap px-4 py-3">{ADMINISTRASI[b.administrasi]}</td><td className="whitespace-nowrap px-4 py-3">{WAWANCARA[b.wawancara1]}</td><td className="whitespace-nowrap px-4 py-3">{WAWANCARA[b.wawancara2]}</td>
                <td className="whitespace-nowrap px-4 py-3">{HASIL[b.hasil]}{b.bulan_gabung && <span className="block text-teks-2">Bergabung {namaBulan(b.bulan_gabung)}</span>}</td>
                <td className="w-64 min-w-64 max-w-64 px-4 py-3 break-words text-teks-2">{b.catatan}{b.cv && !/^https?:\/\//i.test(b.cv) && <span className="block">CV: {b.cv}</span>}</td>
                <td className="whitespace-nowrap px-1 py-1"><button type="button" onClick={() => buka.ubah(b)} aria-label={`Ubah ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-biru">Ubah</button><button type="button" onClick={() => buka.hapus(b)} aria-label={`Hapus ${b.nama}`} className="lapis min-h-10 rounded-full px-3 font-medium text-galat">Hapus</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {tampil.length > batas && <button type="button" onClick={() => setLebih({ kunci, batas: batas + SEKALI })} className="tombol lapis justify-self-center border border-garis text-biru">Tampilkan {Math.min(SEKALI, tampil.length - batas)} lagi</button>}
      {isi && <DialogIsian isi={isi} tutup={(t) => { setIsi(null); if (t) setPesan(t); }} />}
    </div>
  );
}

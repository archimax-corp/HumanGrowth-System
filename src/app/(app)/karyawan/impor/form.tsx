'use client';
import { useRef, useState, useTransition } from 'react';
import { Alasan, type AlasanIsi } from '../alasan';
import { impor, type HasilImpor } from './aksi';
import { FormArchimax } from './archimax';

export function FormImpor() {
  const [berkas, setBerkas] = useState<File | null>(null), [seret, setSeret] = useState(false), [hasil, setHasil] = useState<HasilImpor | null>(null), [alasan, setAlasan] = useState<Record<string, AlasanIsi>>({}), [json, setJson] = useState(false), [sibuk, mulai] = useTransition();
  const masukan = useRef<HTMLInputElement>(null);
  const pilih = (f: File | null | undefined) => { if (!f) return; const j = /\.json$/i.test(f.name), mb = j ? 5 : 4, besar = f.size > mb * 1024 * 1024; setBerkas(besar ? null : f); setHasil(besar ? { ok: false, pesan: `Berkas lebih dari ${mb} MB. Pecah menjadi beberapa berkas.` } : null); setJson(j && !besar); setAlasan({}); };
  const jalan = (mode: 'pratinjau' | 'jalan') => mulai(async () => {
    const f = new FormData();
    f.set('berkas', berkas!); f.set('mode', mode); f.set('alasan', JSON.stringify(alasan));
    try { setHasil(await impor(f)); } catch { setHasil({ ok: false, pesan: 'Sambungan terputus. Periksa riwayat impor sebelum mencoba lagi.' }); }
  });
  const lengkap = (hasil?.pelanggaran ?? []).every((p) => p.mode !== 'PERINGATAN' || (alasan[p.kode]?.kategori && (alasan[p.kode]?.teks.trim().length ?? 0) >= 20));
  const bersih = hasil?.ok && !hasil.galat?.length && !hasil.tersimpan;
  return (
    <div className="grid gap-5">
      <ol className="grid gap-4 sm:grid-cols-2">
        <li className="kartu grid content-start gap-3 p-5"><h2 className="font-semibold">Isi templat</h2><p className="text-sm text-teks-2">Templat memuat pilihan perusahaan, jenis, kode template, dan kode kursi Anda. Judul kolom terkunci.</p>
          <a href="/karyawan/impor/templat" download className="tombol lapis justify-self-start border border-garis text-biru">Unduh templat Excel</a></li>
        <li className={`kartu grid content-start gap-3 p-5 ${seret ? 'bg-wadah-hijau' : ''}`} onDragOver={(e) => { e.preventDefault(); setSeret(true); }} onDragLeave={() => setSeret(false)} onDrop={(e) => { e.preventDefault(); setSeret(false); pilih(e.dataTransfer.files[0]); }}>
          <h2 className="font-semibold">Unggah berkas</h2><p className="text-sm text-teks-2">{berkas ? `${berkas.name} (${(berkas.size / 1024).toLocaleString('id-ID', { maximumFractionDigits: 0 })} KB)` : 'Seret berkas ke sini atau pilih dari perangkat. Menerima templat Excel dan cadangan karyawan Archimax (.json).'}</p>
          <input ref={masukan} type="file" accept=".xlsx,.json" className="sr-only" tabIndex={-1} aria-label="Berkas Excel atau JSON" onChange={(e) => { pilih(e.target.files?.[0]); e.target.value = ''; }} />
          <span className="flex flex-wrap gap-2"><button type="button" className="tombol lapis border border-garis text-biru" disabled={sibuk} onClick={() => masukan.current!.click()}>Pilih berkas</button>
            <button type="button" className="tombol lapis gradasi text-white" disabled={!berkas || sibuk} hidden={json} onClick={() => jalan('pratinjau')}>{sibuk ? 'Memproses…' : 'Periksa'}</button></span></li>
      </ol>
      {json && berkas && <FormArchimax key={`${berkas.name}${berkas.lastModified}${berkas.size}`} berkas={berkas} />}
      <div aria-live="polite" className="grid gap-4">
        {sibuk && <p className="text-sm text-teks-2">Berkas besar bisa memakan beberapa menit. Jangan tutup halaman ini.</p>}
        {hasil && !hasil.ok && <p className="rounded-lg bg-permukaan-3 p-4 text-galat">{hasil.pesan}</p>}
        {hasil?.tersimpan && <p className="rounded-lg bg-wadah-hijau p-4 text-di-wadah-hijau"><strong>Selesai.</strong> {hasil.jumlah!.toLocaleString('id-ID')} orang masuk.{!!hasil.usulan && ` ${hasil.usulan} penempatan menunggu orang kedua.`}</p>}
        {hasil?.ok && !!hasil.galat?.length && (
          <section aria-labelledby="gi" className="grid gap-2"><h2 id="gi" className="font-semibold text-galat">{hasil.galat.length.toLocaleString('id-ID')} dari {hasil.jumlah!.toLocaleString('id-ID')} baris salah. Tidak ada data yang masuk.</h2>
            <div className="max-h-96 overflow-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label="Daftar baris salah"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-permukaan-2 text-teks-2"><tr><th scope="col" className="px-4 py-2 font-medium">Baris Excel</th><th scope="col" className="px-4 py-2 font-medium">NIK</th><th scope="col" className="px-4 py-2 font-medium">Masalah</th></tr></thead>
              <tbody>{hasil.galat.slice(0, 500).map((g) => <tr key={g.baris} className="border-t border-garis-tipis"><td className="px-4 py-2 tabular-nums">{g.baris}</td><td className="px-4 py-2">{g.nik ?? ''}</td><td className="px-4 py-2">{g.pesan}</td></tr>)}</tbody></table></div>
            {hasil.galat.length > 500 && <p className="text-sm text-teks-2">500 pertama ditampilkan.</p>}</section>
        )}
        {bersih && <>
          <p className="rounded-lg bg-wadah-biru p-4 text-di-wadah-biru"><strong>{hasil.jumlah!.toLocaleString('id-ID')} baris siap masuk.</strong>{!!hasil.usulan && ` ${hasil.usulan} penempatan akan menjadi usulan untuk orang kedua.`}{!!hasil.pelanggaran?.length && ' Jawab peringatan di bawah sekali untuk seluruh berkas; alasannya tercatat pada tiap orang.'}</p>
          {hasil.pelanggaran?.map((l) => <Alasan key={l.kode} l={l} jumlah={l.jumlah} v={alasan[l.kode]} ubah={(v) => setAlasan({ ...alasan, [l.kode]: v })} />)}
          <button type="button" className="tombol lapis gradasi justify-self-end text-white" disabled={sibuk || !lengkap} onClick={() => jalan('jalan')}>{sibuk ? 'Memproses…' : `Impor ${hasil.jumlah!.toLocaleString('id-ID')} orang`}</button>
        </>}
      </div>
    </div>
  );
}

'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { objek } from '@/komponen/objek';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { Alasan, type AlasanIsi } from '../alasan';
import { ambilTemplate, simpanHubungan, type HasilSimpan } from '../aksi';
import { kata, namaAturan, tampil, tanggal } from '@/lib/kata';
import { Isian, kelompokkan, type Field, type Nilai, type Paket } from '../paket';

export type Hubungan = { id: string; versi_id: string; mulai_kerja: string; entitas_id: string; entitas: string; dari: string; sampai: string | null; jenis: string; jenis_label: string; label: string | null; label_id: string | null; template_versi_id: string | null; status: string; alasan_berhenti: string | null; paket: Paket; manual: string[]; kini: boolean; tinjauan: boolean; menunggu: boolean; pengecualian: { kode: string; kategori: string; alasan: string }[] };
export type Template = { id: string; nama: string; jenis: string; terbaru: boolean };
type Jenis = { kode: string; label: string; kelompok: string };
type Props = { orang: string; hubungan: Hubungan[]; field: Field[]; jenis: Jenis[]; label: { id: string; nama: string; jenis: string }[]; template: Template[]; entitas: { id: string; nama: string; hari: string }[]; bolehUbah: boolean };
const STATUS = ['CALON', 'MASA_PERCOBAAN', 'AKTIF', 'CUTI_DI_LUAR_TANGGUNGAN', 'SKORSING', 'DIRUMAHKAN', 'PROSES_PHK', 'BERHENTI'];
const BERHENTI = ['RESIGN', 'KONTRAK_BERAKHIR', 'PENSIUN', 'MENINGGAL'];

export function StatusPekerja(p: Props) {
  const [sunting, setSunting] = useState<Hubungan | 'baru' | null>(null);
  const kini = p.hubungan.filter((h) => h.kini), adaAktif = kini.some((h) => h.status !== 'BERHENTI');
  useAksi(useMemo<Aksi[]>(() => (p.bolehUbah ? [
    { id: 'hk-ubah', jenis: 'hubungan', label: 'Ubah status pekerja…', jalan: (o) => setSunting(p.hubungan.find((h) => h.versi_id === o.id) ?? null), boleh: (o) => !!p.hubungan.find((h) => h.versi_id === o.id && h.kini && h.status !== 'BERHENTI') },
  ] : []), [p.bolehUbah, p.hubungan]));
  return (
    <section aria-labelledby="sp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="sp" className="text-xl font-semibold">Umum: status pekerja</h2>
        {p.bolehUbah && !sunting && !adaAktif && <button className="tombol lapis gradasi text-white" onClick={() => setSunting('baru')}>Isi hubungan kerja</button>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {sunting ? (
          <motion.div key="form" initial={{ y: 10 }} animate={{ y: 0 }}><Formulir {...p} asal={sunting === 'baru' ? null : sunting} tutup={() => setSunting(null)} /></motion.div>
        ) : (
          <motion.div key="baca" initial={{ y: 10 }} animate={{ y: 0 }} className="mt-4 grid gap-4">
            {p.hubungan.map((h) => (
              <details key={h.versi_id} open={h.kini} className="kartu" {...objek('hubungan', h.versi_id, h.label ?? h.jenis_label)}>
                <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <span className="min-w-56 flex-1"><strong>{h.label ?? h.jenis_label}</strong>{h.label && ` (${h.jenis_label})`}<span className="block text-sm text-teks-2">{h.entitas} · berlaku {tanggal(h.dari)} sampai {h.sampai ? tanggal(h.sampai) : 'seterusnya'}</span></span>
                  <span className={`rounded-full px-3 py-1 text-sm ${h.kini ? 'bg-wadah-hijau text-di-wadah-hijau' : 'bg-permukaan-3'}`}>{kata(h.status)}{h.alasan_berhenti && `: ${kata(h.alasan_berhenti)}`}{!h.kini && (h.sampai ? ' · riwayat' : ' · terjadwal')}</span>
                </summary>
                <div className="border-t border-garis-tipis p-4">
                  {h.tinjauan && <p className="mb-3 rounded-lg bg-wadah-biru p-3 text-sm text-di-wadah-biru">Kontrak sebelum 28 Oktober 2026: masuk daftar tinjauan hukum, tanpa vonis otomatis.</p>}
                  {h.menunggu && <p className="mb-3 rounded-lg bg-wadah-biru p-3 text-sm text-di-wadah-biru">Ada usulan ganti jenis yang menunggu orang kedua.</p>}
                  {h.pengecualian.map((e) => <p key={e.kode} className="mb-3 rounded-lg bg-permukaan-3 p-3 text-sm"><strong className="text-peringatan">Pengecualian {namaAturan(e.kode).toLowerCase()}:</strong> {kata(e.kategori)}. {e.alasan}</p>)}
                  <div className="grid gap-6 sm:grid-cols-2">
                    {kelompokkan(p.field.filter((f) => h.paket[f.kode] !== undefined)).map(([kel, isi]) => (
                      <dl key={kel} className="text-sm"><dt className="mb-1 font-semibold">{kel}</dt>
                        {isi.map((f) => <div key={f.kode} className="flex justify-between gap-4 border-b border-garis-tipis py-1.5"><dt className="text-teks-2">{f.label}</dt><dd className="text-right">{tampil(h.paket[f.kode])}{h.manual.includes(f.kode) && <span className="block text-xs text-peringatan">✎ diubah dari template</span>}</dd></div>)}</dl>
                    ))}
                  </div>
                  {p.bolehUbah && h.kini && h.status !== 'BERHENTI' && <button className="tombol lapis mt-4 border border-garis text-biru" onClick={() => setSunting(h)}>Ubah</button>}
                </div>
              </details>
            ))}
            {!p.hubungan.length && <p className="text-teks-2">Hubungan kerja belum diisi.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Formulir({ orang, asal, field, jenis, label, template, entitas, tutup }: Props & { asal: Hubungan | null; tutup: () => void }) {
  const [kunci, setKunci] = useState(() => crypto.randomUUID());
  const [f, setF] = useState({ entitas_id: asal?.entitas_id ?? entitas[0]?.id ?? '', jenis: asal?.jenis ?? '', label_id: asal?.label_id ?? '', tv: asal?.template_versi_id ?? '', status: asal?.status ?? 'AKTIF', alasan_berhenti: '', berlaku: entitas.find((e) => e.id === (asal?.entitas_id ?? entitas[0]?.id))?.hari ?? '', bukti: '' });
  const [paket, setPaket] = useState<Paket>(asal?.paket ?? {}), [acuan, setAcuan] = useState<Paket | null>(null);
  const [tanya, setTanya] = useState<{ kode: string; lama: Nilai; baru: Nilai }[]>([]);
  const [alasan, setAlasan] = useState<Record<string, AlasanIsi>>({}), [hasil, setHasil] = useState<HasilSimpan | null>(null), [pesan, setPesan] = useState('');
  const [sibuk, mulai] = useTransition();
  const mulaiKerja = asal?.mulai_kerja ?? f.berlaku, gantiJenis = !!asal && f.jenis !== asal.jenis;
  const berubah = () => { setHasil(null); setPesan(''); setKunci(crypto.randomUUID()); };
  const isi = (k: string, v: Nilai) => {
    berubah();
    // field turunan dikosongkan supaya dihitung ulang server
    setPaket((p) => ({ ...p, [k]: v, ...(k === 'durasi_bulan' && { tanggal_selesai: null }), ...((k === 'pola_bayar' || k === 'pola_kerja') && { kategori_pph21: null }) }));
  };
  const pakai = (tv: string, mulaiBaru = mulaiKerja, bersih = !asal) => {
    setF((x) => ({ ...x, tv })); berubah();
    if (!tv || !mulaiBaru) return;
    mulai(async () => {
      const r = await ambilTemplate(tv, mulaiBaru);
      if (!r.ok) { setPesan(r.pesan); return; }
      setAcuan(r.paket);
      const manual = bersih ? [] : (asal?.manual ?? []);
      setPaket((p) => Object.fromEntries(field.map((x) => [x.kode, manual.includes(x.kode) ? (p[x.kode] ?? null) : (r.paket[x.kode] ?? null)])));
      setTanya(manual.filter((m) => JSON.stringify(paket[m] ?? null) !== JSON.stringify(r.paket[m] ?? null)).map((m) => ({ kode: m, lama: paket[m] ?? null, baru: r.paket[m] ?? null })));
    });
  };
  // dibuka untuk diubah: acuan diambil sekali supaya tanda "diubah" dan tombol kembalikan tersedia
  useEffect(() => {
    if (!asal?.template_versi_id) return;
    let batal = false;
    void ambilTemplate(asal.template_versi_id, asal.mulai_kerja).then((r) => { if (!batal && r.ok) setAcuan(r.paket); });
    return () => { batal = true; };
  }, [asal]);

  const kirim = (kering: boolean) => mulai(async () => {
    const bersih = Object.fromEntries(Object.entries(paket).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => x.trim()).filter(Boolean) : v]));
    const r = await simpanHubungan(kunci, { hubungan_kerja_id: asal?.id ?? null, orang_id: orang, entitas_id: f.entitas_id, jenis_dasar: f.jenis, label_id: f.label_id || null, template_versi_id: f.tv || null, status: f.status, alasan_berhenti: f.status === 'BERHENTI' ? f.alasan_berhenti : '', berlaku: f.berlaku, paket: bersih, alasan, bukti: f.bukti }, kering);
    if (!r.ok) { setPesan(r.pesan); return; }
    setHasil(r.hasil);
    if (r.hasil.paket) setPaket((p) => ({ ...p, ...r.hasil.paket }));
    if (r.hasil.tersimpan || r.hasil.usulan_id) { if (r.hasil.usulan_id) setPesan('Usulan ganti jenis terkirim. Menunggu orang kedua.'); else tutup(); }
  });
  const labelField = (k: string) => field.find((x) => x.kode === k)?.label ?? k;
  return (
    <form method="post" className="kartu mt-4 grid gap-6 p-5" onSubmit={(e) => { e.preventDefault(); kirim((e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'periksa'); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {!asal && <Baris t="Perusahaan"><select required value={f.entitas_id} onChange={(e) => { berubah(); setF({ ...f, entitas_id: e.target.value }); }} className="isian">{entitas.map((e) => <option key={e.id} value={e.id}>{e.nama}</option>)}</select></Baris>}
        <Baris t={asal ? 'Perubahan berlaku mulai' : 'Mulai bekerja'}><input type="date" required value={f.berlaku} onChange={(e) => { setF({ ...f, berlaku: e.target.value }); berubah(); if (!asal && f.tv && e.target.value) pakai(f.tv, e.target.value); }} className="isian" /></Baris>
        <Baris t="Jenis hubungan kerja">
          <select required value={f.label_id ? 'l:' + f.label_id : f.jenis} onChange={(e) => {
            const v = e.target.value, l = v.startsWith('l:') ? label.find((x) => x.id === v.slice(2)) : undefined, j = l?.jenis ?? v;
            const t = template.find((x) => x.jenis === j && x.terbaru);
            setF({ ...f, jenis: j, label_id: l?.id ?? '' });
            if (j !== f.jenis) pakai(t?.id ?? ''); else berubah();
          }} className="isian">
            <option value="" disabled>Pilih jenis</option>
            {[...Map.groupBy(jenis, (x) => x.kelompok)].map(([g, x]) => <optgroup key={g} label={kata(g)}>{x.map((y) => <option key={y.kode} value={y.kode}>{y.label}</option>)}</optgroup>)}
            {label.length > 0 && <optgroup label="Label perusahaan">{label.map((l) => <option key={l.id} value={'l:' + l.id}>{l.nama} ({jenis.find((j) => j.kode === l.jenis)?.label})</option>)}</optgroup>}
          </select>
        </Baris>
        <Baris t="Template"><select value={f.tv} onChange={(e) => pakai(e.target.value)} disabled={!f.jenis} className="isian"><option value="">Tanpa template</option>{template.filter((t) => t.jenis === f.jenis && (t.terbaru || t.id === f.tv)).map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}</select></Baris>
        <Baris t="Status kepegawaian"><select value={f.status} onChange={(e) => { berubah(); setF({ ...f, status: e.target.value }); }} className="isian">{STATUS.filter((s) => asal || ['CALON', 'MASA_PERCOBAAN', 'AKTIF'].includes(s)).map((s) => <option key={s} value={s}>{kata(s)}</option>)}</select></Baris>
        {f.status === 'BERHENTI' && <Baris t="Alasan berhenti"><select required value={f.alasan_berhenti} onChange={(e) => { berubah(); setF({ ...f, alasan_berhenti: e.target.value }); }} className="isian"><option value="" disabled>Pilih alasan</option>{BERHENTI.map((s) => <option key={s} value={s}>{kata(s)}</option>)}</select><span className="text-xs font-normal text-teks-2">PHK dan mangkir menunggu alur dua orang.</span></Baris>}
        {gantiJenis && <Baris t="Nomor dokumen bukti"><input required minLength={5} value={f.bukti} onChange={(e) => { berubah(); setF({ ...f, bukti: e.target.value }); }} className="isian" /><span className="text-xs font-normal text-teks-2">Ganti jenis disetujui orang kedua dan hanya berlaku maju.</span></Baris>}
      </div>
      {tanya.length > 0 && (
        <fieldset className="rounded-xl bg-wadah-biru p-4 text-di-wadah-biru"><legend className="sr-only">Isian manual lama</legend>
          <p className="font-medium">Isian ini pernah diubah manual. Pilih satu per satu:</p>
          {tanya.map((t) => <label key={t.kode} className="mt-3 grid gap-1 text-sm sm:grid-cols-[1fr_2fr] sm:items-center">{labelField(t.kode)}
            <select className="isian" value={JSON.stringify(paket[t.kode] ?? null) === JSON.stringify(t.baru) ? 'baru' : 'lama'} onChange={(e) => isi(t.kode, e.target.value === 'baru' ? t.baru : t.lama)}><option value="lama">Pertahankan: {tampil(t.lama)}</option><option value="baru">Dari template: {tampil(t.baru)}</option></select></label>)}
        </fieldset>
      )}
      {f.jenis && kelompokkan(field).map(([kel, daftar]) => (
        <fieldset key={kel}><legend className="font-semibold">{kel}</legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {daftar.map((x) => {
              const turunan = x.kode === 'tanggal_selesai' || x.kode === 'kategori_pph21';
              const beda = !!acuan && !turunan && JSON.stringify(paket[x.kode] ?? null) !== JSON.stringify(acuan[x.kode] ?? null);
              return (
                <div key={x.kode} className="grid content-start gap-1 text-sm">
                  <label htmlFor={'f-' + x.kode} className="font-medium">{x.label}</label>
                  <Isian f={x} v={paket[x.kode]} ubah={(v) => isi(x.kode, v)} penjelas={'k-' + x.kode} />
                  <span id={'k-' + x.kode} className="flex min-h-6 flex-wrap items-center justify-between gap-x-2 text-xs">
                    {turunan && paket[x.kode] == null && <span className="text-teks-2">Dihitung otomatis</span>}
                    {beda && <><span className="text-peringatan">✎ diubah dari template</span><button type="button" className="min-h-6 text-biru underline" aria-label={`Kembalikan ${x.label} ke template`} onClick={() => isi(x.kode, acuan[x.kode] ?? null)}>Kembalikan ke template</button></>}
                  </span>
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div aria-live="polite" className="grid gap-3">
        {hasil?.pelanggaran.map((l) => <Alasan key={l.kode} l={l} v={alasan[l.kode]} ubah={(v) => setAlasan({ ...alasan, [l.kode]: v })} />)}
        {hasil && !hasil.pelanggaran.length && !pesan && <p className="rounded-lg bg-wadah-hijau p-3 text-sm text-di-wadah-hijau">Tidak ada peringatan.{hasil.perlu_persetujuan && ' Perubahan ini perlu orang kedua.'}</p>}
        {pesan && <p className="rounded-lg bg-permukaan-3 p-3 text-sm">{pesan}</p>}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="tombol lapis text-biru" onClick={tutup}>{hasil?.usulan_id ? 'Tutup' : 'Batal'}</button>
        {!hasil?.usulan_id && <>
          <button value="periksa" disabled={sibuk || !f.jenis} className="tombol lapis border border-garis text-biru">Periksa</button>
          <button value="simpan" disabled={sibuk || !f.jenis} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : gantiJenis ? 'Ajukan' : 'Simpan'}</button></>}
      </div>
    </form>
  );
}
const Baris = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="grid content-start gap-1 text-sm font-medium">{t}{children}</label>;

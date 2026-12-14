'use client';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog } from 'radix-ui';
import { startTransition, useActionState, useMemo, useState } from 'react';
import { aksiJabatan, type Hasil } from '@/app/aksi';
import { Ikon } from '@/komponen/ikon';
import { useAksi, type Aksi } from '@/komponen/menu-konteks';
import { objek } from '@/komponen/objek';
import { JENIS_JABATAN } from '@/lib/kata';

export type Simpul = { id: string; kode: string; nama: string; atasan: string | null; kuota: number; unit: string; terlihat: boolean; pemangku: { orang_id: string; nama: string | null; jenis: string }[] };
type Orang = { id: string; nama: string; nik: string };
type Dlg = { aksi: 'LANTIK' | 'COPOT' | 'PLT'; kursi: Simpul; kunci: string };
const JUDUL = { LANTIK: 'Lantik', COPOT: 'Copot', PLT: 'Tunjuk pelaksana tugas' } as const;

// shortcut: pohon biasa; virtualisasi dan seret-pindah induk (F2.4) saat kursi tampil > 500.
export function Bagan({ simpul, orang, hari, bolehLantik }: { simpul: Simpul[]; orang: Orang[]; hari: string; bolehLantik: boolean }) {
  const peta = useMemo(() => new Map(simpul.map((s) => [s.id, s])), [simpul]);
  const anak = useMemo(() => {
    const m = new Map<string | null, Simpul[]>();
    for (const s of simpul) { const a = s.atasan && peta.has(s.atasan) ? s.atasan : null; m.set(a, [...(m.get(a) ?? []), s]); }
    return m;
  }, [simpul, peta]);
  const [tutup, setTutup] = useState<Set<string>>(new Set());
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const balik = (id: string) => setTutup((t) => { const n = new Set(t); if (!n.delete(id)) n.add(id); return n; });

  useAksi(useMemo<Aksi[]>(() => {
    const buka = (aksi: Dlg['aksi']) => (o: { id?: string }) => { const kursi = peta.get(o.id!); if (kursi) setDlg({ aksi, kursi, kunci: crypto.randomUUID() }); };
    const ada = (o: { id?: string }) => (peta.get(o.id!)?.pemangku.length ?? 0) > 0;
    const umum: Aksi[] = [
      { id: 'kursi-cabang', jenis: 'kursi', label: 'Buka atau tutup cabang', jalan: (o) => balik(o.id!), boleh: (o) => anak.has(o.id!) },
      { id: 'kursi-kode', jenis: 'kursi', label: 'Salin kode kursi', jalan: (o) => void navigator.clipboard.writeText(peta.get(o.id!)?.kode ?? '') },
    ];
    return bolehLantik ? [
      { id: 'kursi-lantik', jenis: 'kursi', label: 'Lantik…', jalan: buka('LANTIK'), boleh: (o) => { const s = peta.get(o.id!); return !!s && s.pemangku.length < s.kuota; } },
      { id: 'kursi-plt', jenis: 'kursi', label: 'Tunjuk pelaksana tugas…', jalan: buka('PLT') },
      { id: 'kursi-copot', jenis: 'kursi', label: 'Copot…', jalan: buka('COPOT'), boleh: ada }, ...umum] : umum;
  }, [peta, anak, bolehLantik]));

  const Cabang = ({ induk, tingkat }: { induk: string | null; tingkat: number }) => (
    <ul className={tingkat ? 'ml-3 border-l border-garis-tipis pl-3 sm:ml-6 sm:pl-5' : ''}>
      {(anak.get(induk) ?? []).map((s) => {
        const punya = anak.has(s.id), terbuka = !tutup.has(s.id);
        return (
          <li key={s.id} className="py-1.5">
            <div className="kartu flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 transition-shadow hover:shadow-1" {...objek('kursi', s.id, s.nama)}>
              {punya
                ? <button aria-expanded={terbuka} aria-label={`${terbuka ? 'Tutup' : 'Buka'} cabang ${s.nama}`} onClick={() => balik(s.id)} className="lapis grid size-10 place-items-center rounded-full">
                    <motion.span animate={{ rotate: terbuka ? 90 : 0 }}><Ikon nama="kanan" /></motion.span></button>
                : <span className="size-10" />}
              <div className="min-w-40 flex-1">
                <p className="font-medium">{s.nama}</p>
                <p className="text-sm text-teks-2">{s.unit}</p>
              </div>
              <p className="text-sm">
                {s.pemangku.length
                  ? s.pemangku.map((p) => (p.nama ?? 'Terisi') + (p.jenis === 'DEFINITIF' ? '' : ` (${JENIS_JABATAN[p.jenis]})`)).join(', ')
                  : s.terlihat ? <span className="rounded-full bg-wadah-biru px-3 py-1 text-di-wadah-biru">Kosong</span> : null}
                {s.kuota > 1 && s.terlihat && <span className="text-teks-2"> · {s.pemangku.length} dari {s.kuota}</span>}
              </p>
              {bolehLantik && (
                <span className="flex gap-1">
                  {s.pemangku.length < s.kuota && <TombolAksi label="Lantik" kursi={s} onClick={() => setDlg({ aksi: 'LANTIK', kursi: s, kunci: crypto.randomUUID() })} />}
                  {s.pemangku.length > 0 && <TombolAksi label="Copot" kursi={s} onClick={() => setDlg({ aksi: 'COPOT', kursi: s, kunci: crypto.randomUUID() })} />}
                  <TombolAksi label="Tunjuk Plt." kursi={s} onClick={() => setDlg({ aksi: 'PLT', kursi: s, kunci: crypto.randomUUID() })} />
                </span>
              )}
            </div>
            <AnimatePresence initial={false}>
              {punya && terbuka && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{Cabang({ induk: s.id, tingkat: tingkat + 1 })}</motion.div>}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className="mt-5">
      {Cabang({ induk: null, tingkat: 0 })}
      {dlg && <Formulir key={dlg.kunci} dlg={dlg} orang={orang} hari={hari} tutup={() => setDlg(null)} />}
    </div>
  );
}

function TombolAksi({ label, kursi, onClick }: { label: string; kursi: Simpul; onClick: () => void }) {
  return <button onClick={onClick} aria-label={`${label} pada ${kursi.nama}`} className="lapis min-h-10 rounded-full px-3 text-sm font-semibold text-biru">{label}</button>;
}

function Formulir({ dlg, orang, hari, tutup }: { dlg: Dlg; orang: Orang[]; hari: string; tutup: () => void }) {
  const [hasil, kirim, sibuk] = useActionState<Hasil | null, FormData>(aksiJabatan, null);
  const { aksi, kursi } = dlg, selesai = hasil?.ok && !hasil.pratinjau;
  const [cari, setCari] = useState(''), kata = cari.trim().toLowerCase();
  const pilihan = aksi === 'COPOT' ? kursi.pemangku.map((p) => ({ id: p.orang_id, nama: p.nama ?? 'Pemangku', nik: JENIS_JABATAN[p.jenis] ?? '' })) : orang.filter((o) => `${o.nama} ${o.nik}`.toLowerCase().includes(kata));
  return (
    <Dialog.Root open onOpenChange={(b) => !b && tutup()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-teks/40" />
        <Dialog.Content className="fixed inset-x-3 bottom-3 z-50 max-h-[92dvh] overflow-auto rounded-3xl bg-permukaan p-6 shadow-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[30rem] sm:-translate-x-1/2 sm:-translate-y-1/2">
          <Dialog.Title className="text-xl font-semibold">{JUDUL[aksi]}: {kursi.nama}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-teks-2">Setiap aksi menerbitkan Berita Acara dengan tanggal berlaku dan tanggal dibuat.</Dialog.Description>
          {/* onSubmit, bukan action: React mengosongkan isian setelah action, sehingga pratinjau menghapus pilihan. */}
          <form method="post" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => kirim(f)); }} className="mt-5 grid gap-4">
            <input type="hidden" name="kunci" value={dlg.kunci} /><input type="hidden" name="aksi" value={aksi} /><input type="hidden" name="kursi" value={kursi.id} />
            {aksi !== 'COPOT' && orang.length > 20 && <label className="grid gap-1 text-sm font-medium">Cari nama atau NIK<input type="search" value={cari} onChange={(e) => setCari(e.target.value)} disabled={selesai} className="isian text-base font-normal" /></label>}
            <label className="grid gap-1 text-sm font-medium">Orang{kata && ` (${pilihan.length} cocok)`}
              <select key={kata} name="orang" required defaultValue={pilihan.length === 1 ? pilihan[0]!.id : ''} disabled={selesai} className="isian text-base font-normal">
                <option value="" disabled>Pilih orang</option>
                {pilihan.map((o) => <option key={o.id} value={o.id}>{o.nama} ({o.nik})</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Tanggal berlaku<input type="date" name="mulai" required defaultValue={hari} disabled={selesai} className="isian text-base font-normal" /></label>
            <label className="grid gap-1 text-sm font-medium">Nomor SK (opsional)<input name="sk" maxLength={100} disabled={selesai} className="isian text-base font-normal" /></label>
            <label className="grid gap-1 text-sm font-medium">Catatan<textarea name="catatan" rows={2} maxLength={500} disabled={selesai} className="isian text-base font-normal" /></label>
            <p aria-live="polite" className={hasil ? `rounded-lg p-3 text-sm ${hasil.ok ? 'bg-wadah-hijau text-di-wadah-hijau' : 'bg-permukaan-3 text-galat'}` : 'sr-only'}>{hasil && <><strong>{hasil.ok ? (hasil.pratinjau ? 'Pratinjau: ' : 'Selesai: ') : 'Gagal: '}</strong>{hasil.pesan}</>}</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Dialog.Close className="tombol lapis text-biru">{selesai ? 'Tutup' : 'Batal'}</Dialog.Close>
              {!selesai && <>
                <button name="mode" value="pratinjau" disabled={sibuk} className="tombol lapis border border-garis text-biru">Pratinjau</button>
                <button name="mode" value="jalan" disabled={sibuk} className="tombol lapis gradasi text-white">{sibuk ? 'Memproses…' : JUDUL[aksi]}</button>
              </>}
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

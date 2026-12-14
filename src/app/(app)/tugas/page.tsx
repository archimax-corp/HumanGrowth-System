import type { Metadata } from 'next';
import { konfirmasiBa } from '@/app/aksi';
import { objek } from '@/komponen/objek';
import { denganSesi, konteks } from '@/lib/sesi';
import { JENIS_JABATAN, namaAturan, rapikan, tampil, tanggal } from '@/lib/kata';
import { PutusHak, PutusPulih, PutusUsulan, Setujui } from './setujui';

export const metadata: Metadata = { title: 'Tugas' };
const AKSI: Record<string, string> = { LANTIK: 'Lantik', COPOT: 'Copot', PLT: 'Tunjuk Plt.', PLH: 'Tunjuk Plh.' };

export default async function Halaman() {
  const k = await konteks();
  const d = await denganSesi(async (q) => ({
    usulan: await q<{ id: string; aksi: string; kursi: string; orang: string | null; mulai: string; milik: boolean }>(`
      select u.usulan_id id, u.aksi, k.nama kursi, o.nama orang, u.mulai, u.pengusul = orang_saya() milik from usulan_jabatan u
      join kursi k on k.kursi_id = u.kursi_id left join orang o on o.orang_id = u.orang_id
      where u.disetujui_pada is null and u.dibuat_pada > now() - interval '14 days' order by u.dibuat_pada`),
    jenis: await q<{ id: string; nama: string | null; dari: string; ke: string; berlaku: string; bukti: string; alasan: Record<string, { kategori: string; teks: string }> | null; saya: boolean }>(`
      select u.usulan_id id, o.nama, v.label dari, j.label ke, u.isi ->> 'berlaku' berlaku, u.bukti, u.isi -> 'alasan' alasan, orang_saya() in (u.pengusul, u.orang_id) saya
      from usulan_hubungan u left join orang o on o.orang_id = u.orang_id join jenis_dasar j on j.kode = u.isi ->> 'jenis_dasar'
      left join lateral (select d.label from status_kepegawaian_saya(array[u.orang_id]) s join jenis_dasar d on d.kode = s.jenis_dasar limit 1) v on true
      where u.diputus_pada is null and u.dibuat_pada > now() - interval '14 days' order by u.dibuat_pada`),
    hak: await q<{ id: string; jenis: string; kursi: string; isi: string; pengusul: string; boleh: boolean }>('select * from daftar_usulan_hak()'),
    pulih: await q<{ id: string; nama: string; pengusul: string; alasan: string; boleh: boolean }>('select * from daftar_pulih_mfa()'),
    ba: await q<{ id: string; aksi: string; kursi: string; orang: string | null; berlaku: string; dibuat: string; sk: string | null; fitur: number; dikecualikan: number; sudah: boolean; pihak: boolean }>(`
      select b.berita_acara_id id, b.aksi, k.nama kursi, o.nama orang, b.tanggal_berlaku berlaku, to_char(timezone('Asia/Jakarta', b.dibuat_pada), 'YYYY-MM-DD HH24:MI') dibuat,
        b.nomor_sk sk, jsonb_array_length(b.potret -> 'fitur') fitur,
        case when b.aksi in ('PLT','PLH') then (select count(*)::int from jsonb_array_elements(b.potret -> 'fitur') f where (f ->> 'tidak_untuk_plt')::boolean) else 0 end dikecualikan,
        exists (select 1 from konfirmasi_berita_acara c where c.berita_acara_id = b.berita_acara_id and c.orang_id = orang_saya()) sudah,
        b.orang_id = orang_saya() or b.kursi_id in (select kursi_id from kursi_aktif_saya()) pihak
      from berita_acara b join kursi k on k.kursi_id = b.kursi_id left join orang o on o.orang_id = b.orang_id order by b.dibuat_pada desc limit 50`),
  }));
  const penyetuju = k.fitur.some((f) => f.kode_fitur === 'JABATAN.SETUJUI_KRITIS');
  const atribut = k.fitur.some((f) => f.kode_fitur === 'KEPATUHAN.SETUJUI_ATRIBUT');
  return (
    <div className="mx-auto grid max-w-4xl gap-10">
      <h1 className="text-3xl font-semibold">Tugas</h1>
      <section aria-labelledby="us">
        <h2 id="us" className="text-xl font-semibold">Usulan jabatan kritis</h2>
        <p className="mt-1 text-sm text-teks-2">Kursi berfitur uang atau pengatur hak butuh persetujuan orang kedua. Usulan kedaluwarsa 14 hari.</p>
        <ul className="mt-4 grid gap-3">
          {d.usulan.map((u) => (
            <li key={u.id} className="kartu flex flex-wrap items-center gap-3 p-4" {...objek('usulan', u.id, `${AKSI[u.aksi]} ${u.kursi}`)}>
              <p className="min-w-52 flex-1"><strong>{AKSI[u.aksi]}</strong> {u.orang ?? 'orang di luar jangkauan'} pada {u.kursi}<br /><span className="text-sm text-teks-2">Berlaku {tanggal(u.mulai)}</span></p>
              {penyetuju && !u.milik ? <Setujui id={u.id} label={`Setujui ${AKSI[u.aksi]} ${u.kursi}`} /> : <span className="text-sm text-teks-2">Menunggu orang kedua</span>}
            </li>
          ))}
          {!d.usulan.length && <li className="text-teks-2">Tidak ada usulan menunggu.</li>}
        </ul>
      </section>
      {d.jenis.length > 0 && <section aria-labelledby="gj">
        <h2 id="gj" className="text-xl font-semibold">Usulan ganti jenis hubungan kerja</h2>
        <ul className="mt-4 grid gap-3">
          {d.jenis.map((u) => (
            <li key={u.id} className="kartu flex flex-wrap items-center gap-3 p-4" {...objek('usulan-jenis', u.id, u.nama ?? 'Usulan')}>
              <p className="min-w-52 flex-1"><strong>{u.nama ?? 'Di luar jangkauan'}</strong>: {u.dari ?? 'jenis sekarang'} menjadi {u.ke}<br />
                <span className="text-sm text-teks-2">Berlaku {tanggal(u.berlaku)} · bukti {u.bukti}{Object.entries(u.alasan ?? {}).map(([a, b]) => ` · ${namaAturan(a)}: ${tampil(b.kategori)}, ${b.teks}`)}</span></p>
              {atribut && !u.saya ? <PutusUsulan id={u.id} nama={u.nama ?? ''} /> : <span className="text-sm text-teks-2">Menunggu orang kedua</span>}
            </li>))}
        </ul>
      </section>}
      {d.hak.length > 0 && <section aria-labelledby="hk">
        <h2 id="hk" className="text-xl font-semibold">Usulan hak kursi</h2>
        <ul className="mt-4 grid gap-3">{d.hak.map((u) => (
          <li key={u.id} className="kartu flex flex-wrap items-center gap-3 p-4" {...objek('usulan-hak', u.id, u.kursi)}>
            <p className="min-w-52 flex-1"><strong>{u.kursi}</strong>: {rapikan(u.isi)}<br /><span className="text-sm text-teks-2">Diusulkan {u.pengusul}</span></p>
            {u.boleh ? <PutusHak id={u.id} jenis={u.jenis} nama={u.kursi} /> : <span className="text-sm text-teks-2">Menunggu penyetuju lain</span>}
          </li>))}</ul>
      </section>}
      {d.pulih.length > 0 && <section aria-labelledby="pm">
        <h2 id="pm" className="text-xl font-semibold">Pemulihan MFA</h2>
        <p className="mt-1 text-sm text-teks-2">Pastikan sendiri bahwa orangnya benar sebelum menyetujui. Kedaluwarsa 3 hari.</p>
        <ul className="mt-4 grid gap-3">{d.pulih.map((u) => (
          <li key={u.id} className="kartu flex flex-wrap items-center gap-3 p-4" {...objek('pulih', u.id, u.nama)}>
            <p className="min-w-52 flex-1"><strong>{u.nama}</strong>, diajukan {u.pengusul}<br /><span className="text-sm text-teks-2">{u.alasan}</span></p>
            {u.boleh ? <PutusPulih id={u.id} nama={u.nama} /> : <span className="text-sm text-teks-2">Menunggu orang kedua</span>}
          </li>))}</ul>
      </section>}
      <section aria-labelledby="ba">
        <h2 id="ba" className="text-xl font-semibold">Berita Acara serah terima</h2>
        <ul className="mt-4 grid gap-3">
          {d.ba.map((b) => (
            <li key={b.id} className="kartu flex flex-wrap items-center gap-3 p-4" {...objek('berita', b.id, `Berita Acara ${b.kursi}`)}>
              <p className="min-w-52 flex-1"><strong>{AKSI[b.aksi]}</strong> {b.orang ?? ''} pada {b.kursi}{b.sk && <> · SK {b.sk}</>}<br />
                <span className="text-sm text-teks-2">Berlaku {tanggal(b.berlaku)} · dibuat {tanggal(b.dibuat)} WIB · {b.fitur - b.dikecualikan} fitur diserahterimakan{b.dikecualikan > 0 && `, ${b.dikecualikan} tidak untuk ${JENIS_JABATAN[b.aksi]}`}</span></p>
              {b.sudah ? <span className="text-sm font-medium text-hijau">Sudah dikonfirmasi</span>
                : b.pihak && <form action={konfirmasiBa}><input type="hidden" name="id" value={b.id} /><button className="tombol lapis border border-garis text-biru">Konfirmasi</button></form>}
            </li>
          ))}
          {!d.ba.length && <li className="text-teks-2">Belum ada Berita Acara.</li>}
        </ul>
      </section>
    </div>
  );
}

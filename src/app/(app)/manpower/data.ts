import { redirect } from 'next/navigation';
import type { Kueri } from '@/lib/db';
import type { Batch, Catatan, Pelamar, Permintaan, Program } from '@/lib/mpp';
import { konteks } from '@/lib/sesi';

export async function hakMpp() {
  const k = await konteks(), punya = (f: string) => k.fitur.filter((x) => x.kode_fitur === f);
  const kelola = punya('MPP.KELOLA'), lihat = punya('MPP.LIHAT');
  if (!kelola.length && !lihat.length) redirect('/');
  return { kelola: kelola.length > 0, seluruh: kelola.some((x) => x.cakupan_jenis === 'TENANT'), lihatSeluruh: [...kelola, ...lihat].some((x) => x.cakupan_jenis === 'TENANT') };
}
export const ambilPermintaan = (q: Kueri) => q<Permintaan>(`select p.permintaan_id id, p.tiket, p.asal, p.bulan::text, p.bulan_target::text, p.bulan_selesai::text, p.kelompok, p.kursi_id, p.jabatan, p.tingkat, p.lokasi, p.alasan, p.sumber, p.jumlah, p.status, p.target, p.realisasi_manual, p.catatan, p.diubah_pada::text versi,
  (select u.nama from unit_organisasi_versi u where u.unit_id = p.unit_id and u.dicatat_sampai = 'infinity' order by lower(u.berlaku) desc limit 1) unit from mpp_permintaan p order by p.bulan desc, p.tiket`);
const NAMA_UNIT = (kolom: string) => `(select u.nama from unit_organisasi_versi u where u.unit_id = ${kolom} and u.dicatat_sampai = 'infinity' order by lower(u.berlaku) desc limit 1)`;
export const ambilPelamar = (q: Kueri) => q<Pelamar>(`select o.pelamar_id id, o.diubah_pada::text versi, o.permintaan_id permintaan, p.tiket, p.jabatan, ${NAMA_UNIT('p.unit_id')} unit, o.bulan::text, o.nama, o.hp, o.posisi, o.sumber, o.undangan, o.administrasi, o.wawancara1, o.wawancara2, o.hasil, o.bulan_gabung::text, o.cv, o.catatan
  from mpp_orang o join mpp_permintaan p on p.permintaan_id = o.permintaan_id order by o.bulan desc, o.nama`);
/** Permintaan yang boleh diisi pelamar oleh pengguna ini. */
export const ambilTiket = (q: Kueri) => q<{ v: string; t: string }>(`select p.permintaan_id v, p.jabatan || ' · ' || ${NAMA_UNIT('p.unit_id')} || ' · ' || p.tiket t from mpp_permintaan p where p.unit_id in (select mpp_unit_saya('MPP.KELOLA')) order by p.bulan desc, p.jabatan`);
export const ambilProgram = (q: Kueri) => q<Program>(`select p.program_id id, p.diubah_pada::text versi, p.nama, p.kategori, p.jenis, p.unit_id, ${NAMA_UNIT('p.unit_id')} unit, p.sasaran, p.penyelenggara, p.persetujuan, p.pelaksanaan, p.tanggal_rencana::text, p.tanggal_realisasi::text, p.target_peserta, p.hadir, p.bukti, p.catatan, p.kode_batch
  from mpp_program p order by p.tanggal_rencana desc, p.nama`);
/** Hasil training per batch. Kosong bila hak pengguna tidak mencakup seluruh perusahaan. */
export const ambilBatch = (q: Kueri, id?: string) => q<Batch>(`select b.batch_id id, b.diubah_pada::text versi, b.kode, b.bulan::text, b.nama, b.kloter, b.kategori, b.tanggal, b.penyelenggara, b.lokasi, b.tujuan, b.standar, b.dokumen, b.target::float, b.peserta, b.dinilai, b.lulus,
  (select p.program_id from mpp_program p where p.kode_batch = b.kode order by p.tanggal_rencana limit 1) program from mpp_batch b where $1::uuid is null or b.batch_id = $1 order by b.bulan desc, b.kode desc`, [id ?? null]);
export const ambilUnit = (q: Kueri) => q<{ v: string; t: string }>(`select u.unit_id v, u.nama t from unit_organisasi_versi u join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari where u.dicatat_sampai = 'infinity' and u.unit_id in (select mpp_unit_saya('MPP.KELOLA')) order by u.nama`);
export const ambilCatatan = (q: Kueri, id?: string) => q<Catatan>(`select permintaan_id id, bulan::text, masuk, dipanggil, lolos_admin, lolos_int1, lolos_int2, diterima, bergabung from mpp_pelamar where $1::uuid is null or permintaan_id = $1 order by mpp_pelamar.bulan`, [id ?? null]);
export const ambilKursi = (q: Kueri) => q<{ v: string; t: string }>(`select k.kursi_id v, k.nama || ' · ' || u.nama t from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity'
  join unit_organisasi_versi u on u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari and v.berlaku @> h.hari
  where v.unit_id in (select mpp_unit_saya('MPP.KELOLA')) order by 2`);
export const hariIni = async (q: Kueri) => (await q<{ h: string | null }>('select max(hari)::text h from hari_ini_entitas_saya()'))[0]?.h ?? new Date().toISOString().slice(0, 10);
/** Tahun dari alamat bila sah; kalau tidak, tahun terbaru yang punya data. */
export function pilihTahun(s: unknown, p: { bulan: string }[], hari: string) {
  const ini = Number(hari.slice(0, 4)), ada = [...new Set([...p.map((x) => Number(x.bulan.slice(0, 4))), ini])].sort((a, b) => b - a);
  return { tahun: ada.includes(Number(s)) ? Number(s) : Number(p[0]?.bulan.slice(0, 4) ?? ini), ada };
}

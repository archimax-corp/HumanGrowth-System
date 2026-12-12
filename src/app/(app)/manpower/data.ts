import { redirect } from 'next/navigation';
import type { Kueri } from '@/lib/db';
import type { Catatan, Permintaan } from '@/lib/mpp';
import { konteks } from '@/lib/sesi';

export async function hakMpp() {
  const k = await konteks(), punya = (f: string) => k.fitur.filter((x) => x.kode_fitur === f);
  const kelola = punya('MPP.KELOLA');
  if (!kelola.length && !punya('MPP.LIHAT').length) redirect('/');
  return { kelola: kelola.length > 0, seluruh: kelola.some((x) => x.cakupan_jenis === 'TENANT') };
}
export const ambilPermintaan = (q: Kueri) => q<Permintaan>(`select p.permintaan_id id, p.tiket, p.asal, p.bulan::text, p.bulan_target::text, p.bulan_selesai::text, p.kelompok, p.kursi_id, p.jabatan, p.tingkat, p.lokasi, p.alasan, p.sumber, p.jumlah, p.status, p.target, p.realisasi_manual, p.catatan, p.diubah_pada::text versi,
  (select u.nama from unit_organisasi_versi u where u.unit_id = p.unit_id and u.dicatat_sampai = 'infinity' order by lower(u.berlaku) desc limit 1) unit from mpp_permintaan p order by p.bulan desc, p.tiket`);
export const ambilCatatan = (q: Kueri, id?: string) => q<Catatan>(`select permintaan_id id, bulan::text, masuk, dipanggil, lolos_admin, lolos_int1, lolos_int2, diterima, bergabung from mpp_pelamar where $1::uuid is null or permintaan_id = $1 order by mpp_pelamar.bulan`, [id ?? null]);
export const ambilKursi = (q: Kueri) => q<{ v: string; t: string }>(`select k.kursi_id v, k.nama || ' · ' || u.nama t from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity'
  join unit_organisasi_versi u on u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari and v.berlaku @> h.hari
  where v.unit_id in (select mpp_unit_saya('MPP.KELOLA')) order by 2`);
export const hariIni = async (q: Kueri) => (await q<{ h: string | null }>('select max(hari)::text h from hari_ini_entitas_saya()'))[0]?.h ?? new Date().toISOString().slice(0, 10);
/** Tahun dari alamat bila sah; kalau tidak, tahun terbaru yang punya data. */
export function pilihTahun(s: unknown, p: Permintaan[], hari: string) {
  const ini = Number(hari.slice(0, 4)), ada = [...new Set([...p.map((x) => Number(x.bulan.slice(0, 4))), ini])].sort((a, b) => b - a);
  return { tahun: ada.includes(Number(s)) ? Number(s) : Number(p[0]?.bulan.slice(0, 4) ?? ini), ada };
}

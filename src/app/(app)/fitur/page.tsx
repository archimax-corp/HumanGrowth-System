import type { Metadata } from 'next';
import { objek } from '@/komponen/objek';
import { bedakan, namaFitur, tanggal } from '@/lib/kata';
import { denganSesi, konteks } from '@/lib/sesi';
import { Cabut, UsulHak, type DataHak } from './hak';

export const metadata: Metadata = { title: 'Fitur jabatan' };
const MODE: Record<string, string> = { EKSKLUSIF: 'Hanya kursi ini', BERSAMA: 'Bersama', CADANGAN: 'Cadangan' };

export default async function Halaman() {
  const k = await konteks(), bolehUsul = k.fitur.some((f) => f.kode_fitur === 'FITUR_KURSI.USUL');
  const peran = k.peran.includes('ADMIN_HRD');
  const hak = bolehUsul ? await denganSesi(async (q) => ({
    d: {
      kursi: bedakan(await q<{ v: string; t: string; kode: string }>(`select distinct k.kursi_id v, k.kode, k.nama || coalesce(' · ' || (select u.nama from unit_organisasi_versi u where u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' order by lower(u.berlaku) desc limit 1), '') t from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity' and upper_inf(v.berlaku) where k.kursi_id not in (select kursi_id from kursi_aktif_saya()) order by 3`)),
      fitur: await q<DataHak['fitur'][number]>('select kode, aksi, mode, kelas from pilihan_fitur()'),
      cakupan: await q<{ v: string; t: string }>(`select 'TENANT|' || tenant_id v, 'Seluruh perusahaan' t from tenant union all (select 'ENTITAS|' || entitas_id, nama from perusahaan order by nama) union all
        (select 'UNIT|' || u.unit_id, 'Unit: ' || u.nama || ' dan di bawahnya' from unit_organisasi_versi u join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari where u.dicatat_sampai = 'infinity' order by u.nama)`),
      hari: (await q<{ h: string }>('select max(hari) h from hari_ini_entitas_saya()'))[0]!.h,
    },
    peran: await q<{ kursi: string; nama: string; peran: string }>('select p.kursi_id kursi, k.nama, p.peran from peran_kursi() p join kursi k on k.kursi_id = p.kursi_id order by k.nama, p.peran'),
  })) : null;
  const baris = await denganSesi((q) => q<{ id: string; kursi: string; kode: string; unit: string | null; fitur: string; modul: string; mode: string; cakupan: string; kelas: string; mulai: string }>(`
    select v.versi_id id, k.nama kursi, k.kode, (select u.nama from kursi_versi x join unit_organisasi_versi u on u.unit_id = x.unit_id and u.dicatat_sampai = 'infinity' where x.kursi_id = k.kursi_id and x.dicatat_sampai = 'infinity' order by lower(x.berlaku) desc, lower(u.berlaku) desc limit 1) unit, v.kode_fitur fitur, f.modul, v.mode, f.kelas, lower(v.berlaku) mulai,
      case v.cakupan_jenis when 'TENANT' then 'Seluruh perusahaan' when 'ENTITAS' then (select nama from perusahaan p where p.entitas_id = v.cakupan_id)
        else (select u.nama from unit_organisasi_versi u where u.unit_id = v.cakupan_id and u.dicatat_sampai = 'infinity' order by lower(u.berlaku) desc limit 1) end
        || case when v.subcakupan = '*' then '' else ' · ' || v.subcakupan end cakupan
    from fitur_kursi_versi v join kursi k on k.kursi_id = v.kursi_id join katalog_fitur f on f.kode = v.kode_fitur
    where v.dicatat_sampai = 'infinity' and (upper_inf(v.berlaku) or upper(v.berlaku) > (select max(hari) from hari_ini_entitas_saya()))
    order by k.nama, k.kode, v.kode_fitur`));
  const kursi = Map.groupBy(baris, (b) => b.kode);
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-semibold">Fitur jabatan</h1>
      <p className="mt-1 max-w-prose text-teks-2">Setiap fitur melekat pada kursi, bukan orang. Fitur eksklusif hanya boleh dipegang satu kursi pada satu cakupan.</p>
      {hak && peran && <UsulHak d={hak.d} peran={hak.peran} />}
      <div className="mt-6 grid gap-6">
        {bedakan([...kursi].map(([kode, isi]) => ({ kode, isi, nama: isi[0]!.kursi, unit: isi[0]!.unit ?? '', t: `${isi[0]!.kursi} · ${isi[0]!.unit ?? ''}` }))).map(({ kode, isi, nama, unit, t }) => { return (
          <section key={kode} className="min-w-0" aria-label={t} {...objek('kursi-fitur', undefined, nama)}>
            <h2 className="text-lg font-semibold">{nama} <span className="text-sm font-normal text-teks-2">{unit}{t.endsWith(`(${kode})`) && ` (${kode})`}</span></h2>
            <div className="mt-2 overflow-x-auto rounded-xl border border-garis-tipis" tabIndex={0} role="region" aria-label={`Tabel fitur ${nama}`}>
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="bg-permukaan-2 text-teks-2"><tr>{['Fitur', 'Pemegang', 'Cakupan', 'Sejak', ...(bolehUsul ? ['Aksi'] : [])].map((h) => <th key={h} scope="col" className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
                <tbody>{isi.map((b) => (
                  <tr key={b.id} className="border-t border-garis-tipis" {...objek('fitur', b.fitur, namaFitur(b.fitur))}>
                    <th scope="row" className="px-4 py-3 font-medium">{namaFitur(b.fitur)}</th><td className="px-4 py-3">{MODE[b.mode]}</td><td className="px-4 py-3">{b.cakupan}</td>
                    <td className="px-4 py-3 tabular-nums">{tanggal(b.mulai)}</td>{bolehUsul && <td className="px-2 py-1"><Cabut versi={b.id} label={`${namaFitur(b.fitur)} dari ${nama}`} /></td>}
                  </tr>))}</tbody>
              </table>
            </div>
          </section>
        ); })}
        {!baris.length && <p className="text-teks-2">Belum ada fitur khusus yang diberikan.</p>}
      </div>
    </div>
  );
}

import { templat } from '@/lib/impor';
import { denganSesi, konteks } from '@/lib/sesi';

export const dynamic = 'force-dynamic';
export async function GET() {
  const k = await konteks();
  if (!k.fitur.some((f) => f.kode_fitur === 'IMPOR.JALANKAN')) return new Response('Tidak berwenang', { status: 403 });
  const ref = await denganSesi(async (q) => {
    const satu = async (s: string) => (await q<{ x: string }>(s)).map((r) => r.x);
    return {
      entitas: await satu('select nama x from perusahaan order by 1'),
      jenis: [...(await satu('select label x from jenis_dasar order by urutan')), ...(await satu('select nama x from label_jenis order by 1'))],
      template: await satu('select distinct kode x from template_status_pekerja order by 1'),
      kursi: await satu(`select distinct k.kode x from kursi k join kursi_versi v on v.kursi_id = k.kursi_id and v.dicatat_sampai = 'infinity' where exists (select 1 from hari_ini_entitas_saya() h where v.berlaku @> h.hari) order by 1`),
    };
  });
  return new Response(Buffer.from(templat(ref)), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="templat-impor-karyawan.xlsx"' } });
}

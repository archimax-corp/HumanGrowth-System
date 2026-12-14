import { expect, it } from 'vitest';
import { hitung, NOL, type Permintaan } from '@/lib/mpp';
import { bacaRentang, bulanRentang, pilihanRentang } from '@/lib/rentang';

it('rentang dari alamat, dengan tahun berjalan sebagai pengganti', () => {
  const awal = { dari: '2026-01-01', sampai: '2026-12-31' };
  expect(bacaRentang('2026-05-12', '2026-05-18', '2026-12-14')).toEqual({ dari: '2026-05-12', sampai: '2026-05-18' });
  for (const [d, s] of [[undefined, undefined], ['2026-06-01', '2026-05-01'], ['2026-02-30', '2026-03-01'], ['2026-13-01', '2026-13-02'], [['2026-01-01'], 'x']]) expect(bacaRentang(d, s, '2026-12-14')).toEqual(awal);
});
it('pilihan cepat melewati pergantian tahun', () => {
  const p = Object.fromEntries(pilihanRentang('2027-01-31').map((x) => [x.label, [x.dari, x.sampai]]));
  expect(p['Bulan lalu']).toEqual(['2026-12-01', '2026-12-31']);
  expect(p['3 bulan terakhir']).toEqual(['2026-11-01', '2027-01-31']);
  expect(bulanRentang({ dari: '2026-11-15', sampai: '2027-01-02' })).toEqual(['2026-11-01', '2026-12-01', '2027-01-01']);
});
it('hitung menurut bulan yang tersentuh rentang', () => {
  const p = (id: string, bulan: string) => ({ id, bulan, status: 'DISETUJUI', target: 2, jumlah: 2, realisasi_manual: null, kelompok: 'DEPARTEMEN', unit: 'U', jabatan: 'J' }) as Permintaan;
  const h = hitung([p('a', '2026-11-01'), p('b', '2027-01-01'), p('c', '2026-10-01')], [{ ...NOL, id: 'a', bulan: '2026-12-01', masuk: 3, diterima: 1, bergabung: 1 }], bulanRentang({ dari: '2026-11-20', sampai: '2027-01-05' }));
  expect([h.total.target, h.total.realisasi]).toEqual([4, 1]);
  expect(h.bulan.map((b) => [b.label, b.target, b.realisasi])).toEqual([['November', 2, 0], ['Desember', 0, 1], ['Januari', 2, 0]]);
});

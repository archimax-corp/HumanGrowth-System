import { describe, expect, it } from 'vitest';
import { saringUrut, type AturanDaftar } from '../src/lib/saring';

type B = { n: string; u: string | null; x: number | null };
const D: B[] = [{ n: 'Unit 10', u: 'Toko', x: 5 }, { n: 'Unit 2', u: null, x: null }, { n: 'Anggur Merah', u: 'Toko', x: 9 }];
const A: AturanDaftar<B> = { teks: (b) => [b.n, b.u], saring: [{ label: 'Unit', nilai: (b) => b.u }], urut: [{ label: 'Nama', nilai: (b) => b.n }, { label: 'Angka turun', nilai: (b) => b.x, arah: -1 }, { label: 'Angka naik', nilai: (b) => b.x }] };
const nama = (...a: [string, string[], number]) => saringUrut(D, A, ...a).map((b) => b.n);
describe('cari, saring, dan urutkan', () => {
  it('kata boleh terbalik dan tidak membedakan huruf besar', () => { expect(nama('toko  MERAH', [], 0)).toEqual(['Anggur Merah']); expect(nama('null', [], 0)).toEqual([]); });
  it('angka dalam nama diurutkan sebagai angka; yang kosong selalu terakhir', () => {
    expect(nama('', [], 0)).toEqual(['Anggur Merah', 'Unit 2', 'Unit 10']);
    expect(nama('', [], 1)).toEqual(['Anggur Merah', 'Unit 10', 'Unit 2']);
    expect(nama('', [], 2)).toEqual(['Unit 10', 'Anggur Merah', 'Unit 2']);
  });
  it('saringan kosong berarti semua; daftar asal tidak berubah', () => { expect(nama('', ['Toko'], 0)).toEqual(['Anggur Merah', 'Unit 10']); expect(nama('', [''], 0)).toHaveLength(3); expect(D[0]!.n).toBe('Unit 10'); });
});

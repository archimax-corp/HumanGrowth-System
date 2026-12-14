import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ATURAN, FITUR, kata, MODUL, namaFitur, rapikan, tampil, tanggal } from '../src/lib/kata';

const sql = fs.globSync('supabase/migrations/*.sql').map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const blok = (tabel: string) => [...sql.matchAll(new RegExp(`insert into ${tabel} \\([^;]*;`, 'g'))].map((m) => m[0]).join('\n');

it('setiap fitur, modul, dan aturan di migrasi punya nama untuk layar', () => {
  const fitur = new Set([...sql.matchAll(/^\('([A-Z0-9_]+\.[A-Z0-9_]+)'/gm)].map((m) => m[1]!));
  const modul = [...blok('katalog_modul').matchAll(/\('([A-Z_]+)',/g)].map((m) => m[1]!), aturan = [...blok('aturan').matchAll(/^\s*\('([A-Z0-9_]+)',/gm)].map((m) => m[1]!);
  expect([fitur.size > 100, modul.length > 20, aturan.length > 15]).toEqual([true, true, true]);
  expect([...[...fitur].filter((k) => !FITUR[k]), ...modul.filter((k) => !MODUL[k]), ...aturan.filter((k) => !ATURAN[k])]).toEqual([]);
});
it('kode menjadi tulisan biasa', () => {
  expect(namaFitur('BARU.SEKALI_INI')).toBe('Baru sekali ini');
  expect([kata('MASA_PERCOBAAN'), kata('PROSES_PHK'), kata('Kontrak vendor')]).toEqual(['Masa percobaan', 'Proses PHK', 'Kontrak vendor']);
  expect([tanggal('2026-12-14'), tanggal('2026-12-14 10:30'), tampil('2027-01-01')]).toEqual(['14 Desember 2026', '14 Desember 2026 10:30', '1 Januari 2027']);
  expect(rapikan('Beri fitur GAJI.SETUJUI_RUN (eksklusif, cakupan tenant)')).toBe('Beri fitur "Setujui penggajian" (hanya jabatan ini, seluruh perusahaan)');
  expect(rapikan('Cabut peran ADMIN_HRD')).toBe('Cabut peran "Admin HRD"');
});

import { strToU8, zipSync } from 'fflate';
import { readSheet } from 'read-excel-file/node';
import { kata } from './kata';
import { GalatIsian, JENIS, periksa, type JenisSensitif } from './sensitif';

// Vercel menolak kiriman di atas 4,5 MB; .xlsx sudah terkompresi. 10.000 baris tetap muat.
export const BATAS_BERKAS = 4 * 1024 * 1024, BATAS_BARIS = 10_000;
const BATAS_ISI = 150 * 1024 * 1024, PENANDA = 'HR-IMPOR-KARYAWAN-1';

type Tipe = 'teks' | 'tanggal' | 'bulat' | 'ya' | 'pilihan' | 'sensitif';
type Kolom = { judul: string; tipe: Tipe; tujuan: 'baris' | 'paket' | 'profil' | 'sensitif'; kunci: string; wajib?: boolean; maks?: number; daftar?: 'entitas' | 'jenis' | 'template' | 'kursi'; pilihan?: string[] };
const k = (judul: string, tujuan: Kolom['tujuan'], kunci: string, tipe: Tipe = 'teks', lain: Partial<Kolom> = {}): Kolom => ({ judul, tujuan, kunci, tipe, ...lain });
export const KOLOM: Kolom[] = [
  k('NIK Karyawan', 'baris', 'nik', 'teks', { wajib: true, maks: 50 }), k('Nama', 'baris', 'nama', 'teks', { wajib: true, maks: 200 }),
  k('Perusahaan', 'baris', 'entitas', 'teks', { wajib: true, daftar: 'entitas' }), k('Jenis Hubungan Kerja', 'baris', 'jenis', 'teks', { daftar: 'jenis' }),
  k('Kode Template', 'baris', 'template', 'teks', { daftar: 'template' }), k('Mulai Bekerja', 'baris', 'mulai', 'tanggal', { wajib: true }),
  k('Status', 'baris', 'status', 'pilihan', { pilihan: ['CALON', 'MASA_PERCOBAAN', 'AKTIF'] }),
  k('Kode Kursi', 'baris', 'kursi', 'teks', { daftar: 'kursi' }), k('Mulai Jabatan', 'baris', 'mulai_jabatan', 'tanggal'),
  k('Durasi (bulan)', 'paket', 'durasi_bulan', 'bulat'), k('Tanggal Selesai', 'paket', 'tanggal_selesai', 'tanggal'), k('Perpanjangan Ke', 'paket', 'perpanjangan_ke', 'bulat'),
  k('Pola Kerja', 'paket', 'pola_kerja', 'pilihan', { pilihan: ['PENUH_WAKTU', 'PARUH_WAKTU', 'SHIFT', 'REMOTE', 'HYBRID'] }),
  k('Jenis Kelamin', 'profil', 'jenis_kelamin', 'pilihan', { pilihan: ['L', 'P'] }), k('Tanggal Lahir', 'profil', 'tanggal_lahir', 'tanggal'), k('TKA', 'profil', 'tka', 'ya'),
  k('Surel Kerja', 'profil', 'email_kerja', 'teks', { maks: 200 }), k('Telepon Kerja', 'profil', 'telepon_kerja', 'teks', { maks: 50 }),
  k('Surel Pribadi', 'profil', 'email_pribadi', 'teks', { maks: 200 }), k('Telepon Pribadi', 'profil', 'telepon_pribadi', 'teks', { maks: 50 }), k('Alamat', 'profil', 'alamat', 'teks', { maks: 300 }),
  ...(Object.keys(JENIS) as JenisSensitif[]).filter((j) => j !== 'GOLONGAN_DARAH' && j !== 'DATA_ASAL').map((j) => k(JENIS[j].label, 'sensitif', j, 'sensitif')),
];

export type Galat = { baris: number; nik: string | null; pesan: string };
export type BarisImpor = { baris: number; nik: string; nama: string; entitas: string; jenis?: string; template?: string; mulai: string; status?: string; kursi?: string; mulai_jabatan?: string; paket: Record<string, unknown>; profil: Record<string, unknown>; sensitif: { jenis: JenisSensitif; nilai: string }[] };

/** Menolak bom zip sebelum dibongkar: jumlah ukuran menurut direktori pusat, tanpa zip64. */
export function periksaZip(b: Buffer) {
  const gagal = () => { throw new GalatIsian('Berkas bukan Excel (.xlsx) yang sah.'); };
  if (b.length > BATAS_BERKAS) throw new GalatIsian('Berkas lebih dari 4 MB.');
  let e = b.length - 22;
  while (e >= 0 && e > b.length - 65_558 && b.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0 || e + 22 > b.length || b.readUInt32LE(e) !== 0x06054b50) gagal();
  const n = b.readUInt16LE(e + 10);
  let p = b.readUInt32LE(e + 16), total = 0;
  if (n > 200) gagal();
  for (let i = 0; i < n; i++) {
    if (p + 46 > b.length || b.readUInt32LE(p) !== 0x02014b50) gagal();
    const padat = b.readUInt32LE(p + 20), isi = b.readUInt32LE(p + 24);
    if (isi === 0xffffffff || padat === 0xffffffff) gagal();
    total += isi;
    p += 46 + b.readUInt16LE(p + 28) + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  if (total > BATAS_ISI) throw new GalatIsian('Isi berkas terlalu besar.');
}

const TGL = /^(\d{4})-(\d{2})-(\d{2})$/;
function tanggal(v: unknown): string | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  let s = String(v).trim();
  const id = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(s); // 31/12/2026 = hari/bulan/tahun
  if (id) s = `${id[3]}-${id[2]!.padStart(2, '0')}-${id[1]!.padStart(2, '0')}`;
  const m = TGL.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  return d.toISOString().slice(0, 10) === s && +m[1]! >= 1900 && +m[1]! <= 2200 ? s : null;
}

export async function baca(b: Buffer): Promise<{ baris: BarisImpor[]; galat: Galat[] }> {
  periksaZip(b);
  let isi: unknown[][], kode: unknown[][];
  try {
    isi = (await readSheet(b, 'Karyawan')) as unknown[][];
    kode = (await readSheet(b, 'Kode')) as unknown[][];
  } catch { throw new GalatIsian('Berkas tidak bisa dibaca. Pakai templat terbaru dari aplikasi.'); }
  if (kode[0]?.[0] !== PENANDA) throw new GalatIsian('Versi templat tidak cocok. Unduh templat terbaru.');
  const judul = (isi[0] ?? []).map((x) => String(x ?? '').replace(/ \*$/, ''));
  if (judul.length !== KOLOM.length || KOLOM.some((c, i) => judul[i] !== c.judul)) throw new GalatIsian('Judul kolom berubah. Unduh templat terbaru.');
  const baris: BarisImpor[] = [], galat: Galat[] = [];
  isi.slice(1).forEach((r, i) => {
    if (r.every((v) => v === null || v === undefined || String(v).trim() === '')) return;
    const no = i + 2, salah: string[] = [], o: BarisImpor = { baris: no, nik: '', nama: '', entitas: '', mulai: '', paket: {}, profil: {}, sensitif: [] };
    KOLOM.forEach((c, j) => {
      const v = r[j];
      if (v === null || v === undefined || String(v).trim() === '') { if (c.wajib) salah.push(`${c.judul} wajib diisi`); return; }
      let x: unknown = typeof v === 'string' ? v.normalize('NFC').trim() : v;
      if (c.tipe === 'tanggal') { x = tanggal(v); if (!x) { salah.push(`${c.judul} bukan tanggal yang sah (contoh 31/12/2026)`); return; } }
      else if (c.tipe === 'bulat') { x = Number(x); if (!Number.isInteger(x)) { salah.push(`${c.judul} harus bilangan bulat`); return; } }
      else if (c.tipe === 'ya') { const s = String(x).toLowerCase(); if (!['ya', 'tidak', 'true', 'false'].includes(s)) { salah.push(`${c.judul} diisi Ya atau Tidak`); return; } x = s === 'ya' || s === 'true'; }
      else if (c.tipe === 'pilihan') { x = String(x).toUpperCase().replaceAll(' ', '_'); if (!c.pilihan!.includes(x as string)) { salah.push(`${c.judul} tidak dikenal`); return; } }
      else if (c.tipe === 'sensitif') {
        // Excel membulatkan angka di atas 15 digit, jadi NIK bertipe angka sudah rusak.
        if (typeof v === 'number' && String(v).length > 15) { salah.push(`${c.judul} tersimpan sebagai angka; ketik ulang sebagai teks`); return; }
        try { o.sensitif.push({ jenis: c.kunci as JenisSensitif, nilai: periksa(c.kunci as JenisSensitif, String(x)) }); } catch (e) { salah.push((e as Error).message.replace(/\.$/, '')); }
        return;
      } else {
        if (x instanceof Date) { salah.push(`${c.judul} harus teks`); return; }
        x = String(x);
        if (c.maks && (x as string).length > c.maks) { salah.push(`${c.judul} lebih dari ${c.maks} karakter`); return; }
      }
      if (c.tujuan === 'baris') (o as unknown as Record<string, unknown>)[c.kunci] = x; else (o[c.tujuan] as Record<string, unknown>)[c.kunci] = x;
    });
    if (salah.length) galat.push({ baris: no, nik: o.nik || null, pesan: salah.join('; ') });
    else baris.push(o);
  });
  if (!baris.length && !galat.length) throw new GalatIsian('Belum ada baris yang diisi.');
  if (baris.length + galat.length > BATAS_BARIS) throw new GalatIsian(`Maksimal ${BATAS_BARIS.toLocaleString('id-ID')} baris sekali impor.`);
  return { baris, galat };
}

// ---------- Templat ----------
const xml = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, '').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
const huruf = (i: number): string => (i < 26 ? '' : huruf(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));
const sel = (r: number, c: number, v: string, gaya = 0) => `<c r="${huruf(c)}${r}" t="inlineStr"${gaya ? ` s="${gaya}"` : ''}><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
export type Rujukan = { entitas: string[]; jenis: string[]; template: string[]; kursi: string[] };
export function templat(ref: Rujukan, isi: string[][] = []): Uint8Array {
  const daftar: [string, string[]][] = [[PENANDA, ['Jangan diubah']], ['Perusahaan', ref.entitas], ['Jenis', ref.jenis], ['Template', ref.template], ['Kursi', ref.kursi]];
  const kolomKode = { entitas: 1, jenis: 2, template: 3, kursi: 4 } as const;
  const tinggi = Math.max(...daftar.map(([, x]) => x.length));
  const kode = Array.from({ length: tinggi + 1 }, (_, r) => `<row r="${r + 1}">${daftar.map(([j, x], c) => (r === 0 ? sel(1, c, j, 1) : x[r - 1] !== undefined ? sel(r + 1, c, x[r - 1]!) : '')).join('')}</row>`).join('');
  const validasi = KOLOM.map((c, i) => {
    const rumus = c.pilihan ? `"${c.pilihan.map(kata).join(',')}"` : c.tipe === 'ya' ? '"Ya,Tidak"' : c.daftar && ref[c.daftar].length ? `Kode!$${huruf(kolomKode[c.daftar])}$2:$${huruf(kolomKode[c.daftar])}$${ref[c.daftar].length + 1}` : '';
    return rumus && `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${huruf(i)}2:${huruf(i)}${BATAS_BARIS + 1}"><formula1>${xml(rumus)}</formula1></dataValidation>`;
  }).filter(Boolean);
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', kepala = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const s1 = `${kepala}<worksheet ${ns}><sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="1" topLeftCell="C2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${KOLOM.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="22" style="2" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${KOLOM.map((c, i) => sel(1, i, c.judul + (c.wajib ? ' *' : ''), 1)).join('')}</row>${isi.map((r, n) => `<row r="${n + 2}">${r.map((v, i) => (v ? sel(n + 2, i, v, 2) : '')).join('')}</row>`).join('')}</sheetData><sheetProtection sheet="1" objects="1" scenarios="1" formatColumns="0" formatRows="0" insertRows="0" deleteRows="0" sort="0"/><dataValidations count="${validasi.length}">${validasi.join('')}</dataValidations></worksheet>`;
  const s2 = `${kepala}<worksheet ${ns}><cols><col min="1" max="5" width="34" customWidth="1"/></cols><sheetData>${kode}</sheetData><sheetProtection sheet="1" objects="1" scenarios="1"/></worksheet>`;
  const gaya = `${kepala}<styleSheet ${ns}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B7A5E"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyProtection="1"><protection locked="0"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  const f: Record<string, string> = {
    '[Content_Types].xml': `${kepala}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1, 2].map((n) => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${kepala}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${kepala}<workbook ${ns} xmlns:r="${R}"><sheets><sheet name="Karyawan" sheetId="1" r:id="rId1"/><sheet name="Kode" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${kepala}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': gaya, 'xl/worksheets/sheet1.xml': s1, 'xl/worksheets/sheet2.xml': s2,
  };
  return zipSync(Object.fromEntries(Object.entries(f).map(([n, s]) => [n, strToU8(s)])));
}

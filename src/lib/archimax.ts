import { gunzipSync } from 'node:zlib';
import { namaKolom } from './kata';
import { GalatIsian } from './sensitif';
import type { JenisSensitif } from './samar';

/** Cadangan karyawan Archimax: {sumber, tabel:"employees", diekspor_pada, jumlah, kolom[], baris[]}. Nama divisi, cabang, dan PT tidak ada di berkas, hanya UUID. */
export const BATAS_JSON = 5 * 1024 * 1024;
/** Browser mengirim JSON dalam gzip: hosting seperti Vercel menolak kiriman di atas 4,5 MB. Berkas polos tetap diterima. */
export function bongkar(b: Buffer): Buffer {
  if (b[0] !== 0x1f || b[1] !== 0x8b) return b;
  try { return gunzipSync(b, { maxOutputLength: BATAS_JSON }); } catch (e) { throw new GalatIsian((e as { code?: string }).code === 'ERR_BUFFER_TOO_LARGE' ? 'Berkas lebih dari 5 MB.' : 'Berkas rusak. Pilih ulang berkasnya.'); }
}
type Mentah = Record<string, unknown>;
export type Kelompok = 'KONTRAK' | 'TETAP' | 'DIREKSI';
export type Orang = {
  baris: number; id: string; nik: string; nama: string; jabatan: string; divisi: string; atasan: string | null; mulai: string; kontrakSampai: string | null; aktif: boolean; percobaan: boolean; kelompok: Kelompok;
  bpjsTk: boolean; bpjsKes: boolean; profil: Record<string, string | number | boolean>; sensitif: { jenis: JenisSensitif; nilai: string }[]; foto: string | null;
};
export type Berkas = { sumber: string; diekspor: string; orang: Orang[]; galat: { baris: number; nik: string | null; pesan: string }[]; catatan: string[] };

const DIKENAL = new Set(['id', 'agama', 'email', 'phone', 'user_id', 'foto_url', 'username', 'branch_id', 'full_name', 'hire_date', 'alamat_ktp', 'birth_date', 'company_id', 'created_at', 'updated_at', 'division_id', 'inactive_at', 'jumlah_anak', 'pph21_aktif', 'resign_date', 'google_email', 'is_superuser', 'tempat_lahir', 'akun_nonaktif', 'bpjs_tk_aktif', 'employee_code', 'jenis_kelamin', 'jenis_kontrak', 'golongan_darah', 'golongan_grade', 'nama_institusi', 'nama_panggilan', 'position_title', 'alamat_domisili', 'employment_type', 'inactive_reason', 'kewarganegaraan', 'pengalaman_kerja', 'employment_status', 'kontak_darurat_hp', 'status_perkawinan', 'jumlah_istri_suami', 'kontak_darurat_nama', 'masa_kontrak_sampai', 'pendidikan_terakhir', 'public_profile_slug', 'bpjs_kesehatan_aktif', 'delegasi_kelola_akun', 'direct_supervisor_id', 'fingerprint_device_id', 'previous_employee_code', 'is_hidden_system_account', 'direct_supervisor_division_id', 'direct_supervisor_position_id']);
const teks = (v: unknown, maks = 500): string | null => { const s = typeof v === 'string' ? v.normalize('NFC').trim() : typeof v === 'number' ? String(v) : ''; return s && s !== '-' && s.toLowerCase() !== 'tidak tahu' ? s.slice(0, maks) : null; };
const tgl = (v: unknown): string | null => { const s = typeof v === 'string' ? v.slice(0, 10) : ''; if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const d = new Date(s + 'T00:00:00Z'); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null; };
const KAWIN: Record<string, string> = { 'belum menikah': 'BELUM_MENIKAH', lajang: 'BELUM_MENIKAH', menikah: 'MENIKAH', kawin: 'MENIKAH', cerai: 'CERAI_HIDUP', 'cerai hidup': 'CERAI_HIDUP', 'cerai mati': 'CERAI_MATI', duda: 'CERAI_HIDUP', janda: 'CERAI_HIDUP' };

export function bacaArchimax(b: Buffer, hariIni: string): Berkas {
  if (b.length > BATAS_JSON) throw new GalatIsian('Berkas lebih dari 5 MB.');
  let d: Mentah;
  try { d = JSON.parse(b.toString('utf8').replace(/^﻿/, '')) as Mentah; } catch { throw new GalatIsian('Berkas bukan JSON yang sah.'); }
  if (!d || typeof d !== 'object' || d.tabel !== 'employees' || !Array.isArray(d.baris)) throw new GalatIsian('Bukan cadangan karyawan Archimax (tabel "employees" tidak ditemukan).');
  const baris = d.baris as Mentah[], sumber = (teks(d.sumber, 60) ?? 'archimax').toLowerCase();
  if (!baris.length) throw new GalatIsian('Berkas tidak berisi karyawan.');
  if (baris.length > 10_000) throw new GalatIsian('Maksimal 10.000 karyawan sekali impor.');
  if (typeof d.jumlah === 'number' && d.jumlah !== baris.length) throw new GalatIsian(`Berkas terpotong: tertulis ${d.jumlah} karyawan, isinya ${baris.length}.`);
  const orang: Orang[] = [], galat: Berkas['galat'] = [], catatan: string[] = [], asing = new Set<string>(), lihatId = new Set<string>(), lihatNik = new Set<string>();
  let nonaktif = 0, janSatu = 0, darurat = 0;
  baris.forEach((r, i) => {
    const no = i + 1;
    if (!r || typeof r !== 'object') { galat.push({ baris: no, nik: null, pesan: 'bukan data karyawan' }); return; }
    for (const k of Object.keys(r)) if (!DIKENAL.has(k)) asing.add(k);
    const salah: string[] = [], id = teks(r.id, 100), nik = teks(r.employee_code, 50) ?? teks(r.username, 50), nama = teks(r.full_name, 200), jabatan = teks(r.position_title, 200), divisi = teks(r.division_id, 100), mulai = tgl(r.hire_date);
    if (!id) salah.push('nomor data kosong'); else if (lihatId.has(id)) salah.push('nomor data ganda'); else lihatId.add(id);
    if (!nik) salah.push('NIK karyawan kosong'); else if (lihatNik.has(nik.toLowerCase())) salah.push('NIK karyawan ganda'); else lihatNik.add(nik.toLowerCase());
    if (!nama) salah.push('nama kosong');
    if (!mulai) salah.push('tanggal mulai bekerja tidak sah');
    if (r.birth_date && !tgl(r.birth_date)) salah.push('tanggal lahir tidak sah');
    if (r.masa_kontrak_sampai && !tgl(r.masa_kontrak_sampai)) salah.push('tanggal akhir kontrak tidak sah');
    else if (mulai && r.masa_kontrak_sampai && tgl(r.masa_kontrak_sampai)! < mulai) salah.push('kontrak berakhir sebelum mulai bekerja');
    if (salah.length) { galat.push({ baris: no, nik, pesan: salah.join('; ') }); return; }
    const status = (teks(r.employment_status) ?? 'active').toLowerCase(), aktif = ['active', 'aktif', 'probation', 'percobaan'].includes(status) && !r.inactive_at && !r.resign_date;
    if (!aktif) nonaktif++;
    let dNama = teks(r.kontak_darurat_nama, 200), dHp = teks(r.kontak_darurat_hp, 50);
    if (dNama && /^[\d+\-() ]{8,}$/.test(dNama) && !dHp) { dHp = dNama; dNama = null; darurat++; } // nomor terketik di kolom nama
    const lahir = tgl(r.birth_date), kel = (teks(r.jenis_kelamin) ?? '').toLowerCase(), negara = teks(r.kewarganegaraan, 100), kawin = teks(r.status_perkawinan);
    if (lahir?.endsWith('-01-01')) janSatu++;
    const profil: Record<string, string | number | boolean> = {}, isi = (k: string, v: string | number | boolean | null) => { if (v !== null) profil[k] = v; };
    isi('nama_panggilan', teks(r.nama_panggilan, 100)); isi('tempat_lahir', teks(r.tempat_lahir, 100)); isi('tanggal_lahir', lahir);
    isi('jenis_kelamin', /^(laki|pria|l$|male)/.test(kel) ? 'L' : /^(perempuan|wanita|p$|female)/.test(kel) ? 'P' : null);
    isi('kewarganegaraan', negara); if (negara) isi('tka', !/^(indonesia|wni|id)$/i.test(negara));
    isi('status_perkawinan', kawin ? (KAWIN[kawin.toLowerCase()] ?? null) : null);
    for (const [a, k, m] of [['jumlah_anak', 'jumlah_anak', 30], ['jumlah_istri_suami', 'jumlah_pasangan', 4]] as const) { const v = r[a]; isi(k, typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= m ? v : null); }
    isi('alamat', teks(r.alamat_ktp)); isi('alamat_domisili', teks(r.alamat_domisili)); isi('pendidikan_terakhir', teks(r.pendidikan_terakhir, 200)); isi('nama_institusi', teks(r.nama_institusi, 200)); isi('pengalaman_kerja', teks(r.pengalaman_kerja, 2000));
    isi('golongan', teks(r.golongan_grade, 100)); isi('kontak_darurat_nama', dNama); isi('kontak_darurat_hp', dHp); isi('nik_lama', teks(r.previous_employee_code, 100)); isi('id_mesin_absen', teks(r.fingerprint_device_id, 100));
    const surel = teks(r.email, 200), g = teks(r.google_email, 200);
    isi('email_kerja', surel ?? g); if (surel && g && surel.toLowerCase() !== g.toLowerCase()) isi('email_pribadi', g);
    isi('telepon_pribadi', teks(r.phone, 50));
    const sensitif: Orang['sensitif'] = [], agama = teks(r.agama, 100), darah = teks(r.golongan_darah, 20);
    if (agama) sensitif.push({ jenis: 'AGAMA', nilai: agama });
    if (darah) sensitif.push({ jenis: 'GOLONGAN_DARAH', nilai: darah });
    sensitif.push({ jenis: 'DATA_ASAL', nilai: JSON.stringify(r) });
    const foto = teks(r.foto_url, 500), sampai = tgl(r.masa_kontrak_sampai);
    orang.push({
      baris: no, id: id!, nik: nik!, nama: nama!, jabatan: jabatan ?? 'Tanpa jabatan', divisi: divisi ?? 'tanpa-divisi', atasan: teks(r.direct_supervisor_id, 100), mulai: mulai!, kontrakSampai: sampai, aktif, percobaan: ['probation', 'percobaan'].includes(status),
      kelompok: /^(presiden |wakil )?(direktur|direktris|komisaris|president director|commissioner)/i.test(jabatan ?? '') ? 'DIREKSI' : sampai ? 'KONTRAK' : 'TETAP',
      bpjsTk: r.bpjs_tk_aktif !== false, bpjsKes: r.bpjs_kesehatan_aktif !== false, profil, sensitif, foto: foto && /^https:\/\//.test(foto) ? foto : null,
    });
  });
  const ada = new Set(orang.map((o) => o.id)), putus = orang.filter((o) => o.atasan && !ada.has(o.atasan)).length, habis = orang.filter((o) => o.aktif && o.kontrakSampai && o.kontrakSampai < hariIni).length;
  if (asing.size) catatan.push(`Kolom yang belum dikenal tetap disimpan di data asal: ${[...asing].slice(0, 12).map(namaKolom).join(', ')}.`);
  if (nonaktif) catatan.push(`${nonaktif} karyawan nonaktif: datanya masuk, tanpa hubungan kerja aktif dan tanpa jabatan.`);
  if (putus) catatan.push(`${putus} karyawan punya atasan yang tidak ada di berkas; kursinya dibuat tanpa atasan.`);
  if (habis) catatan.push(`${habis} karyawan aktif dengan kontrak yang sudah lewat tanggalnya.`);
  const panjang = orang.filter((o) => o.aktif && o.kontrakSampai && Number(o.kontrakSampai.slice(0, 4)) * 12 + Number(o.kontrakSampai.slice(5, 7)) - Number(o.mulai.slice(0, 4)) * 12 - Number(o.mulai.slice(5, 7)) > 60).length;
  if (panjang) catatan.push(`${panjang} kontrak lebih dari 5 tahun, dihitung dari tanggal masuk sampai akhir kontrak. Mungkin gabungan beberapa perpanjangan; periksa jenis hubungan kerjanya.`);
  if (janSatu > 1) catatan.push(`${janSatu} karyawan bertanggal lahir 1 Januari. Mungkin isian bawaan; periksa.`);
  if (darurat) catatan.push(`${darurat} kontak darurat berisi nomor di kolom nama; dipindah ke kolom nomor.`);
  return { sumber, diekspor: teks(d.diekspor_pada, 40) ?? '', orang, galat, catatan };
}

export type Divisi = { id: string; saran: string; jumlah: number; jabatan: string[] };
/** Saran nama divisi dari jabatan kepalanya; pengguna tetap memastikan. */
export function daftarDivisi(orang: Orang[]): Divisi[] {
  const hasil = [...Map.groupBy(orang, (o) => o.divisi)].map(([id, isi]) => {
    const jabatan = [...new Set(isi.map((o) => o.jabatan))].sort((a, b) => a.localeCompare(b, 'id')), kepala = jabatan.map((j) => /^(?:hod|head of|kepala|manager|manajer|spv|supervisor)\s+(.+)$/i.exec(j)?.[1]).find(Boolean);
    const kata = [...Map.groupBy(jabatan.map((j) => j.replace(/\s*\d+$/, '')), (j) => j)].sort((a, b) => b[1].length - a[1].length)[0]?.[0];
    return { id, saran: id === 'tanpa-divisi' ? 'Tanpa divisi' : isi.some((o) => o.kelompok === 'DIREKSI') ? 'Direksi' : (kepala ?? kata ?? 'Divisi'), jumlah: isi.length, jabatan };
  });
  const dipakai = new Map<string, number>();
  for (const h of hasil) { const n = (dipakai.get(h.saran.toLowerCase()) ?? 0) + 1; dipakai.set(h.saran.toLowerCase(), n); if (n > 1) h.saran += ` ${n}`; }
  return hasil.sort((a, b) => b.jumlah - a.jumlah);
}

export type Kursi = { kunci: string; kode: string; nama: string; divisi: string; atasan: string | null; orang: string[] };
/**
 * Kursi = jabatan + divisi + atasan yang sama; beberapa orang di satu kelompok = kursi berkuota.
 * Urutannya atasan dulu. `punyaKursi` = orang yang sudah memangku kursi di aplikasi: kursi itu dipakai sebagai simpul, tidak dibuat baru.
 */
export function susunKursi(orang: Orang[], punyaKursi: Set<string>, kodeDipakai: Set<string>): Kursi[] {
  const aktif = orang.filter((o) => o.aktif), ada = new Map(aktif.map((o) => [o.id, o])), kursi = new Map<string, Kursi>(), kode = new Set([...kodeDipakai].map((k) => k.toUpperCase()));
  for (const o of aktif) {
    if (punyaKursi.has(o.id)) continue;
    const atasan = o.atasan && ada.has(o.atasan) ? o.atasan : null, kunci = JSON.stringify([o.divisi, o.jabatan.toLowerCase(), atasan]);
    const k = kursi.get(kunci);
    if (k) { k.orang.push(o.id); continue; }
    const dasar = (o.jabatan.normalize('NFKD').replace(/[^\w\s-]/g, ' ').trim().replace(/[\s_-]+/g, '-').toUpperCase() || 'KURSI').slice(0, 30);
    let calon = dasar; for (let n = 2; kode.has(calon); n++) calon = `${dasar}-${n}`;
    kode.add(calon);
    kursi.set(kunci, { kunci, kode: calon, nama: o.jabatan, divisi: o.divisi, atasan, orang: [o.id] });
  }
  const milik = new Map([...kursi.values()].flatMap((k) => k.orang.map((o) => [o, k] as const))), urut: Kursi[] = [], keadaan = new Map<string, 1 | 2>();
  const kunjungi = (k: Kursi) => {
    if (keadaan.get(k.kunci) === 2) return;
    if (keadaan.get(k.kunci) === 1) throw new GalatIsian(`Garis atasan melingkar di jabatan "${k.nama}". Perbaiki di Archimax lalu ekspor ulang.`);
    keadaan.set(k.kunci, 1);
    const a = k.atasan ? milik.get(k.atasan) : undefined;
    if (a) kunjungi(a);
    keadaan.set(k.kunci, 2); urut.push(k);
  };
  for (const k of kursi.values()) kunjungi(k);
  return urut;
}

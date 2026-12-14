import { describe, expect, it } from 'vitest';
import { bacaBerkas, capaianProgram, hitung, progres, type Catatan, type Permintaan } from '../src/lib/mpp';

// Data rekaan; tata letak mengikuti berkas Manpower Plan Fulfillment.
const MASTER = ['No.', 'Nomor Tiket Permintaan (Auto Acak)', 'Bulan Masuk Permintaan (Berita Acara)', 'Bulan Target Pemenuhan', 'Bulan Selesai / Terakhir Join', 'Nama Departemen / Bisnis Unit', 'Kode Unit', 'Kelompok HOD / HBU', 'Bidang Usaha', 'Nama Jabatan yang Dibutuhkan', 'Tingkat Jabatan', 'Lokasi Kerja / Cabang', 'Alasan Kebutuhan Karyawan', 'Jumlah Permintaan MPP', 'Status Persetujuan Pengajuan', 'Jumlah Target MPP', 'Realisasi Manual (Opsional Override)', 'Sumber Kanal Utama', 'Catatan & Kendala Rekrutmen'];
const PELAMAR = ['No.', 'Nomor Tiket Permintaan', 'Departemen', 'Posisi', 'Bulan Lead Masuk', 'Nama Lengkap Pelamar', 'No. HP / Telepon', 'Sumber', 'Status Undangan', 'Hasil Administrasi', 'Interview Tahap 1', 'Interview Tahap 2', 'Finalisasi / Hasil Akhir', 'Bulan Realisasi Masuk / Join', 'Status Tiket', 'Link CV', 'Keterangan'];
const tiket = (no: string, bulan: string, unit: string, kel: string, jumlah: unknown, status: string, target: unknown, manual: unknown = null) => [1, no, bulan, null, null, unit, 'X', kel, null, 'Juru Uji', 'OPERASIONAL', 'Kantor Uji', null, jumlah, status, target, manual, null, null];
const orang = (no: string, lead: string, t: (string | null)[], gabung: string | null = null) => [1, no, null, null, lead, 'Pelamar Rahasia', '081200000000', null, ...t, gabung, null, 'https://cv.contoh/rahasia', 'keterangan rahasia'];
const L = 'LOLOS', H = 'HADIR - LOLOS', U = 'Telah Diundang', D = 'DITERIMA / JOIN';
const berkas = (m: unknown[][], a: unknown[][] = [], b: unknown[][] = []) => [
  { sheet: 'Master Data', data: [['Target KPI (%) — Input Manual', null, 0.9], MASTER, ...m] }, { sheet: 'Pelamar Departemen (HOD)', data: [['Judul'], PELAMAR, ...a] }, { sheet: 'Pelamar Bisnis Unit (HBU)', data: [PELAMAR, ...b] },
];
const jalankan = (h: ReturnType<typeof bacaBerkas>, tahun = 2026) => hitung(h.permintaan.map((p, i): Permintaan => ({ ...p, id: String(i), asal: 'IMPOR', kursi_id: null, versi: '' })), h.permintaan.flatMap((p, i) => p.pelamar.map((c): Catatan => ({ ...c, id: String(i) }))), tahun);

describe('berkas Manpower Plan', () => {
  const h = bacaBerkas(berkas(
    [tiket('T-1', 'Januari', 'Unit A', 'Departement', 3, 'Disetujui', 2), tiket('T-2', 'Maret', 'Unit B', 'Bisnis Unit', '4', 'Pending', 4), tiket('T-3', 'Maret', 'Unit B', 'Bisnis Unit', 1, 'Disetujui', 1, 1), [2, 'T-99', null]],
    [orang('T-1', 'Januari', [U, L, H, H, D], 'Februari'), orang('t-1', 'Januari', [U, L, 'HADIR - TIDAK LOLOS', H, D], 'Februari'), orang('T-1', 'Februari', ['Belum Diundang', 'Proses', null, null, 'PROSES'])],
    [orang('T-2', 'Maret', [U, L, H, H, 'TRAINING / PKWT'], 'April'), orang('T-3', 'Maret', [U, 'Nilai Aneh', null, null, null])],
  ), 2026);
  it('data tiap pelamar ikut tiketnya; pratinjau tidak menyebut orangnya', () => {
    expect(h.permintaan.map((p) => p.orang.length)).toEqual([3, 1, 1]);
    expect(h.permintaan[0]!.orang[0]).toEqual({ bulan: '2026-01-01', nama: 'Pelamar Rahasia', hp: expect.stringMatching(/^0812/), posisi: null, sumber: null, undangan: 'DIUNDANG', administrasi: 'LOLOS', wawancara1: 'LOLOS', wawancara2: 'LOLOS', hasil: 'DITERIMA', bulan_gabung: '2026-02-01', cv: 'https://cv.contoh/rahasia', catatan: 'keterangan rahasia' });
    expect(h.permintaan[0]!.orang.map(progres)).toEqual(['diterima', 'berhenti', 'masuk']);
    expect(h.permintaan[2]!.orang[0]).toMatchObject({ administrasi: 'PROSES', wawancara1: 'BELUM' });
    expect(JSON.stringify([h.masalah, h.catatan, h.unit])).not.toMatch(/rahasia|0812|contoh/i);
  });
  it('pencapaian People Development: hanya rencana yang disetujui dan tepat jadwal', () => {
    const p = (jenis: 'RENCANA' | 'TAMBAHAN', persetujuan: 'DISETUJUI' | 'MENUNGGU', pelaksanaan: 'TERLAKSANA' | 'TERLAKSANA_MUNDUR' | 'TERJADWAL') => ({ jenis, persetujuan, pelaksanaan });
    expect(capaianProgram([p('RENCANA', 'DISETUJUI', 'TERLAKSANA'), p('RENCANA', 'DISETUJUI', 'TERLAKSANA_MUNDUR'), p('RENCANA', 'MENUNGGU', 'TERLAKSANA'), p('TAMBAHAN', 'DISETUJUI', 'TERLAKSANA'), p('RENCANA', 'DISETUJUI', 'TERJADWAL')])).toEqual({ rencana: 3, terlaksana: 1 });
  });
  it('tiket cadangan dilewati, target KPI terbaca, nilai asing disebut', () => {
    expect(h.masalah).toEqual([]);
    expect(h.permintaan.map((p) => p.tiket)).toEqual(['T-1', 'T-2', 'T-3']);
    expect(h.target).toBe(0.9);
    expect(h.unit).toEqual([{ nama: 'Unit A', kelompok: 'DEPARTEMEN', jumlah: 1 }, { nama: 'Unit B', kelompok: 'BISNIS_UNIT', jumlah: 2 }]);
    expect(h.catatan.join()).toContain('Nilai Aneh');
  });
  it('tahap sesudah berhenti tidak dihitung; diterima tanpa kelulusan tidak bergabung', () => {
    expect(h.permintaan[0]!.pelamar).toEqual([
      { bulan: '2026-01-01', masuk: 2, dipanggil: 2, lolos_admin: 2, lolos_int1: 1, lolos_int2: 1, diterima: 1, bergabung: 0 },
      { bulan: '2026-02-01', masuk: 1, dipanggil: 0, lolos_admin: 0, lolos_int1: 0, lolos_int2: 0, diterima: 0, bergabung: 1 },
    ]);
  });
  it('rumus: hanya yang disetujui, realisasi manual menang, realisasi bulanan ikut bulan bergabung', () => {
    const r = jalankan(h);
    expect(r.total).toEqual({ permintaan: 8, target: 3, realisasi: 2, pelamar: 5, dipanggil: 4, diterima: 2 });
    expect(r.unit.map((u) => [u.label, u.target, u.realisasi])).toEqual([['Unit A', 2, 1], ['Unit B', 1, 1]]);
    expect(r.bulan.slice(0, 4).map((b) => [b.permintaan, b.target, b.realisasi, b.pelamar])).toEqual([[3, 2, 0, 2], [0, 0, 1, 1], [5, 1, 0, 2], [0, 0, 0, 0]]);
    expect(r.tahap.map((t) => t.jumlah)).toEqual([5, 4, 3, 2, 2, 2]);
    expect(jalankan(h, 2025).total.permintaan).toBe(0);
  });
  it('kesalahan berkas disebut barisnya, tanpa nama orang', () => {
    const s = bacaBerkas(berkas([tiket('T-1', 'Janwari', 'Unit A', 'Departement', 1.5, 'Entah', 1), tiket('T-1', 'Mei', '', 'Departement', 1, 'Disetujui', 1)], [orang('T-404', 'Mei', [U]), orang('', 'Mei', [U])]), 2026).masalah.join('\n');
    for (const x of ['bukan nama bulan', 'bukan angka bulat', 'tidak dikenal', 'kembar', 'unit kosong', 'T-404 tidak ada', 'nomor tiket kosong', 'baris 3']) expect(s).toContain(x);
    expect(s).not.toContain('Rahasia');
    expect(bacaBerkas([], 2026).masalah).toHaveLength(3);
  });
});

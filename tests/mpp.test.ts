import { describe, expect, it } from 'vitest';
import { bacaBerkas, bacaHasil, bacaProgram, capaianProgram, hitung, lulus, progres, skor, terlemah, type Catatan, type Permintaan } from '../src/lib/mpp';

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

describe('berkas Training Plan Achievement', () => {
  const KEPALA = ['No.', 'Kode Program (Auto)', 'Bulan Rencana', 'Nama Program Pengembangan', 'Kategori Training', 'Jenis Rencana', 'Unit / Sasaran', 'Kelompok', 'Kursi Jabatan Sasaran', 'Penyelenggara', 'Status Persetujuan', 'Rencana / Jadwal Teks', 'Tgl Rencana Mulai', 'Tgl Realisasi Aktual', 'Status Pelaksanaan', 'Target Peserta', 'Realisasi Hadir', '% Kehadiran', 'Link Batch KPI #5', 'Bukti / Lampiran Pendukung', 'Catatan & Detail Temuan'];
  const baris = (x: Record<number, unknown> = {}) => Object.assign([1, 'P-1', 'Mei', 'Kelas Uji', 'Kategori Sendiri', 'Planned (Sesuai Rencana)', 'Semua Unit', null, null, 'INTERNAL (HUMAN GROWTH)', 'Approve', null, new Date('2026-05-04T00:00:00Z'), null, 'Terjadwal', 10, null, 0, '-', null, null], x);
  const baca = (...b: unknown[][]) => bacaProgram([{ sheet: 'Master Data', data: [['Judul'], KEPALA, ...b] }]);
  it('isi disamakan dengan pilihan aplikasi; baris cadangan dilewati', () => {
    const h = baca(baris(), baris({ 5: 'Ad-Hoc (Tambahan)', 6: 'Unit A', 10: null, 13: new Date('2026-05-06T00:00:00Z'), 14: 'Terlaksana (Reschedule)', 16: 8, 18: 'tdu05202601' }), [3, 'P-3']);
    expect(h.masalah).toEqual([]);
    expect(h.unit).toEqual([{ nama: 'Semua Unit', jumlah: 1 }, { nama: 'Unit A', jumlah: 1 }]);
    expect(h.program[0]).toMatchObject({ nama: 'Kelas Uji', kategori: 'Kategori Sendiri', penyelenggara: 'Internal (Human Growth)', jenis: 'RENCANA', persetujuan: 'DISETUJUI', pelaksanaan: 'TERJADWAL', tanggal_rencana: '2026-05-04', tanggal_realisasi: null, target_peserta: 10, hadir: null, kode_batch: null });
    expect(h.program[1]).toMatchObject({ jenis: 'TAMBAHAN', persetujuan: 'MENUNGGU', pelaksanaan: 'TERLAKSANA_MUNDUR', tanggal_realisasi: '2026-05-06', hadir: 8, kode_batch: 'TDU05202601' });
  });
  it('kesalahan disebut barisnya; berkas lain ditolak', () => {
    const s = baca(baris({ 3: null, 6: null, 12: 'awal Mei', 14: 'Entah', 15: 1.5 })).masalah.join('\n');
    for (const x of ['baris 3', 'nama program kosong', 'unit sasaran kosong', 'tanggal rencana', '"Entah" tidak dikenal', 'bukan angka bulat']) expect(s).toContain(x);
    expect(bacaProgram([{ sheet: 'Master Data', data: [['Kode Batch Training']] }]).masalah).toHaveLength(1);
  });
});

describe('berkas Training Effectiveness', () => {
  const BATCH = ['No.', 'Kode Batch Training', 'No. Laporan / Dokumen', 'Bulan Pelaksanaan', 'Nama Program Pelatihan', 'Kloter / Batch', 'Kategori Training', 'Tanggal Pelaksanaan', 'Penyelenggara / Trainer', 'Lokasi / Metode', 'Tujuan Pelatihan', 'Standar Peningkatan Kompetensi', 'Target KPI (%)'];
  const ORANG = ['No.', 'Kode Batch Training', 'Nama Program', 'Kloter', 'Bulan', 'Nama Lengkap Peserta', 'Departemen / Bisnis Unit', 'Kelompok', 'Kursi Jabatan', 'Pre-Test', 'Post-Test', 'Peningkatan', 'Status Standar', 'Level 1: Reaksi', 'Level 3: Perilaku', 'Level 4: Hasil KPI Unit', 'Catatan / Tindak Lanjut'];
  const NILAI = ['Kode Batch', 'No.', 'Nama Lengkap Peserta', ...['Pre', 'Post'].flatMap((t) => ['Budaya Kerja', 'Perilaku & Disiplin', 'Sistem Kerja & SOP', 'Logbook & Scrum', 'Kesiapan Peran'].map((a) => `${t}: ${a}`))];
  const batch = (kode: unknown, x: Record<number, unknown> = {}) => Object.assign([1, kode, 'D-1', 'Mei', 'Kelas Uji', 'A', 'soft skill dan leadership', new Date('2026-05-04T00:00:00Z'), 'Human Growth', null, null, null, 0.85], x);
  const orang = (kode: unknown, nama: unknown = 'Peserta Rahasia') => [1, kode, null, null, null, nama, 'Unit A', null, 'Staf', null, null, null, 'Ya', 'Teks bebas', null, null, null];
  const nilai = (kode: unknown, pre: unknown[], post: unknown[], nama = 'Peserta Rahasia') => [kode, 1, nama, ...pre, ...post];
  const lima = (n: number) => [n, n, n, n, n], kosong = [null, null, null, null, null];
  const baca = (m: unknown[][], o: unknown[][], n: unknown[][], min = 75) => bacaHasil([{ sheet: 'Master Data', data: [BATCH, ...m] }, { sheet: 'Peserta Training', data: [ORANG, ...o] },
    { sheet: 'Parameter Pre & Post Test', data: [['Min Post-Test', min], ['Bobot', 0.2, 0.2, 0.2, 0.25, 0.15, 1, 0.2, 0.2, 0.2, 0.25, 0.15, 1], NILAI, ...n] }]);
  it('peserta ikut batchnya dengan nilai dari baris yang sejajar', () => {
    const h = baca([batch('tdu05202601')], [orang('TDU05202601'), orang('TDU05202601')], [nilai('TDU05202601', lima(60), lima(80)), nilai('TDU05202601', kosong, kosong)]);
    expect(h.masalah).toEqual([]);
    expect(h.batch[0]).toMatchObject({ kode: 'TDU05202601', bulan: '2026-05-01', tanggal: '4 Mei 2026', kategori: 'Soft Skill & Leadership', target: 0.85 });
    expect(h.batch[0]!.peserta.map((p) => [p.pre, p.post, p.reaksi])).toEqual([[lima(60), lima(80), 'Teks bebas'], [null, null, 'Teks bebas']]);
  });
  it('aturan lulus mengikuti rumus berkas', () => {
    expect(skor([80, 80, 80, 60, 100])).toBe(78);
    expect(lulus(lima(60), lima(75))).toBe(true); // C ke B, tepat di batas
    expect(lulus(lima(60), lima(74.9))).toBe(false);
    expect(lulus(lima(75), lima(79))).toBe(false); // naik nilai, jenjang tetap
    expect(lulus(lima(60), null)).toBeNull();
    expect(terlemah([80, 70, 90, 70, 95])).toBe('Perilaku, disiplin, dan mindset');
  });
  it('kesalahan disebut barisnya, tanpa nama peserta', () => {
    const s = baca([batch('TANPA-TAHUN', { 3: 'Mai' }), batch('TDU05202601')], [orang('TDU09202699'), orang('TDU05202601'), orang('TDU05202601')], [nilai('TDU09202699', lima(1), lima(1)), nilai('TDU05202601', [1, 2, null, 4, 5], lima(101)), nilai('TDU05202601', lima(1), lima(1), 'Orang Rahasia Lain')], 70).masalah.join('\n');
    for (const x of ['tidak memuat bulan dan tahun', 'bukan nama bulan', 'TDU09202699 tidak ada', 'belum lengkap lima aspek', 'angka 0 sampai 100', 'milik peserta lain', 'nilai lulus berbeda']) expect(s).toContain(x);
    expect(s).not.toMatch(/rahasia/i);
  });
});

// Satu-satunya tempat kode dari basis data diubah menjadi tulisan layar. Kode baru di migrasi wajib punya nama di sini; tests/kata.test.ts menjaganya.
export const FITUR: Record<string, string> = {
  'ABSENSI.KOREKSI_HRD': 'Koreksi absensi oleh HRD', 'ABSENSI.KUNCI_PERIODE': 'Kunci periode absensi', 'ABSENSI.SENDIRI': 'Absensi saya', 'ABSENSI.TINJAU_PERIODE': 'Tinjau periode absensi',
  'ABSENSI.TINJAU_RISIKO': 'Tinjau absensi berisiko', 'ABSENSI.VERIFIKASI_FALLBACK': 'Verifikasi absensi cadangan',
  'ASET.KELOLA_STOK': 'Kelola stok aset', 'ASET.SERAH_TERIMA': 'Serah terima aset', 'ASET.SETUJUI_HAPUS': 'Setujui penghapusan aset',
  'BANK.GO_LIVE_SETUJUI': 'Setujui pengaktifan koneksi bank', 'BANK.LIMIT_SETUJUI': 'Setujui limit transfer bank', 'BANK.LIMIT_USUL': 'Usulkan limit transfer bank',
  'BPJS.SENDIRI': 'BPJS saya', 'BUPOT.SENDIRI': 'Bukti potong pajak saya', 'CUTI.KEBIJAKAN': 'Atur kebijakan cuti', 'CUTI.SENDIRI': 'Cuti saya',
  'DATA.VERIFIKASI_PERUBAHAN': 'Verifikasi perubahan data karyawan', 'DATA_PRIBADI.AJUKAN_HAK': 'Ajukan hak atas data pribadi',
  'DISIPLIN.JAWAB': 'Jawab pemeriksaan disiplin', 'DISIPLIN.PERIKSA': 'Periksa pelanggaran disiplin', 'DISIPLIN.TERBITKAN': 'Terbitkan surat peringatan', 'DOKUMEN.TERBITKAN': 'Terbitkan dokumen',
  'EKYC.MINTA': 'Minta verifikasi identitas (eKYC)', 'FITUR_KURSI.SETUJUI': 'Setujui pemberian fitur jabatan', 'FITUR_KURSI.USUL': 'Usulkan pemberian fitur jabatan',
  'GAJI.HITUNG_RUN': 'Hitung penggajian', 'GAJI.KOREKSI_HASIL': 'Koreksi hasil penggajian', 'GAJI.KUNCI_RUN': 'Kunci penggajian', 'GAJI.SETUJUI_KOREKSI': 'Setujui koreksi penggajian',
  'GAJI.SETUJUI_PENEMPATAN': 'Setujui penempatan gaji', 'GAJI.SETUJUI_RUMUS': 'Setujui rumus gaji', 'GAJI.SETUJUI_RUN': 'Setujui penggajian', 'GAJI.SIMULASI_MASSAL': 'Simulasi gaji massal',
  'GAJI.SUSUN_RUMUS': 'Susun rumus gaji', 'GAJI.UBAH_PENEMPATAN': 'Ubah penempatan gaji',
  'HCM.LIHAT_ANALITIK_RINCI': 'Lihat analitik SDM rinci', 'HCM.LIHAT_KUOTA_DISABILITAS': 'Lihat kuota penyandang disabilitas',
  'IKATAN_DINAS.KELOLA': 'Kelola ikatan dinas', 'IMPOR.JALANKAN': 'Impor data karyawan',
  'INSTANSI.BPJS': 'Pelaporan BPJS', 'INSTANSI.BUPOT': 'Susun bukti potong pajak', 'INSTANSI.SETUJUI_KIRIM_BUPOT': 'Setujui pengiriman bukti potong', 'INSTANSI.TANDA_TANGAN_BUPOT': 'Tanda tangani bukti potong',
  'INTEGRASI.AKTIVASI_SETUJUI': 'Setujui pengaktifan integrasi', 'INTEGRASI.KONFIGURASI': 'Atur integrasi', 'INTEGRASI.KREDENSIAL': 'Kelola kunci akses integrasi',
  'JABATAN.LANTIK': 'Lantik dan copot jabatan', 'JABATAN.SETUJUI_KRITIS': 'Setujui pelantikan jabatan kritis', 'JURNAL.PETA_AKUN': 'Atur pemetaan akun jurnal',
  'KASBON.HAPUS_BUKU': 'Hapus buku kasbon', 'KASBON.KEBIJAKAN': 'Atur kebijakan kasbon', 'KASBON.KELOLA': 'Kelola kasbon', 'KASBON.SENDIRI': 'Kasbon saya', 'KASBON.SETUJUI': 'Setujui kasbon', 'KASBON.SETUJUI_KEBIJAKAN': 'Setujui kebijakan kasbon',
  'KELUAR.BACA_EXIT_INTERVIEW': 'Baca wawancara keluar', 'KELUAR.PROSES': 'Proses karyawan keluar', 'KELUAR.RESIGN_AJUKAN': 'Ajukan pengunduran diri', 'KELUAR.SETUJUI': 'Setujui karyawan keluar', 'KELUAR.SETUJUI_PHK': 'Setujui PHK',
  'KEPATUHAN.SETUJUI_ATRIBUT': 'Setujui perubahan status kepegawaian', 'KEPATUHAN.SETUJUI_MODE': 'Setujui pengaturan aturan kepatuhan', 'KEPATUHAN.TUTUP': 'Tutup temuan kepatuhan',
  'KINERJA.BUKA_RESPONDEN_360': 'Buka identitas penilai 360 derajat', 'KINERJA.FASILITASI_KALIBRASI': 'Pandu kalibrasi kinerja', 'KINERJA.SAHKAN_KALIBRASI': 'Sahkan kalibrasi kinerja', 'KINERJA.SENDIRI': 'Kinerja saya',
  'KLAIM.KEBIJAKAN': 'Atur kebijakan klaim', 'KLAIM.SETUJUI': 'Setujui klaim', 'KLAIM.SETUJUI_KEBIJAKAN': 'Setujui kebijakan klaim', 'KLAIM.VERIFIKASI': 'Verifikasi klaim',
  'KONTRAK.PROSES_PKWT': 'Proses kontrak kerja (PKWT)', 'KONTRAK.SETUJUI_PKWT': 'Setujui kontrak kerja (PKWT)', 'KPI.SETUJUI_HRD': 'Setujui KPI sebagai HRD',
  'LAPORAN.EKSPOR_SPESIFIK': 'Ekspor laporan berisi data sensitif', 'LAPORAN.JADWALKAN': 'Jadwalkan laporan', 'LEMBUR.PERINTAH': 'Perintahkan lembur', 'LKS.KELOLA': 'Kelola LKS Bipartit',
  'MPP.KELOLA': 'Kelola Manpower Plan', 'MPP.LIHAT': 'Lihat Manpower Plan', 'NOTIFIKASI.BACA_WAJIB': 'Baca pemberitahuan wajib', 'PAKET_FITUR.SETUJUI': 'Setujui paket fitur',
  'PELATIHAN.ATUR_ANGGARAN': 'Atur anggaran pelatihan', 'PENGADUAN.BUAT': 'Buat pengaduan', 'PENGADUAN.TANGANI': 'Tangani pengaduan',
  'PENGAWAS.SETUJUI_PAKET': 'Setujui berkas pengawas ketenagakerjaan', 'PENGAWAS.SUSUN_PAKET': 'Susun berkas pengawas ketenagakerjaan',
  'PENGUMUMAN.SETUJUI_LUAS': 'Setujui pengumuman luas', 'PENGUMUMAN.TERBITKAN': 'Terbitkan pengumuman', 'PERAN.SETUJUI_LANGSUNG': 'Setujui pemberian peran',
  'PERATURAN.BACA': 'Baca peraturan perusahaan', 'PERATURAN.KELOLA': 'Kelola peraturan perusahaan', 'PERATURAN.SETUJUI': 'Setujui peraturan perusahaan', 'PERJANJIAN.SENDIRI': 'Perjanjian kerja saya',
  'PERSELISIHAN.KELOLA': 'Kelola perselisihan', 'PERSELISIHAN.SETUJUI_TUTUP': 'Setujui penutupan perselisihan', 'PERUNDINGAN.KELOLA': 'Kelola perundingan', 'PROFIL.SENDIRI': 'Profil saya',
  'REKENING.SENDIRI': 'Rekening saya', 'REKON.COCOKKAN': 'Cocokkan mutasi rekening', 'REKON.TUTUP_EXCEPTION': 'Tutup selisih rekonsiliasi', 'REKRUT.KIRIM_PENAWARAN': 'Kirim penawaran kerja', 'REKRUT.TERBITKAN_LOWONGAN': 'Terbitkan lowongan',
  'RENCANA.LIHAT_BIAYA': 'Lihat biaya rencana tenaga kerja', 'RENCANA.SUSUN': 'Susun rencana tenaga kerja', 'ROSTER.TERBITKAN': 'Terbitkan jadwal kerja',
  'SALUR.APPROVAL_KHUSUS': 'Setujui pembayaran khusus', 'SALUR.SETUJUI_BATCH': 'Setujui pembayaran gaji', 'SALUR.SETUJUI_KOREKSI_STATUS': 'Setujui koreksi status pembayaran', 'SALUR.SETUJUI_REKENING': 'Setujui rekening tujuan',
  'SALUR.SETUJUI_TEMPLATE': 'Setujui format berkas bank', 'SALUR.SUSUN_BATCH': 'Susun pembayaran gaji', 'SALUR.SUSUN_REKAP': 'Susun rekap pembayaran', 'SALUR.TEMPLATE_BANK': 'Atur format berkas bank', 'SALUR.TERIMA_REKAP': 'Terima rekap pembayaran',
  'SANGGAH.AJUKAN': 'Ajukan sanggahan', 'SERIKAT.KELOLA_KEANGGOTAAN': 'Kelola keanggotaan serikat', 'SERIKAT.SENDIRI': 'Keanggotaan serikat saya', 'SERTIFIKAT.VERIFIKASI': 'Verifikasi sertifikat', 'SLIP.SENDIRI': 'Slip gaji saya',
  'SUKSESI.KELOLA': 'Kelola suksesi jabatan', 'SUKSESI.TANDAI_KURSI_KRITIS': 'Tandai jabatan kritis', 'TALENTA.FASILITASI_KALIBRASI': 'Pandu kalibrasi talenta', 'TALENTA.KELOLA': 'Kelola talenta',
  'TALENTA.KELOLA_MODEL_RISIKO': 'Kelola model risiko talenta', 'TALENTA.LIHAT_RISIKO': 'Lihat risiko talenta', 'TALENTA.SAHKAN_KALIBRASI': 'Sahkan kalibrasi talenta', 'TKA.KELOLA_REGISTER': 'Kelola daftar tenaga kerja asing',
  'TTE.KIRIM': 'Kirim dokumen untuk tanda tangan elektronik', 'TTE.TANDA_TANGAN_ENTITAS': 'Tanda tangani atas nama perusahaan', 'TUKAR_SHIFT.SETUJUI': 'Setujui tukar sif',
  'TUNAI.BAYAR': 'Bayar gaji tunai', 'TUNAI.SIAPKAN': 'Siapkan gaji tunai', 'TUNAI.VERIFIKASI': 'Verifikasi gaji tunai', 'WHATSAPP.KELOLA': 'Kelola kanal WhatsApp', 'WLKP.CATAT_LAPOR': 'Catat lapor ketenagakerjaan (WLKP)',
};
export const MODUL: Record<string, string> = {
  ABSENSI: 'Absensi', ASET: 'Aset', CUTI: 'Cuti', HCM_ANALITIK: 'Analitik SDM', HCM_PERENCANAAN: 'Perencanaan tenaga kerja', HCM_SUKSESI: 'Suksesi jabatan', HCM_TALENTA: 'Manajemen talenta',
  HUBUNGAN_INDUSTRIAL: 'Hubungan industrial', INTEGRASI_BANK: 'Integrasi bank', INTEGRASI_EKYC: 'Verifikasi identitas (eKYC)', INTEGRASI_TTE: 'Tanda tangan elektronik', INTI: 'Data inti', KANAL_WHATSAPP: 'WhatsApp',
  KASBON: 'Kasbon', KEPATUHAN_INSTANSI: 'Pelaporan BPJS dan pajak', KINERJA: 'Penilaian kinerja', KLAIM: 'Klaim', KOMUNIKASI: 'Pengumuman', KPI: 'KPI', PAYROLL: 'Penggajian',
  PELATIHAN: 'Pelatihan', PENYALURAN_FILE_BANK: 'Berkas transfer bank', REKRUTMEN: 'Rekrutmen (Manpower Plan)',
};
export const ATURAN: Record<string, string> = {
  PKWT_DURASI: 'Durasi kontrak', PKWT_TANPA_TULISAN: 'Perjanjian tertulis', PKWT_DASAR_PEKERJAAN: 'Dasar pekerjaan kontrak', PKWT_PENCATATAN: 'Pencatatan kontrak', PKWT_PERPANJANGAN_H7: 'Pemberitahuan perpanjangan',
  PKWT_PERCOBAAN: 'Masa percobaan pada kontrak', PKWTT_PERCOBAAN_DURASI: 'Lama masa percobaan', MAGANG_DURASI_6_BULAN: 'Lama pemagangan', CUTI_TAHUNAN: 'Cuti tahunan', HAK_DI_BAWAH_MINIMUM: 'Hak di bawah batas minimum',
  BPJS_TIDAK_IKUT: 'Program BPJS tidak diikuti', BPJS_DIKELOLA_LAIN: 'BPJS dikelola pihak lain', BPJS_MAGANG_JKK_JKM: 'JKK dan JKM peserta magang', BPJS_WNA_JP_JKP: 'JP dan JKP tenaga kerja asing',
  TKA_PKWTT: 'Status tenaga kerja asing', PEKERJA_ANAK: 'Usia pekerja', TENAGA_AHLI_TERSELUBUNG: 'Kontrak jasa berkepanjangan', BACKDATE: 'Tanggal berlaku mundur', BACKDATE_HARI: 'Batas tanggal berlaku mundur',
  BATAS_BUKA_SENSITIF_PER_JAM: 'Batas pembukaan data sensitif', BATAS_IMPOR_PER_JAM: 'Batas impor',
};
export const CAKUPAN: Record<string, string> = { TENANT: 'seluruh perusahaan', ENTITAS: 'satu PT', UNIT: 'satu unit dan di bawahnya' };
export const JENIS_JABATAN: Record<string, string> = { DEFINITIF: 'Definitif', PLT: 'Plt.', PLH: 'Plh.' };
const LAIN: Record<string, string> = { ADMIN_HRD: 'Admin HRD', STAF_HRD: 'Staf HRD', PROSES_PHK: 'Proses PHK', PHK: 'PHK', NONAKTIF: 'Tidak aktif', RESIGN: 'Mengundurkan diri', KOMPENSASI_PKWT: 'Kompensasi PKWT', PALING_LAMA_2_TAHUN: 'Paling lama 2 tahun',
  REMOTE: 'Jarak jauh', HYBRID: 'Campuran (hybrid)', SHIFT: 'Sif', NON_PEGAWAI: 'Bukan pegawai', ORGAN: 'Organ perusahaan', DITANGGUNG_VENDOR: 'Ditanggung vendor' };

/** Kode berhuruf besar menjadi tulisan biasa. Teks yang ditulis orang (ada spasi atau huruf kecil) dibiarkan. */
export const kata = (s: string) => LAIN[s] ?? (/^[A-Z][A-Z0-9_]+$/.test(s) ? s.replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()) : s);
export const namaFitur = (k: string) => FITUR[k] ?? kata(k.replaceAll('.', '_'));
export const namaModul = (k: string) => MODUL[k] ?? kata(k);
export const namaAturan = (k: string) => ATURAN[k] ?? kata(k);
/** Nama kolom berkas (mis. masa_kontrak_sampai) menjadi tulisan biasa. */
export const namaKolom = (k: string) => k.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
/** 2026-12-14 atau 2026-12-14 10:30 menjadi 14 Desember 2026 (10:30). */
export const tanggal = (s: string) => s.replace(/^\d{4}-\d{2}-\d{2}/, (t) => new Date(`${t}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
/** Kalimat usulan dari basis data yang masih menyelipkan kode. */
export const rapikan = (s: string) => s.replace(/\b[A-Z][A-Z0-9_]*\.[A-Z][A-Z0-9_]*\b/g, (k) => `"${namaFitur(k)}"`).replace(/\b[A-Z]+(?:_[A-Z0-9]+)+\b/g, (k) => `"${kata(k)}"`)
  .replace(/\((eksklusif|bersama|cadangan), cakupan (tenant|entitas|unit)\)/, (_, m: string, c: string) => `(${m === 'eksklusif' ? 'hanya jabatan ini' : m}, ${CAKUPAN[c.toUpperCase()]})`);
export const tampil = (v: unknown): string => (v === null || v === undefined || v === '' ? 'Kosong' : v === true ? 'Ya' : v === false ? 'Tidak' : Array.isArray(v) ? v.join('; ') : /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? tanggal(String(v)) : kata(String(v)));
/** Pilihan kursi cukup nama dan unit; kode kursi ikut hanya bila dua pilihan terbaca sama. */
export const bedakan = <T extends { t: string; kode: string }>(x: T[]): T[] => x.map((a) => (x.some((b) => b !== a && b.t === a.t) ? { ...a, t: `${a.t} (${a.kode})` } : a));

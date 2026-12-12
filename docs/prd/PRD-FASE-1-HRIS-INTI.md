# PRD Fase 1: HRIS Inti

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.7 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch putaran verifikasi (30 November 2026):** dasar `PKB_PEMBAGIAN` = Ps 198 ayat (2)–(3); `PP_PEMBARUAN` dipakai fase 1 (F10.11).
**Perubahan v0.7 (30 November 2026):** menerapkan [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #3, #6, #10, #11, #14, #15, #16, #20, #22, #23, dan Tambahan. Nama kode mengikuti F7.10, rute mengikuti F14.11, aturan mengikuti F10.11; dokumen ini tidak menambah kode sendiri. Hak lama lewat peran yang kini khusus jabatan dihapus. AC73–82 ditambahkan.
**Perubahan v0.6 (30 November 2026):** mengikuti [keputusan fitur jabatan dan kelengkapan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md). Ditambahkan H15 (PKWT), H16 (keluar karyawan), H17 (disiplin), H18 (pengaduan internal, paket data pengawas, PP/PKB), serta tabel fitur khusus jabatan fase 1 menurut F15. Rute H3.1, aturan, model data, retensi, DPIA, NFR HN18–HN19, dan kriteria penerimaan 50–72 ditambahkan. Keputusan absensi web saja tidak berubah.
**Perubahan v0.5 (30 November 2026):** keputusan pemilik: absensi HP memakai **web saja (PWA)**, tanpa aplikasi native. Mode offline HP dan deteksi lokasi tiruan dihapus (H7.2, H7.4, H8, HN1–HN4, HN7, HN13, kriteria 9, 10, 35). Riwayat v0.3 di bawah tentang absensi native tidak berlaku lagi.
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Perubahan v0.4 (30 November 2026):** menerapkan [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #1, #8, #9, #11, #14, #22, #24, #25, #29, #32, #33, dan #34, yang dipakai bila bertentangan dengan keputusan sebelumnya: kunci per orang × tujuan (H9.7), `LEMBUR_TIDAK_DIBAYAR` (H10.3), variabel izin, dirumahkan, dan skorsing (H12.2), gerbang DPIA tunggal (H9.2), penolakan keras pada aturan `PERLU_CEK` menjadi `PERINGATAN`, `register_dpia` dan `daftar_subprosesor` milik F13.6, `WLKP_PERISTIWA` (H13.4), pemetaan kelas retensi (§4), `kalender_hari_libur` (H4.1), persetujuan wali (H1.2), kalender tim tanpa jenis cuti `SPESIFIK` (H5.11), serta kriteria penerimaan 39–49.
**Perubahan v0.3 (30 November 2026):** mengikuti [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) (dokumen ini yang dipakai bila bertentangan dengan keputusan 28 November). Nilai dan dasar pasal UU 27/2026 diisi untuk cuti, istirahat panjang, cuti bersama, hari libur resmi, lembur, jam kerja, dan shift (H4–H7, H10). Aturan jam PKL dihapus dan diganti syarat Ps 108. Tabel aturan kepatuhan mendapat kolom `tingkat_bukti`. Mangkir menjadi PHK yang dikualifikasikan mengundurkan diri (H7.8). Absensi native dan PWA dipisah, atestasi menjadi pendaftaran + sampling, dan mesin absen lewat gateway lokasi (H7, H8). Kejadian absen, lembur, dan cuti masuk kelas retensi `PAYROLL_DAN_BUKTI_HAK`, terpisah dari `FOTO_ABSEN`. "Hari ini" memakai `hari_ini(entitas)`. Koreksi bitemporal memakai `dicatat_sampai` dan `koreksi_id`. WLKP Desember dengan templat v1 (H13.4). PTKP karyawati kawin diisi (H1.2). NFR HN14–HN17 serta kriteria penerimaan 21–38 ditambahkan.
**Perubahan v0.2 (28 November 2026):** menutup temuan audit lintas PRD nomor 6, 9, 10, 16, 17, 19, 21, 22, 23, 24, dan 25 sesuai [keputusan penyelarasan](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md). Mesin persetujuan H3 dipindah ke F14 fase 0. Nama variabel `ringkasan_absensi` H12.2 mengikuti nama final G3.2. Perluasan hak atasan didaftarkan di registri `hak_bawaan_atasan`. Status aturan `HARIAN_LEPAS_21_HARI`, `MANGKIR_5_HARI`, `BACKDATE`, dan aturan biometrik diperbaiki. Sertifikasi merujuk `sertifikat_orang` fase 4. Kode modul `INTI`, `ABSENSI`, dan `CUTI` ditetapkan. Laporan tersimpan ditambahkan (H13.6). Asal data memakai enum `asal_data`. Retensi foto absen memakai `retensi_kelas_data`. Pertanyaan terbuka yang sudah diputuskan ditutup.
**Dasar:** [PRD Fase 0](PRD-FASE-0-FONDASI.md) v0.9 (fondasi, dirujuk dengan kode F*, termasuk F14–F18), [keputusan fitur jabatan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md), [PRD Fase 2](PRD-FASE-2-KALKULATOR-GAJI.md) v0.6 (kontrak `ringkasan_absensi` G3.2 dan rapel G3.6), [PRD Fase 4](PRD-FASE-4-HRMS.md) (`sertifikat_orang`), [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md), [00-RISET-UTAMA.md](../riset/00-RISET-UTAMA.md) bagian 3, 6, 7, 8, 10, dan 10a, [03-keluhan-praktisi-hrd.md](../riset/03-keluhan-praktisi-hrd.md) bagian 4, 5, 8, dan 13, [06 ketenagakerjaan](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [07 pajak, BPJS, PDP](../riset/07-pajak-bpjs-pdp.md), [08 teknis](../riset/08-verifikasi-teknis.md), serta [audit fase 0](../audit/AUDIT-PRD-FASE-0-2026-11-28.md).
**Penomoran:** kebutuhan fase 1 memakai awalan **H** (H1, H2, …). Temuan hukum audit fase 0 juga berkode H*. Agar tidak tertukar, temuan audit selalu ditulis dengan kata "audit" di depannya (misalnya "audit H5"). Kode tanpa awalan kata selalu berarti kebutuhan PRD, dan bagian dokumen ditulis dengan "§" (misalnya "§4 Model data").

> **Peringatan hukum:** UU 27/2026 tentang Pelindungan Ketenagakerjaan berlaku sejak 28-10-2026 (Ps 313) dan mencabut UU 13/2003 (Ps 311). Peraturan pelaksana lama, termasuk PP 35/2021, tetap dipakai sepanjang tidak bertentangan (Ps 310). Naskah UU 27/2026 **sudah dibaca** dari salinan pindaian di cermin pihak ketiga (riset 06 §0), tetapi belum dicocokkan dengan PDF resmi BPK, dan peraturan pelaksananya belum ditemukan terbit. Semua angka ketenagakerjaan di dokumen ini **tidak ditanam di kode**. Angka itu disimpan di rule set (F10) dengan status `PERLU_CEK` dan tidak bisa disetel `BLOKIR` (F10.5) sampai manusia mencocokkan halaman dengan PDF resmi; setelah itu Super Admin menaikkannya ke `TERVERIFIKASI` (F10.4). Kolom `tingkat_bukti` (F10.1: `PRIMER`, `SEKUNDER_KONSISTEN`, `SEKUNDER_TUNGGAL`, `BERTENTANGAN`, `TIDAK_DITEMUKAN`) terpisah dari `status_verifikasi`.
>
> **Singkatan:** "Ps" berarti pasal UU 27/2026. Butir bertanda Tafsir atau `BERTENTANGAN` bukan fakta hukum.

---

## 1. Tujuan fase 1

Memberi nilai harian tercepat di atas fondasi (riset bagian 8) sekaligus menguji model akun fleksibel:

1. **Database karyawan lengkap:** profil, dokumen, keluarga dan tanggungan (dasar status PTKP), pendidikan, riwayat kerja, semuanya melekat ke `orang` dan `hubungan_kerja` fase 0.
2. **Impor data** massal untuk migrasi dari Excel atau sistem lama, dengan validator per baris.
3. **Cuti:** jenis statutori dan kebijakan tenant, saldo, akrual, carry-over, cuti bersama dan libur nasional, serta persetujuan berbasis kursi.
4. **Absensi dan jadwal kerja:** shift, roster, kiosk, web di HP (daring), mesin fingerprint/wajah, geofence, skor risiko, lembur dengan persetujuan, dan koreksi absensi.
5. **Penerbitan `ringkasan_absensi`** per periode yang dikunci dan berversi, memenuhi kontrak G3.2 PRD Fase 2, termasuk pemicu rapel G3.6.
6. **Laporan administrasi:** rekap, ekspor Excel/PDF, dan laporan siap WLKP.
7. **Siklus hubungan kerja:** perpanjangan dan akhir PKWT (H15), keluar karyawan (H16), dan proses disiplin (H17).
8. **Pelindungan dan pengawasan:** pengaduan internal, paket data pengawas, serta penyimpanan dan pembagian PP/PKB (H18).

**Di luar lingkup fase 1:** hitung gaji dan komponen upah (fase 2), KPI (fase 2, G7), berkas BPJS SIPP/eDabu dan XML Coretax (fase 2), kalkulator hak akhir terminasi (G4.8 fase 2; fase 1 hanya mengirim masukannya), aset kerja (M20) dan kasbon (G8) selain tautan clearance, pengelolaan serikat, LKS Bipartit, dan perselisihan (M22), rekrutmen dan pelatihan (fase 4), kanal WhatsApp/SMS (fase 6, keputusan pemilik 1), pembuat laporan swalayan penuh di atas lapisan semantik (fase 5; fase 1 hanya menyediakan laporan bawaan dan laporan tersimpan, H13.6), pencatatan sertifikasi dan lisensi (fase 4, `sertifikat_orang`), mesin persetujuan (fase 0, F14), verifikasi NIK ke Dukcapil dan e-KYC (fase 6), register TKA dan izinnya.

Aturan fase 0 yang "aktif mulai fase absensi" diaktifkan di fase ini: `HARIAN_LEPAS` ≥21 hari (F5.6), jam magang (F5.6), dan absen/cuti di kiosk (F11.3). PKL tidak punya batas jam platform (H7.8).

**Kode modul Tingkat 1 (katalog F7.1):** fitur fase 1 terdaftar di bawah tiga modul. `INTI` (selalu aktif) mencakup database karyawan, impor data, kalender kerja dan libur, laporan administrasi, siklus hubungan kerja, disiplin, serta pengaduan, paket pengawas, dan PP/PKB (H1, H2, H4, H13, H15–H18). Pengaduan, paket data pengawas, dan pembagian PP/PKB adalah kewajiban hukum dan tidak bisa dimatikan. `CUTI` mencakup jenis, kebijakan, buku, dan pengajuan cuti (H5). `ABSENSI` mencakup jadwal kerja, absensi, anti-kecurangan, biometrik, lembur, koreksi, dan `ringkasan_absensi` (H6–H12). Menonaktifkan `CUTI` atau `ABSENSI` tidak menghapus data; tombol dan menu terkait mengikuti `fitur_aktif()`.

---

## 2. Persona yang relevan

| Persona | Kelas | Akun | Kebutuhan utama di fase 1 |
|---|---|---|---|
| Admin HRD | A | Wajib + MFA | Mengatur pola kerja, geofence, dan perangkat absen; **mengusulkan** fitur kursi (F15.11). Kebijakan cuti, kunci periode, dan wewenang khusus lain hanya lewat kursi pemegang fitur |
| Staf HRD | A | Wajib | Mengelola profil dan dokumen karyawan serta laporan biasa lewat peran. Impor, koreksi HRD, verifikasi perubahan, dan ekspor `SPESIFIK` hanya bila kursinya memegang fiturnya |
| Atasan (pemangku kursi atasan, termasuk PLT/PLH) | B | Ya | Menyetujui cuti, izin, lembur, dan langkah pertama koreksi untuk kursi bawahan (rute kursi F14). Mengajukan atas nama bawahan lewat proxy (F11.4) |
| Supervisor lapangan / koordinator shift | B | Ya + MFA bila fiturnya mewajibkan | Lewat fitur kursi untuk unitnya: menerbitkan roster, menyetujui tukar shift, memberi perintah lembur, memverifikasi absen fallback (H7.6), dan meninjau risiko |
| Staf kantor | B | Opsional | Absen mobile, mengajukan cuti dan lembur, melihat saldo dan rekap sendiri |
| Frontline / harian / borongan | C | Tidak | Absen di kiosk atau mesin, mengajukan cuti/izin di kiosk, melihat saldo cuti dan rekap absensi sendiri, menyanggah pengajuan proxy |
| Pemangku kursi Hubungan Industrial, penangan pengaduan | A/B | Wajib + MFA | Memproses PKWT, keluar karyawan, disiplin, pengaduan, dan paket pengawas lewat fitur khusus jabatan (F15) |
| Auditor / Direksi | A/B | Ya | Melihat Pusat Kepatuhan (F10.9): lembur di atas batas, pengecualian, koreksi bertanggal mundur |
| Pengelola payroll (konsumen data) | A | Wajib | Membaca `ringkasan_absensi` yang dikunci untuk kalkulator gaji fase 2 |

---

## 3. Kebutuhan fungsional

### H1. Database karyawan
- **H1.1 Profil** memperluas `orang` (F5.1) dan `orang_sensitif` (F5.2): nama lengkap dan nama panggilan, tempat dan tanggal lahir, kewarganegaraan, status perkawinan, golongan darah, alamat KTP dan domisili (kode wilayah dari master F10.2), kontak darurat, ukuran seragam/APD (opsional), dan foto. Data yang termasuk data spesifik (agama, kesehatan, disabilitas, biometrik) tetap di `orang_sensitif` dengan masking dan log akses baca (F8.4).
- **H1.2 Keluarga dan tanggungan** (`anggota_keluarga`, effective-dated): hubungan (pasangan, anak kandung, anak angkat, orang tua, mertua, saudara), NIK (16 digit, dienkripsi + blind index), tanggal lahir, status tanggungan, status pekerjaan pasangan, dan dokumen bukti (KK, akta nikah, akta lahir).
  - **Status PTKP diturunkan** dari data ini oleh fungsi `ptkp_turunan(orang_id, tahun)`: status kawin dan jumlah tanggungan dengan batas maksimal tanggungan dari rule set `PTKP_BATAS_TANGGUNGAN` (UU PPh Pasal 7, nilai 3). Keadaan yang dipakai adalah keadaan awal tahun pajak (UU PPh Pasal 7 ayat (2); PMK 168/2023 Pasal 9 ayat (4)); pendatang baru yang menetap memakai keadaan awal bulan (ayat (5)).
  - **Karyawati kawin** (F5.10; PMK 168/2023 Pasal 9 ayat (2)–(3), `PRIMER`, riset 07 §1): PTKP **diri sendiri saja** (TK/0), kecuali ada surat dari kecamatan yang menerangkan suami tidak berpenghasilan. Surat disimpan sebagai jenis dokumen `SURAT_KECAMATAN_SUAMI` (nomor, tanggal, berkas, tahun pajak). Tanpa surat yang diverifikasi HRD, `ptkp_turunan()` mengembalikan TK/0 walaupun ada tanggungan. Dengan surat, aturan umum status kawin dan tanggungan dipakai. Surat berlaku menurut keadaan awal tahun pajak, dan surat yang masuk di tengah tahun berlaku untuk tahun berikutnya.
  - `ptkp_turunan()` tidak dipakai untuk `PESERTA_KEGIATAN` (magang, PKL, internship), yang dihitung tanpa PTKP. Nilai rupiah PTKP dibaca dari rule set yang versinya bisa berganti di tengah tahun (F10.2).
  - Nilai turunan ditampilkan berdampingan dengan nilai PTKP yang dipakai payroll. HRD boleh menimpa nilai dengan alasan dan dokumen; aturan `PERLU_CEK` (termasuk `PTKP_KARYAWATI_KAWIN`) memberi `PERINGATAN` beralasan, bukan penolakan. Penimpaan yang membuat PTKP lebih besar dari turunan dicatat sebagai `pengecualian_kepatuhan` (F10.6).
  - Perubahan keluarga di tengah tahun berlaku untuk PTKP tahun berikutnya. Sistem menampilkan pengingat di Desember.
  - **Persetujuan wali** (F13.3; audit akhir #33): sebelum data tanggungan di bawah 18 tahun disimpan sebagai aktif, sistem meminta langkah persetujuan orang tua/wali: identitas wali dan hubungannya, pemberitahuan tujuan, cara verifikasi, dokumen pendukung, pemverifikasi, dan waktu. Karyawan yang menjadi orang tua atau wali anak itu dapat memberikannya sendiri dan tetap diverifikasi HRD. Data tanpa persetujuan terverifikasi berstatus `MENUNGGU_WALI`. Karena nomor pasal PP 33/2026 `PERLU_CEK`, melanjutkan pemakaian tanpa langkah ini memicu `PERINGATAN` beralasan dan tercatat. Impor (H2) membuat daftar tugas persetujuan per anak.
  - Data anggota keluarga juga menjadi sumber daftar tanggungan BPJS Kesehatan (dipakai fase 2).
- **H1.3 Pendidikan:** jenjang, institusi, jurusan, tahun lulus, nilai akhir (opsional), dan dokumen ijazah. Jenjang memakai daftar baku yang dapat dipetakan ke kategori pendidikan WLKP (H13.4).
- **H1.4 Riwayat:**
  - **Riwayat di tenant** tidak diketik ulang. Riwayat jabatan, mutasi, dan promosi dibaca dari `masa_jabatan` (F4.7). Riwayat status dibaca dari versi `hubungan_kerja` (F5.3, F5.7).
  - **Riwayat kerja sebelumnya** (pemberi kerja, jabatan, periode, alasan keluar).
  - **Sertifikasi dan lisensi** tidak dicatat di tabel fase 1. Pemiliknya adalah `sertifikat_orang` di [PRD Fase 4](PRD-FASE-4-HRMS.md), dengan pengingat H-90, H-30, dan H-7 sebelum kedaluwarsa. Tab Riwayat profil 360 (H1.7) menampilkan data itu bila modulnya aktif. Berkas sertifikat tetap bisa diunggah sebagai dokumen karyawan (H1.5).
  - Catatan disiplin (teguran, SP1–SP3) dibaca dari proses H17, tingkat data `TERBATAS`, hanya terlihat oleh pemegang fitur khususnya dan karyawan yang bersangkutan.
- **H1.5 Dokumen karyawan:**
  - Jenis dokumen berasal dari katalog (KTP, KK, NPWP, ijazah, perjanjian kerja, surat dokter, buku rekening, sertifikat, dan lainnya). Daftar dokumen **wajib** per orang diambil dari template status pekerja (F5.9). Yang disimpan adalah salinan; sistem tidak menyediakan status "dokumen asli ditahan" (Ps 78–79, riset 06 §2.2).
  - Setiap dokumen menyimpan nomor, tanggal terbit, masa berlaku, `berlaku`, `dicatat_pada`, pengunggah, dan hash berkas. Dokumen disimpan di storage per tenant (F13.4) dan dipindai format serta ukurannya.
  - Dokumen yang memuat data spesifik (KTP, KK, surat dokter) mengikuti aturan akses data spesifik: disimpan di bucket privat dengan signed URL berumur pendek, dan dibuka lewat RPC yang mencatat akses baca.
  - Dokumen tidak pernah ditimpa. Versi baru menggantikan versi lama, dan versi lama tetap bisa dilihat sesuai retensi.
  - Kelengkapan dokumen tampil sebagai persentase per orang dan per unit. Dokumen wajib yang hilang atau kedaluwarsa muncul di Pusat Kepatuhan.
- **H1.6 Perubahan data oleh karyawan** (swalayan, fitur `OPSIONAL`): karyawan berakun mengajukan perubahan alamat, kontak, keluarga, rekening, dan pendidikan dengan lampiran. Karyawan kelas C mengajukan lewat kiosk atau proxy. Perubahan baru berlaku setelah diverifikasi pemegang `DATA.VERIFIKASI_PERUBAHAN`. Perubahan data pemegang itu sendiri diverifikasi kursi `CADANGAN`-nya, yang aktif untuk objek itu saja (F15.16).
- **H1.7 Profil 360** per orang: tab Umum (data diri), Status Pekerja (hasil template F5.9), Keluarga, Pendidikan, Riwayat, Dokumen, Cuti, Absensi, dan Audit. Tab dan tombol tunduk pada `fitur_aktif()` dan izin. Atasan hanya melihat data dasar bawahan (F8.3).

### H2. Impor data
- **H2.1** Impor memperluas F5.4 ke objek fase 1: profil lengkap, keluarga, pendidikan, riwayat kerja, dokumen (berkas ZIP dengan berkas indeks), saldo awal cuti, jadwal/roster, dan log absensi historis.
- **H2.2** Setiap objek memakai **template Excel terkunci** yang dihasilkan sistem, dengan dropdown berisi kode yang valid (jenis cuti, kode shift, kode unit). Validator per baris memeriksa format, referensi, duplikat (blind index untuk NIK), dan `cek_kepatuhan` per baris (F10.6).
- **H2.3** Impor tetap **all-or-nothing per batch** dengan mode pratinjau. Pratinjau menampilkan jumlah baris baru, berubah, dan sama, ditambah selisih per field untuk baris yang berubah.
- **H2.4 Saldo awal cuti** saat migrasi wajib menyebut tanggal saldo (`per_tanggal`) dan sumbernya. Saldo awal dicatat sebagai mutasi `SALDO_AWAL` di buku cuti (H5.4), bukan sebagai angka saldo langsung.
- **H2.5 Log absensi historis** diimpor dengan asal data `IMPOR` (enum `asal_data`). Data historis yang lebih tua dari `BACKDATE_HARI` (7 hari) memicu `BACKDATE` (F2.5). Alasan diisi sekali per batch dan dicatat per objek.
- **H2.6** Impor yang sudah dijalankan bisa **dibatalkan** dalam 24 jam bila belum ada data lain yang bergantung padanya. Pembatalan membuat versi pengganti, bukan menghapus, dan tercatat di audit.

### H3. Rute persetujuan (memakai F14 fase 0)
Mesin persetujuan berbasis kursi adalah **F14 PRD Fase 0**: rantai kursi, pengajuan yang melekat ke kursi saat pemangku berganti, aturan kursi kosong (PLT/PLH → kursi atasan → HRD unit, hanya untuk langkah tanpa fitur), delegasi (hanya langkah tanpa fitur), eskalasi SLA, pemisahan tugas, persetujuan massal, dan jejak langkah. Fase 1 tidak membangun mesin sendiri dan hanya **mendeklarasikan rute dan kondisinya**.

- **H3.1 Rute yang dideklarasikan fase 1:**

  | Jenis pengajuan | Rute bawaan dan `fitur_wajib` (F14.11) | Contoh langkah tambahan tenant |
  |---|---|---|
  | `CUTI_IZIN`: cuti dan izin (H5.7) | Kursi atasan langsung | Cuti lebih dari 5 hari naik ke kursi atasan tingkat 2 |
  | `LEMBUR`: lembur (H10.1) | Kursi atasan langsung | Lembur di hari istirahat mingguan atau hari libur nasional naik ke kepala unit |
  | `KOREKSI_ABSENSI`: koreksi absensi (H11.1) | 1 kursi atasan langsung (–); 2 `ABSENSI.KOREKSI_HRD` | – |
  | `TUKAR_SHIFT`: tukar shift (H6.5) | `TUKAR_SHIFT.SETUJUI` untuk unitnya | – |
  | `UBAH_DATA_KARYAWAN`: perubahan data karyawan (H1.6) | `DATA.VERIFIKASI_PERUBAHAN` | Perubahan rekening memakai `REKENING_UBAH` (kelas UANG, F14.10) dan tunduk pada masa tunggu `MASA_TUNGGU_REKENING_MIN` ([PRD Fase 2 Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md)) |
  | `KUNCI_PERIODE_ABSENSI` (H12.4, kelas UANG) | `ABSENSI.KUNCI_PERIODE`; bukan peninjau | – |
  | `PKWT_KEPUTUSAN`: perpanjang, akhiri, atau angkat PKWTT (H15.3) | 1 kursi atasan (–); 2 `KONTRAK.SETUJUI_PKWT`; bukan pengusul dan bukan karyawan yang bersangkutan | Angkat PKWTT menambah langkah kepala divisi |
  | `KELUAR_KARYAWAN`: pengesahan tanggal akhir dan pemicu selain PHK (H16) | 1 kursi atasan (–); 2 `KELUAR.SETUJUI`; bukan pengusul dan bukan karyawan yang bersangkutan | – |
  | `PHK_PENGESAHAN`: jalur PHK dan mangkir (H16.4) | Dua orang pemegang `KELUAR.SETUJUI_PHK` (kursi kedua `direksi`); bukan pengusul | – |
  | `DISIPLIN_SP`: penerbitan teguran tertulis atau SP (H17.4) | `DISIPLIN.TERBITKAN`; bukan pelapor, pemeriksa, atau terperiksa | SP3 menambah langkah kursi `direksi` |
  | `PENGADUAN_TUTUP`: menutup pengaduan (H18.1) | `PENGADUAN.TANGANI` kursi lain; bukan terlapor, bukan atasan terlapor, dan **bukan penangan** | – |
  | `PAKET_DATA_PENGAWAS`: paket data untuk pengawas (H18.2) | `PENGAWAS.SETUJUI_PAKET`; bukan penyusun | – |
  | `PP_PKB_TERBIT`: menerbitkan PP/PKB ke karyawan (H18.3) | `PERATURAN.SETUJUI`; bukan penyusun | – |

  Untuk langkah berfitur, penyetuju **hanya** pemegang fitur pada kursi aktif dengan cakupan objeknya. Delegasi, eskalasi, kursi kosong, dan lompat kursi hanya menuju pemegang sah lain atau kursi `CADANGAN`-nya; selain itu pengajuan **tertahan** dengan peringatan (F14.11). Langkah tambahan tenant menambah persetujuan dan tidak pernah mengganti pemegang fitur. Pemisahan tugas dihitung per **orang**, bukan per kursi (F15).
- **H3.2** Setiap pengajuan fase 1 menyimpan `diajukan_oleh`, `atas_nama`, kanal (F7.1), `asal_data`, dan `idempotency_key`. Status dan jejak langkahnya dikelola F14.

### H4. Kalender kerja, libur nasional, dan cuti bersama
- **H4.1** Kalender **hari libur resmi** (libur nasional) dan **cuti bersama** adalah dua jenis hari yang berbeda (`jenis_hari`: `LIBUR_RESMI`, `CUTI_BERSAMA`) dalam **data global berversi** (seperti rule set F10), disimpan di satu tabel `kalender_hari_libur` milik fase 1 yang dibaca semua fase (audit akhir #32), diisi Super Admin dari Keputusan Presiden dan SKB menteri yang berlaku per tahun, dengan `dasar_hukum`, `sumber_url`, dan `kode_hari_raya` (diisi untuk baris hari raya keagamaan, dipakai THR P12.3). Perubahan di tengah tahun membuat versi baru.
- **H4.2** Tenant dan entitas memakai kalender global, lalu bisa menambah **hari libur perusahaan** dan libur daerah per lokasi kerja.
- **H4.3 Cuti bersama** pelaksanaannya **tidak mengurangi hak cuti tahunan** (Ps 118 ayat (6), `PRIMER`, riset 06 §2.9). Nilai rule set `CUTI_BERSAMA_POTONG_TAHUNAN` sejak 28-10-2026 adalah "tidak memotong", bertanda `wajib_hukum`, lantai `PERINGATAN`. Pilihan memotong adalah pelanggaran: wajib beralasan, tercatat di `pengecualian_kepatuhan`, dan tampil di Pusat Kepatuhan.
- **H4.4 Bekerja di hari libur:**
  - **Hari libur resmi** (Ps 125 ayat (1)–(3), `PRIMER`): pekerja tidak wajib bekerja. Bekerja hanya bila jenis pekerjaannya dijalankan terus-menerus atau ada kesepakatan, dan dibayar lembur (H10.5). Pilihan "masuk kerja biasa" tanpa lembur untuk hari libur resmi memicu `PERINGATAN` beralasan dan tercatat sebagai `LIBUR_RESMI_LEMBUR` dan `LEMBUR_TIDAK_DIBAYAR`. Roster yang menugaskan kerja di hari itu wajib menyebut alasannya (`TERUS_MENERUS` atau `KESEPAKATAN` beserta bukti), dan jamnya otomatis masuk lembur libur. Pelanggarannya adalah aturan `LIBUR_RESMI_LEMBUR`.
  - **Cuti bersama:** tenant memilih per entitas apakah diliburkan, masuk kerja biasa, atau masuk dengan kompensasi. Pilihan ini tidak mengubah H4.3. Cuti bersama yang tanggalnya juga hari libur resmi diperlakukan sebagai hari libur resmi.
  - Karyawan yang bekerja di hari libur resmi dicatat untuk `absensi.libur_nasional_kerja_hari` (G3.2).

### H5. Cuti
- **H5.1 Katalog jenis cuti** memiliki `kode`, nama, `jenis_dasar` (statutori, dikunci platform) atau kebijakan perusahaan (`PERUSAHAAN.*`, F10.8), satuan (hari, setengah hari, jam), hitungan hari (hari kerja atau hari kalender), dibayar/tidak dibayar/dibayar sebagian, butuh dokumen, batas pengajuan mundur, dan kelompok yang berhak (jenis hubungan kerja, jenis kelamin, masa kerja).
- **H5.2 Jenis statutori bawaan.** Semua angka di rule set, bukan di kode, dengan `berlaku_mulai = 2026-10-28` (riset 06 §2.9). Status semua baris statutori `PERLU_CEK`:

  | Kode | Nilai | Upah | Dasar | `tingkat_bukti` |
  |---|---|---|---|---|
  | `CUTI_TAHUNAN` | ≥12 hari kerja setelah 12 bulan bekerja terus-menerus | Penuh | Ps 118 ayat (5), 123 ayat (1) | `PRIMER` |
  | `ISTIRAHAT_PANJANG` | 30 **hari kalender** setelah 5 tahun berturut-turut atau kelipatannya, semua pekerja, tanpa syarat ukuran perusahaan. Meniadakan cuti tahunan tahun berjalan (H5.12) | Penuh | Ps 118 ayat (2) huruf c, (3), (4) | `PRIMER`; masa kerja sebelum 28-10-2026 `TIDAK_DITEMUKAN` |
  | `CUTI_HAID` | Merasakan sakit dan memberi tahu: paling lama 2 hari **pada masa haid**. Surat dokter tidak diminta secara bawaan | Penuh | Ps 120 ayat (1), 149 ayat (2) huruf b | `PRIMER` |
  | `CUTI_MELAHIRKAN` | ≥3 bulan pertama; dapat diperpanjang ≤3 bulan dengan surat dokter karena kondisi khusus ibu/anak | Bulan 1–4: 100%; bulan 5–6: 75% | Ps 121 ayat (2)–(3), 123 ayat (2)–(3); UU 4/2024 Pasal 4 ayat (3)–(5), 5 ayat (2) | `PRIMER` |
  | `CUTI_KEGUGURAN` | 1,5 bulan atau sesuai surat dokter/bidan | Penuh | Ps 121 ayat (4), 123 ayat (2) | `PRIMER` |
  | `CUTI_PENDAMPINGAN_SUAMI` | Istri melahirkan: 2 hari, dapat diberikan ≤3 hari **berikutnya** atau sesuai kesepakatan (2 + sampai 3). Istri keguguran: 2 hari | Penuh | Ps 124, 149 ayat (4); UU 4/2024 Pasal 6 | `PRIMER` |
  | `IZIN_ALASAN_PENTING` | Menikah 3; menikahkan, mengkhitankan, membaptiskan anak masing-masing 2; suami/istri, orang tua, mertua, anak, atau menantu meninggal 2; anggota serumah meninggal 1. Istri melahirkan/keguguran dicatat hanya sebagai `CUTI_PENDAMPINGAN_SUAMI` agar tidak terhitung ganda | Penuh | Ps 149 ayat (2) huruf c, ayat (4) | `PRIMER` |
  | `SAKIT` | Dengan surat dokter, selama sakit | 4 bulan I 100%; 4 bulan II 75%; 4 bulan III 50%; selanjutnya 25% sampai PHK | Ps 149 ayat (3) | `PRIMER` |
  | `IBADAH_KEAGAMAAN` | Ibadah yang diwajibkan agama. Lama hari tidak ditetapkan UU dan diisi kebijakan tenant | Dibayar | Ps 119, 149 ayat (2) | `PRIMER`; lama hari `TIDAK_DITEMUKAN` |
  | `KEWAJIBAN_NEGARA` | Menjalankan kewajiban terhadap negara. Lama hari tidak diisi platform | Dibayar | Ps 149 ayat (2) | `PRIMER` |
  | `TUGAS_SERIKAT` | Menjalankan tugas serikat pekerja. Lama hari tidak diisi platform | Dibayar | Ps 149 ayat (2) | `PRIMER` |
  | `TUGAS_BELAJAR` | Menjalankan tugas belajar. Lama hari tidak diisi platform | Dibayar | Ps 149 ayat (2) | `PRIMER` |
  | `MOGOK_SAH` | Status ketidakhadiran, bukan saldo cuti. Sistem tidak menilai sah atau tidaknya mogok; HRD mengisi dasar dokumen | Dibayar | Ps 119, 149 ayat (2). Pasal tentang mogok hanya dibaca sekilas (riset 06 §0) | `PRIMER` |
  | `CUTI_DI_LUAR_TANGGUNGAN` | Kebijakan perusahaan, mengubah status kepegawaian (F5.7) bila melebihi ambang tenant | Kebijakan | `PERUSAHAAN.*` (F10.8) | Bukan aturan platform |

  - Bersedia bekerja tetapi tidak dipekerjakan (dirumahkan): upah wajib dibayar (Ps 149 ayat (2) huruf f). Statusnya dikelola F5.7 (`DIRUMAHKAN`) dan harinya tidak dihitung alpa.
  - Data haid, keguguran, dan kehamilan beserta lampirannya adalah data kesehatan (tingkat `SPESIFIK`, F5.2).
  - Nilai di tabel ini baru bisa berstatus `TERVERIFIKASI` setelah Super Admin mencocokkan halaman dengan PDF resmi (riset 06 §4 butir 1).
- **H5.3 Kebijakan cuti tenant** (`kebijakan_cuti`, berversi): hak per tahun per kelompok (grade, jenis hubungan kerja, masa kerja bertingkat), metode akrual, carry-over, batas saldo minus, dan pembulatan. Hak di bawah minimum statutori memicu `cek_kepatuhan` (lantai `PERINGATAN`) dan, bila diteruskan, baris `pengecualian_kepatuhan` (F5.6 aturan lintas jenis, audit T1). Kebijakan yang lebih baik dari minimum tidak dianggap pengecualian.
- **H5.4 Buku cuti (ledger).** Saldo **tidak pernah disimpan sebagai angka yang ditimpa**. Saldo adalah jumlah mutasi append-only: `SALDO_AWAL`, `AKRUAL`, `PEMAKAIAN`, `PEMBATALAN`, `CARRY_OVER`, `HANGUS`, `PENYESUAIAN` (wajib alasan), `CUTI_BERSAMA` (hanya dipakai bila tenant memilih memotong dan pengecualiannya tercatat, H4.3), `DITIADAKAN_ISTIRAHAT_PANJANG` (H5.12), `KOMPENSASI`. Setiap mutasi menyimpan `berlaku`, `dicatat_pada`, sumber, dan aktor.
- **H5.5 Akrual:** pilihan tenant per kebijakan, yaitu `DIMUKA` (seluruh hak di awal tahun atau tanggal jatuh hak), `BULANAN` (1/12 per bulan), atau `PRORATA_MASUK` (karyawan baru). Tanggal jatuh hak bisa tanggal masuk (anniversary) atau tahun kalender. Akrual dijalankan job idempoten per orang per tanggal. Pemicunya berjalan tiap jam dalam UTC dan memproses entitas yang `hari_ini(entitas)`-nya sudah berganti.
- **H5.6 Carry-over dan hangus:** batas hari yang boleh dibawa, batas waktu pemakaian sisa (misalnya sampai 30 Juni), dan pengingat H-30 sebelum hangus ke karyawan dan atasan. UU tidak menetapkan batas waktu gugur; pelaksanaannya diatur PK/PP/PKB (Ps 118 ayat (7)). Karena itu kebijakan hangus `CUTI_TAHUNAN` **merujuk dokumen PK, PP, atau PKB** yang diunggah beserta nomor pasalnya. Mengaktifkannya tanpa rujukan memicu `CUTI_HANGUS_DASAR` (`PERINGATAN`, wajib beralasan, tercatat di `pengecualian_kepatuhan`). Job hangus hanya berjalan untuk kebijakan yang sudah punya rujukan atau alasan tercatat, dan setiap mutasi `HANGUS` menyimpan salah satunya. Cuti yang belum diambil dan belum gugur menjadi masukan UPH (Ps 232 ayat (4)).
- **H5.7 Pengajuan cuti** lewat web, mobile, kiosk (kelas C, QR + PIN karena berefek hukum, F11.2), atau proxy. Sistem langsung menampilkan saldo sebelum dan sesudah, hari yang terpotong (untuk jenis berhitungan hari kerja: tanpa libur dan hari non-kerja sesuai jadwal H6; untuk jenis berhitungan hari kalender: semua hari), bentrok dengan cuti rekan satu unit, dan dokumen yang diminta. Target: pengajuan cuti selesai dalam ≤3 langkah (riset bagian 7).
- **H5.8 Validasi pengajuan:** saldo cukup (atau batas minus), masa kerja memenuhi syarat, tumpang-tindih dengan cuti lain atau absensi tercatat, dokumen wajib, batas pengajuan mundur. Pengajuan untuk tanggal lebih dari `BACKDATE_HARI` (7 hari) ke belakang memicu `BACKDATE`. Semua lewat `cek_kepatuhan` di server.
- **H5.9 Pembatalan dan perubahan:** cuti yang belum dimulai bisa dibatalkan pengaju. Cuti yang sudah berjalan atau lewat hanya bisa dikoreksi lewat alur koreksi (H11) dan, bila periodenya sudah dikunci, memicu versi ringkasan baru (H12.5).
- **H5.10 Cuti panjang** (melahirkan, sakit berkepanjangan, di luar tanggungan) dicatat sebagai rentang, mengisi kalender absensi otomatis, dan menghasilkan rincian upah sebagian untuk payroll (H12.2).
- **H5.11 Tampilan:** karyawan melihat saldo per jenis, riwayat mutasi, dan tanggal hangus. Atasan melihat kalender cuti tim (kursi bawahan): tanggal dan jenis cuti, tanpa dokumen pendukung atau diagnosis. Jenis cuti bertingkat `SPESIFIK` (haid, keguguran, melahirkan, sakit) **tidak tampil**; atasan hanya melihat "tidak hadir" (audit akhir #34). Penyetuju melihat jenisnya hanya bila perlu untuk memutuskan, di layar persetujuan, dan pembacaannya masuk `log_akses_baca`. Pembatasan yang sama berlaku untuk daftar bentrok cuti (H5.7), roster, notifikasi, dan ekspor. Tampilan ini melampaui data dasar F8.3, sehingga fase 1 mendaftarkannya di registri `hak_bawaan_atasan` (F7.1): kode fitur `CUTI.KALENDER_TIM`, tingkat data `DASAR` ditambah tanggal dan jenis cuti non-`SPESIFIK`, cakupan bawahan rekursif, aksi lihat. Pengajuan atas nama bawahan lewat proxy (F11.4) tidak memerlukan perluasan karena sudah diatur F11.4. HRD melihat rekap saldo per unit dan liabilitas saldo (jumlah hari terutang).
- **H5.12 Aturan buku untuk `ISTIRAHAT_PANJANG`** (Ps 118 ayat (2) huruf c, (3), (4)):
  - Hak 30 hari kalender ditambahkan sebagai mutasi `AKRUAL` saat masa kerja berturut-turut mencapai 5 tahun dan setiap kelipatannya. Pemakaian dihitung hari kalender, termasuk hari libur dan hari istirahat, dan dibayar penuh.
  - Mulai menjalani istirahat panjang membuat mutasi `DITIADAKAN_ISTIRAHAT_PANJANG` pada `CUTI_TAHUNAN` **tahun berjalan** sebesar hak yang belum dipakai dan mencegah akrual baru tahun itu. Hak yang sudah dipakai sebelumnya tidak ditagih kembali otomatis; kasusnya masuk daftar tugas HRD. Pengajuan menampilkan dampak ini sebelum dikirim. Pembatalan istirahat panjang sebelum dimulai tidak mengubah cuti tahunan.
  - Saldo carry-over tahun sebelumnya tidak ikut ditiadakan oleh aturan platform. Batas "tahun berjalan" (tahun kalender atau tahun jatuh hak) mengikuti kebijakan tenant, `PERLU_CEK`.
  - Masa kerja sebelum 28-10-2026 dan gugurnya hak yang tidak diambil **tidak diatur** (`TIDAK_DITEMUKAN`, riset 06 §4 butir 5). Platform tidak menetapkan default. Tenant wajib memilih kebijakan masa kerja secara eksplisit (`PERUSAHAAN.*`), pilihannya tercatat, dan laporan menampilkan jumlah hak menurut kedua cara hitung. Platform tidak menyediakan job `HANGUS` untuk jenis ini (`KEBIJAKAN_PLATFORM`).
  - Hak di bawah nilai ini memicu `cek_kepatuhan` seperti H5.3.

### H6. Jadwal kerja: pola, shift, dan roster
- **H6.1 Pola kerja** (`pola_kerja`, berversi) per hubungan kerja, diisi template F5.9: hari kerja per minggu (5 atau 6), jam kerja per hari, jam kerja per minggu, dan istirahat. Batas diambil dari rule set:
  - `JAM_KERJA_MINGGUAN`: 7 jam × 6 hari atau 8 jam × 5 hari, 40 jam per minggu (Ps 115, `PRIMER`). `PERLU_CEK`.
  - `ISTIRAHAT_HARIAN`: istirahat ≥½ jam setelah 4 jam terus-menerus, tidak dihitung jam kerja (Ps 118 ayat (2) huruf a, `PRIMER`). `PERLU_CEK`.
  - `ISTIRAHAT_MINGGUAN`: 1 hari untuk 6 hari kerja atau 2 hari untuk 5 hari kerja, upah penuh (Ps 118 ayat (2) huruf b, 123 ayat (1), `PRIMER`). `PERLU_CEK`.
  - `JAM_MAGANG`: peserta magang 8 jam/hari dan 40 jam/minggu (Ps 38, `PRIMER`). `PERLU_CEK`.
  - Pola 6 hari kerja wajib menandai **hari kerja terpendek** (bila ada), karena pengali lembur libur berbeda pada hari itu (H10.5).
  - Sektor tertentu dikecualikan (Ps 115, diatur PP). Aturan pengecualian (misalnya pertambangan, migas) disimpan di rule set dengan dasar hukumnya, `PERLU_CEK`.
- **H6.2 Definisi shift:** kode, jam mulai dan selesai (boleh lintas tengah malam), istirahat terjadwal, toleransi terlambat dan pulang cepat, jendela absen masuk/keluar, penanda shift malam (untuk `absensi.shift_malam_kali`), dan lokasi/geofence yang berlaku.
- **H6.3 Roster** per unit atau lokasi: pola rotasi (misalnya 2 pagi–2 siang–2 malam–2 libur), roster mingguan atau bulanan, penugasan massal dengan seret dan lepas, salin dari periode sebelumnya, dan pratinjau pelanggaran sebelum diterbitkan (jam mingguan, istirahat antar-shift, hari istirahat, aturan H6.7).
- **H6.4** Roster yang sudah **diterbitkan** menjadi jadwal resmi. Perubahan setelah terbit membuat versi baru dan memberi tahu karyawan terdampak. Karyawan kelas C melihat jadwalnya di kiosk.
- **H6.5 Tukar shift** antar-karyawan dalam unit yang sama dengan persetujuan pemegang `TUKAR_SHIFT.SETUJUI` unit itu (rute H3.1, mesin F14). Tukar shift tidak boleh membuat salah satu pihak melanggar aturan jam kerja tanpa alasan tercatat.
- **H6.6** Jadwal dan tanggal shift dievaluasi dengan zona waktu lokasi kerja (F1.4). Shift lintas tengah malam dihitung ke tanggal **mulai** shift. Semua "hari ini" lainnya (akrual, hangus, batas mundur, tenggat, status) memakai `hari_ini(entitas)` (F1.4). `current_date` dilarang di SQL bisnis dan RLS, dan zona waktu tidak disetel per sesi (riset 08 §2.10).
- **H6.7 Pemeriksaan shift khusus** (riset 06 §2.5) saat roster dibuat, diterbitkan, ditukar, dan saat lembur diajukan. Semua `PRIMER`, `PERLU_CEK`, lantai `PERINGATAN`:
  - `SHIFT_MALAM_PEREMPUAN`: shift pukul 23.00–07.00 wajib disertai makanan/minuman bergizi, antar-jemput, dan keamanan (Ps 114 ayat (3)). Penyusun roster mengisi daftar periksa fasilitas per shift atau lokasi.
  - `SHIFT_PEREMPUAN_BAWAH_18`: perempuan di bawah 18 tahun dilarang bekerja pukul 21.00–07.00 (Ps 114 ayat (2) huruf a).
  - `SHIFT_HAMIL`: perempuan hamil dilarang bekerja pukul 23.00–07.00 dan dilarang pada pekerjaan berisiko (surat medis) (Ps 114 ayat (2) huruf c–d). Status hamil adalah data `SPESIFIK`: penyusun roster hanya melihat "jam ini perlu ditinjau HRD", tanpa alasan. Melanjutkannya hanya lewat HRD dengan alasan (`PERINGATAN`), dan pembacaan alasannya oleh HRD tercatat. Status hanya berasal dari pemberitahuan karyawati.
  - `JAM_REMAJA`: anak 15–<18 tahun hanya untuk pekerjaan ringan, ≤3 jam/hari, pukul 06.00–18.00, dengan izin tertulis dan perjanjian orang tua/wali, tidak mengganggu sekolah, K3, dan upah (Ps 107, Ps 1 angka 33). Varian `BAKAT_MINAT`: ≤3 jam/hari dan 12 jam/minggu (Ps 109). Kelayakan mempekerjakan dan dokumennya diperiksa M7.8 fase 4.
  - `TEMPAT_KERJA_ANAK`: tempat kerja anak dipisah dari pekerja dewasa (Ps 110). Roster meminta konfirmasi lokasi terpisah.

### H7. Absensi: kanal dan alur
- **H7.1 Kejadian absen** (`kejadian_absen`) adalah catatan mentah append-only: orang, jenis (`MASUK`, `KELUAR`, `MULAI_ISTIRAHAT`, `SELESAI_ISTIRAHAT`), waktu perangkat, waktu server, zona waktu, kanal (F7.1), asal data (`MANUAL`, `IMPOR`, `MESIN`, `KOREKSI`, `INTEGRASI`, atau `PROXY`), perangkat, lokasi (bila ada), metode verifikasi, skor risiko (H8), dan `idempotency_key` dari klien. Kejadian mentah **tidak pernah diubah**. Hasil olahan harian ada di `absensi_harian`.
- **H7.2 Kanal yang didukung** (masing-masing fitur di katalog F7.1 dengan `syarat_akun` dan toggle 3 tingkat):

  | Kanal | `syarat_akun` | Identifikasi | Catatan |
  |---|---|---|---|
  | Kiosk/tablet bersama | `TANPA_AKUN` | QR kartu ditambah foto atau PIN, atau wajah (bila disetujui, H9) | Absen bukan aksi berefek hukum, sehingga QR + foto cukup. Pengajuan cuti dan sanggahan tetap butuh QR + PIN (F11.2). Token perangkat dan batasan jaringan lokasi (F11.1) |
  | Web di HP (PWA, kanal `MOBILE`) | `WAJIB` | Akun, selfie opsional | **Daring saja.** Tanpa deteksi lokasi tiruan dan tanpa janji antimanipulasi (H8.4). Karyawan kelas C memakai kiosk, mesin, atau proxy |
  | Mesin fingerprint/wajah | `TANPA_AKUN` | Templat di mesin | Asal data `MESIN`. Lewat gateway lokasi (H7.5) atau impor berkas (asal data `IMPOR`) |
  | Web | `WAJIB` | Akun | Untuk staf kantor; bisa dibatasi ke IP kantor |
  | Proxy | `TANPA_AKUN` (untuk subjek) | Sesi proxy (F11.4) | Asal data `PROXY`. Supervisor mengabsenkan atas nama karyawan, wajib alasan, bisa disanggah selama `MASA_SANGGAH_HARI` |

- **H7.3 Status absen hari ini selalu terlihat** oleh karyawan setelah absen: di layar kiosk (nama, jam, status diterima), di aplikasi, dan di riwayat. Ini menjawab keluhan "status absen tidak terlihat" (riset 03 bagian 5).
- **H7.4 Absen HP hanya daring (web/PWA; keputusan pemilik 30 November 2026):**
  - Absen sah hanya setelah **server mengonfirmasi**. Layar menampilkan "belum tercatat" sampai konfirmasi diterima, sehingga karyawan tidak mengira sudah absen.
  - Saat koneksi putus, halaman yang masih terbuka boleh mencoba ulang dengan `idempotency_key` yang sama. Waktu yang dicatat adalah **waktu server saat diterima**. Tidak ada antrean absen yang disimpan di browser, karena penyimpanannya dapat terhapus (riset 08 §2.7 butir 7.7).
  - Karyawan tanpa sinyal memakai kiosk, mesin absen (gateway menyimpan antrean, H7.5), proxy, atau koreksi absensi (H11). Layar gagal menampilkan pilihan itu.
  - Izin lokasi atau kamera yang ditolak browser mengikuti fallback H7.6, bukan pemblokiran.
  - Kiosk berbasis browser juga hanya daring. Cadangannya lembar absensi cetak (H13.5) yang dimasukkan lewat koreksi.
- **H7.5 Mesin absen** terhubung lewat **gateway lokasi** di jaringan lokal (riset 08 §2.7 butir 7.11–7.13):
  - Gateway berbicara protokol mesin di LAN, lalu mengirim ke server lewat TLS dengan **kunci per lokasi** yang bisa dicabut dan diputar. Endpoint protokol mesin (misalnya ADMS) tidak dibuka ke internet. Nomor seri hanya pengenal, **bukan rahasia** dan bukan autentikasi.
  - Gateway menyimpan antrean saat internet putus dan mengirim ulang secara idempoten. Kunci lokasi hanya berlaku untuk perangkat terdaftar di lokasi itu.
  - Adaptor per merek. Perilaku ZKTeco dan Hikvision berasal dari sumber sekunder, sedangkan protokol Solution belum terjawab; ketiganya diuji dengan perangkat nyata (spike S11) sebelum dijanjikan. Jalur impor berkas selalu tersedia.
  - Pemetaan ID pengguna mesin ke `orang` dikelola HRD. Log dengan ID tak dikenal masuk antrean "belum terpetakan", tidak dibuang. Jam mesin yang menyimpang dari waktu server ditandai. Log ganda dari tarikan berulang dideduplikasi.
- **H7.6 Fallback bertingkat** saat metode utama gagal (wajah tidak dikenali, jari kapalan, GPS tidak akurat): PIN, lalu foto + verifikasi pemegang `ABSENSI.VERIFIKASI_FALLBACK`, lalu proxy. Setiap fallback tercatat dengan metodenya dan masuk analitik anomali. Karyawan tidak pernah diblokir dari absen hanya karena biometrik gagal.
- **H7.7 Pengolahan harian** (`absensi_harian`) memasangkan kejadian dengan jadwal (H6): hadir, terlambat (menit), pulang cepat (menit), tidak absen keluar, alpa, cuti, izin, sakit, libur, dan kerja di hari libur. Aturan pemasangan (kejadian pertama/terakhir, jendela shift, shift lintas hari) diatur per tenant. Tidak absen keluar tidak otomatis dianggap alpa; status `TIDAK_LENGKAP` masuk daftar tugas koreksi. Jeda laktasi dalam waktu kerja (Ps 114 ayat (1) huruf b, 122) tidak mengurangi jam kerja.
- **H7.8 Peringatan kepatuhan otomatis** dari data absensi:
  - `HARIAN_LEPAS_21_HARI`: harian lepas yang bekerja ≥21 hari per bulan selama ≥3 bulan berturut-turut memunculkan peringatan "demi hukum menjadi PKWTT" (PP 35/2021 Pasal 10 jo. Ps 310; audit H5). Keberlakuan terhadap UU 27/2026 adalah Tafsir (riset 06 §2.3).
  - `MANGKIR_5_HARI`: tidak hadir ≥5 hari kerja berturut-turut tanpa keterangan tertulis dengan bukti (bukti paling lambat pada hari pertama masuk) memunculkan daftar tugas HRD untuk **2 panggilan patut dan tertulis**. Menurut Ps 231 huruf j dan Ps 243, ini PHK yang **dikualifikasikan mengundurkan diri**, dengan hak UPH dan uang pisah. Catatan audit H15 dikoreksi. Sistem **tidak** otomatis mengubah status menjadi `BERHENTI` (F5.7) atau menghitung haknya.
  - `JAM_REMAJA`: realisasi jam pekerja anak melebihi H6.7. Aturan ini **tidak** berlaku untuk PKL.
  - `PKL_SYARAT`: peserta PKL di bawah 18 tahun wajib berusia minimal 14 tahun, PKL-nya bagian kurikulum yang disahkan, dengan petunjuk, bimbingan, pengawasan, dan K3 (Ps 108, `PRIMER`, `PERLU_CEK`). Ps 108 tidak menetapkan batas jam harian. Batas jam dari sekolah atau tenant dicatat sebagai `PERUSAHAAN.*`. Pemeriksaan dokumennya dimiliki F5.6; fase 1 memeriksa kelengkapannya sebelum jadwal diterbitkan.
  - `JAM_MAGANG`: realisasi jam magang melebihi 8 jam/hari atau 40 jam/minggu (Ps 38).

### H8. Anti-kecurangan: geofence dan skor risiko
- **H8.1 Geofence** per lokasi kerja: poligon atau lingkaran dengan radius, beberapa titik per lokasi, dan geofence sementara untuk proyek. Karyawan lapangan bisa diberi mode `BEBAS_LOKASI` dengan pencatatan lokasi tanpa batasan.
- **H8.2 Sinyal risiko** yang tersedia di web:
  - akurasi GPS, jarak terhadap geofence, dan kecepatan perpindahan yang tidak realistis antar-kejadian;
  - alamat IP dan jaringan dibandingkan dengan jaringan lokasi terdaftar;
  - pengenal perangkat browser (bisa dihapus pengguna, sehingga hanya sinyal): perangkat yang dipakai lebih dari satu orang, atau satu orang berganti perangkat berulang;
  - pola fallback dan hasil verifikasi foto atau wajah.
- **H8.3 Skor risiko** per kejadian dihitung **di server** dari sinyal di atas. Tenant memilih tindakan per tingkat risiko: terima, terima dengan tanda `PERLU_TINJAU`, atau minta verifikasi ulang (selfie/fallback). Kejadian berisiko tinggi tetap disimpan dan tidak dihapus.
- **H8.4 Lokasi tiruan tidak terdeteksi.** API lokasi browser tidak memuat penanda lokasi tiruan (riset 08 §2.7 butir 7.1). Setiap absen web di HP ditandai `TANPA_DETEKSI_LOKASI_TIRUAN`, dan kanal ini bisa dimatikan per unit (Tingkat 2). Antarmuka, kontrak, dan materi pemasaran **tidak boleh** menyebut aplikasi bisa mendeteksi GPS palsu. Unit yang butuh kepastian kehadiran memakai kiosk atau mesin absen.
- **H8.5 Analitik anomali:** dasbor per unit untuk lokasi melompat, absen beruntun dari perangkat yang sama, pola fallback berulang, dan absen di luar geofence. Peringatan dikirim ke kursi pemegang `ABSENSI.TINJAU_RISIKO`.
- **H8.6** Tanda kecurangan adalah **indikasi untuk ditinjau manusia**, bukan sanksi otomatis. Keputusan disiplin dibuat HRD dan tercatat.

### H9. Biometrik dan privasi (UU PDP)
- **H9.1** Data biometrik (templat wajah dan sidik jari) adalah **data pribadi spesifik** (UU 27/2022 Pasal 4 ayat (2)). PP 33/2026 sebagai aturan pelaksananya berlaku 16-01-2027 (`SEKUNDER_KONSISTEN`; naskah resminya tidak berhasil diambil, riset 07 §6). Perlindungannya termasuk "tidak bisa dilonggarkan" (F10.7), sehingga aturan di bagian ini **tidak** mengikuti penegakan longgar.
- **H9.2 Gerbang DPIA** mengikuti **satu aturan fase 0** (F10.7, F13.6; audit akhir #11): fitur berisiko tinggi tertutup selama belum ada entri disetujui di `register_dpia`. Di fase 1 ini mencakup biometrik serta pemantauan lokasi dan skor risiko absensi (H8). Toggle fiturnya tidak bisa dinyalakan untuk entitas sebelum entri itu ada. Aturan ini `KEBIJAKAN_PLATFORM`, dasarnya UU 27/2022 Pasal 34. Fase 1 tidak punya tabel DPIA sendiri.
- **H9.3 Persetujuan per orang:** sebelum pendaftaran biometrik, karyawan menerima pemberitahuan (tujuan, data yang disimpan, retensi, hak) dan memberi persetujuan yang tercatat (kiosk, akun, atau formulir bertanda tangan yang diunggah). Penarikan persetujuan bisa dilakukan kapan saja dan berlaku paling lambat hari kerja berikutnya.
- **H9.4 Alternatif non-biometrik wajib selalu tersedia** (QR + PIN, kartu, PIN + foto). Menolak biometrik tidak boleh berakibat merugikan karyawan.
- **H9.5 Penyimpanan:**
  - Simpan **templat** (vektor fitur), bukan foto mentah, bila teknologi mendukung. Templat dienkripsi dengan kunci `BIOMETRIK` per orang yang dibungkus kunci tenant (envelope, §4 Model data PRD Fase 0).
  - Foto absen (selfie/kiosk) adalah bukti kehadiran, bukan data pendaftaran. Retensinya diatur kelas `FOTO_ABSEN` di tabel `retensi_kelas_data` (fase 0) dengan arah `HANYA_TURUN` (tenant hanya boleh mempersingkat). Nilai awal 90 hari berstatus `PERLU_CEK` hukum. Setelah masa itu foto dihapus otomatis kecuali sedang dalam sengketa.
  - **Kejadian absen bukan foto absen.** Kejadian absen (waktu, lokasi kejadian, metode dan hasil verifikasi, skor risiko), `absensi_harian`, lembur, cuti, dan `ringkasan_absensi` masuk kelas `PAYROLL_DAN_BUKTI_HAK`: minimum 10 tahun sejak akhir tahun buku (KUP Pasal 28 ayat (11), UU 8/1997), `HANYA_NAIK`, dan **tidak dihapus otomatis** setelah 10 tahun. Alasannya, tuntutan upah tidak punya batas waktu (Ps 152). Penghapusan setelah itu adalah keputusan tenant yang dicatat. Keseimbangannya dengan minimisasi data pribadi menunggu opini hukum. Menghapus foto tidak menghapus kejadiannya; kejadian menyimpan hash foto dan hasil verifikasi.
  - Untuk mesin pihak ketiga, templat tinggal di mesin. Aplikasi hanya menerima ID dan waktu. Pemasok mesin yang memproses data pribadi dicatat di `daftar_subprosesor` (F13.6).
- **H9.6 Liveness check** wajib untuk pencocokan wajah di kiosk dan mobile, untuk mencegah foto atau video.
- **H9.7** Saat hubungan kerja berakhir atau persetujuan ditarik, templat dihapus dengan memusnahkan **hanya kunci `BIOMETRIK`** milik orang itu. Kunci dipisah per orang × tujuan (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`), sehingga audit, kinerja, dan data sensitif lain tetap terbaca (audit akhir #1). Penghapusan tercatat (F13.3). Pagar dokumen 10 tahun berlaku juga untuk kunci per orang: kunci yang melindungi satu-satunya salinan dokumen wajib simpan tidak boleh dimusnahkan. Klaim crypto-shredding terbatas pada kolom terenkripsi yang kuncinya berada di luar cadangan.

### H10. Lembur
- **H10.1 Dua syarat lembur** (Ps 116 ayat (1) huruf a–b, `PRIMER`, riset 06 §2.8), keduanya wajib untuk setiap lembur: **persetujuan pekerja** dan **perintah tertulis atau lewat media digital**. Pengajuan sebelum dikerjakan memuat tanggal, jam rencana, dan alasan. Perintah dicatat dengan pemberi perintah, kursi, dan waktu; persetujuan dicatat terpisah oleh pekerja (akun, kiosk QR + PIN, atau proxy yang bisa disanggah). Pengajuan oleh karyawan baru lengkap setelah atasan menerbitkan perintah. Daftar pelaksanaan lembur mengikuti PP 35/2021 Pasal 28. Lembur ≥4 jam memunculkan informasi kewajiban makanan dan minuman ≥1.400 kkal yang tidak boleh diganti uang (PP 35/2021 Pasal 29).
- **H10.2 Batas lembur** dari rule set: `LEMBUR_BATAS_HARIAN` 4 jam dan `LEMBUR_BATAS_MINGGUAN` 18 jam (Ps 116 ayat (1) huruf c, `PRIMER`). `PERLU_CEK`, sehingga mode maksimal `PERINGATAN`. Kebijakan perusahaan boleh lebih ketat (F10.8, misalnya `PERUSAHAAN.LEMBUR_MAKS_HARIAN`).
  - **Dua total mingguan:** (1) lembur hari kerja dan (2) **gabungan** dengan lembur hari istirahat mingguan dan hari libur resmi. Apakah total kedua tunduk pada batas 18 jam berstatus `BERTENTANGAN`: Penjelasan Ps 116 memasukkannya ke waktu kerja lembur, sedangkan PP 35/2021 Pasal 26 ayat (2) mengecualikannya dan Ps 125 menyediakan tarif untuk jam yang lebih panjang. Peringatan diperiksa pada **keduanya** sampai aturan pelaksana terbit, dengan teks yang menyebut status itu. Tidak ada vonis pelanggaran dari total kedua saja.
  - Kedua total terlihat oleh karyawan, atasan, dan HRD.
  - **Golongan jabatan tanpa lembur:** default lembur dibayar untuk semua jabatan. UU tidak memuat pengecualian jabatan, sedangkan PP 35/2021 Pasal 27 ayat (2)–(5) membolehkannya (`BERTENTANGAN`). Pengecualian jabatan dicatat sebagai `pengecualian_kepatuhan` dengan dasar PK/PP/PKB.
- **H10.3 Realisasi:** jam lembur aktual diambil dari kejadian absen. Yang masuk ringkasan adalah **nilai terkecil** antara jam disetujui dan jam aktual, kecuali atasan menyetujui kelebihannya. Jam aktual dan jam disetujui **keduanya disimpan dan terlihat oleh karyawan**.
  - **`LEMBUR_TIDAK_DIBAYAR`** (`wajib_hukum`, lantai `PERINGATAN`; audit akhir #8): setiap selisih jam aktual − jam dibayar dan setiap penandaan "bukan lembur" wajib beralasan dan menjadi baris `pengecualian_kepatuhan` per orang per hari, tampil di Pusat Kepatuhan. Fase 1 mengevaluasi selisih aktual terhadap jam yang masuk ringkasan; fase 2 mengevaluasi jam yang dibayar. Satu selisih dicatat sekali. Jam aktual selalu disimpan.
- **H10.4 Lembur tanpa pengajuan** (pulang jauh melewati jadwal) masuk daftar "lembur belum diajukan" untuk diajukan susulan atau ditandai bukan lembur dengan alasan. Penandaan "bukan lembur" terlihat oleh karyawan dan bisa disanggah selama `MASA_SANGGAH_HARI` (H11.4). Pengajuan susulan tidak memalsukan waktu perintah: ketiadaan perintah atau persetujuan sebelum dikerjakan memicu `LEMBUR_PERINTAH` atau `LEMBUR_PERSETUJUAN_PEKERJA`, dan jam yang dikerjakan tetap dicatat.
- **H10.5** Ringkasan memecah jam lembur yang disetujui **per jam ke-n per hari** dan per jenis hari agar kalkulator fase 2 memakai pengali rule set `LEMBUR_PENGALI` (Ps 116 ayat (2), 125 ayat (3)–(4), `PRIMER`, `PERLU_CEK`):

  | Jenis hari | Pengali upah sejam |
  |---|---|
  | Hari kerja | Jam ke-1: 1,5×; jam berikutnya: 2× |
  | Hari istirahat mingguan atau libur resmi, pola 6 hari kerja | Jam 1–7: 2×; jam 8: 3×; jam 9–11: 4× |
  | Libur resmi yang jatuh di **hari kerja terpendek**, pola 6 hari kerja | Jam 1–5: 2×; jam 6: 3×; jam 7–9: 4× |
  | Hari istirahat mingguan atau libur resmi, pola 5 hari kerja | Jam 1–8: 2×; jam 9: 3×; jam 10–12: 4× |

  Upah sejam = (upah pokok + tunjangan tetap) / 173 (Ps 116 ayat (3), 125 ayat (5)) dan dihitung fase 2 (G1.2). Fase 1 hanya menerbitkan jam, jenis hari, pola hari kerja, dan penanda hari kerja terpendek di `absensi_harian`, yang menjadi sumber `absensi.lembur_jam_libur_terpendek[n]` (H12.2). Jam di luar rentang tabel tidak dihilangkan; jam itu tetap diterbitkan dan ditandai untuk ditinjau.

- **H10.6 Dilarang:** fitur yang menyembunyikan jam lembur aktual dari karyawan, atau yang mencatat jam lembur berbeda untuk karyawan dan untuk laporan, tidak dibangun (larangan X1 dan X5).

### H11. Koreksi absensi dan masa sanggah
- **H11.1 Pengajuan koreksi** oleh karyawan (lupa absen, mesin rusak, dinas luar) atau oleh HRD/supervisor, dengan alasan, bukti, dan jam yang diusulkan. Koreksi melewati mesin persetujuan F14 dengan rute H3.1.
- **H11.2** Koreksi **tidak mengubah kejadian mentah**. Koreksi menambah kejadian dengan asal data `KOREKSI` atau versi baru `absensi_harian` dengan `koreksi_id`. Versi lama ditutup dengan mengisi `dicatat_sampai` satu kali; isi bisnisnya tidak pernah diubah (bitemporal F2.5).
- **H11.3** Koreksi bertanggal berlaku lebih dari `BACKDATE_HARI` (7 hari) sebelum `dicatat_pada` memicu `BACKDATE` (lantai `PERINGATAN`, wajib beralasan, tercatat di Pusat Kepatuhan).
- **H11.4 Masa sanggah** `MASA_SANGGAH_HARI` (14 hari, rule set, F4.9): setiap koreksi, absen proxy, penandaan "bukan lembur", atau pengajuan cuti lewat proxy yang mengurangi hak karyawan diberitahukan ke karyawan (akun atau kiosk). Karyawan bisa menyanggah dalam masa itu. Sanggahan ditinjau pemegang `ABSENSI.KOREKSI_HRD` atau, bila ia pembuat keputusan asal, kursi `CADANGAN`-nya. Hasilnya tercatat.
- **H11.5** Batas mundur pengajuan koreksi oleh karyawan diatur tenant (misalnya 3 hari kerja). Lewat batas itu, hanya pemegang `ABSENSI.KOREKSI_HRD` yang bisa mengoreksi.

### H12. Periode absensi dan `ringkasan_absensi`
- **H12.1 Periode absensi** per entitas (misalnya 21–20, sesuai G3.4) dengan status `TERBUKA → DITINJAU → DIKUNCI`. Sebelum dikunci, HRD melihat daftar periksa: kejadian `PERLU_TINJAU`, absensi `TIDAK_LENGKAP`, pengajuan cuti/lembur/koreksi yang belum diputus, sanggahan terbuka, dan log mesin belum terpetakan.
- **H12.2 Kontrak data.** `ringkasan_absensi` diterbitkan per orang per hubungan kerja per periode dan memuat **semua variabel G3.2 PRD Fase 2 v0.6** dengan nama final yang sama persis, tanpa variasi:
  - kehadiran: `absensi.hari_kerja_terjadwal`, `absensi.hadir_hari`, `absensi.alpa_hari`, `absensi.izin_hari` (**total**), `absensi.izin_dibayar_hari[jenis]`, `absensi.izin_tidak_dibayar_hari[jenis]`, `absensi.dirumahkan_hari`, `absensi.skorsing_hari` (status F5.7, tidak dihitung alpa), `absensi.hari_aktif` (hari aktif hubungan kerja dalam periode, untuk prorata masuk/keluar), dan `absensi.pola_hari_kerja` (5 atau 6);
  - sakit dan cuti: `absensi.sakit_hari` (total), `absensi.sakit_dibayar_hari`, `absensi.sakit_tidak_dibayar_hari`, `absensi.cuti_dibayar_hari`, `absensi.cuti_tidak_dibayar_hari`, dan `absensi.cuti_dibayar_sebagian[jenis]` (hari dan persentase upah per jenis cuti, misalnya cuti melahirkan berupah 75%, H5.2). Nilainya bisa berisi beberapa pasangan hari–persentase dan memuat `SAKIT` untuk tahapan 75/50/25%. `absensi.sakit_dibayar_hari` hanya menghitung hari berupah 100%, dan `absensi.sakit_hari` adalah jumlah ketiganya (G3.2);
  - ketepatan waktu: `absensi.terlambat_menit` dan `absensi.pulang_cepat_menit`;
  - lembur yang sudah disetujui, per jam ke-n: `absensi.lembur_jam_hari_kerja[n]`, `absensi.lembur_jam_hari_istirahat[n]` (hari istirahat mingguan), `absensi.lembur_jam_libur_nasional[n]`, dan `absensi.lembur_jam_libur_terpendek[n]` (libur resmi yang jatuh di hari kerja terpendek pada pola 6 hari; tidak dihitung lagi di `lembur_jam_libur_nasional[n]`);
  - lain-lain: `absensi.shift_malam_kali` dan `absensi.libur_nasional_kerja_hari`.

  `versi_kontrak` = **2** (sama dengan G3.2), dinaikkan dari 1 untuk variabel izin per jenis, dirumahkan, dan skorsing (audit akhir #9); `absensi.izin_hari` = jumlah semua `izin_dibayar_hari[jenis]` dan `izin_tidak_dibayar_hari[jenis]`. Penambahan atau perubahan variabel selanjutnya menaikkan `versi_kontrak` dan wajib disepakati di G3.2 lebih dulu.
- **H12.3** Setiap baris ringkasan menyimpan `versi_kontrak`, `versi` (mulai 1), `status` (`SEMENTARA`, `DIKUNCI`, `DIGANTIKAN`), `dihitung_pada`, hash isi, dan tautan ke daftar `absensi_harian` sumbernya, sehingga setiap angka bisa ditelusuri sampai ke hari dan kejadiannya (G5.1).
- **H12.4 Kunci:** mengunci periode hanya oleh pemegang `ABSENSI.KUNCI_PERIODE` (wajib MFA), berbeda orang dari pemegang `ABSENSI.TINJAU_PERIODE` ( `KUNCI_PERIODE_ABSENSI`, F14.10). Setelah dikunci, ringkasan versi itu **immutable**. Kalkulator fase 2 hanya membaca versi `DIKUNCI` terbaru (G3.1, G3.5). Ringkasan `SEMENTARA` bisa dibaca untuk hitung sementara yang tidak bisa disetujui.
- **H12.5 Koreksi setelah kunci (pemicu rapel G3.6):** koreksi absensi, cuti, atau lembur pada periode yang sudah dikunci tidak membuka ulang periode. Sistem membuat ringkasan **versi baru** untuk orang yang terdampak saja, dengan alasan dan tautan ke koreksi asal, menandai versi lama `DIGANTIKAN`, dan menerbitkan kejadian `ringkasan_absensi.versi_baru` yang dibaca kalkulator untuk menghitung rapel di periode gaji berikutnya.
- **H12.6** Karyawan melihat ringkasan periodenya sendiri (akun atau kiosk) termasuk setiap versi, sesuai larangan X5.

### H13. Laporan administrasi
- **H13.1 Laporan bawaan** dengan filter entitas, unit (beserta turunan), lokasi, grade, jenis hubungan kerja, dan periode:
  - rekap kehadiran per orang dan per unit (hadir, terlambat, alpa, tingkat kehadiran);
  - rekap cuti: saldo, pemakaian, akan hangus, liabilitas saldo, dan istirahat panjang (hak, jatuh hak berikutnya, dua cara hitung H5.12);
  - rekap lembur: jam per orang terhadap batas harian dan mingguan dengan dua total (H10.2), lembur tanpa pengajuan, lembur tanpa perintah atau tanpa persetujuan;
  - daftar karyawan aktif, masuk, keluar, dan perputaran (turnover);
  - kelengkapan data dan dokumen;
  - anomali absensi (H8.5) dan pengecualian kepatuhan per aturan.
- **H13.2 Ekspor Excel/PDF:** setiap laporan bisa diekspor. Ekspor yang memuat data spesifik dienkripsi dengan kata sandi (aturan keamanan berkas, riset bagian 10 butir 2) dan dicatat: siapa, kapan, filter, jumlah baris, dan hash berkas (F9.2). Ekspor besar berjalan di latar belakang dan hasilnya diunduh dari pusat unduhan.
- **H13.2a Pemilik ekspor** (audit jabatan #14): ekspor, jadwal laporan, dan notifikasi dimiliki **kursi**. Hak dicek saat dibuat, saat dikirim, dan saat diunduh; unduhan diproksi server. Ekspor berdata `SPESIFIK` memerlukan `LAPORAN.EKSPOR_SPESIFIK`. Penampil audit memakai hak objek asal. Sesi support ditolak untuk data fitur khusus.
- **H13.3** Setiap laporan menyebut tanggal data (`per_tanggal`) dan tanggal cetak. Laporan "per tanggal lampau" memakai data sebagaimana tercatat pada tanggal itu (sumbu `dicatat_pada`) atau sebagaimana berlaku (sumbu `berlaku`), dan pilihan sumbu ditampilkan di laporan.
- **H13.4 Laporan siap WLKP:** WLKP diisi manual di portal Kemnaker (UU 7/1981; Permenaker 18/2017 jo. 4/2019, riset 06 §2.13). Aplikasi menyediakan laporan per entitas dan per lokasi sebagai **templat laporan berversi**. Aplikasi mencatat tanggal pelaporan dan nomor bukti yang dimasukkan HRD.
  - **Templat v1** mengikuti Lampiran Format II Permenaker 18/2017 (`PRIMER`, versi 2017): keadaan perusahaan; tenaga kerja (laki-laki/perempuan, disabilitas); TKA; pendidikan; jabatan; perencanaan; pelatihan dan pemagangan; kesempatan kerja; PP/PKB, PKWT/PKWTT, pemborongan/penyedia jasa; waktu kerja dan waktu istirahat (sif, perempuan 23.00–07.00, lembur); pengupahan; jaminan sosial; serikat/LKS; perselisihan; K3 dan kesejahteraan. Bagian yang datanya belum ada di fase 1 tampil sebagai isian manual, bukan angka nol.
  - Kolom kelompok usia tidak ada di Format II 2017. Kolom itu disediakan sebagai opsi sampai formulir portal 2026 dicocokkan (`TIDAK_DITEMUKAN`, `PERLU_CEK`).
  - **Dua kewajiban terpisah** (Permenaker 18/2017 Pasal 5; 4/2019 Pasal 5A, `PRIMER`; audit akhir #24): `WLKP_LAPOR` berkala **setiap tahun pada bulan Desember**, dengan pengingat otomatis per entitas; `WLKP_PERISTIWA` 30 hari setelah/sebelum peristiwa, yang baru dibuat bila HRD mencatat peristiwanya. Pelaporan pertama lewat OSS. Aturan geser hari libur (`geser_libur`) dikelola P11 fase 2.
  - **Pemilik:** laporan WLKP dimiliki fase 1 (H13.4). Fase lain tidak membuat laporan WLKP sendiri.
  - **Tampilan tenggat:** di kalender Pusat Kepatuhan **mulai fase 2** ([PRD Fase 2 Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md)). Selama fase 1 saja, tenggat tampil sebagai pengingat di daftar tugas HRD.
- **H13.5 Lembar absensi cetak** per unit per periode untuk tanda tangan karyawan kelas C, dengan ringkasan dan tanggal cetak.
- **H13.6 Laporan tersimpan:** pengguna bisa menyimpan laporan bawaan (H13.1) beserta filter, pilihan dan urutan kolom, dan format ekspor sebagai laporan tersimpan pribadi atau bersama unit. Kolom yang bisa dipilih dibatasi izin dan tingkat data (F5.2), sehingga laporan tersimpan tidak pernah membuka data di luar hak penggunanya. Laporan tersimpan bisa dijalankan ulang dan diekspor (H13.2). Pembuat laporan swalayan penuh di atas lapisan semantik adalah lingkup fase 5.

### H14. Antarmuka fase 1
- **H14.1** Mengikuti cangkang F12: Material 3, palet hijau–biru, Motion, tab kerja, dan pencarian global. Pencarian global ditambah objek fase 1 (pengajuan, shift, perangkat, laporan).
- **H14.2 Menu konteks aplikasi** (F12.4) mendaftarkan aksi fase 1 ke registri aksi: baris orang (Ajukan cuti atas nama, Lihat saldo, Koreksi absensi), sel roster (Ganti shift, Tukar, Salin minggu), baris pengajuan (Setujui, Tolak, Delegasikan bila langkahnya tanpa fitur), dan baris kejadian absen (Tinjau, Lihat lokasi). Setiap aksi juga punya tombol yang terlihat (F12.5). Input, tautan, dan teks terseleksi mendapat menu yang memuat Salin/Tempel, dan di iOS menu dibuka lewat long-press buatan aplikasi (F12.4).
- **H14.3 Kiosk fase 1:** layar absen besar dengan umpan balik suara dan getar, identifikasi (F11.2), status diterima, lalu menu saldo cuti, ajukan cuti/izin, jadwal minggu ini, rekap absensi periode, dan sanggahan. Sesi tertutup setelah 30 detik tanpa aktivitas.
- **H14.4** Kalender cuti tim, roster, dan peta geofence bisa dipakai penuh dengan keyboard dan pembaca layar. Informasi tidak disampaikan dengan warna saja (WCAG 2.2 AA).

### H15. Perpanjangan dan akhir PKWT
Dasar: Ps 82–90 (riset 06 §2.1). Dokumen dibuat F16, notifikasi F17, widget F18, persetujuan F14, pemakai menurut fitur khusus jabatan F15.

- **H15.1 Daftar kontrak berakhir** per entitas/unit menurut `hari_ini(entitas)`, dengan tahap H-90, H-60, dan H-30, sisa hak perpanjangan, total durasi, dan status usulan. Tahap membuat tugas untuk kursi atasan dan pemegang `KONTRAK.PROSES_PKWT`. Pemangku yang berganti menerima tugas yang sama tanpa input ulang.
- **H15.2 Usulan atasan:** `PERPANJANG` (tanggal), `AKHIRI`, atau `ANGKAT_PKWTT`, dengan alasan. Diam tidak pernah berarti setuju: **tidak ada perpanjangan otomatis** dan tidak ada pengakhiran otomatis.
- **H15.3 Pemeriksaan dan persetujuan** (`PKWT_KEPUTUSAN`): `PKWT_DURASI` (2+1+1, Ps 82 ayat (2)), `PKWT_DASAR_PEKERJAAN` (Ps 87), `PKWT_TANPA_TULISAN` (Ps 83, 85), dan `PKWT_PERPANJANGAN_H7`: pemberitahuan perpanjangan tertulis paling lambat 7 hari sebelum berakhir (Ps 82 ayat (3)). Terlambat atau melebihi batas memicu `PERINGATAN` beralasan.
- **H15.4 Dokumen:** F16 membuat perjanjian perpanjangan, pemberitahuan, SK pengangkatan PKWTT, atau pemberitahuan berakhir, berbahasa Indonesia. Tanggal dibuat dan tanggal berlaku keduanya tampil (X6). Nominal adalah isian terkunci per dokumen, terenkripsi, dan **tidak** menjadi sumber gaji **[P]** (F16.2).
- **H15.5 Pencatatan:** sesudah penandatanganan sistem membuka `PKWT_PENCATATAN` dengan tenggat 3 hari kerja (Ps 87 ayat (3)), dihitung dari `kalender_hari_libur`. Selesai hanya dengan nomor atau bukti. Pesan tidak menyebut "menjadi PKWTT" karena akibat telat mencatat tidak ditetapkan naskah (Tafsir).
- **H15.6 Kompensasi:** pada setiap akhir periode, termasuk sebelum perpanjangan, masukan (masa kerja, tanggal, kontrak) dikirim ke G4.8/G4.7 (`PKWT_KOMPENSASI`). Pengakhiran sebelum waktunya juga mengirim masukan `PKWT_GANTI_RUGI_SISA`. Fase 1 tidak menghitung nominal.
- **H15.7 Lewat tanggal tetapi masih bekerja:** kejadian absen setelah tanggal akhir tanpa keputusan memicu `PKWT_LEWAT_MASIH_BEKERJA` (peringatan hukum, Tafsir) dan tugas mendesak. Status hubungan kerja **tidak** berubah otomatis, dan jam yang dikerjakan tetap tercatat dan dibayar.
- **H15.8 Jejak:** usulan, pemeriksaan, keputusan, dokumen, bukti, dan alasan disimpan per kontrak. PKWT yang ditandatangani sebelum 28-10-2026 masuk daftar tinjauan hukum, tanpa vonis otomatis.

### H16. Keluar karyawan
- **H16.1 Kasus keluar** (`kasus_keluar`) punya pemicu `RESIGN`, `PKWT_BERAKHIR`, `PHK`, `PENSIUN`, `MENINGGAL`, atau `MANGKIR`, dipetakan ke alasan F5.7. Kasus menyimpan tanggal usulan, tanggal akhir, dokumen, tahapan, dan pemegang tugas berbasis kursi. Membuka kasus tidak mengubah status kepegawaian; status berubah hanya pada tanggal akhir yang disahkan.
- **H16.2 Resign** (Ps 231 huruf i): permohonan tertulis ≥30 hari sebelum tanggal mulai (`RESIGN_PEMBERITAHUAN_30`), tidak terikat ikatan dinas (`RESIGN_IKATAN_DINAS`), dan tetap melaksanakan kewajiban. Keduanya `wajib_hukum` dengan `PERINGATAN` beralasan dan `PERLU_CEK`; permohonan tidak ditolak sistem. Bisa diajukan dari akun, kiosk (QR + PIN), atau proxy dengan konfirmasi karyawan, dan bisa ditarik sebelum disahkan. Tanpa perundingan bipartit (Ps 229) dan tanpa penetapan lembaga (Ps 242 ayat (2)).
- **H16.3 PKWT berakhir, pensiun, meninggal:** tanpa bipartit (Ps 229). Usia pensiun mengikuti PK/PP/PKB. Untuk meninggal, penerima hak adalah ahli waris (Ps 249) dengan dokumen pendukung. Notifikasi dan komunikasi dikirim manual oleh HRD.
- **H16.4 Jalur PHK** (Ps 228–231; status hukum `PERLU_CEK`):
  1. **Pencegahan:** daftar periksa 10 langkah Ps 228 ayat (2) dengan bukti atau alasan tidak dapat dilakukan (`PHK_PENCEGAHAN`).
  2. **Larangan:** pemeriksaan 10 alasan Ps 230 ayat (1) terhadap alasan yang dipilih (`PHK_LARANGAN`). Data kesehatan, kehamilan, serikat, atau agama tidak dibaca otomatis untuk menilai; penyusun menyatakan hasil pemeriksaannya dan pembacaan data `SPESIFIK` tercatat.
  3. **Alasan sah** menurut Ps 231 (`alasan_phk`, F5.7). `PELANGGARAN_SETELAH_SP3` merujuk SP1, SP2, dan SP3 dari H17 (`PHK_SP_BERTAHAP`).
  4. **Bipartit:** undangan, tanggal mulai, risalah, dan hasil. Sistem menghitung tenggat 30 hari kerja sejak perundingan dimulai (Ps 228 ayat (4)), aturan `PHK_PROSEDUR_BIPARTIT`.
  5. **Hasil:** perjanjian bersama, atau prosedur penyelesaian perselisihan sampai putusan berkekuatan hukum tetap (Ps 228 ayat (5)–(6)). Mengesahkan tanggal akhir tanpa keduanya memicu `PHK_TANPA_PENETAPAN`: peringatan bahwa PHK **batal demi hukum** dan pekerja wajib dipekerjakan kembali (Ps 228 ayat (7), 230 ayat (2)).
  6. Selama proses, upah dan hak biasa tetap dibayar (`SKORSING_DIBAYAR`, Ps 235 ayat (2)).
- **H16.5 Mangkir:** kasus hanya dapat disusun dari `MANGKIR_5_HARI` dengan dua panggilan patut dan tertulis dari F16 beserta bukti kirim. Menurut Ps 243 hubungan kerja **dapat** diputus karena dikualifikasikan mengundurkan diri. Ps 229 tidak menyebut mangkir, sehingga perlu tidaknya bipartit adalah Tafsir: jalur H16.4 butir 4 ditawarkan dan melewatinya memicu `PERINGATAN` beralasan. Pernyataan karyawan dengan bukti sah menutup kasus.
- **H16.6 Tanggal akhir dan kursi:** pengesahan menjadwalkan Copot (F4) pada tanggal akhir, Berita Acara serah terima kursi termasuk daftar fitur khusus (F15), penunjukan PLT, aktivasi `CADANGAN` untuk fitur `kritis` (F15.16), dan pemindahan tugas.
- **H16.7 Clearance:** daftar periksa per template (aset M20, kasbon G8, dokumen, akses, data, kunci), penanggung jawab berbasis kursi. Modul yang belum aktif tampil sebagai butir manual. **Hak karyawan tidak ditahan** karena clearance belum selesai (`CLEARANCE_TIDAK_MENAHAN_HAK`); potongan hanya lewat komponen resmi (`POTONGAN_MAKS_50`, G4.8).
- **H16.8 Exit interview** sukarela dan rahasia. Jawaban hanya dibaca pemegang fitur `KELUAR.BACA_EXIT_INTERVIEW`. Laporan agregat memakai `AMBANG_ANONIMITAS_K`. Jawaban tidak memengaruhi hak, surat, atau penilaian.
- **H16.9 Hak akhir:** masukan (alasan, tanggal, masa kerja, sisa cuti yang belum gugur, hari kerja, status kasbon) dikirim ke G4.8. Pengakhiran yang disahkan tanpa hitungan G4.8 tampil sebagai tugas tertunda.
- **H16.10 Dokumen dan akses:** F16 membuat surat keterangan kerja (isi netral; kewajibannya di UU 27/2026 tidak ditemukan, jadi `KEBIJAKAN_PLATFORM`), surat PHK, perjanjian bersama, dan tanda terima pengembalian dokumen asli (Ps 78–79). Nominal mengikuti aturan H15.4. Akses diputus pada tanggal akhir (F6.6). Karyawan tetap bisa meminta datanya (F13.3) dan mengunduh slip serta dokumennya lewat tautan terverifikasi selama masa yang ditetapkan tenant.
- **H16.11 Retensi** mengikuti §4. Kasus tidak dihapus; pembatalan membuat versi baru.

### H17. Proses disiplin SP1–SP3
Dasar: Ps 231 huruf k. Semua data `TERBATAS`. Skor risiko absensi, anomali, dan penilaian **tidak pernah** menghasilkan sanksi otomatis (H8.6).

- **H17.1 Laporan kejadian** dari atasan, HRD, atau rujukan pengaduan (H18.1) tanpa identitas pelapor. Laporan memuat ketentuan PK/PP/PKB yang diduga dilanggar (rujukan dokumen H18.3) dan bukti.
- **H17.2 Pemeriksaan** oleh kursi yang bukan pelapor dan bukan terperiksa. Karyawan menerima pemberitahuan dan **hak jawab** tertulis, lisan yang dicatat, atau lewat kiosk, serta boleh didampingi. Usulan tidak bisa diajukan sebelum hak jawab diberikan atau tenggat jawab (usulan 3 hari kerja) lewat dan dicatat (`DISIPLIN_HAK_JAWAB`).
- **H17.3 Usulan:** pembinaan, teguran, SP1, SP2, atau SP3. Tingkat melompat atau SP tidak berurutan memicu `PHK_SP_BERTAHAP` (`PERINGATAN` beralasan).
- **H17.4 Persetujuan** `DISIPLIN_SP` (F14) lalu terbit lewat F16 dengan nomor, tanggal dibuat, tanggal berlaku, dan ketentuan yang dilanggar. Masa berlaku masing-masing paling lama 6 bulan kecuali ditetapkan lain dalam PK/PP/PKB (`SP_MASA_BERLAKU`); nilai lebih panjang wajib merujuk dokumennya.
- **H17.5 Penyampaian dan pengakuan:** akun, kiosk, atau tatap muka dengan saksi. Menolak tanda tangan dicatat dengan saksi dan **tidak** dianggap mengakui. Tanggal penyampaian memulai masa sanggah.
- **H17.6 Sanggah** selama `MASA_SANGGAH_HARI`, ditinjau kursi yang tidak memutus semula. SP yang dibatalkan tetap ada dengan status `DIBATALKAN` dan tidak dihitung.
- **H17.7 Kedaluwarsa otomatis** menurut `hari_ini(entitas)`. SP kedaluwarsa tidak dihitung untuk SP berikutnya atau `PHK_SP_BERTAHAP` dan tidak tampil di profil selain riwayat bagi yang berhak.
- **H17.8** Disiplin tidak mengurangi upah atau cuti statutori. Skorsing dalam proses PHK memakai H16.4 butir 6.

### H18. Pengaduan internal, paket data pengawas, dan PP/PKB
Modul `INTI`, tidak bisa dimatikan di Tingkat 1–3.

- **H18.1 Pengaduan internal** (Ps 46 ayat (8) huruf h; aturan `PENGADUAN_INTERNAL`):
  - **Kanal:** web, kiosk, proxy atas permintaan karyawan, dan **tautan tanpa akun** (`PUBLIK`). Golongan `UMUM_KARYAWAN`: tidak bisa dijadikan khusus, dibatasi, atau dimatikan. Kategori: kekerasan, diskriminasi, perundungan, upah, K3, lainnya.
  - **Anonim opsional.** Pengaduan anonim tidak menyimpan `orang_id`, sesi, alamat IP, perangkat, atau posisi; pembatasan laju memakai nilai sementara yang tidak disimpan. Pelapor menerima kode tiket dan PIN untuk memantau dan menambah bukti. Metadata lampiran dibersihkan. Pengecualian audit mengikuti F9.1. Formulir dan kiosk menyebut jujur keterbatasannya: isi, lokasi, penyedia jaringan, dan pengelola perangkat dapat tetap mengungkap pelapor.
  - **Penangan berbasis kursi** (`PENGADUAN.TANGANI`). Uji konflik server: penangan **tidak pernah** terlapor atau atasan terlapor dalam rantai kursi, dihitung per orang, termasuk kursi rangkap, PLT, delegasi, dan eskalasi. Fitur ini `BERSAMA` dengan minimal dua kursi efektif. Konflik mengalihkan ke pemegang lain yang sah. Bila semua pemegang berkonflik, pengaduan **tetap diterima dan tertahan**, tidak terlihat oleh kursi berkonflik, dan kontak kepatuhan diberi tahu tanpa isi agar pemegang baru ditunjuk lewat `FITUR_KURSI_UBAH`. Terlapor yang tidak diisi atau tidak dikenal tetap diterima dan diuji ulang saat diketahui.
  - **Pelindungan pelapor:** identitas hanya terlihat oleh penangan dan tercatat di `log_akses_baca`. Pembalasan memiliki kategori sendiri.
  - **Pemeriksaan buta** (`PELAPOR_DILINDUNGI`, audit jabatan #6): **semua** usulan SP, PHK, mutasi merugikan, dan tidak diperpanjang, untuk pelapor maupun bukan, melewati jeda peninjauan yang sama **1 hari kerja [P]**. Penangan pengaduan tanpa konflik menandai "lanjut" atau "tinjau" tanpa alasan yang terlihat pemutus. Layar, pesan, dan waktu proses sama untuk semua usulan. Catatannya hanya di tabel pengaduan, **tidak pernah** di `pengecualian_kepatuhan` atau audit umum. Tanpa penangan efektif, jeda lewat dan hanya tercatat agregat. Semua layar, termasuk perselisihan M22.8, hanya menampilkan "menunggu jeda" atau "jeda selesai".
  - **SLA** (usulan): tanda terima 1 hari kerja, penilaian awal 5 hari kerja, jawaban 30 hari kerja; lewat batas naik ke pemegang `PENGADUAN.TANGANI` lain yang lolos uji konflik. Keadaan darurat menampilkan kontak K3/pihak berwenang.
  - **Jejak append-only:** pengaduan tidak bisa dihapus atau diubah; hanya menambah catatan dan status. Menutup lewat `PENGADUAN_TUTUP` dengan hasil untuk pelapor. Rujukan bukti ke H17 tanpa identitas.
  - **Konseling** (Ps 46 ayat (8) huruf g) hanya berupa rujukan kontak; isinya tidak dicatat.
  - Auditor/Direksi melihat agregat (jumlah, kategori, SLA) di Pusat Kepatuhan dengan `AMBANG_ANONIMITAS_K`, tidak melihat isi kecuali memegang fitur khusus dan lolos uji konflik. Super Admin tidak melihat isi. Fitur berstatus wajib DPIA (F13.6).
- **H18.2 Paket data pengawas** (Ps 259; aturan `PENGAWAS_AKSES_DATA`):
  - Permintaan mencatat surat tugas, identitas pengawas, tanggal, ruang lingkup, dan dasar. Keaslian surat diperiksa penyusun.
  - Ruang lingkup **mengikuti permintaan tertulis**. Penyusun (`PENGAWAS.SUSUN_PAKET`) memetakannya ke katalog laporan; setiap selisih antara permintaan dan paket dicatat beserta alasannya dan ikut tercantum di paket. Pratinjau menampilkan orang, periode, kolom, dan tingkat data. Orang kedua (`PENGAWAS.SETUJUI_PAKET`) menyetujui `PAKET_DATA_PENGAWAS`. Kedua fitur wajib punya `CADANGAN`.
  - Ekspor read-only berhash SHA-256 dengan daftar isi, waktu data, dan sumbu bitemporal. **Tidak ada pilihan menyembunyikan, mengubah, atau memalsukan data** dalam ruang lingkup (X4–X5). Pelanggaran dan pengecualian ikut tampil. Tidak ada akses langsung ke basis data atau akun pengawas di sistem.
  - Penyerahan dicatat (cara, penerima, waktu) dan data `SPESIFIK`/nominal hanya ikut bila termasuk ruang lingkup. Sistem tidak menolak permintaan; keberatan ruang lingkup ditangani di luar aplikasi dan dicatat. Pemberitahuan ke subjek mengikuti dasar hukum (`PERLU_CEK`).
- **H18.3 Peraturan perusahaan (PP) dan PKB** (kerangka; pengumuman dan arsip lanjutan M21, perundingan M22):
  - Unggah PP/PKB berversi: entitas, nomor dan tanggal pengesahan, mulai, berakhir, berkas, status `DRAF`/`MENUNGGU_PENGESAHAN`/`BERLAKU`/`BERAKHIR`. PP wajib bagi ≥10 pekerja tanpa PKB (`PP_WAJIB`, Ps 175) dan berlaku paling lama 2 tahun (`PP_PEMBARUAN`, Ps 179 ayat (3)). Masa PKB diisi dari dokumen. Pembuatan PP mencatat permintaan pendapat dan masukan wakil pekerja (`PP_PENDAPAT_PEKERJA`, Ps 178): undangan, nama wakil, isi masukan, atau alasan tidak ada; tanpa catatan memicu `PERINGATAN` beralasan.
  - **Pembagian** (`PP_PEMBAGIAN` untuk PP, Ps 183; `PKB_PEMBAGIAN` untuk PKB, Ps 198 ayat (2)–(3), aturan terpisah): pemberitahuan, penjelasan isi, dan salinan cetak/elektronik yang mudah diakses. Semua karyawan dapat membaca di web, tautan, dan **kiosk** (`UMUM_KARYAWAN`). Tanda terima per orang (akun, kiosk QR + PIN, cetak) dan laporan belum terima. Versi baru meminta tanda terima baru.
  - Pasal PP/PKB dirujuk oleh H5.6, H10.2, H16, H17, dan aturan lain lewat `dokumen_pp_pkb_id` + pasal. Disusun pemegang `PERATURAN.KELOLA` dan terbit lewat `PP_PKB_TERBIT` oleh pemegang `PERATURAN.SETUJUI`.

### Fitur khusus jabatan fase 1 (F15)
Daftar ini salinan baris fase 1 dari **registri tunggal F7.10**; bila berbeda, F7.10 yang berlaku. Semuanya `KHUSUS_JABATAN`, hanya lewat `fitur_kursi` pada kursi aktif, dan hak tidak digabung lintas kursi.

- **Kanal:** `WEB`; `+M` = web di HP (`MOBILE`). `PROXY` dan kiosk dilarang untuk fitur khusus, dan kelas C tidak memegangnya di rilis awal. Akun wajib; kelas `UANG` (U) dan `SPESIFIK` (S) wajib MFA.
- **Penanda:** EX = `EKSKLUSIF`, BS = `BERSAMA`, K = kritis, C = `perlu_pengganti_konflik`, X = `tidak_untuk_plt`, 2 = `min_kursi_efektif` 2. Fitur EX bertanda K atau C **wajib** punya kursi `CADANGAN` (kursi dan orang berbeda). Modul ditolak go-live bila fitur kritisnya tanpa cadangan. Untuk C, cadangan juga aktif untuk objek konflik itu saja.
- **PLT** yang efektif menangguhkan fitur pemangku definitif; PLH hanya aktif saat definitif tidak efektif **[P]** (F15.8). Kursi `KUOTA` dengan lebih dari satu pemangku tidak boleh memegang EX **[P]**.
- **Paket** adalah usulan; aktivasi selalu lewat `FITUR_KURSI_UBAH` (F15.10).

| Kode fitur | Wewenang | Cakupan (sub) | Penanda | Kelas | Usulan paket |
|---|---|---|---|---|---|
| `KONTRAK.PROSES_PKWT` | Proses akhir kontrak, dokumen, catat pencatatan (H15) | Entitas | EX, K | – | Staf Hubungan Industrial |
| `KONTRAK.SETUJUI_PKWT` | Setujui `PKWT_KEPUTUSAN` | Entitas | EX, K, C, X | – | Direktur/Manajer HRD |
| `KELUAR.PROSES` | Kelola kasus dan clearance (H16) | Entitas | EX, K | – | Staf Hubungan Industrial |
| `KELUAR.SETUJUI` | Setujui `KELUAR_KARYAWAN` | Entitas | EX, K, C | – | Direktur/Manajer HRD |
| `KELUAR.SETUJUI_PHK` | Setujui `PHK_PENGESAHAN` | Entitas | BS, 2, K, X | – | Direktur/Manajer HRD dan kursi `direksi` |
| `KELUAR.BACA_EXIT_INTERVIEW` | Baca jawaban rahasia (H16.8) | Entitas | EX, X | – | Direktur/Manajer HRD |
| `DISIPLIN.PERIKSA` | Pemeriksaan dan usulan (H17) | Entitas | EX, K, C | – | Staf Hubungan Industrial |
| `DISIPLIN.TERBITKAN` | Setujui dan terbitkan SP | Entitas | EX, K, C, X | – | Direktur/Manajer HRD |
| `PENGADUAN.TANGANI` | Lihat dan tangani isi pengaduan (H18.1) | Entitas | BS, 2, K, X | S | Kursi yang ditunjuk tenant |
| `PENGAWAS.SUSUN_PAKET` | Susun paket data (H18.2) | Entitas | EX, K | – | Staf Hubungan Industrial |
| `PENGAWAS.SETUJUI_PAKET` | Setujui paket data | Entitas | EX, K, C, X | – | Direktur/Manajer HRD |
| `PERATURAN.KELOLA` | Unggah dan susun PP/PKB (H18.3) | Entitas | EX, K | – | Staf Hubungan Industrial |
| `PERATURAN.SETUJUI` | Setujui `PP_PKB_TERBIT` | Entitas | EX, C | – | Direktur/Manajer HRD |
| `ABSENSI.TINJAU_PERIODE` | Tinjau periode (H12.1) | Entitas | EX, K | – | Staf HRD |
| `ABSENSI.KUNCI_PERIODE` | Kunci periode (H12.4) | Entitas | EX, K, C, X | U | Direktur/Manajer HRD |
| `ABSENSI.KOREKSI_HRD` | Koreksi dan sanggahan absensi (H11) | Entitas | EX, C | – | Staf HRD |
| `ABSENSI.VERIFIKASI_FALLBACK` | Verifikasi foto fallback (H7.6) | Unit (`LOKASI`) | EX, +M | – | Supervisor, Kepala Unit/Toko |
| `ABSENSI.TINJAU_RISIKO` | Tinjau anomali (H8.5–8.6) | Unit (`LOKASI`) | EX | – | Supervisor |
| `ROSTER.TERBITKAN` | Susun dan terbitkan roster (H6.3–6.4) | Unit | EX, K, +M | – | Supervisor, Kepala Unit/Toko |
| `TUKAR_SHIFT.SETUJUI` | Setujui tukar shift (H6.5) | Unit | EX, C, +M | – | Kepala Unit/Toko |
| `LEMBUR.PERINTAH` | Terbitkan perintah lembur (H10.1) | Unit | EX, K, C, +M | – | Supervisor, Kepala Unit/Toko |
| `CUTI.KEBIJAKAN` | Ubah kebijakan dan kalender cuti (H5.3, H4) | Entitas | EX, X | – | Direktur/Manajer HRD |
| `DATA.VERIFIKASI_PERUBAHAN` | Verifikasi `UBAH_DATA_KARYAWAN` (H1.6) | Entitas | EX, C | S | Staf HRD |
| `IMPOR.JALANKAN` | Jalankan dan batalkan impor (H2) | Entitas | EX | S | Staf HRD |
| `WLKP.CATAT_LAPOR` | Catat bukti WLKP (H13.4) | Entitas | EX, K | – | Staf Hubungan Industrial |
| `LAPORAN.EKSPOR_SPESIFIK` | Ekspor laporan berdata `SPESIFIK` (H13.2) | Entitas | EX, X | S | Direktur/Manajer HRD |

- **`UMUM_KARYAWAN` bertanda `hak_hukum`** (F7.1): `PROFIL.SENDIRI`, `CUTI.SENDIRI`, `ABSENSI.SENDIRI`, `SANGGAH.AJUKAN`, `PENGADUAN.BUAT`, `PERATURAN.BACA`, `KELUAR.RESIGN_AJUKAN`, `DISIPLIN.JAWAB`. Tidak bisa dijadikan khusus, eksklusif, atau dimatikan; kanal kiosk, proxy, dan `PUBLIK` (pengaduan) tetap berlaku untuk hak ini.
- Profil dan dokumen (H1), kalender tim (`CUTI.KALENDER_TIM`, registri `hak_bawaan_atasan`), dan laporan biasa tetap lewat peran atau registri. Pemilik data, Auditor/Direksi pada Pusat Kepatuhan, dan penonaktifan darurat F6.5 tidak terhalang eksklusivitas.
- Persetujuan cuti, izin, lembur, dan langkah pertama koreksi oleh kursi atasan mengikuti rute F14 tanpa fitur.
- Tugas di kursi lain milik orang rangkap tampil sebagai lencana jumlah tanpa isi. Policy memakai `kursi_aktif_saya()`, bukan `kursi_saya()`.
- Peristiwa F17 fase 1: kontrak berakhir, pencatatan jatuh tempo, kasus keluar, hak jawab, SP terbit/kedaluwarsa, pengaduan (hanya penangan; tanpa isi), PP/PKB baru, kursi kritis kosong. Tidak ada data `SPESIFIK`, nominal, isi SP, atau isi pengaduan di email.
- Widget F18 fase 1: kontrak berakhir, kasus keluar, SP mendekati kedaluwarsa, SLA pengaduan (agregat), PP/PKB belum diterima, periode absensi siap tinjau, kursi kritis kosong; tampil menurut fitur kursi aktif.

### Aturan kepatuhan baru di fase 1 (ringkasan untuk rule set F10)

Kolom `tingkat_bukti` mengikuti F10.1. Registri kode aturan tunggal (pemilik, pemakai, lantai, predikat, status) ada di F10 fase 0; tabel ini ringkasan. Semua baris `PERLU_CEK` tidak bisa `BLOKIR` dan **tidak pernah menolak keras**: pelanggaran menjadi `PERINGATAN` beralasan. Penolakan keras di fase 1 hanya untuk validasi format/skema, keamanan (termasuk F14 dan append-only), dan `KEBIJAKAN_PLATFORM` yang disebut eksplisit (audit akhir #14). Riset acuan: 06 §2.3–2.5, §2.8, §2.9, §2.11, dan §2.13; 07 §1 untuk PTKP.

| Kode aturan | Isi | Dasar | `tingkat_bukti` | Status | Lantai |
|---|---|---|---|---|---|
| `JAM_KERJA_MINGGUAN` | 40 jam/minggu; 7×6 atau 8×5 | Ps 115 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `JAM_MAGANG` | 8 jam/hari, 40 jam/minggu | Ps 38 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `ISTIRAHAT_HARIAN` | ≥½ jam setelah 4 jam terus-menerus | Ps 118 ayat (2) huruf a | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `ISTIRAHAT_MINGGUAN` | 1 hari (6 hari kerja) atau 2 hari (5 hari kerja) | Ps 118 ayat (2) huruf b, 123 ayat (1) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_PERSETUJUAN_PEKERJA`, `LEMBUR_PERINTAH` | Persetujuan pekerja **dan** perintah tertulis/digital | Ps 116 ayat (1) huruf a–b | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_BATAS_HARIAN`, `LEMBUR_BATAS_MINGGUAN` | 4 jam/hari, 18 jam/minggu | Ps 116 ayat (1) huruf c | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_TOTAL_GABUNGAN` | Total gabungan dengan hari istirahat/libur terhadap 18 jam (H10.2) | Penjelasan Ps 116; Ps 125; PP 35/2021 Pasal 26 ayat (2) | `BERTENTANGAN` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_PENGALI` | Tabel H10.5 | Ps 116 ayat (2), 125 ayat (3)–(4) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_GOLONGAN_JABATAN` | Default dibayar; pengecualian jabatan tercatat | Ps 116; PP 35/2021 Pasal 27 ayat (2)–(5) | `BERTENTANGAN` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_TIDAK_DIBAYAR` | Selisih aktual − dibayar dan penandaan "bukan lembur" selalu menjadi pengecualian; `wajib_hukum` (H10.3) | Ps 116, 125 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LEMBUR_MAKANAN` | Lembur ≥4 jam: ≥1.400 kkal, tidak diganti uang | PP 35/2021 Pasal 29 jo. Ps 310 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `LIBUR_RESMI_LEMBUR` | Kerja di hari libur resmi dibayar lembur, dengan syarat H4.4 | Ps 125 ayat (1)–(3) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `CUTI_BERSAMA_POTONG_TAHUNAN` | Tidak memotong; `wajib_hukum` | Ps 118 ayat (6) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `CUTI_TAHUNAN`, `CUTI_HAID`, `CUTI_MELAHIRKAN`, `CUTI_KEGUGURAN`, `CUTI_PENDAMPINGAN_SUAMI`, `IZIN_ALASAN_PENTING`, `SAKIT`, `IBADAH_KEAGAMAAN`, `KEWAJIBAN_NEGARA`, `TUGAS_SERIKAT`, `TUGAS_BELAJAR`, `MOGOK_SAH` (H5.2) | Hak minimum per jenis | Lihat tabel H5.2 | Lihat tabel H5.2 | `PERLU_CEK` | `PERINGATAN` |
| `ISTIRAHAT_PANJANG` | 30 hari kalender per 5 tahun; meniadakan cuti tahunan tahun berjalan | Ps 118 ayat (2) huruf c, (3), (4) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `ISTIRAHAT_PANJANG_MASA_LAMA` | Masa kerja sebelum 28-10-2026 dan gugurnya hak; tanpa nilai platform (H5.12) | – | `TIDAK_DITEMUKAN` | `PERLU_CEK` | `PERINGATAN` |
| `CUTI_HANGUS_DASAR` | Hangus wajib merujuk PK/PP/PKB | Ps 118 ayat (7), 232 ayat (4) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `SHIFT_MALAM_PEREMPUAN` | 23.00–07.00: makanan/minuman bergizi, antar-jemput, keamanan | Ps 114 ayat (3) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `SHIFT_PEREMPUAN_BAWAH_18` | Dilarang 21.00–07.00 | Ps 114 ayat (2) huruf a | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `SHIFT_HAMIL` | Dilarang 23.00–07.00 dan pekerjaan berisiko (surat medis) | Ps 114 ayat (2) huruf c–d | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `JAM_REMAJA` (termasuk varian `BAKAT_MINAT`) | 15–<18 tahun, pekerjaan ringan: ≤3 jam/hari, 06.00–18.00. Varian: ≤3 jam/hari, 12 jam/minggu | Ps 107, Ps 1 angka 33; varian Ps 109 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `TEMPAT_KERJA_ANAK` | Dipisah dari pekerja dewasa | Ps 110 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PKL_SYARAT` (F5.6) | Minimal 14 tahun, kurikulum, bimbingan, K3; tanpa batas jam platform | Ps 108 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `HARIAN_LEPAS_21_HARI` | ≥21 hari/bulan selama ≥3 bulan | PP 35/2021 Pasal 10 jo. Ps 310 | `PRIMER`; keberlakuan Tafsir | `PERLU_CEK` | `PERINGATAN` |
| `MANGKIR_5_HARI` | Daftar tugas 2 panggilan patut dan tertulis. PHK dikualifikasikan mengundurkan diri. Pengingat bersifat **anjuran** operasional; mengubah status menjadi `BERHENTI` karena mangkir tanpa bukti dua panggilan adalah `wajib_hukum` | Ps 231 huruf j, 243 | `PRIMER` | `PERLU_CEK` | `INFO` untuk pengingat; `PERINGATAN` untuk perubahan status tanpa bukti panggilan |
| `PKWT_DURASI`, `PKWT_PERPANJANGAN_H7`, `PKWT_PENCATATAN`, `PKWT_DASAR_PEKERJAAN`, `PKWT_TANPA_TULISAN` (F5.6, dipakai H15) | 2+1+1; pemberitahuan H-7; 3 hari kerja; dasar pekerjaan; tertulis | Ps 82, 83, 85, 87 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PKWT_LEWAT_MASIH_BEKERJA` | Bekerja setelah tanggal akhir tanpa keputusan (H15.7) | Ps 82, 87 | `TIDAK_DITEMUKAN` untuk akibatnya; Tafsir | `PERLU_CEK` | `PERINGATAN` |
| `RESIGN_PEMBERITAHUAN_30` | ≥30 hari sebelum tanggal mulai | Ps 231 huruf i angka 1 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `RESIGN_IKATAN_DINAS` (Fase 4) | Tidak terikat ikatan dinas | Ps 231 huruf i angka 2 | `PRIMER`; nilai dan masa ikatan `TIDAK_DITEMUKAN` | `PERLU_CEK` | `PERINGATAN` (`wajib_hukum`) |
| `PHK_PENCEGAHAN` | 10 langkah pencegahan | Ps 228 ayat (2) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PHK_LARANGAN`, `PHK_PROSEDUR_BIPARTIT`, `PHK_SP_BERTAHAP` (Fase 0) | Larangan; bipartit ≤30 hari kerja; SP1–SP3 | Ps 230; Ps 228 ayat (3)–(4); Ps 231 huruf k | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PHK_TANPA_PENETAPAN` | Tanpa kesepakatan atau putusan inkracht: batal demi hukum | Ps 228 ayat (6)–(7), 230 ayat (2) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `SP_MASA_BERLAKU` | ≤6 bulan kecuali PK/PP/PKB | Ps 231 huruf k | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `DISIPLIN_HAK_JAWAB` | Hak jawab sebelum SP (H17.2) | Kebijakan platform | – | `KEBIJAKAN_PLATFORM` | Menolak usulan sebelum syarat terpenuhi |
| `CLEARANCE_TIDAK_MENAHAN_HAK` | Hak tidak ditahan karena clearance | Kebijakan platform | – | `KEBIJAKAN_PLATFORM` | Tidak bisa dilonggarkan |
| `PENGADUAN_INTERNAL` | Mekanisme pengaduan mudah diakses; `wajib_hukum` | Ps 46 ayat (8) huruf h | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PENGADUAN_KONFLIK` | Penangan bukan terlapor atau atasannya | Keputusan pemilik | – | `KEBIJAKAN_PLATFORM` | Menolak |
| `PELAPOR_DILINDUNGI` | Pemeriksaan buta dengan jeda 1 hari kerja **[P]** untuk semua usulan merugikan (H18.1) | Keputusan pemilik; Ps 46 ayat (8) | – | `KEBIJAKAN_PLATFORM` | Tanpa peringatan ke pemutus |
| `PENGAWAS_AKSES_DATA` | Wajib memberi akses dan data yang diperlukan | Ps 259 | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PP_WAJIB`, `PP_PENDAPAT_PEKERJA`, `PP_PEMBAGIAN`; `PP_PEMBARUAN` (Kepatuhan) | PP ≥10 pekerja tanpa PKB; pendapat wakil pekerja; salinan dibagikan; pembaruan ≤2 tahun | Ps 175; Ps 178; Ps 183; Ps 179 ayat (3) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PKB_PEMBAGIAN` | Isi PKB diberitahukan dan salinannya dibagikan cetak/elektronik | Ps 198 ayat (2)–(3) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `WLKP_LAPOR` | Setiap Desember | UU 7/1981; Permenaker 18/2017 Pasal 5 jo. 4/2019 Pasal 5A | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `WLKP_PERISTIWA` | 30 hari setelah/sebelum peristiwa | Permenaker 18/2017 Pasal 5 jo. 4/2019 Pasal 5A | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `PTKP_KARYAWATI_KAWIN` | Diri sendiri saja, kecuali surat kecamatan | PMK 168/2023 Pasal 9 ayat (2)–(3) | `PRIMER` | `PERLU_CEK` | `PERINGATAN` |
| `BACKDATE` | Lebih dari `BACKDATE_HARI` (7 hari, fase 0) | Keputusan pemilik | – | `KEBIJAKAN_PLATFORM` | `PERINGATAN` |
| `GERBANG_DPIA`, `BIOMETRIK_PERSETUJUAN`, `BIOMETRIK_ALTERNATIF` | DPIA, persetujuan, alternatif | UU 27/2022 | – | `KEBIJAKAN_PLATFORM` | Tidak bisa dilonggarkan (F10.7) |

---

## 4. Model data (ringkas)

```
platform:  kalender_hari_libur(+_versi), katalog_jenis_cuti (statutori), templat_laporan(+_versi: WLKP)
tenant:    alamat_orang, kontak_darurat, anggota_keluarga, pendidikan, riwayat_kerja_luar,
           dokumen_orang(+_versi), pengajuan_perubahan_data,
           batch_impor, baris_impor,
           libur_perusahaan, jenis_cuti_tenant, kebijakan_cuti(+_versi), buku_cuti (ledger), pengajuan_cuti,
           pola_kerja(+_versi), shift, pola_rotasi, roster(+_versi), penugasan_shift, tukar_shift,
           lokasi_kerja, geofence(+_versi), perangkat_absen (kiosk/mobile/mesin), gateway_lokasi, pemetaan_id_mesin,
           kejadian_absen (append-only), sinyal_risiko, absensi_harian(+_versi),
           pengajuan_lembur, perintah_lembur, persetujuan_lembur_pekerja, realisasi_lembur, koreksi_absensi, sanggahan,
           persetujuan_biometrik, templat_biometrik (terenkripsi),
           periode_absensi, ringkasan_absensi(+_versi), ekspor_laporan, laporan_tersimpan,
           tinjauan_pkwt, usulan_pkwt, bukti_pencatatan_pkwt,
           kasus_keluar(+_versi), tahap_phk, risalah_bipartit, clearance_item, exit_interview,
           laporan_disiplin, pemeriksaan_disiplin, surat_peringatan(+_versi), penyampaian_sp,
           pengaduan (append-only), catatan_pengaduan (append-only), konflik_pengaduan, tinjauan_buta,
           permintaan_pengawas, paket_pengawas, dokumen_pp_pkb(+_versi), tanda_terima_pp_pkb
```

- Tabel pengajuan, langkah persetujuan, dan delegasi milik F14 fase 0. Fase 1 hanya menambah deklarasi rute (H3.1) dan tabel pengajuan khusus (`pengajuan_cuti`, `pengajuan_lembur`, `koreksi_absensi`, `tukar_shift`) yang merujuk pengajuan F14. Sertifikasi milik `sertifikat_orang` fase 4.
- Semua tabel tenant ber-`tenant_id`, ber-RLS `tenant_id = (select tenant_saya())`, dan masuk uji isolasi N1. Jangkauan kursi/unit memakai pola `kolom in (select jangkauan_saya())`; fungsi per baris dilarang. Tabel platform masuk daftar putih global (audit R1).
- Tabel effective-dated memakai `berlaku daterange '[)'` + `dicatat_pada` + `dicatat_sampai timestamptz not null default 'infinity'` + `koreksi_id` (F2.5), dengan `check (not isempty(berlaku))`, batas bawah wajib, dan EXCLUDE berpredikat `dicatat_sampai = 'infinity'`. Urutan koreksi: tutup versi lama, lalu sisip. Isi bisnis baris tidak pernah diubah.
- `kejadian_absen`, `buku_cuti`, dan `ringkasan_absensi` berstatus `DIKUNCI` bersifat append-only (`REVOKE UPDATE, DELETE, TRUNCATE`). Status `DIGANTIKAN` pada ringkasan diturunkan dari `dicatat_sampai` yang diisi satu kali oleh RPC penutup.
- **Pemetaan kelas retensi** (F13.5; audit akhir #25). Kelas `AUDIT` tidak pernah lebih pendek dari objek yang diaudit:

  | Data fase 1 | Kelas |
  |---|---|
  | `kejadian_absen`, `absensi_harian`, `roster` dan `penugasan_shift`, lembur (pengajuan, perintah, persetujuan, realisasi), `buku_cuti`, `pengajuan_cuti` beserta lampiran, `koreksi_absensi`, `sanggahan`, `periode_absensi`, `ringkasan_absensi` | `PAYROLL_DAN_BUKTI_HAK` |
  | Data keluarga dan dokumen yang menjadi dasar PTKP (termasuk `SURAT_KECAMATAN_SUAMI`) | `PAYROLL_DAN_BUKTI_HAK` |
  | Alamat, kontak darurat, pendidikan, riwayat kerja, dokumen lain, pengajuan perubahan data, persetujuan wali, `persetujuan_biometrik` | `DATA_KARYAWAN_KELUAR` |
  | `tinjauan_pkwt`, `usulan_pkwt`, `bukti_pencatatan_pkwt`, `kasus_keluar`, `tahap_phk`, `risalah_bipartit`, `clearance_item`, surat dan dokumen pengakhiran, `laporan_disiplin`, `pemeriksaan_disiplin`, `surat_peringatan`, `penyampaian_sp` (bukti hak dan PHK; usulan) | `PAYROLL_DAN_BUKTI_HAK` |
  | `exit_interview` | `DATA_KARYAWAN_KELUAR` |
  | `pengaduan`, `catatan_pengaduan`, `konflik_pengaduan`, `tinjauan_buta` | `PENGADUAN` (`HANYA_NAIK`, nilai usulan 10 tahun `PERLU_CEK`; pengaduan anonim tanpa identitas) |
  | `permintaan_pengawas`, `paket_pengawas` | `BERKAS_INSTANSI` |
  | `dokumen_pp_pkb`, `tanda_terima_pp_pkb` | `PAYROLL_DAN_BUKTI_HAK` |
  | Foto absen; sinyal risiko mentah di luar skor yang disimpan pada kejadian (usulan, `PERLU_CEK`) | `FOTO_ABSEN` |
  | `templat_biometrik` | `BIOMETRIK` |
  | Laporan WLKP dan bukti lapornya | `BERKAS_INSTANSI` |
  | Jejak audit, log akses baca, catatan ekspor, catatan impor | `AUDIT` |

  Berkas ekspor di pusat unduhan mengikuti kelas terpanjang dari isinya. `kalender_hari_libur`, katalog, dan templat laporan bukan data pribadi dan tidak dihapus.
- **Privasi H15–H18:** `surat_peringatan`, `kasus_keluar`, dan `exit_interview` bertingkat `TERBATAS`; isi pengaduan bertingkat `SPESIFIK` dan dienkripsi dengan kunci `SENSITIF` per orang untuk pelapor yang dikenal, serta kunci tenant terpisah untuk pengaduan anonim. Pembacaan masuk `log_akses_baca`. `pengaduan` dan `catatan_pengaduan` mencabut `UPDATE`, `DELETE`, dan `TRUNCATE` dari semua peran aplikasi; RLS membaca `fitur_kursi` dan uji konflik dalam bentuk himpunan.
- **Fitur wajib DPIA (F13.6) dari fase 1:** pengaduan internal (H18.1) dan pemeriksaan disiplin (H17). Karena pengaduan adalah kewajiban hukum, DPIA platform harus disetujui sebelum rilis; `GERBANG_DPIA` per entitas tidak boleh menghalangi **pengajuan** pengaduan (F13.6).
- `fitur_kursi`, `paket_fitur_jabatan`, dan kursi aktif milik F15; fase 1 hanya mendaftarkan kode di tabel fitur khusus jabatan.
- `kejadian_absen` dipartisi per bulan dan diindeks `(tenant_id, orang_id, waktu_server)`. Uji beban HN8 memakai partisi ini.
- `anggota_keluarga.nik`, `templat_biometrik`, dan foto absen dienkripsi sisi aplikasi dengan kunci per tenant dan per orang × tujuan (F13.3): `anggota_keluarga.nik` dan foto absen memakai `SENSITIF`, `templat_biometrik` memakai `BIOMETRIK`. Pencarian duplikat memakai blind index HMAC dengan kunci per tenant di KMS dan batas laju.
- RPC fase 1 berada di schema `api` sebagai pembungkus tipis yang memanggil `boleh()`, `fitur_aktif()`, dan `cek_kepatuhan()` di schema `private`. Semua RPC tulis membawa `idempotency_key`.
- Fungsi baru: `ptkp_turunan()`, `saldo_cuti(orang_id, jenis, tgl)`, `jadwal_pada(orang_id, tgl)`, `skor_risiko(kejadian_id)`, `terbitkan_ringkasan(periode_id)`. Fungsi fondasi yang wajib dipakai: `hari_ini(entitas)` (F1.4); linter CI menolak `current_date`.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| HN1 | Puncak absen pagi | 30.000 kejadian absen dalam 15 menit (≥35 per detik rata-rata, puncak 150 per detik) diterima dengan p95 <2 detik dari kiosk dan web di HP |
| HN2 | Keandalan kirim | 0 kejadian hilang setelah konfirmasi server dan 0 kejadian ganda pada uji 1.000 kejadian dengan putus-sambung acak dan coba ulang ber-`idempotency_key`. Tidak ada mode offline di HP |
| HN3 | Ketahanan perangkat | Berjalan di Chrome Android 8+ RAM 2 GB dan Safari iOS yang masih didukung. Absen daring selesai ≤5 detik dari membuka halaman pada jaringan 4G. Aset awal halaman absen ≤1 MB terkompresi (usulan). Diuji di spike S9 |
| HN4 | Akurasi waktu | Waktu server saat diterima adalah acuan. Kejadian dari mesin lewat gateway dengan perkiraan selisih >5 menit ditandai, bukan diterima diam-diam |
| HN5 | Akurasi pengolahan | Uji emas 200 skenario jadwal (shift lintas tengah malam, libur nasional, cuti setengah hari, tukar shift, zona WIB/WITA/WIT) lulus 100% di CI |
| HN6 | Akurasi biometrik | Pencocokan wajah: tingkat penerimaan palsu ≤0,1% pada tingkat penolakan palsu ≤3% di uji internal dengan populasi kulit dan pencahayaan Indonesia. Liveness menolak ≥95% serangan foto/video uji |
| HN7 | Deteksi lokasi tiruan | **Dihapus** (keputusan pemilik: web saja). Tidak ada target. 100% kejadian web di HP berpenanda `TANPA_DETEKSI_LOKASI_TIRUAN` |
| HN8 | Kinerja 50.000 karyawan | Penerbitan `ringkasan_absensi` satu periode untuk 50.000 orang ≤5 menit di worker latar belakang. Akrual cuti harian 50.000 orang ≤2 menit. Daftar dan laporan halaman pertama <1 detik (p95) dengan RLS aktif |
| HN9 | Impor | 50.000 baris profil divalidasi ≤3 menit, dengan pratinjau dan laporan galat per baris |
| HN10 | Determinisme | Menerbitkan ulang ringkasan dari data yang sama menghasilkan hash isi yang identik |
| HN11 | Aksesibilitas dan gerak | WCAG 2.2 AA (N3), `prefers-reduced-motion` (N4). Target sentuh kiosk minimal 48×48 dp |
| HN12 | Privasi dan retensi | Foto absen dihapus otomatis sesuai kelas `FOTO_ABSEN` (`HANYA_TURUN`). Kejadian absen, lembur, dan cuti kelas `PAYROLL_DAN_BUKTI_HAK` (`HANYA_NAIK`, ≥10 tahun sejak akhir tahun buku) tidak pernah dihapus otomatis. Membuka foto atau lokasi absen orang lain tercatat di `log_akses_baca` |
| HN13 | Ketersediaan | Absensi menargetkan ketersediaan 99,9% per bulan. Saat server tidak terjangkau, hanya gateway lokasi (mesin absen) yang tetap menerima absen. Kiosk dan web di HP hanya daring; cadangannya lembar absensi cetak (H13.5) yang dimasukkan lewat koreksi |
| HN14 | Zona waktu | 0 pemakaian `current_date` di SQL bisnis dan RLS (linter CI). Uji emas HN5 mencakup saat WIB dan WIT berada di tanggal berbeda |
| HN15 | Gateway mesin | Semua lalu lintas gateway–server memakai TLS dan kunci per lokasi. Pencabutan kunci berlaku ≤5 menit. 0 kejadian hilang atau ganda pada uji putus-sambung 24 jam |
| HN16 | Lokasi data | Mengikuti NFR lokasi data fase 0: Supabase tidak punya region Indonesia, dan pemilik memilih Supabase Singapura + salinan pajak WORM di Indonesia (30 November 2026), dan go-live produksi tertutup sampai ada opini hukum |
| HN17 | Cache | Cache publik dilarang untuk data tenant (absensi, cuti, dokumen). Uji isolasi N1 mencakup cache, Storage, dan signed URL |
| HN18 | Fitur jabatan | Perubahan Lantik/Copot/Reshuffle tercermin di UI, RPC, dan RLS fitur fase 1 pada statement berikutnya tanpa login ulang. Pemeriksaan kursi aktif dan fitur tidak menambah >20 ms p95 |
| HN19 | Pengaduan | Formulir dan kiosk tersedia ≥99,9% per bulan; pengajuan anonim tidak menulis identitas, IP, atau perangkat ke log aplikasi, audit, atau analitik (uji otomatis) |

---

## 6. Kriteria penerimaan

1. Karyawan laki-laki kawin dengan 4 anak tanggungan: `ptkp_turunan()` mengembalikan jumlah tanggungan dibatasi 3 sesuai rule set. Mengubah PTKP manual ke nilai yang lebih besar dari turunan tanpa alasan ditolak; dengan alasan berhasil dan tercatat di `pengecualian_kepatuhan`.
2. Impor 10.000 profil dengan 2 NIK duplikat (dideteksi lewat blind index) dan 1 kode unit tidak dikenal: tidak ada data yang masuk, dan laporan galat menunjuk tepat 3 baris.
3. Saldo cuti tahunan sama dengan jumlah mutasi di `buku_cuti`. Upaya `UPDATE` langsung ke mutasi yang sudah ada ditolak database.
4. Pengajuan cuti tahunan 3 hari yang mencakup satu hari libur resmi hanya memotong 2 hari. Cuti bersama tidak memotong saldo. Tenant yang memilih memotong menerima peringatan `wajib_hukum` beralasan, dan pengecualiannya tampil di Pusat Kepatuhan.
5. Kebijakan tenant memberi hak cuti tahunan 10 hari: penyimpanan memunculkan peringatan wajib beralasan, tercatat di `pengecualian_kepatuhan`, dan tampil di Pusat Kepatuhan. Menyetel aturan `CUTI_TAHUNAN` ke `BLOKIR` ditolak karena berstatus `PERLU_CEK`.
6. Pengajuan cuti menunggu persetujuan atasan. Kursi atasan di-reshuffle pada tanggal X: sejak tanggal X pengajuan muncul di daftar tugas pemangku baru dan hilang dari pemangku lama, tanpa input manual.
7. Atasan yang mengajukan cuti atas nama bawahan lewat proxy tidak bisa menyetujuinya; pengajuan naik ke kursi berikutnya. Karyawan melihat pengajuan itu di kiosk dan bisa menyanggahnya dalam 14 hari.
8. Karyawan kelas C absen masuk di kiosk dengan QR dan melihat nama, jam, dan status "diterima". Mengajukan cuti di kiosk meminta QR + PIN.
9. Koneksi web di HP diputus setelah tombol absen ditekan: layar menampilkan "belum tercatat". Setelah daring, coba ulang dengan `idempotency_key` yang sama menghasilkan tepat satu kejadian dengan waktu server saat diterima.
10. Absen web di HP dengan lokasi tiruan di dalam geofence diterima dengan penanda `TANPA_DETEKSI_LOKASI_TIRUAN`. Perpindahan lokasi yang tidak realistis dari kejadian sebelumnya menaikkan skor risiko dan masuk dasbor anomali, tanpa sanksi otomatis. Tidak ada teks antarmuka yang mengklaim deteksi GPS palsu.
11. Menyalakan absen wajah, atau pemantauan lokasi dan skor risiko absensi, untuk entitas tanpa entri `register_dpia` yang disetujui ditolak (`KEBIJAKAN_PLATFORM`, F10.7). Karyawan yang menolak biometrik tetap bisa absen dengan QR + PIN. Basis data tidak menyimpan foto pendaftaran mentah untuk mesin yang mendukung templat.
12. Lembur 5 jam pada satu hari: peringatan `LEMBUR_BATAS_HARIAN` wajib beralasan. Jam disetujui 3 jam dan jam aktual 5 jam: ringkasan memuat 3 jam, sedangkan karyawan melihat kedua angka.
13. Koreksi absensi bertanggal berlaku 10 hari ke belakang memicu `BACKDATE` wajib beralasan. Kejadian mentah asal tetap ada dan versi lama `absensi_harian` ditutup dengan `dicatat_sampai` satu kali, versi baru membawa `koreksi_id`, dan isi versi lama tidak berubah.
14. Harian lepas dengan 21 hari kerja per bulan selama 3 bulan berturut-turut memunculkan peringatan "demi hukum menjadi PKWTT" di profil dan Pusat Kepatuhan.
15. `ringkasan_absensi` periode terkunci memuat seluruh variabel G3.2. Kalkulator fase 2 (atau uji kontrak tiruan) bisa membaca setiap variabel, dan klik `absensi.terlambat_menit` membuka daftar hari terlambatnya.
16. Koreksi lembur pada periode yang sudah dikunci membuat ringkasan versi 2 hanya untuk orang itu, versi 1 tetap utuh berstatus `DIGANTIKAN`, dan kejadian `ringkasan_absensi.versi_baru` terbit untuk rapel G3.6.
17. Orang yang sama tidak bisa meninjau sekaligus mengunci periode absensi.
18. Penerbitan ringkasan untuk 50.000 karyawan selesai ≤5 menit di lingkungan uji beban, dan penerbitan ulang menghasilkan hash identik.
19. Ekspor rekap lembur yang memuat data spesifik terenkripsi kata sandi, dan ekspor tercatat dengan hash berkas. Laporan siap WLKP per entitas menampilkan jumlah tenaga kerja per jenis kelamin, status hubungan kerja, pendidikan, dan kewarganegaraan yang sama dengan data profil, dan bagian Format II 2017 yang belum berdata tampil sebagai isian manual.
20. axe-core tanpa pelanggaran serius di halaman cuti, roster, kiosk, dan laporan. Klik kanan pada sel roster membuka menu aplikasi dengan aksi roster, dan semua aksi itu juga tersedia lewat tombol yang terlihat.
21. Karyawati kawin dengan 2 tanggungan tanpa surat kecamatan: `ptkp_turunan()` = TK/0. Dengan surat yang sudah diverifikasi pada awal tahun pajak, aturan umum dipakai. Surat yang masuk di bulan Juni tidak mengubah tahun berjalan.
22. Karyawan mencapai masa kerja 5 tahun: buku cuti menambah 30 hari kalender `ISTIRAHAT_PANJANG` satu kali. Mulai menjalaninya membuat mutasi `DITIADAKAN_ISTIRAHAT_PANJANG` atas sisa cuti tahunan tahun berjalan, pengajuan menampilkan dampak itu lebih dulu, dan job akrual tidak menambah cuti tahunan tahun itu lagi.
23. Tenant yang belum memilih kebijakan masa kerja sebelum 28-10-2026 tidak mendapat default; daftar tugas HRD meminta pilihan, dan laporan menampilkan kedua cara hitung. Tidak ada mutasi `HANGUS` untuk `ISTIRAHAT_PANJANG`.
24. Kebijakan hangus `CUTI_TAHUNAN` tanpa rujukan PK/PP/PKB meminta alasan. Tanpa rujukan dan tanpa alasan, kebijakan tidak aktif dan job tidak membuat mutasi. Dengan salah satunya, job membuat mutasi yang menyimpan rujukan atau nomor pengecualiannya.
25. Cuti haid 2 hari dapat diajukan pada hari mana pun dalam masa haid tanpa lampiran surat dokter. Pendampingan istri melahirkan menerima 2 + 3 hari dan tidak bisa diajukan ganda sebagai izin alasan penting.
26. Sakit 13 bulan dengan surat dokter menghasilkan tahapan 100% (bulan 1–4), 75% (5–8), 50% (9–12), dan 25% (bulan 13). Cuti melahirkan 6 bulan menghasilkan 100% untuk bulan 1–4 dan 75% untuk bulan 5–6.
27. Roster yang menugaskan kerja di hari libur resmi tanpa alasan `TERUS_MENERUS` atau `KESEPAKATAN` memunculkan peringatan, dan jamnya masuk `absensi.lembur_jam_libur_nasional[n]` (atau `absensi.lembur_jam_libur_terpendek[n]` bila jatuh di hari kerja terpendek, tanpa terhitung ganda). Memilih "masuk kerja biasa" untuk hari libur resmi tanpa alasan tidak tersimpan; dengan alasan tersimpan dan tercatat sebagai pengecualian. Untuk cuti bersama pilihan itu tersedia tanpa peringatan.
28. Lembur dengan persetujuan pekerja tetapi tanpa perintah memicu `LEMBUR_PERINTAH`; lembur dengan perintah tetapi tanpa persetujuan memicu `LEMBUR_PERSETUJUAN_PEKERJA`. Jam yang dikerjakan tetap tercatat dan terlihat karyawan.
29. Lembur hari kerja 14 jam ditambah lembur hari istirahat 8 jam dalam satu minggu: layar menampilkan total 14 dan total gabungan 22. Peringatan mingguan hanya muncul pada total gabungan, dan teksnya menyebut status `BERTENTANGAN`.
30. Uji emas pengali: pola 6 hari di hari istirahat 11 jam = 7×2 + 1×3 + 3×4 = 29; libur resmi di hari kerja terpendek 9 jam = 5×2 + 1×3 + 3×4 = 25; pola 5 hari di hari istirahat 12 jam = 8×2 + 1×3 + 3×4 = 31; hari kerja 4 jam = 1,5 + 3×2 = 7,5 kali upah sejam.
31. Roster shift 23.00–07.00 untuk perempuan tanpa daftar periksa fasilitas memicu `SHIFT_MALAM_PEREMPUAN`. Perempuan 17 tahun yang dijadwalkan pukul 21.30 memicu `SHIFT_PEREMPUAN_BAWAH_18`. Untuk karyawati hamil, penyusun roster hanya melihat "jam ini perlu ditinjau HRD", HRD dapat melanjutkan dengan alasan yang tercatat, dan pembacaan alasan oleh HRD masuk `log_akses_baca`.
32. Peserta PKL 16 tahun yang dijadwalkan 7 jam tidak memicu aturan batas jam. Peserta PKL 13 tahun atau tanpa kurikulum yang disahkan memicu `PKL_SYARAT`. Anak 16 tahun berstatus pekerja dengan 4 jam kerja, atau bekerja pukul 18.30, memicu `JAM_REMAJA`. Peserta magang 9 jam sehari memicu `JAM_MAGANG`.
33. Alpa 5 hari kerja berturut-turut membuat daftar tugas 2 panggilan. Mengubah status ke `BERHENTI` dengan alasan `MANGKIR` tanpa dua bukti panggilan meminta alasan dan tercatat; tampilan menyebut "dikualifikasikan mengundurkan diri" dan hak UPH + uang pisah. Status tidak pernah berubah otomatis.
34. Absen web di HP saat luring ditolak dengan pesan yang jelas dan pilihan cadangan (kiosk, mesin, proxy, koreksi), serta tidak disimpan di antrean. Mematikan kanal `MOBILE` untuk satu unit menolak absen web di HP hanya di unit itu.
35. Pada uji HN1, jumlah kejadian tersimpan sama dengan jumlah `idempotency_key` unik yang dikonfirmasi. Menolak izin lokasi atau kamera membuka fallback H7.6 dan absen tetap bisa dilakukan.
36. Permintaan ke server dengan nomor seri mesin yang benar tetapi tanpa kunci lokasi ditolak. Kunci lokasi A tidak bisa mengirim kejadian perangkat lokasi B.
37. Foto absen yang melewati retensi terhapus, sedangkan kejadian absennya tetap utuh dengan hash foto dan hasil verifikasi. Upaya tenant memperpendek retensi `PAYROLL_DAN_BUKTI_HAK` ditolak (arah `HANYA_NAIK`, `KEBIJAKAN_PLATFORM`), dan job retensi tidak menghapus kelas itu walau sudah lewat 10 tahun.
38. Pada 30-11-2026 pukul 16.30 UTC, `hari_ini(entitas)` mengembalikan 30-11 untuk entitas `Asia/Jakarta` dan 01-12 untuk `Asia/Jayapura`. Pengingat WLKP muncul untuk setiap entitas pada bulan Desember menurut `hari_ini(entitas)`.
39. Penarikan persetujuan biometrik memusnahkan kunci `BIOMETRIK` orang itu: templat tidak terbaca, sedangkan payload audit, kinerja, dan NIK orang yang sama tetap terbaca. Pemusnahan kunci yang melindungi satu-satunya salinan dokumen wajib simpan 10 tahun ditolak (`KEBIJAKAN_PLATFORM`).
40. Lembur aktual 5 jam dengan 3 jam masuk ringkasan membuat tepat satu pengecualian `LEMBUR_TIDAK_DIBAYAR` sebesar 2 jam. Penandaan "bukan lembur" 1 jam juga membuat satu pengecualian. Jam aktual tetap tersimpan dan terlihat karyawan.
41. Periode dengan izin dibayar 2 hari dan izin tidak dibayar 1 hari menghasilkan `absensi.izin_hari = 3`; 4 hari dirumahkan dan 2 hari skorsing masuk `absensi.dirumahkan_hari = 4` dan `absensi.skorsing_hari = 2`, dengan `absensi.alpa_hari = 0`. Ringkasan membawa `versi_kontrak` = 2.
42. Periode dengan 3 hari sakit berupah 100%, 10 hari 75%, dan 2 hari tidak dibayar menghasilkan `sakit_dibayar_hari = 3`, `cuti_dibayar_sebagian[SAKIT]` = 10 hari pada 75%, `sakit_tidak_dibayar_hari = 2`, dan `sakit_hari = 15`, sama dengan uji kontrak G3.2.
43. Skema fase 1 tidak memuat `dpia_entitas`; gerbang biometrik, pemantauan lokasi, dan skor risiko membaca `register_dpia` F13.6, dan pemasok mesin tercatat di `daftar_subprosesor`.
44. Uji semua aturan fase 1 berstatus `PERLU_CEK`: pelanggaran beralasan selalu tersimpan dan menjadi `pengecualian_kepatuhan`; tidak ada yang menolak keras.
45. `WLKP_LAPOR` muncul setiap Desember tanpa peristiwa. Mencatat satu peristiwa membuat satu `WLKP_PERISTIWA` dengan tenggat 30 hari tanpa mengubah `WLKP_LAPOR`.
46. Setiap tabel data pribadi fase 1 punya tepat satu kelas di pemetaan §4 (dicek CI). Masa simpan `AUDIT` yang lebih pendek dari objek yang diaudit ditolak (`KEBIJAKAN_PLATFORM`).
47. Fase lain membaca hari libur hanya dari `kalender_hari_libur`; versi baru di tengah tahun terbaca roster, cuti, dan kalender tenggat tanpa tabel salinan.
48. Menambah tanggungan berusia 10 tahun tanpa persetujuan wali terverifikasi menghasilkan status `MENUNGGU_WALI`. Melanjutkan pemakaiannya meminta alasan dan tercatat. Impor 100 tanggungan anak membuat 100 tugas persetujuan.
49. Kalender tim untuk bawahan yang cuti haid, keguguran, melahirkan, atau sakit hanya menampilkan "tidak hadir", termasuk di API dan ekspor. Cuti tahunan tetap menampilkan jenisnya. Penyetuju yang membuka jenis `SPESIFIK` di layar persetujuan tercatat di `log_akses_baca`.
50. Kontrak berakhir muncul pada H-90, H-60, dan H-30 tepat satu kali per tahap, dan tugas berpindah ke pemangku baru setelah Reshuffle tanpa input.
51. Usulan perpanjangan yang melewati 2+1+1, atau pemberitahuan kurang dari 7 hari, memicu peringatan beralasan. Tanpa keputusan sampai tanggal akhir: tidak ada perpanjangan atau pengakhiran otomatis.
52. Karyawan yang absen sehari setelah PKWT berakhir tanpa keputusan memicu `PKWT_LEWAT_MASIH_BEKERJA`; status tidak berubah dan jamnya tercatat.
53. PKWT yang ditandatangani Jumat tanpa hari libur memberi tenggat pencatatan Rabu. Selesai tanpa bukti ditolak; pesannya tidak menyebut PKWTT.
54. Setiap akhir periode PKWT mengirim satu masukan kompensasi ke G4.8; koreksi membuat versi baru tanpa ganda.
55. Resign 20 hari sebelum tanggal mulai memunculkan `RESIGN_PEMBERITAHUAN_30`, dapat dilanjutkan dengan alasan, dan tidak menahan pengajuan. Karyawan kelas C dapat mengajukannya di kiosk QR + PIN.
56. PHK tanpa daftar periksa Ps 228 ayat (2), dengan alasan Ps 230, atau tanpa bipartit memicu peringatan masing-masing. Bipartit dimulai Senin tanpa libur: tenggat dihitung 30 hari kerja dari `kalender_hari_libur`. Pengesahan tanpa perjanjian bersama atau putusan menampilkan "batal demi hukum".
57. `PHK_PENGESAHAN` memerlukan dua orang pemegang `KELUAR.SETUJUI_PHK`; pengesahan oleh satu orang, oleh pengusul, atau oleh orang yang sama lewat dua kursi ditolak.
58. Clearance yang belum selesai tidak menghentikan masukan hak akhir, slip, atau pembayaran; mengubah `CLEARANCE_TIDAK_MENAHAN_HAK` ditolak.
59. Jawaban exit interview tidak terbaca oleh atasan, Admin HRD tanpa fitur khusus, dan Super Admin; agregat dengan responden di bawah `AMBANG_ANONIMITAS_K` tidak tampil.
60. Pada tanggal akhir, Copot berjalan, akses diputus (F6.6), fitur kursi tidak lagi aktif bagi orang itu, dan Berita Acara memuat fitur yang diserahterimakan.
61. Usulan SP tanpa hak jawab dan sebelum tenggat jawab ditolak (`DISIPLIN_HAK_JAWAB`). Orang yang melapor atau memeriksa tidak bisa menyetujui.
62. SP berlaku 8 bulan tanpa rujukan PK/PP/PKB memicu `SP_MASA_BERLAKU`. SP yang kedaluwarsa atau dibatalkan tidak dihitung dalam `PHK_SP_BERTAHAP`. SP2 tanpa SP1 aktif memicu peringatan.
63. Menolak tanda tangan mencatat saksi dan penolakan; SP dapat disanggah 14 hari. Skor risiko absensi tertinggi tidak membuat laporan atau SP otomatis.
64. Pengaduan anonim dari tautan publik menghasilkan kode tiket + PIN, dan pencarian seluruh tabel, log, serta audit tidak menemukan IP, sesi, perangkat, atau `orang_id` pelapor.
65. Pengaduan terhadap kursi A tidak terlihat oleh A, atasan A, PLT A, atau orang yang merangkap kursi itu, lewat UI, RPC, RLS, notifikasi, ekspor, dan pencarian. Bila semua pemegang `PENGADUAN.TANGANI` berkonflik, pengaduan diterima dan tertahan, dan kontak kepatuhan menerima pemberitahuan tanpa isi.
66. Menghapus atau mengubah pengaduan lewat SQL langsung oleh peran aplikasi ditolak. Menutup oleh penangan kasus itu, terlapor, atau atasan terlapor ditolak, walaupun lewat kursi lain.
67. Modul, unit, atau kursi tidak bisa mematikan `PENGADUAN.BUAT` dan `PERATURAN.BACA`; menjadikannya khusus ditolak.
68. Paket pengawas tanpa surat tugas atau orang kedua ditolak. Paket memuat pelanggaran dan pengecualian dalam ruang lingkup, hash cocok saat diverifikasi ulang, ruang lingkupnya sama dengan permintaan tertulis atau selisihnya tercatat di paket, dan tidak ada opsi menyembunyikan kolom/baris di dalamnya.
69. PP dengan masa 25 bulan memicu `PP_PEMBARUAN`/peringatan masa berlaku. Versi PP baru meminta tanda terima ulang; karyawan kelas C membaca dan menandai di kiosk, dan laporan belum terima cocok dengan daftar karyawan.
70. Admin HRD, peran kustom, dan Super Admin tanpa kursi pemegang fitur ditolak memakai `KELUAR.SETUJUI_PHK`, `DISIPLIN.TERBITKAN`, dan `PENGADUAN.TANGANI` lewat UI, RPC, dan RLS. Memalsukan kursi aktif dari klien ditolak.
71. Dua kursi memegang `ABSENSI.KUNCI_PERIODE` pada entitas sama, atau `ROSTER.TERBITKAN` pada unit induk dan anak, ditolak. Saat pemegang fitur `kritis` tidak efektif, hanya `CADANGAN` yang aktif, kontak kepatuhan diberi tahu, dan cadangan mati otomatis saat utama efektif lagi; tanpa cadangan efektif fitur tidak aktif bagi siapa pun dan `FITUR_KURSI_KOSONG` muncul.
72. PLT menerima fitur kursi kecuali bertanda `tidak_untuk_plt`; orang rangkap yang menyusun paket pengawas tidak bisa menyetujuinya lewat kursi lain.
73. Langkah kedua `KOREKSI_ABSENSI` dan setiap langkah berfitur di H3.1 menolak penyetuju tanpa fitur, termasuk penerima delegasi bebas, hasil eskalasi SLA, HRD unit, dan kursi yang dilompati; tanpa pemegang sah atau cadangan, pengajuan tertahan dengan peringatan.
74. Pemegang `DATA.VERIFIKASI_PERUBAHAN` yang datanya sendiri diubah ditolak, dan cadangannya bisa memutus objek itu saja sementara objek lain tetap milik pemegang utama.
75. Usulan SP untuk pelapor dan bukan pelapor: layar pemutus, notifikasi, `pengecualian_kepatuhan`, audit umum, dan lama jeda (1 hari kerja) identik. Tanda "tinjau" tidak menampilkan alasan. Tanpa penangan efektif, usulan lewat setelah jeda dan hanya angka agregat tercatat.
76. Menghibahkan fitur khusus ke kanal `PROXY` atau kiosk, atau ke kursi kelas C, ditolak database. Hak karyawan di kiosk dan proxy tetap berjalan.
77. Paket Supervisor pada kursi baru menghasilkan usulan; tidak ada fitur aktif sebelum `FITUR_KURSI_UBAH` disetujui. Bentrok `ROSTER.TERBITKAN` dilewati dan dilaporkan, dan pembuatan kursi berhasil.
78. Ekspor terjadwal milik kursi: setelah Reshuffle, pengiriman dan unduhan oleh pemangku lama ditolak dan diteruskan ke pemangku baru. Sesi support yang membuka data pengaduan, SP, atau kasus keluar ditolak.
79. PP ≥10 pekerja tanpa catatan masukan wakil pekerja memicu `PP_PENDAPAT_PEKERJA`. PKB baru memicu `PKB_PEMBAGIAN`, bukan `PP_PEMBAGIAN`, dan sebaliknya.
80. Nominal di perjanjian PKWT fase 1 tersimpan terenkripsi, tidak bisa diubah setelah final, dan tidak terbaca kalkulator sebagai sumber gaji.
81. Selama PLT aktif, fitur pemangku definitif tertangguhkan. PLH tidak mendapat fitur selama definitif efektif. Kursi `KUOTA` dengan dua pemangku ditolak memegang `ROSTER.TERBITKAN`.
82. CI membandingkan setiap kode fitur, jenis pengajuan, dan kode aturan di dokumen ini dengan F7.10, F14.10–F14.11, dan F10.11; kode lama (misalnya `TUKAR_SHIFT_SETUJU`) dan kode yang tidak terdaftar menggagalkan build.

---

## 7. Ketergantungan

| Ketergantungan | Status | Dampak |
|---|---|---|
| F15 fitur khusus jabatan, F16 dokumen, F17 notifikasi, F18 beranda (PRD Fase 0 v0.9) | Draf | H15–H18 dan tabel fitur khusus jabatan tidak bisa berjalan tanpa F15 dan F16. F17/F18 menampilkan peristiwa dan widget fase 1 |
| G4.8, G8, M20, M21, M22 | Draf/fase lain | Hak akhir, kasbon, aset, pengumuman, dan hubungan industrial. Sebelum tersedia, clearance berupa butir manual |
| Registri F7.10, F10.11, F14.10–F14.11, F13.5, F13.6 (PRD Fase 0 v0.9) | Draf | Sumber tunggal nama kode, rute, kelas retensi, dan daftar DPIA yang dipakai fase 1 |
| Fondasi (PRD Fase 0 v0.9) | Draf | Wajib selesai: kursi, masa jabatan, akun opsional, toggle, `cek_kepatuhan`, audit, kiosk dasar, proxy |
| Kontrak `ringkasan_absensi` (PRD Fase 2 G3.2, G3.6) | Draf v0.6, nama variabel final | Fase 1 memenuhi kontrak apa adanya (H12.2), termasuk `absensi.lembur_jam_libur_terpendek[n]`. Variabel izin, dirumahkan, dan skorsing menaikkan `versi_kontrak` menjadi 2 |
| Mesin persetujuan F14 dan registri `hak_bawaan_atasan` (PRD Fase 0 v0.9) | Draf | Cuti, lembur, koreksi, dan tukar shift hanya mendeklarasikan rute (H3). Kalender cuti tim butuh entri registri (H5.11) |
| Tabel `retensi_kelas_data` (PRD Fase 0 v0.9) | Draf | Retensi foto absen kelas `FOTO_ABSEN` dan bukti hak kelas `PAYROLL_DAN_BUKTI_HAK` (H9.5, HN12) |
| `hari_ini(entitas)`, bitemporal `dicatat_sampai`, dan kolom `tingkat_bukti` (PRD Fase 0 v0.9) | Draf | Dipakai H5, H6.6, H11, dan tabel aturan |
| `sertifikat_orang` (PRD Fase 4) | Draf | Sertifikasi dan pengingatnya tidak tersedia sebelum fase 4 berjalan (H1.4) |
| Kalender Pusat Kepatuhan (PRD Fase 2 Kepatuhan dan Penyaluran) | Draf | Laporan WLKP tersedia sejak fase 1. Tenggatnya baru tampil di kalender mulai fase 2 (H13.4) |
| PDF resmi UU 27/2026 | Salinan cermin sudah dibaca (riset 06 §0); pencocokan dengan PDF BPK belum dilakukan | Semua aturan tetap `PERLU_CEK` dan tidak bisa `BLOKIR` sampai Super Admin mencocokkan (F10.4) |
| Peraturan pelaksana UU 27/2026 | Belum ditemukan terbit per 30-11-2026; tenggat 28-10-2027 (Ps 312) | Butir `BERTENTANGAN` (H10.2) dan `TIDAK_DITEMUKAN` (H5.12) tetap terbuka |
| Kalender libur nasional dan cuti bersama tahun 2027 | SKB tahunan | Super Admin mengisi versi 2027 sebelum 1 Januari 2027 |
| Kanal absen HP | **Diputuskan pemilik (30 November 2026): web saja** | Tanpa offline dan tanpa deteksi lokasi tiruan di HP (H7.4, H8.4) |
| Mesin absen pihak ketiga dan gateway lokasi | Per vendor | Butuh perangkat uji dan dokumentasi vendor (spike S11). Jalur impor berkas selalu tersedia |
| Vendor/pustaka pencocokan wajah dan liveness | Belum dipilih | Menentukan HN6. Wajib bisa berjalan tanpa mengirim foto ke luar wilayah yang disetujui DPA |
| DPIA absensi dan biometrik serta DPA dengan tenant | Belum disusun | Fitur berisiko tinggi (biometrik, pemantauan lokasi, skor risiko) tidak bisa dinyalakan sebelum entri `register_dpia` disetujui (H9.2) |
| Formulir WLKP portal 2026 | Tidak ditemukan; templat v1 memakai Permenaker 18/2017 | Templat laporan H13.4 `PERLU_CEK` sampai dicocokkan dengan tangkapan layar portal |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Angka cuti dan lembur berubah karena salinan cermin berbeda dari PDF resmi atau peraturan pelaksana terbit | Semua angka di rule set `PERLU_CEK` dengan `tingkat_bukti`, mode maksimal `PERINGATAN`, pencocokan PDF resmi oleh Super Admin, pemantauan JDIH Kemnaker |
| Tenant tetap memotong cuti tahunan untuk cuti bersama | Aturan `wajib_hukum` "tidak memotong" (Ps 118 ayat (6)), pilihan memotong tercatat sebagai pengecualian, terlihat di Pusat Kepatuhan |
| Lonjakan absen pagi melampaui kapasitas | Antrean penerimaan idempoten, partisi tabel, uji beban HN1 di CI, mesin absen tetap menerima lewat gateway |
| GPS palsu dipakai lewat web di HP dan **tidak terdeteksi** (risiko diterima pemilik) | Penanda di setiap kejadian, kanal bisa dimatikan per unit, kiosk/mesin untuk unit rawan, geofence, jaringan lokasi, foto, skor risiko, tinjauan manusia, dan larangan klaim deteksi (H8.4) |
| Deteksi kecurangan salah menuduh karyawan | Tanda hanya indikasi, tanpa sanksi otomatis, fallback selalu tersedia, karyawan melihat status dan bisa menyanggah |
| Kebocoran atau penyalahgunaan biometrik | DPIA, persetujuan, templat terenkripsi bukan foto, retensi pendek, alternatif non-biometrik, pemusnahan kunci `BIOMETRIK` saja saat keluar |
| Sinyal putus membuat karyawan tidak bisa absen dari HP | Konfirmasi server terlihat jelas, coba ulang idempoten, kiosk/mesin/proxy/koreksi sebagai cadangan (H7.4) |
| Pelapor teridentifikasi atau dibalas | Anonim tanpa metadata, uji konflik per orang, akses tercatat, pemeriksaan buta untuk semua usulan merugikan, larangan hapus |
| Semua penangan pengaduan berkonflik | Minimal dua kursi efektif, pengaduan tertahan tanpa terlihat kursi berkonflik, kontak kepatuhan diberi tahu tanpa isi |
| PHK batal demi hukum karena prosedur dilewati | Tahapan H16.4, peringatan `PHK_TANPA_PENETAPAN`, dua orang, dokumen dan jejak |
| Fitur kritis tidak aktif karena pemegang tidak efektif | `CADANGAN` wajib sebelum go-live, `FITUR_KURSI_KOSONG`, PLT |
| Hak keluar tertahan oleh clearance | `CLEARANCE_TIDAK_MENAHAN_HAK` tidak bisa dilonggarkan |
| Paket pengawas bocor atau dianggap menutupi data | Ruang lingkup tertulis, dua orang, hash, jejak, tanpa pilihan menyembunyikan (X4–X5) |
| Penyetuju menumpuk dan pengajuan macet | Eskalasi SLA, delegasi untuk langkah tanpa fitur, cadangan untuk langkah berfitur, persetujuan massal, pengajuan pindah otomatis saat kursi berganti |
| Koreksi setelah kunci merusak payroll yang sudah dibayar | Versi ringkasan baru + rapel G3.6, periode lama tidak dibuka ulang |
| Migrasi saldo cuti dari sistem lama tidak akurat | Saldo awal sebagai mutasi bertanggal dengan sumber, pratinjau, pembatalan impor 24 jam |
| Mesin absen vendor beragam, tidak stabil, dan lemah autentikasi | Gateway lokasi dengan TLS dan kunci per lokasi, adaptor per vendor, antrean "belum terpetakan", deduplikasi, impor berkas sebagai cadangan |

---

## 9. Pertanyaan terbuka

1. ~~Aplikasi absen native atau web?~~ **DIPUTUSKAN pemilik (30 November 2026): web saja (PWA daring).** Usulan pengganti yang belum diputuskan: **QR lokasi dinamis** (layar di lokasi menampilkan QR yang berganti tiap 30 detik dan dipindai dari web di HP) serta passkey untuk mengikat perangkat. Keduanya menaikkan kepastian kehadiran tanpa aplikasi native, tetapi tidak mendeteksi GPS palsu.
2. Vendor mesin absen yang diprioritaskan untuk adaptor pertama, dan apakah tenant pilot sudah memakai mesin tertentu.
3. Pustaka atau vendor pencocokan wajah: diproses di perangkat atau di server? Bila di server, lokasi pemrosesan harus sesuai DPA.
4. Nilai retensi foto absen (nilai awal 90 hari di kelas `FOTO_ABSEN`, `retensi_kelas_data`) dan log lokasi: butuh konfirmasi hukum. Mekanisme penyimpanannya sudah diputuskan (H9.5). Keseimbangan retensi `PAYROLL_DAN_BUKTI_HAK` dengan minimisasi data pribadi juga menunggu opini hukum.
5. ~~Persetujuan tambahan variabel kontrak `ringkasan_absensi`?~~ **DIPUTUSKAN (28 November 2026):** kontrak G3.2 diterima dengan nama variabel final, dan ringkasan diterbitkan per hubungan kerja per periode (H12.2).
6. Default cuti bersama untuk tenant yang belum memilih: diliburkan, atau mengikuti kebijakan perusahaan yang sudah ada? Soal memotong cuti tahunan sudah terjawab: tidak memotong (Ps 118 ayat (6), H4.3).
7. Ambang default: toleransi terlambat, batas mundur koreksi oleh karyawan, dan SLA persetujuan (usulan 2 hari kerja).
8. ~~Apakah absen di kiosk dengan QR saja cukup?~~ **DIPUTUSKAN (28 November 2026):** absen di kiosk memakai QR ditambah foto atau PIN, karena absen bukan aksi berefek hukum. Pengajuan cuti dan sanggahan tetap butuh QR + PIN (F11.2, H7.2).
9. Hal hukum yang terbuka: pencocokan PDF resmi UU 27/2026; batas 18 jam terhadap lembur hari istirahat/libur dan golongan jabatan tanpa lembur (`BERTENTANGAN`); masa kerja sebelum 28-10-2026, batas "tahun berjalan", dan gugurnya istirahat panjang (H5.12); keberlakuan PP 35/2021 Pasal 10; lama hari ibadah; formulir WLKP portal 2026.
10. ~~Kesepakatan G3.2 untuk tahapan upah sakit?~~ **TERTUTUP (30 November 2026, audit akhir #29):** G3.2 menetapkan `absensi.cuti_dibayar_sebagian[SAKIT]` (H12.2).
11. Usulan yang menunggu pemilik atau hukum (H15–H18): tenggat hak jawab 3 hari kerja; SLA pengaduan 1/5/30 hari kerja; retensi kelas `PENGADUAN` 10 tahun dan SP di `PAYROLL_DAN_BUKTI_HAK`; masa akses unduh bekas karyawan; isi paket fitur jabatan. **Default [P]** yang dipakai sampai pemilik memutuskan (audit jabatan): jeda pemeriksaan buta 1 hari kerja; delegasi bebas ditolak untuk langkah berfitur; kursi kedua PHK = `direksi`; kelas C tanpa fitur khusus; `KUOTA` lebih dari satu pemangku tanpa fitur eksklusif; PLT menangguhkan definitif; nominal dokumen fase 1 sebagai isian terkunci; larangan lantik 30 hari; cadangan aktif segera.
12. ~~Gerbang DPIA terhadap pengaduan?~~ **TERTUTUP:** F13.6 menetapkan DPIA sebagai syarat go-live dan tidak menghalangi pengajuan pengaduan.
13. Hukum: perlu tidaknya bipartit untuk mangkir (Ps 229 tidak menyebutnya, Ps 243 menyebut dapat diputus); akibat bekerja setelah PKWT berakhir; kewajiban surat keterangan kerja di UU 27/2026 tidak ditemukan; batas pemberitahuan subjek saat paket pengawas; aturan pelaksana Ps 46 ayat (10), 185, dan 228 belum terbit.

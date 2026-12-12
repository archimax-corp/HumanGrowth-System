# Riset Utama: Aplikasi HRIS · HRMS · HCM untuk Perusahaan Besar Indonesia

**Proyek:** HumanResources System (aplikasi baru dan mandiri, tidak terkait Archimax)
**Tanggal:** 27 November 2026, disempurnakan 30 November 2026 (riset 06–09)
**Teknologi:** Next.js 16, React 19, TypeScript, Tailwind 4 + token Material 3, Radix UI (termasuk `@radix-ui/react-context-menu`), Motion (`motion/react`), `@material/material-color-utilities`, Supabase (Postgres, Auth, RLS, Storage, Edge Functions), Vitest

Dokumen ini merangkum sembilan riset pendukung. Bila riset 01–05 berbeda dengan 06–09, riset 06–09 yang dipakai. Bukti lengkap beserta tautan ada di masing-masing berkas:

| Berkas | Isi |
|---|---|
| [01-studi-terdahulu.md](01-studi-terdahulu.md) | Survei industri (Sapient, Gartner, Deloitte, PwC), studi akademik, data Indonesia (BPS, jurnal) |
| [02-aplikasi-pesaing.md](02-aplikasi-pesaing.md) | 12 vendor global dan 9 vendor lokal: model posisi, karyawan tanpa akun, kepatuhan, harga, lisensi |
| [03-keluhan-praktisi-hrd.md](03-keluhan-praktisi-hrd.md) | 13 kategori keluhan HRD dan karyawan (G2, Capterra, App Store, berita, blog) |
| [04-regulasi-pemerintah.md](04-regulasi-pemerintah.md) | 18 regulasi dan sistem pemerintah, serta jalur integrasinya |
| [05-bank-payroll-dan-payroll-manual.md](05-bank-payroll-dan-payroll-manual.md) | Integrasi bank (file, H2H, SNAP, BI-FAST), agregator, payroll tunai dan manual |
| [06-uu-27-2026-dan-ketenagakerjaan.md](06-uu-27-2026-dan-ketenagakerjaan.md) | Naskah UU 27/2026 (Pasal 1–313 dan Penjelasan), PP 35/2021, Permenaker terkait, beserta dampaknya ke PRD |
| [07-pajak-bpjs-pdp.md](07-pajak-bpjs-pdp.md) | PPh 21, uji emas resmi, Coretax, BPJS, UU PDP dan PP 33/2026, retensi |
| [08-verifikasi-teknis.md](08-verifikasi-teknis.md) | Uji constraint, RLS, audit, dan ekspor; batas Supabase, absensi mobile, Excel; 16 spike |
| [09-bank-dan-mitra.md](09-bank-dan-mitra.md) | Izin BI, SNAP, BI-FAST, bank, agregator, PJAP, Dukcapil, PSrE, WhatsApp, EWA |

---

## 1. Sasaran produk

**Pengguna sasaran:** perusahaan besar dengan
- banyak badan hukum atau entitas,
- banyak divisi dan unit,
- ribuan karyawan,
- jabatan bertingkat dalam.

**Lingkup modul** (mengikuti definisi pemilik):

| Lapisan | Fitur utama |
|---|---|
| **HRIS** | Database karyawan · Penggajian & tunjangan · Pengelolaan cuti · Laporan administrasi |
| **HRMS** | Rekrutmen · Penilaian kinerja · Pelatihan & pengembangan · Absensi & jadwal kerja |
| **HCM** | Manajemen talenta · Perencanaan tenaga kerja · Analisis produktivitas · Perencanaan suksesi |
| **Pembayaran gaji** | Integrasi bank payroll · Payroll manual/tunai · Agregator · E-wallet |
| **Kepatuhan** | PPh 21/Coretax · BPJS TK & Kesehatan · Upah minimum · THR · WLKP · TKA · PDP · UU 27/2026 |

**Aturan akun dari pemilik:**
1. **Anggota Divisi HRD wajib punya akun.**
2. Karyawan lain **boleh punya akun atau tidak** (fleksibel).
3. Fitur tertentu **mensyaratkan akun**. Bila karyawan tidak punya akun, fitur itu **dapat di-On/Off-kan**.
4. Integrasi dengan kebijakan pemerintah Indonesia **wajib**.

---

## 2. Temuan kunci beserta buktinya

| # | Temuan | Bukti | Konsekuensi desain |
|---|---|---|---|
| T1 | Masalah terbesar HR tech adalah **adopsi dan UX**, bukan kelengkapan fitur | Hanya 24% fungsi HR mendapat nilai maksimal, dan 69% karyawan menemui hambatan (Gartner 2024). Hampir 1 dari 4 implementasi gagal mencapai target adopsi (Sapient via SHRM). Workday dan SuccessFactors dikeluhkan "terlalu banyak klik" | Tugas harian karyawan selesai dalam ≤3 langkah. Panduan dalam aplikasi. Uji kegunaan di setiap fase |
| T2 | Enterprise **semakin sering mengganti** sistem HR | 28% enterprise (>5.000 karyawan) berencana mengganti HRMS dalam 12 bulan (Sapient 2024–25). Celah utama payroll: fungsionalitas (42%) dan konfigurasi (41%) | Aturan, komponen gaji, dan workflow dapat dikonfigurasi tanpa kode. Tersedia API terbuka |
| T3 | **Laporan kaku** adalah keluhan lintas vendor | 40% ingin laporan lebih baik (Sapient). Oracle, Workday, Darwinbox, Talenta dikeluhkan | Report builder mandiri dengan semantic layer stabil, plus laporan bawaan Indonesia |
| T4 | **Sekitar 31% penduduk tidak punya ponsel.** Pekerja deskless tidak punya email kantor | Kepemilikan ponsel 68,65% (BPS 2024). Hanya 33% pekerja deskless diberi smartphone (Emergence) | Identitas tidak bergantung pada email. Tersedia kiosk, PIN, QR, WhatsApp/SMS, dan proxy oleh atasan/HRD |
| T5 | **Absen mobile sering gagal** (wajah, GPS, clock-out, sinyal) dan **fake GPS** marak | Keluhan Talenta, Hadirr, GreenHCM. Kasus 300+ ASN di Asahan | Fallback bertingkat dan status absen selalu terlihat. **Keputusan pemilik 30 November 2026:** absen HP web saja, sehingga offline dan anti-mock location di HP tidak ada; kiosk dan mesin absen sebagai pengganti |
| T6 | **Coretax** menjadi sumber masalah payroll terbesar 2025–2026 | Impor XML gagal, NIK tidak ditemukan, A1 terhambat NPWP sementara, gangguan peluncuran (DDTC, Ombudsman) | Validasi sebelum ekspor, XML berversi, pemecahan batch, status per bupot, jalur PJAP |
| T7 | **Payroll salah dan sulit dikoreksi** | Sekitar 20% payroll mengandung kesalahan (EY). Keluhan UKG | Simulasi + diff per karyawan, rerun aman, retro otomatis, audit per komponen |
| T8 | **Struktur organisasi berubah** membuat approval salah rute | Keluhan reorg Workday/BambooHR. Effective dating Oracle/SAP | Posisi dan struktur effective-dated. Approval berbasis posisi dengan delegasi, eskalasi, dan penanganan approval yang sedang berjalan |
| T9 | Vendor lokal **belum punya position management sejati** | Talenta/LinovHR berbasis "job position". Workday/SAP/Oracle punya slot posisi | Kursi jabatan sebagai objek inti (bagian 4) |
| T10 | **Data karyawan tersebar** di banyak database | 77% organisasi memakai lebih dari satu database HCM (Forrester) | Satu database untuk semua modul dan entitas |
| T11 | **Hanya pajak** yang punya jalur mesin-ke-mesin resmi ke pemerintah | BPJS (SIPP, eDabu), WLKP, dan TKA hanya portal/unggah. Pajak lewat XML/PJAP | Lapisan "Kepatuhan" menghasilkan berkas siap unggah. API hanya bila tersedia |
| T12 | **Regulasi ketenagakerjaan baru:** UU 27/2026 (berlaku 28 Oktober 2026) | JDIH Kemnaker. Naskah sudah dibaca (riset 06). Aturan pelaksananya belum ditemukan terbit sampai 30-11-2026 | Semua aturan hukum disimpan sebagai **rule set berversi** dengan tanggal efektif, tidak ditanam di kode |
| T13 | **Harga per karyawan** memberatkan perusahaan besar | PEPM USD 4–30. Belum ada harga khusus frontline | Entitlement per kelas karyawan. Kelas tanpa akun dihitung lebih murah |
| T14 | **Privasi** adalah hambatan adopsi nomor 1 di Indonesia | Hambatan risiko paling dominan (E-BISMA 2026). UU PDP + PP 33/2026 | Data spesifik dipisah, masking, log akses baca, DPIA, retensi |

---

## 3. Model akun fleksibel dan toggle fitur

### 3.1 Kelas akses karyawan

Setiap karyawan **selalu tercatat sebagai `orang`** (punya data, gaji, absensi). **Akun login** adalah lapisan terpisah yang bersifat opsional.

| Kelas | Siapa | Akun | Cara berinteraksi |
|---|---|---|---|
| **A. HRD** | Semua orang yang ditempatkan di unit bertanda `wajib_akun` (Divisi HRD) | **Wajib** | Web + aplikasi, MFA wajib |
| **B. Pengguna penuh** | Manajer, staf kantor, dan siapa pun yang diberi akun | Ya | Web, aplikasi, notifikasi |
| **C. Tanpa akun** | Frontline, harian, borongan, dan siapa pun yang tidak diberi akun | Tidak | Kiosk/tablet bersama (wajah, PIN, QR, kartu), mesin absen, WhatsApp/SMS, slip cetak, **proxy** oleh atasan atau HRD |

**Penegakan "HRD wajib akun"** dilakukan di database, bukan di UI:
- Unit organisasi punya kolom `wajib_akun boolean`. Divisi HRD diberi nilai `true`.
- Penempatan atau pelantikan seseorang ke unit/kursi bertanda `wajib_akun` **ditolak** bila orang itu belum punya akun aktif.
- Bila akun anggota HRD dinonaktifkan, sistem menampilkan peringatan dan mencatatnya di audit. Penempatan tidak dihapus diam-diam.

### 3.2 Syarat akun per fitur

Setiap fitur mendapat atribut `syarat_akun`:

| Nilai | Arti | Contoh |
|---|---|---|
| `WAJIB` | Hanya bisa dipakai dengan akun | Approval, admin payroll, report builder, pengaturan, akses data tim |
| `OPSIONAL` | Punya akun = swalayan. Tanpa akun = lewat kanal alternatif atau proxy | Pengajuan cuti, lembur, klaim/reimburse, lihat slip, update data diri |
| `TANPA_AKUN` | Memang dirancang tanpa login | Absen kiosk/mesin, slip cetak/WhatsApp, terima pengumuman via WhatsApp/SMS |

### 3.3 Toggle On/Off tiga tingkat

Pola ini mengikuti praktik vendor (Workday per org, SAP Clock group, Talenta feature access, Rippling/HiBob per modul).

```
Tingkat 1  Tenant × Modul               mis. "Rekrutmen" ON untuk seluruh perusahaan
Tingkat 2  Entitas/Unit × Fitur         mis. "Absen selfie mobile" OFF untuk Pabrik Cikarang
Tingkat 3  Kelas karyawan × Fitur × Kanal
                                        mis. Kelas C: "Pengajuan cuti" → ON via Kiosk, ON via Proxy, OFF via WhatsApp
```

Aturan resolusi:
1. Fitur dengan `syarat_akun = WAJIB` otomatis **OFF untuk kelas C**. HRD dapat memilih **fallback Proxy**, yaitu atasan atau HRD mengajukan atas nama karyawan dan tercatat di audit dengan `diajukan_oleh` dan `atas_nama`.
2. Fitur `OPSIONAL` untuk kelas C bisa dinyalakan per kanal (Kiosk, WhatsApp, Proxy, Cetak).
3. Tingkat yang lebih rendah hanya boleh **membatasi**, tidak boleh membuka fitur yang dimatikan tingkat di atasnya.
4. Semua perubahan toggle diberi tanggal efektif dan masuk audit.

### 3.4 Kanal tanpa akun yang aman
- **Kiosk/tablet bersama:** wajah dengan liveness check, PIN pribadi, kartu/QR. Sesi tertutup otomatis. Data yang ditampilkan dibatasi (misalnya slip disamarkan sampai PIN dimasukkan).
- **WhatsApp/SMS:** OTP ke nomor terverifikasi. Hanya untuk notifikasi, slip PDF terkunci, dan permintaan sederhana. Bukan untuk data sensitif penuh.
- **Proxy:** atasan atau HRD mengisi atas nama karyawan. Karyawan mengonfirmasi lewat kiosk/OTP bila diwajibkan kebijakan.
- **Mesin absen yang sudah ada:** ditarik lewat ADMS/SDK atau impor file.

---

## 4. Struktur organisasi: kursi jabatan dan Lantik–Copot

Pemilik meminta konsep **data melekat pada jabatan**. Riset menunjukkan pola ini adalah **position management**, fitur yang membedakan Workday, SAP, dan Oracle dari vendor lokal (T9).

- **Kursi (posisi) adalah objek permanen.** Kursi tidak dihapus, hanya ditutup. Hierarki dibangun antar-kursi (`kursi_atasan_id`), bukan antar-orang. Atasan langsung otomatis mengikuti kursi, seperti sinkronisasi posisi di Oracle.
- **Masa jabatan** menyimpan rentang tanggal. Satu kursi hanya punya satu pemangku definitif, dijaga constraint database (`exclude using gist`). PLT/PLH didukung. Satu orang boleh memangku banyak kursi.
- **Aksi:** Lantik, Copot, Reshuffle, Mutasi, Promosi. Berita Acara Serah Terima terbit otomatis.
- **Dua jenis kepemilikan data:**
  - **Data kerja milik kursi:** approval, tugas, dokumen, target KPI, lowongan. Saat pemangku diganti, data tetap di kursi.
  - **Data pribadi milik orang:** gaji, absensi, cuti, pajak, BPJS. Data ini tidak ikut pindah.
- **Model hibrida per unit** (pola Workday dan PeopleSoft):
  - Unit kantor memakai *position management* ketat, satu kursi satu orang.
  - Unit massal (pabrik, lapangan) memakai *kursi berkuota*, misalnya "Operator Produksi ×120", sehingga tidak perlu ribuan kursi.
- **Effective dating** berlaku untuk kursi, struktur, penempatan, dan gaji. Riwayat tidak pernah ditimpa. Koreksi dilakukan lewat mode koreksi yang tercatat di audit.
- **Approval berbasis kursi:**
  - Kursi kosong → eskalasi ke kursi atasan (pola "auto ascend" Talenta).
  - Bisa didelegasikan, ada SLA dan eskalasi.
  - Approval yang sedang berjalan ikut pindah ke pemangku baru.
- **Badan hukum dipisah dari struktur.** Payroll dan pajak mengikuti entitas/NPWP, sedangkan approval mengikuti struktur.

---

## 5. Payroll dan penyaluran gaji

### 5.1 Mesin hitung
> **Keputusan pemilik (28 November 2026):** kalkulator gaji otomatis wajib ada, dengan rumus otomatis dan data yang ditarik otomatis dari Attendance dan KPI. Rinciannya di [PRD Fase 2: Kalkulator Gaji](../prd/PRD-FASE-2-KALKULATOR-GAJI.md).

- Komponen gaji dapat dikonfigurasi admin: tetap, tidak tetap, natura, potongan, pinjaman.
- **Rule set statutori berversi:** PTKP, TER A/B/C, PPh 21 Desember/bulan keluar (Pasal 17), PPh 26, DTP, BPJS (tarif + batas upah JP yang berganti tiap Maret + batas Rp12 juta BPJS Kesehatan), JKK per tingkat risiko, UMP/UMK/UMSP per wilayah, THR, lembur, PKWT, pesangon (UU 27/2026).
- **Siklus run:** simulasi → diff vs bulan lalu → approval → kunci → rerun aman → retro otomatis ke periode berjalan.
- **Payroll paralel** saat migrasi: sistem lama dan baru dijalankan berdampingan, lalu dibandingkan dengan diff.

### 5.2 Kanal pembayaran (per karyawan, effective-dated, bisa split)

> **Default:** HR rekap → lapor ke Finance → Finance transfer manual (lihat keputusan 2 di bagian 10). Kanal bank otomatis di tabel ini hanya aktif bila tenant mengaktifkan modul integrasi bank.

| Kanal | Kapan dipakai | Cara kerja |
|---|---|---|
| `BANK_API` | Bank dengan SNAP/H2H (BCA, Mandiri Kopra H2H, BRI, CIMB, OCBC) | Account inquiry, transfer, status lewat callback/inquiry, idempotency key |
| `BANK_FILE` | Bank lain atau sebelum H2H aktif | File sesuai template bank (format bank = plugin), checksum, impor laporan hasil |
| `AGGREGATOR` | Banyak bank tujuan, cepat diterapkan | Xendit, Midtrans Iris, Flip, OY!, Durianpay, model VA top-up |
| `EWALLET` | Atas persetujuan tertulis karyawan | Lewat agregator. Legalitas = inferensi, perlu opini hukum |
| `CASH` | Pekerja harian/lapangan tanpa rekening | Daftar gaji per amplop, tanda tangan/cap jempol/foto+geotag, juru bayar ≠ penyiap ≠ verifikator, status `UNCLAIMED` |
| `MANUAL_TRANSFER` | Transfer di luar sistem | Wajib bukti dan nomor referensi, rekonsiliasi dengan mutasi |

**Pemilihan metode transfer otomatis:**
- Sesama bank → inhouse.
- ≥20 record dan ≤Rp250 juta → BI-FAST Bulk (maks Rp2.100/record).
- Lainnya → BI-FAST tunggal atau SKN.
- Di atas batas → RTGS.

### 5.3 Kontrol
- **Maker-checker dua lapis:** di aplikasi dan di bank/PJP. Pembuat batch tidak boleh menyetujui batch yang sama. Ada ambang approval tambahan berdasarkan nilai.
- **Status per transfer:** `DRAFT → APPROVED → SENT → PENDING → SUCCESS | FAILED | RETURNED | CANCELLED`. Retry hanya dalam batch baru yang di-approve ulang. Tidak ada retry otomatis untuk PENDING.
- **Rekonsiliasi** dengan mutasi bank (API, MT940, atau CSV). Selisih masuk antrean exception. Run baru selesai setelah semua batch terekonsiliasi.
- **Jurnal akuntansi** dibuat otomatis: akrual, pembayaran, biaya admin, gaji belum tersalurkan.
- **Perubahan rekening** wajib di-approve, diberi masa tunggu, dan nama rekening divalidasi lewat account inquiry.
- **Keamanan file bank:** file dienkripsi saat disimpan, hash dicatat, setiap unduhan diaudit, nomor rekening disamarkan.

---

## 6. Integrasi kebijakan pemerintah

| Domain | Kewajiban | Jalur di aplikasi |
|---|---|---|
| **PPh 21/26 + Coretax** | TER, Desember Pasal 17, DTP, BPMP/BPA1/BP21/BP26 (PER-11/PJ/2025 jo. PER-12/PJ/2026, riset 07) | Generator XML berversi + validasi sebelum ekspor + pemecahan batch + status per bupot. **Fase lanjut:** kemitraan PJAP untuk pengiriman otomatis |
| **BPJS Ketenagakerjaan** | JHT, JKK, JKM, JP, JKP; kepesertaan; upah lapor | Berkas siap unggah SIPP, rekonsiliasi peserta vs payroll, deteksi risiko PDS (upah/TK/program) |
| **BPJS Kesehatan** | 5%, batas upah, anggota keluarga | Berkas eDabu, rekonsiliasi |
| **Upah minimum** | UMP/UMK/UMSP per wilayah per tahun | Master wilayah berversi + peringatan bila di bawah UMK lokasi kerja |
| **THR** | H-7, penuh, denda 5% | Kalkulasi + kalender tenggat + peringatan |
| **UU 27/2026** | PKWT 2+1+1, pengali PHK baru, lembur 4 jam/hari dan 18 jam/minggu dengan persetujuan dan perintah, istirahat panjang, upah pokok ≥75% (riset 06) | Rule set berversi + validasi + kalkulator terminasi. Tetap `PERLU_CEK` sampai salinan dicocokkan dengan PDF resmi |
| **WLKP Kemnaker** | Laporan tahunan, setiap Desember (riset 06) | Laporan siap isi dan ekspor |
| **TKA** | RPTKA, notifikasi, DKPTKA, pendamping | Register TKA + pengingat masa izin |
| **Alih daya** (UU 27/2026 Ps 95–97; Permenaker 7/2026 belum direvisi dan sebagian bertentangan) | 4 jenis, ditambah jalur tambang/minyak dan BUMN | Penanda dan validasi |
| **Disabilitas** (UU 8/2016, UU 27/2026 Ps 105) | Kuota 1% swasta, 2% BUMN/BUMD | Dasbor kuota (data spesifik) |
| **Tapera** | Tidak wajib bagi swasta (Putusan MK) | Komponen opsional saja |
| **UU PDP + PP 33/2026** | Dasar pemrosesan, DPIA, hak subjek data, notifikasi 3×24 jam, retensi | Modul privasi: masking, log akses baca, permintaan subjek data, kebijakan retensi |
| **Dukcapil** | Verifikasi NIK | Lewat mitra yang PKS-nya mengizinkan layanan ke pelanggan. Salinan Permendagri 17/2023 melarang memberi data ke pihak ketiga dan memungut biaya dari masyarakat (riset 09) |
| **TTE/PSrE** | Kontrak dan slip bertanda tangan elektronik | Integrasi PSrE berinduk Komdigi |

**Pusat Kepatuhan** dalam aplikasi menampilkan:
- kalender tenggat (PPh 21/26 setor tanggal 15 dan lapor tanggal 20 bulan berikutnya menurut PMK 81/2024, BPJS TK tanggal 15, BPJS Kesehatan tanggal 10; semuanya `PERLU_CEK`; THR H-7, UMK 1 Januari, batas JP Maret, WLKP tahunan),
- status setiap kewajiban per entitas,
- daftar data yang belum lengkap (NIK, NPWP, KPJ, akun Coretax).

---

## 7. Daftar "anti-keluhan" (persyaratan non-fungsional)

| Keluhan | Persyaratan |
|---|---|
| UI rumit dan lambat | ≤3 langkah untuk tugas harian, pencarian global, uji beban saat absen pagi dan akhir bulan |
| Absen gagal | Fallback bertingkat, coba ulang idempoten, berjalan di Android murah. Offline hanya di mesin absen lewat gateway |
| Login gagal | OTP via WhatsApp/SMS, reset mandiri, login dengan NIK karyawan |
| Laporan kaku | Report builder + semantic layer yang tidak rusak saat upgrade |
| Implementasi lama | Template impor + validator per baris, preset aturan Indonesia, target go-live dalam hitungan minggu per entitas |
| Support lambat | Konfigurasi mandiri. SLA dukungan berbahasa Indonesia |
| Harga per karyawan | Entitlement per kelas. Kelas tanpa akun dihitung lebih murah |
| Privasi | RBAC per entitas/unit/grade, masking, log akses baca |

---

## 8. Usulan urutan pembangunan

| Fase | Isi | Alasan urutan |
|---|---|---|
| 0. Fondasi | Entitas, unit, kursi, masa jabatan, orang, hubungan kerja, akun opsional + aturan HRD wajib akun, entitlement 3 tingkat, RBAC, audit, rule set berversi | Semua modul lain bergantung pada fondasi ini |
| 1. HRIS inti | Database karyawan, impor data, cuti, absensi (kiosk, web di HP, mesin), laporan administrasi dan laporan tersimpan (filter, pilih kolom, ekspor) | Nilai harian tercepat. Menguji model akun fleksibel |
| 2. Payroll + kepatuhan + KPI dasar | Kalkulator gaji otomatis (rumus + tarik data Attendance dan KPI), TER/BPJS/THR, Coretax XML, berkas BPJS, kanal bayar (file bank + tunai + manual), rekonsiliasi, jurnal. **KPI dasar** (target per kursi, skor, persetujuan) dimajukan dari fase 4 (keputusan pemilik 28 November 2026) | Wajib hukum. Butuh data absensi dan struktur dari fase 1. Insentif KPI butuh skor final |
| 3. Integrasi bank otomatis | SNAP/H2H per bank, agregator, account inquiry | Butuh PKS bank. Bisa paralel setelah kanal file stabil |
| 4. HRMS | Rekrutmen dari kursi kosong, penilaian kinerja lanjutan (kalibrasi, 360°, di atas KPI dasar fase 2), pelatihan | Membutuhkan kursi dan riwayat |
| 5. HCM | Perencanaan tenaga kerja, suksesi, talenta (9-box), analitik produktivitas, pembuat laporan swalayan (report builder) di atas lapisan semantik | Butuh data historis dari fase sebelumnya |
| 6. Lanjutan | PJAP Coretax → TTE/PSrE → ESS WhatsApp → e-KYC Dukcapil. EWA tidak dibangun sampai ada opini hukum (riset 09) | Bergantung kemitraan pihak ketiga |

---

## 9. Yang wajib diverifikasi sebelum menjadi aturan di kode

Status per 30 November 2026:

| # | Hal | Status | Cara menutup |
|---|---|---|---|
| 1 | Naskah UU 27/2026 | **Terbaca** dari salinan cermin (riset 06 §0) | Manusia mencocokkan halaman yang dirujuk dengan PDF resmi BPK (±30 menit) |
| 2 | PP dan Permenaker pelaksana UU 27/2026 | Belum ditemukan terbit; batas 28-10-2027 | Pantau JDIH Kemnaker |
| 3 | Batas upah JP 2026 | Rp11.086.300 sejak Maret 2026 (akun resmi BPJSTK dan Antara) | Minta salinan surat dari kantor cabang |
| 4 | PP 33/2026 (PDP) | Ada, berlaku 16-01-2027; naskah belum dibaca | Unduh dari JDIH Setneg, cocokkan pasal yang dirujuk |
| 5 | PTKP, DTP, batas JP 2027 | Belum terbit | Cek akhir Desember 2026 dan Maret 2027 |
| 6 | **Lokasi data:** dokumen pajak 10 tahun di Indonesia (KUP Ps 28 (11)) vs Supabase tanpa region Indonesia | **Diputuskan pemilik:** Supabase Singapura + salinan pajak WORM di Indonesia. Keabsahannya masih terbuka | Opini hukum dan pajak sebelum produksi |
| 7 | Izin BI untuk fase 3 | Inferensi: model X7 tidak tampak sebagai PJP | Opini hukum dan surat ke BI/ASPI |
| 8 | Template XML Coretax, SIPP, eDabu, format file bank | Terbuka | Manusia mengunduh dari akun tenant uji |
| 9 | Kompensasi PKWT bagi TKA, lembur hari libur terhadap batas 18 jam, masa kerja lama untuk istirahat panjang | Bertentangan atau tidak diatur | Opini hukum; menunggu PP |
| 10 | Upah ke e-wallet dan EWA | Aturan khusus tidak ditemukan | Opini hukum. EWA tidak dibangun |
| 11 | 16 spike teknis | Belum diuji di Supabase asli | Riset 08 §4, saat kode dimulai |

---

## 10a. Arah antarmuka (keputusan pemilik, 28 November 2026)

### Gaya dan animasi
- **Material Design modern (Material 3 / Material You).**
  - Token warna, tipografi, elevasi, dan shape dibuat sebagai variabel CSS di Tailwind 4.
  - Warna dinamis dari warna brand tenant memakai `@material/material-color-utilities`.
  - Ada mode terang dan gelap.
- **Animasi penuh dengan Motion (Framer Motion, paket `motion`, import `motion/react`):**
  - Transisi halaman dan *shared layout* (`layout`, `layoutId`): kartu membesar menjadi halaman detail.
  - Hover: elevasi, *state layer*, ripple Material saat klik.
  - Efek scroll: header menyusut, elemen muncul saat masuk viewport (`whileInView`), *parallax* ringan di dasbor.
  - Gesture:
    - Swipe kartu approval (kanan = setujui, kiri = tolak, dengan konfirmasi dan undo).
    - Swipe antar-tab di mobile.
    - Pull-to-refresh.
    - Drag untuk mengurutkan.
    - Drag kursi di bagan organisasi.
    - Long-press = menu konteks.
- **Batas wajib (tidak dipangkas):**
  - Hormati `prefers-reduced-motion`. Animasi diganti transisi instan atau fade pendek.
  - Animasi hanya memakai `transform` dan `opacity` agar lancar di Android murah (temuan T5).
  - Tabel besar (ribuan karyawan) memakai virtualisasi. Animasi tidak dijalankan per baris tabel.
  - Setiap aksi via gesture punya padanan tombol dan keyboard.

### Palet warna: gradasi hijau–biru, dominan putih, WCAG 2.2 AA

Rasio kontras dihitung dengan rumus luminans relatif WCAG pada 28 November 2026. Semua pasangan lulus.

| Token | Hex | Pemakaian | Kontras (min) |
|---|---|---|---|
| `primary-hijau` | `#0B7A5E` | Awal gradasi, aksen, teks tautan | 5,30 di putih (4,5) |
| `primary-biru` | `#1258B0` | Akhir gradasi, tombol utama, fokus | 6,89 di putih (4,5) |
| Gradasi brand | `linear-gradient(135deg, #0B7A5E, #1258B0)` | Header, tombol utama, hero, chip aktif | Teks putih di 9 titik gradasi: 5,30–6,89 (4,5) |
| `surface` | `#FFFFFF` | Latar dominan | – |
| `surface-2` | `#F4F8F8` | Latar kartu dan panel | – |
| `surface-3` | `#E9F2F3` | Latar sekunder dan baris terpilih | Teks hijau 4,66; teks kedua 6,92 (4,5) |
| `on-surface` | `#0F1E26` | Teks utama | 17,02 (4,5) |
| `on-surface-variant` | `#44545C` | Teks sekunder dan label | 7,87 (4,5) |
| `outline` | `#6B7C85` | Garis input, batas komponen, ikon nonteks | 4,33 (3,0 untuk komponen UI) |
| `container-hijau` / `on-container-hijau` | `#DDF3EC` / `#05402F` | Chip, badge sukses lembut | 10,17 (4,5) |
| `container-biru` / `on-container-biru` | `#E1ECFA` / `#0A305F` | Chip, badge info | 10,98 (4,5) |
| `error` | `#B3261E` | Galat | 6,54 (4,5) |
| `sukses` | `#1B6E3A` | Status DIBAYAR/berhasil | 6,29 (4,5) |
| `peringatan` | `#8A5300` | Peringatan, tenggat dekat | 6,33 (4,5) |

**Aturan WCAG 2.2 AA:**
- Teks normal ≥4,5:1. Teks besar dan komponen UI ≥3:1.
- Gradasi hanya memakai warna di rentang yang sudah diuji. Teks di atas gradasi selalu putih.
- Status tidak boleh hanya dibedakan warna. Wajib ada ikon dan label (1.4.1).
- Fokus keyboard terlihat: cincin 2px `primary-biru` + offset 2px, tidak tertutup elemen lengket (2.4.7, 2.4.11).
- Target sentuh minimal 24×24 px (2.5.8). Komponen Material memakai 48×48 px.
- Teks bisa diperbesar sampai 200% tanpa terpotong. Tata letak tidak scroll horizontal di lebar 320 px (1.4.4, 1.4.10).
- Gerakan bisa dinonaktifkan (`prefers-reduced-motion`, 2.3.3). Aksi gesture seret/swipe punya alternatif satu klik (2.5.7).
- Semua token juga disiapkan untuk mode gelap. Kontras mode gelap diuji ulang sebelum dirilis.
- Pemeriksaan otomatis: axe-core di uji komponen + skrip kontras token di CI.

### Klik kanan = menu fungsi aplikasi, bukan menu browser
- **Menu konteks browser dinonaktifkan di seluruh aplikasi.** Event `contextmenu` ditangkap global (`preventDefault`). Sebagai gantinya muncul **menu konteks aplikasi** bergaya Material, dibangun di atas `@radix-ui/react-context-menu` (aksesibel, mendukung submenu).
- **Isi menu mengikuti objek yang diklik.** Setiap komponen mendaftarkan aksinya ke satu registri.

  | Objek | Contoh isi menu |
  |---|---|
  | Tombol | Jalankan, Jalankan dengan opsi…, Pin ke favorit, Buat pintasan, Bantuan fitur ini |
  | Tab | Tutup, Tutup tab lain, Pin tab, Duplikat, Buka di tab browser baru, Muat ulang data tab |
  | Baris karyawan | Lihat profil, Buka di tab baru, Salin NIK karyawan, Ajukan atas nama (proxy), Mutasi/Promosi, Lantik ke kursi, Unduh slip, Riwayat audit |
  | Kursi di bagan organisasi | Lantik, Copot, Reshuffle, Tunjuk PLT, Lihat Berita Acara, Lihat calon penerus |
  | Baris payroll | Lihat rincian, Bandingkan dengan bulan lalu, Tandai DIBAYAR/GAGAL, Lihat bukti transfer |
  | Area kosong | Cari (Ctrl+K), Muat ulang, Kembali/Maju, Ganti tema, Pintasan keyboard |

- **Aturan menu:**
  - Item disaring sesuai hak akses (RBAC) dan toggle fitur. Item yang tidak berhak tidak ditampilkan.
  - Penyaringan menu **bukan pengamanan**. Server tetap memeriksa izin di setiap aksi.
  - Aksi berisiko (Copot, Tandai DIBAYAR, Hapus) selalu meminta konfirmasi.
- **Kolom input teks** (input, textarea, editor) menampilkan menu aplikasi berisi **Potong, Salin, Tempel, Pilih semua**, ditambah aksi kolom (misalnya "Isi dari data karyawan").
  - Catatan teknis: "Tempel" memakai Clipboard API dan membutuhkan izin browser. Di Firefox, `readText()` untuk web terbatas. Bila izin ditolak, menu menampilkan petunjuk Ctrl+V.
  - Koreksi ejaan bawaan browser tidak tersedia lewat klik kanan.
- **Aksesibilitas (wajib):**
  - Menu yang sama dapat dibuka dengan tombol **Menu/Shift+F10** dan **long-press** di layar sentuh.
  - Navigasi menu dengan panah, Enter, dan Esc. Fokus kembali ke elemen asal setelah menu ditutup.
- **Jalur darurat:** **Shift + klik kanan** tetap membuka menu browser untuk tim support/developer. Bisa dimatikan per tenant lewat toggle.
- **Catatan:** menonaktifkan menu browser **bukan fitur keamanan**. Data tetap bisa dilihat lewat DevTools. Perlindungan data tetap bertumpu pada RLS, masking, dan audit.

## 10. Keputusan yang perlu diambil pemilik

1. ~~Kelas tanpa akun~~ **DIPUTUSKAN (27 November 2026): Kiosk + Proxy dulu.**
   - Lingkup awal kanal kelas C ada tiga:
     - **Kiosk/tablet bersama:** absen, lihat slip setelah PIN dimasukkan, ajukan cuti/izin.
     - **Proxy:** atasan atau HRD mengajukan atas nama karyawan, tercatat `diajukan_oleh` + `atas_nama`.
     - **Mesin absen** yang sudah ada.
   - Slip cetak tetap tersedia lewat ekspor HR.
   - **WhatsApp/SMS ditunda** ke fase lanjut (fase 6). Model toggle per kanal tetap disiapkan sejak fondasi agar kanal WhatsApp tinggal ditambahkan tanpa mengubah skema.
2. ~~Bank prioritas~~ **DIPUTUSKAN (27 November 2026): bank bebas (custom), integrasi bank diaktifkan terpisah. Alur default: HR rekap → lapor ke Finance → Finance transfer manual.**
   - **Bank tidak dikunci ke daftar tertentu.** Tenant menambah bank sendiri (nama, kode bank/BI, rekening sumber) dan rekening karyawan ke bank apa pun.
   - **Default untuk semua tenant (tanpa aktivasi apa pun):**
     1. **HR menyusun rekap payroll:** hitung, simulasi, cek selisih dengan bulan lalu, lalu dikunci.
     2. **HR mengekspor Laporan Payroll** per entitas/periode dalam dua opsi format:
        - **Opsi 1 – Excel:** satu workbook untuk seluruh karyawan, **1 karyawan = 1 sheet**.
          - Sheet pertama berisi **Ringkasan**: daftar semua karyawan, total neto, total per bank tujuan, jumlah karyawan, dan kontrol total.
          - Nama sheet memakai NIK karyawan + nama, dipotong ke batas Excel 31 karakter dan dibuat unik.
          - Isi sheet karyawan: identitas, rekening tujuan, rincian pendapatan, potongan (PPh 21, BPJS, pinjaman), neto.
        - **Opsi 2 – PDF:** **1 karyawan = 1 file PDF**, diunduh sebagai satu berkas ZIP.
          - Nama file: `<periode>_<NIK karyawan>_<nama>.pdf`.
          - ZIP disertai `RINGKASAN.pdf` atau `RINGKASAN.xlsx` dengan total per bank dan kontrol total.
     3. **HR mengirim berkas ke Finance lewat email secara manual**, di luar aplikasi. Aplikasi hanya mencatat kapan diekspor, oleh siapa, dan hash berkasnya.
     4. **Finance mentransfer manual** lewat internet banking mereka sendiri.
     5. **Konfirmasi pembayaran dicatat di aplikasi:**
        - Opsi a: Finance mencatat sendiri bila punya akun.
        - Opsi b: HR mencatat berdasarkan konfirmasi Finance.
        - Status per karyawan: `DIBAYAR` (bukti transfer + nomor referensi) atau `GAGAL` (alasan). Pembayaran tunai dicatat dengan tanda terima.
     6. **Rekap ditutup** bila semua baris sudah `DIBAYAR` atau ditangani. Baris `GAGAL` kembali ke HR untuk diperbaiki, lalu diekspor dan dikirim ulang.
   - **Pemisahan tugas:** Finance tidak bisa mengubah angka payroll. Bila HR yang mencatat konfirmasi (opsi b), bukti transfer dari Finance **wajib** diunggah. Pencatat konfirmasi tidak boleh orang yang sama dengan penyusun rekap. Semuanya tercatat di audit.
   - **Keamanan berkas (UU PDP):** berkas berisi gaji dan rekening yang dikirim lewat email adalah data keuangan spesifik.
     - PDF dienkripsi dengan kata sandi (AES-256).
     - Excel memakai enkripsi berkas (password to open), bukan sekadar proteksi sheet.
     - ZIP dienkripsi AES.
     - Kata sandi dikirim lewat kanal berbeda dari email, misalnya WhatsApp atau telepon.
     - Nomor rekening disamarkan sebagian bila kebijakan tenant mengharuskan.
     - Setiap ekspor dicatat: siapa, kapan, entitas/periode, jumlah karyawan, dan hash berkas.
   - **Integrasi bank** (file per bank, SNAP/H2H, agregator) adalah **modul terpisah yang diaktifkan per tenant** (entitlement Tingkat 1) dan dikonfigurasi per bank. Jika tidak aktif, alur default di atas yang berjalan.
   - Kanal `CASH` dan `MANUAL_TRANSFER` di bagian 5.2 menjadi bagian alur default. `BANK_FILE`, `BANK_API`, `AGGREGATOR`, dan `EWALLET` hanya muncul bila modul integrasi aktif.
   - **Akun Finance bersifat opsional.** Karena laporan dikirim lewat email, Finance tidak wajib login. Bila Finance diberi akun, fitur "Catat konfirmasi pembayaran" (`syarat_akun = WAJIB`) bisa mereka pakai sendiri. Bila tidak, HR yang mencatat dengan bukti.
3. ~~Model multi-perusahaan~~ **DIPUTUSKAN (27 November 2026): SaaS multi-tenant.** Satu database melayani banyak perusahaan klien. Konsekuensinya:
   - Setiap tabel bisnis wajib punya `tenant_id`.
   - Isolasi antar-tenant dijaga RLS di semua tabel, ditambah uji otomatis "tenant A tidak bisa membaca data tenant B".
   - Di dalam satu tenant tetap ada banyak entitas/PT (`perusahaan_id`).
   - Parameter regulasi nasional (TER, PTKP, BPJS, UMK) disimpan **global**, dipakai bersama semua tenant. Konfigurasi perusahaan (komponen gaji, kebijakan cuti, toggle fitur) disimpan **per tenant**.
   - Storage (dokumen, foto, slip, file bank) dipisah per folder tenant, dengan policy per tenant.
   - Entitlement Tingkat 1 (tenant × modul) sekaligus menjadi dasar penagihan langganan.
4. ~~Coretax~~ **DIPUTUSKAN (27 November 2026): Ekspor XML dulu.**
   - Fase 2 membangun generator XML bukti potong:
     - Format: BPMP, BPA1, BP21, BP26.
     - Skema berversi per masa pajak, mengikuti template dan converter resmi DJP.
     - Validasi sebelum ekspor: kolom wajib terisi, NIK 16 digit, status NPWP sementara, kecocokan NIK–NPWP.
     - Pemecahan batch otomatis.
   - HR mengunggah XML ke Coretax secara manual. Setelah itu HR mencatat status per bupot di aplikasi (`DRAFT → DIEKSPOR → DIUNGGAH → FINAL | ERROR`), dengan nomor bupot dan pesan galat dari Coretax.
   - Kemitraan **PJAP ditunda** ke fase 6. Antarmuka ekspor dibuat terpisah dari mesin hitung, supaya pengiriman lewat PJAP nanti tinggal ditambahkan sebagai "kanal kirim" baru.

5. **DIPUTUSKAN (28 November 2026): kebijakan Indonesia diikuti di semua aspek yang tertaut, tetapi dengan penegakan longgar.** Aplikasi mengingatkan dan mencatat, tidak mengunci pekerjaan HR.
   - Setiap aturan pemerintah punya **mode penegakan**:
     - `BLOKIR`: aksi ditolak.
     - `PERINGATAN` (**default**): aksi boleh lanjut setelah pengguna mengisi alasan. Pengecualian tercatat.
     - `INFO`: hanya badge.
     - `NONAKTIF`: aturan tidak dipakai tenant itu (misalnya aturan TKA bagi perusahaan tanpa TKA).
   - Mode diatur per tenant dan bisa dipersempit per entitas atau unit (mewarisi seperti toggle fitur). Perubahan mode hanya oleh HRD kelas A, wajib beralasan, effective-dated, dan masuk audit.
   - Aturan berstatus `PERLU_CEK` tidak boleh `BLOKIR` sampai terverifikasi.
   - Tenant boleh menambah **kebijakan perusahaan yang lebih ketat** dari aturan pemerintah (misalnya lembur maksimal 3 jam per hari).
   - **Yang tidak bisa dilonggarkan** (karena hasilnya dikirim ke negara atau menyangkut hak orang lain):
     - Rumus resmi pada keluaran ke instansi: PPh 21/26 di XML Coretax dan iuran BPJS di berkas SIPP/eDabu. Nilai boleh dikoreksi manual dengan alasan dan jejak audit, tetapi rumusnya tidak bisa diganti.
     - Perlindungan data UU PDP: enkripsi, masking, dan log akses baca.
     - Isolasi tenant.
   - Pelonggaran tidak menghapus kewajiban hukum. Pusat Kepatuhan tetap menampilkan setiap pengecualian yang aktif, contohnya "12 karyawan di bawah UMK, dilonggarkan oleh <nama>, alasan <…>". Tanggung jawab hukum tetap pada perusahaan pengguna.
   - Cakupan aturan di semua modul:

     | Modul | Aturan yang ditautkan (contoh) |
     |---|---|
     | Penggajian | UMP/UMK/UMSP, struktur dan skala upah, upah lembur, THR H-7, PPh 21 TER/Pasal 17/DTP, iuran dan batas upah BPJS |
     | Cuti | Cuti tahunan 12 hari, cuti haid, melahirkan, keguguran, cuti besar, cuti karena alasan penting |
     | Absensi dan jadwal | Jam kerja 40 jam per minggu, batas lembur harian dan mingguan beserta persetujuan, istirahat, hari libur nasional dan cuti bersama |
     | Kontrak dan terminasi | Batas durasi PKWT, kompensasi PKWT, pesangon, UPMK, UPH, prosedur PHK |
     | Rekrutmen | Kuota disabilitas 1%, perizinan TKA dan pendamping, larangan diskriminasi, batas usia minimum kerja |
     | Alih daya | 4 jenis (UU 27/2026 Ps 95) + jalur tambang/minyak dan BUMN (Ps 96–97). Permenaker 7/2026 (6 bidang) belum direvisi (riset 06 §2.7) |
     | Data karyawan | Dasar pemrosesan, retensi, dan hak subjek data (UU PDP) |
     | Pelaporan | WLKP, BPJS, Coretax, laporan disabilitas |

> **Catatan 30 November 2026:** naskah UU 27/2026 sudah dibaca (riset 06).
>
> **Catatan audit 28 November 2026:** UU 13/2003 telah dicabut UU 27/2026 (diundangkan 28-10-2026). Rujukan UU 13/2003 di riset ini dan di `04-regulasi-pemerintah.md` bersifat historis. Lihat [audit](../audit/AUDIT-PRD-FASE-0-2026-11-28.md) bagian A.

6. **DIPUTUSKAN (30 November 2026): fitur khusus jabatan.** Setiap jabatan (kursi) punya fitur khusus yang melekat hanya pada kursi itu. Lantik memberi, Copot mencabut; akun dan sandi tetap milik orang. Rinciannya di F15 [PRD Fase 0](../prd/PRD-FASE-0-FONDASI.md).
7. **DIPUTUSKAN (30 November 2026): 13 fitur tambahan** (dokumen, notifikasi, beranda, admin SaaS, alur PKWT, keluar karyawan, disiplin, pengaduan dan pengawas, kasbon, klaim, aset, pengumuman, hubungan industrial). Penempatannya di [dokumen keputusan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md).
8. **DIPUTUSKAN (30 November 2026):** hosting Supabase Singapura + salinan pajak WORM di Indonesia; absensi HP web saja.

**Semua keputusan pemilik di bagian ini sudah diambil.** Keputusan baru yang menunggu (paket Supabase dan KMS/WORM, batas pecah Excel) ada di [KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) bagian 5 dan di [indeks PRD](../prd/README.md).

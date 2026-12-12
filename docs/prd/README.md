# Indeks PRD — HumanResources System

Status per 12 Desember 2026: semua fase punya PRD (draf), diperbarui dari riset 06–09, dilengkapi 13 fitur tambahan dan fitur khusus jabatan (F15), lalu diaudit ulang. Fase 0 sudah berjalan (lihat v0.14); fase lain belum ada kodenya.

| Fase | Dokumen | Versi | Kode kebutuhan | Modul Tingkat 1 |
|---|---|---|---|---|
| 0 Fondasi | [PRD-FASE-0-FONDASI.md](PRD-FASE-0-FONDASI.md) | 0.14 | F1–F19 | `INTI` |
| 1 HRIS inti | [PRD-FASE-1-HRIS-INTI.md](PRD-FASE-1-HRIS-INTI.md) | 0.7 | H1–H18 | `ABSENSI`, `CUTI` |
| 2 Kalkulator gaji + KPI dasar | [PRD-FASE-2-KALKULATOR-GAJI.md](PRD-FASE-2-KALKULATOR-GAJI.md) | 0.6 | G1–G10 | `PAYROLL`, `KPI`, `KASBON`, `KLAIM` |
| 2 Kepatuhan dan penyaluran | [PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md) | 0.6 | P1–P14 | `KEPATUHAN_INSTANSI`, `PENYALURAN_FILE_BANK` |
| 3 Integrasi bank | [PRD-FASE-3-INTEGRASI-BANK.md](PRD-FASE-3-INTEGRASI-BANK.md) | 0.6 | B1–B16 | `INTEGRASI_BANK` |
| 4 HRMS | [PRD-FASE-4-HRMS.md](PRD-FASE-4-HRMS.md) | 0.8 | M1–M22 | `REKRUTMEN`, `KINERJA`, `PELATIHAN`, `ASET`, `KOMUNIKASI`, `HUBUNGAN_INDUSTRIAL` |
| 5 HCM | [PRD-FASE-5-HCM.md](PRD-FASE-5-HCM.md) | 0.6 | C1–C12 | `HCM_TALENTA`, `HCM_PERENCANAAN`, `HCM_ANALITIK`, `HCM_SUKSESI` |
| 6 Lanjutan | [PRD-FASE-6-LANJUTAN.md](PRD-FASE-6-LANJUTAN.md) | 0.6 | L1–L8 | `INTEGRASI_PJAP`, `INTEGRASI_TTE`, `KANAL_WHATSAPP`, `INTEGRASI_EKYC`, `EWA` (terkunci) |

**Riset:** [utama](../riset/00-RISET-UTAMA.md) · [06 UU 27/2026](../riset/06-uu-27-2026-dan-ketenagakerjaan.md) · [07 pajak, BPJS, PDP](../riset/07-pajak-bpjs-pdp.md) · [08 teknis](../riset/08-verifikasi-teknis.md) · [09 bank dan mitra](../riset/09-bank-dan-mitra.md) · [uji SQL](../riset/uji/)

**Urutan acuan bila dokumen bertentangan:**
1. [AUDIT-FITUR-JABATAN-2026-11-30.md](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md), lalu [KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md)
2. [AUDIT-AKHIR-2026-11-30.md](../audit/AUDIT-AKHIR-2026-11-30.md)
3. [KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md)
4. [KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md)
5. PRD. Audit [28-11 fase 0](../audit/AUDIT-PRD-FASE-0-2026-11-28.md) dan [lintas PRD](../audit/AUDIT-LINTAS-PRD-2026-11-28.md) adalah riwayat.

## Keputusan pemilik yang menunggu

**Memengaruhi arsitektur (diputuskan sebelum atau di awal kode)**

| # | Keputusan | Usulan |
|---|---|---|
| 1 | ~~Hosting dan lokasi data~~ | **Diputuskan 30 November 2026:** Supabase Singapura + salinan dokumen pajak WORM di Indonesia. Opini hukum tetap wajib sebelum produksi |
| 2 | ~~Absensi HP~~ | **Diputuskan 30 November 2026:** web saja (PWA daring). GPS palsu tidak terdeteksi dan tidak ada absen offline di HP; risiko diterima. Usulan pengganti: QR lokasi dinamis dan passkey (fase 1 §9 butir 1) |
| 3 | Paket Supabase (Pro/Team) serta penyedia KMS dan WORM | Ditentukan bersama nomor 1 |
| 4 | Nama produk dan domain | – |
| 5 | Login Google/Microsoft dan SAML di fase 0 atau ditunda | – |

**Fitur khusus jabatan (default [P] sudah dipakai di PRD, butir B, C, D, E, J disetujui 30 November 2026)**

| # | Keputusan | Default |
|---|---|---|
| A | Kursi cadangan untuk fitur kritis | Wajib satu kursi cadangan, aktif segera saat pemegang utama tidak efektif |
| B | ~~Delegasi bebas untuk langkah berfitur khusus~~ | **Disetujui:** ditolak; penggantinya kursi cadangan |
| C | ~~Kursi kedua untuk PHK~~ | **Disetujui:** kursi `direksi` |
| D | ~~Jumlah orang minimum untuk modul uang~~ | **Disetujui:** tiga orang efektif. Dua orang hanya untuk modul non-uang |
| J | ~~Lantik, Copot, PLT pada kursi berfitur uang atau pengatur hak~~ | **Disetujui:** wajib orang kedua (kursi `direksi`) |
| E | ~~Karyawan kelas C memegang fitur khusus~~ | **Disetujui:** tidak di rilis awal |
| F | Kursi `KUOTA` berpemangku banyak memegang fitur eksklusif | Ditolak |
| G | Jeda peninjauan buta untuk SP, PHK, dan tindakan merugikan | 1 hari kerja |
| H | Larangan pengusul fitur dilantik ke kursi itu | 30 hari |
| I | Isi paket fitur per jabatan | F15.10, perlu ditinjau |

**Bisa diputuskan saat fasenya dikerjakan**

| # | Keputusan | Usulan | Fase |
|---|---|---|---|
| 6 | Bahasa Inggris di rilis pertama | – | 0 |
| 7 | Masa tunggu perubahan rekening; interval segel audit | 3 hari kerja; 60 detik | 0, 2 |
| 8 | Default cuti bersama | – | 1 |
| 9 | Prorata default; ambang sorotan selisih gaji | –; 20% | 2 |
| 10 | Batas sheet per workbook Excel | 250 | 2 |
| 11 | THR pekerja harian <12 bulan; satu kuasa untuk satu kali bayar | Tanpa dikalikan; aktif | 2 |
| 12 | Adapter bank dan agregator pertama | BCA, BRI; Midtrans, cadangan Xendit | 3 |
| 13 | Daftar etika talenta, mode lihat sendiri, prediksi risiko keluar | Mode `TANPA_POTENSI` | 5 |
| 14 | Urutan fase 6; tahap awal WhatsApp | PJAP → TTE → WhatsApp → e-KYC; notifikasi dulu | 6 |

## Yang hanya bisa ditutup manusia
1. Mencocokkan salinan UU 27/2026 dengan PDF resmi [BPK](https://peraturan.bpk.go.id/Details/359755/uu-no-27-tahun-2026-pelindungan-ketenagakerjaan) (±30 menit). Sampai itu semua aturan ketenagakerjaan `PERLU_CEK`.
2. Mengunduh naskah PP 33/2026 dari JDIH Setneg.
3. Mengunduh template XML Coretax, SIPP, eDabu, dan format file bank dari akun uji.
4. Opini hukum: lokasi data pajak, izin BI fase 3, retensi payroll terhadap PDP, kompensasi PKWT bagi TKA, e-wallet, EWA.
5. Surat batas upah JP 2026 dari kantor cabang BPJSTK.

## Belum diuji
Semua uji SQL memakai PGlite satu koneksi, bukan Supabase asli. Konkurensi, kinerja 50.000 orang, WORM, KMS, dan absensi web di HP menunggu 16 spike (riset 08 §4).

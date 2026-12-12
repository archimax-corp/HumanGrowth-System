# PRD Fase 3: Integrasi Bank dan Penyaluran Gaji Otomatis

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.6 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Perubahan v0.6:** menerapkan [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #2, #3, #5, #8, #13, #15, #16, dan Tambahan: B16 ditulis ulang dengan kode F7.10, `fitur_wajib` F14.11 (B7.5), cadangan dan `min_kursi_efektif`, subcakupan, zona cakupan dan job panjang, hak lewat peran dihapus dari persona dan teks, kriteria 41–45 diubah dan 46–49 ditambah. Tafsir kenaikan F14 tanpa fitur dihapus.
**Perubahan v0.5:** menerapkan [keputusan fitur jabatan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md) bagian A (F15): B16 fitur khusus jabatan, maker-checker per orang dengan kursi aktif (B7.1), syarat `approval_khusus` (B8.4), dan kriteria 41–45.
**Perubahan v0.4:** menerapkan [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #11 (gerbang DPIA, B15.8), #14 (dasar penolakan keras, B15.9; B4.1, B8.4, B12), #15 (jenis pengajuan F14 dan satu syarat `approval_khusus`, B7.5 dan B8.4), #23 (kode aturan di registri F10, B15.10), dan #25 (kelas retensi, §4). Kriteria penerimaan 35–40 ditambah; 30 dan 33 diubah.
**Perubahan v0.3:** mengikuti [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) dan riset 09. Gerbang izin BI dan opini hukum (B10.5, §7), larangan teknis X7 (B15.3), verifikasi SNAP (B10.1), nilai awal BI-FAST/SKNBI/BI-RTGS (B4.5), kemampuan adapter baru (B2.2), umur idempotensi dan larangan kirim ulang lintas hari (B5.3–B5.5), callback token statis (B6.1), `SUCCESS → RETURNED` dengan jurnal balik (B6.2), `TIDAK_DAPAT_DINILAI` (B3.2), batas waktu kuasa (B8.4), facilitator dan saldo (B11), dasar e-wallet (B12), dan rencana hari gajian (B14.5). Rantai hash audit diganti segel batch. Kriteria penerimaan 19–34 ditambah.
**Perubahan v0.2:** diselaraskan dengan [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md) untuk audit 8, 14, dan 29: §4 Model data memakai tabel penyaluran milik PRD Fase 2 Kepatuhan dan Penyaluran dan hanya menambah tabel khusus adapter, percepatan masa tunggu rekening disamakan dengan P4.2 fase 2, pertanyaan terbuka model kontrak SNAP ditutup sesuai X7, dan status ketergantungan diperbarui.
**Dasar:**
- [PRD Fase 0](PRD-FASE-0-FONDASI.md): entitlement Tingkat 1 (F7.2), RBAC dan masking (F8.4), pemisahan tugas (F8.5), sesi support (F8.6), audit bersegel batch (F9), rule set (F10), larangan X1–X7.
- [PRD Fase 2: Kalkulator Gaji](PRD-FASE-2-KALKULATOR-GAJI.md): run gaji `DIKUNCI` (G4.5) sebagai satu-satunya sumber nominal.
- [PRD Fase 2: Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md): kanal `BANK_FILE`, `CASH`, `MANUAL_TRANSFER` (P2), status transfer dan maker-checker (P3), rekening di `orang_sensitif` dan masa tunggu (P4), rekonsiliasi (P5), serta jurnal (P6). Dokumen ini **menambah** kanal otomatis di atas kerangka itu, memakai tabelnya, dan tidak mendefinisikan ulang tabel tersebut.
- Riset: [00-RISET-UTAMA.md](../riset/00-RISET-UTAMA.md) bagian 5.2–5.3 dan keputusan pemilik 2 di bagian 10; [05-bank-payroll-dan-payroll-manual.md](../riset/05-bank-payroll-dan-payroll-manual.md); [07](../riset/07-pajak-bpjs-pdp.md) §6; [08](../riset/08-verifikasi-teknis.md) §2.6 dan §2.10; [09-bank-dan-mitra.md](../riset/09-bank-dan-mitra.md). Riset 09 menang atas riset 05 bila berbeda. Tautan CIMB `product/3251` di riset 05 sudah tidak aktif (404).

**Keputusan pemilik (berlaku untuk dokumen ini):**
1. Integrasi bank adalah **modul terpisah yang diaktifkan sendiri** per tenant (entitlement Tingkat 1, F7.2). Fase 3 bersifat **opsional per tenant**.
2. Bank bebas dan bisa custom. Tidak ada bank yang diwajibkan atau diistimewakan.
3. Default tetap berlaku: HR merekap, lapor ke Finance, lalu Finance mentransfer manual. Tenant tanpa modul ini tidak melihat perubahan apa pun.

> **Peringatan:** spesifikasi teknis API bank dan agregator (endpoint, skema pesan, kode respons, batas, biaya, jam layanan) **tidak** ditetapkan di dokumen ini. Semuanya ditulis sebagai kebutuhan adapter dan berstatus `PERLU_CEK` sampai dicocokkan manusia dengan dokumentasi resmi dan PKS masing-masing bank/penyedia. Angka batas BI-FAST, SKN, dan RTGS diambil dari rule set (F10), bukan dari kode. Nilai awal di B4.5 bersumber BI, tetapi statusnya tetap `PERLU_CEK`. Nama bank dan penyedia di dokumen ini hanya contoh bukti. Dokumen ini bukan nasihat hukum.

---

## 1. Tujuan

1. Tenant yang mengaktifkan modul bisa menyalurkan gaji dari run yang sudah `DIKUNCI` langsung ke rekening karyawan lewat API bank atau agregator, tanpa mengunggah file manual ke internet banking.
2. **Rekening tervalidasi sebelum uang bergerak.** Nama pemilik rekening dicocokkan dengan nama karyawan lewat account inquiry.
3. **Tidak ada transfer ganda.** Jaminan utamanya ada di aplikasi (satu transfer, satu kunci, satu pengiriman yang diklaim worker), bukan di idempotensi penyedia yang umurnya pendek (B5.3). Status `PENDING` hanya ditelusuri lewat inquiry, tidak pernah dikirim ulang otomatis.
4. **Kontrol berlapis:** maker-checker di aplikasi dan di bank/penyedia, limit nilai milik tenant, serta audit bersegel untuk setiap langkah.
5. **Rekonsiliasi otomatis** lewat API mutasi, sehingga Finance hanya menangani pengecualian.
6. **Bank sebagai plugin.** Menambah bank baru berarti menambah adapter, tanpa mengubah alur inti.

**Di luar lingkup:**
- Perhitungan gaji (Fase 2 Kalkulator) dan kanal `BANK_FILE`, `CASH`, `MANUAL_TRANSFER` (Fase 2 Kepatuhan dan Penyaluran).
- Earned wage access (EWA), pinjaman karyawan, dan produk kredit apa pun.
- Pembayaran ke vendor, reimbursement non-gaji, dan pembayaran pajak/BPJS lewat API. Kandidat fase berikutnya.
- Penandatanganan PKS dan sertifikasi SNAP atas nama tenant. Aplikasi hanya menyediakan checklist (B10).
- Penyimpanan dana klien oleh penyedia aplikasi. Uang selalu bergerak dari rekening atau saldo milik tenant.
- Penyedia aplikasi sebagai pihak kontrak API bank/agregator, reseller, *managed service*, atau kanal alih daya bank (larangan X7, B15.3).

---

## 2. Persona

Nama persona menggambarkan **kursi** pemegang fitur di B16, bukan peran RBAC. Aksi uang tidak bisa didapat dari peran atau penugasan ke orang.

| Persona | Akun | Peran di fase 3 |
|---|---|---|
| Super Admin Platform | Wajib + MFA | Mengaktifkan modul (Tingkat 1), mendaftarkan adapter yang tersedia, memantau kesehatan adapter lintas tenant **tanpa** melihat nominal atau rekening. Tidak bisa membuat, menyetujui, atau melepas transfer (X7) |
| Admin HRD | Wajib + MFA | Mengatur kanal bayar per karyawan, memulai validasi rekening, tanpa hak menyetujui dari perannya. Mengatur fitur kursi (`FITUR_KURSI_UBAH`, orang kedua menyetujui), tetapi tidak otomatis memakainya |
| Kursi pemegang `SALUR.SUSUN_BATCH` (maker) | Wajib + MFA | Membuat batch penyaluran dari run `DIKUNCI` |
| Kursi pemegang `SALUR.SETUJUI_BATCH` (checker, misalnya Manajer Finance) | **Wajib + MFA** | Menyetujui batch di aplikasi. Akun wajib bagi pemangku kursi ini, karena persetujuan transfer otomatis tidak bisa dilakukan lewat email. Tenant tanpa modul ini tetap memakai alur default: Finance boleh tanpa akun |
| Pemegang otorisasi bank | Di bank/penyedia | Melepas transfer di kanal bank (token, dasbor approver) bila skema bank mewajibkan lapis kedua |
| Admin Integrasi Tenant (kursi pemegang `INTEGRASI.KREDENSIAL`) | Wajib + MFA | Mengisi kredensial bank, menjalankan uji sandbox, mengelola rotasi. Tidak bisa menjadi maker atau checker batch |
| Auditor | Baca saja | Membaca jejak batch, status, rekonsiliasi, dan verifikasi segel audit |
| Karyawan | Opsional | Melihat status penyaluran gajinya sendiri, mengajukan perubahan rekening, memberi persetujuan tertulis e-wallet |

---

## 3. Kebutuhan fungsional

### B1. Aktivasi modul dan konfigurasi kanal
- **B1.1** Modul `INTEGRASI_BANK` diaktifkan Super Admin di Tingkat 1 sesuai paket. Sub-fitur `BANK_API`, `AGGREGATOR`, dan `EWALLET` adalah fitur terpisah di katalog F7.1. Tenant memilih mana yang dipakai lewat Tingkat 2 per entitas.
- **B1.2** Bila modul Off, semua menu dan kanal fase 3 tidak tampil. Alur default keputusan 2 berjalan tanpa perubahan. Batch yang sedang berjalan saat modul dimatikan tetap bisa diselesaikan dan direkonsiliasi, tetapi batch baru tidak bisa dibuat.
- **B1.3** Kanal bayar per karyawan tetap memakai model effective-dated dan split dari fase 2. Fase 3 menambah jenis kanal `BANK_API`, `AGGREGATOR`, dan `EWALLET`.
- **B1.4 Rekening sumber** per entitas: bank, nomor rekening (data spesifik), adapter yang dipakai, mode (`SANDBOX`/`PRODUKSI`), limit (B8), dan status onboarding (B10). Satu entitas boleh punya beberapa rekening sumber.

### B2. Adapter bank dan penyedia (plugin)
- **B2.1** Setiap bank (misalnya BCA, Mandiri, BRI, BNI, CIMB Niaga, OCBC) dan setiap agregator (misalnya Xendit, Midtrans Iris, Flip, OY!, Durianpay) diimplementasikan sebagai **adapter** di balik satu kontrak internal yang sama. Daftar ini contoh, bukan batasan.
- **B2.2 Kontrak adapter minimum.** Setiap adapter wajib menyatakan kemampuannya, dan alur inti hanya memakai kemampuan yang dinyatakan:

  | Kemampuan | Arti |
  |---|---|
  | `autentikasi` | Mendapatkan dan memperbarui token akses (SNAP: token B2B bertanda tangan asimetris; detail per bank `PERLU_CEK`) |
  | `account_inquiry` | Validasi rekening tujuan, mengembalikan nama pemilik. Menyatakan juga apakah nama bisa tersamar |
  | `token_inquiry` | Referensi hasil inquiry yang wajib dibawa saat transfer, beserta umurnya (contoh BRI memakai `referenceNo` dan `externalId` dari inquiry; `PERLU_CEK`). Disimpan terenkripsi di `validasi_rekening` |
  | `transfer_intrabank` | Transfer sesama bank |
  | `transfer_interbank` | Transfer antarbank per metode (`BIFAST`, `SKN`, `RTGS`) |
  | `transfer_bulk` | **Opsional.** Transfer massal (misalnya BI-FAST Bulk). Belum terbukti tersedia lewat API publik di satu bank pun (riset 09 §3), jadi pengiriman satu per satu adalah default |
  | `umur_idempotensi` | Berapa lama penyedia mengenali kunci yang sama: jam, hari kalender, dan zona waktunya. Contoh: BCA hanya pada hari yang sama; Midtrans Payouts dihapus setelah 24 jam (tengah malam UTC) |
  | `inquiry_status` | Status transfer berdasarkan referensi, beserta **batas hari ke belakang** (contoh BCA 31 hari) |
  | `callback` | Menerima notifikasi status dari bank/penyedia |
  | `verifikasi_callback` | Skema pengamanan callback: `ASIMETRIS`, `HMAC`, atau `TOKEN_STATIS` (B6.1) |
  | `saldo` | Saldo rekening sumber atau saldo deposit agregator |
  | `skema_dana` | `REKENING_TENANT` (bank), `FACILITATOR` (agregator memakai rekening tenant), atau `DEPOSIT` (saldo tenant di penyedia) |
  | `mutasi` | Mutasi rekening untuk rekonsiliasi |
  | `topup_va` | Nomor VA untuk top-up saldo agregator |

- **B2.3** Kemampuan, batas pesan, jam layanan, kode respons, dan pemetaan kode respons ke status internal disimpan sebagai **profil adapter berversi** dengan status `PERLU_CEK` atau `TERVERIFIKASI` (pola F10) dan kolom `tingkat_bukti` (F10.1). Profil juga memuat versi SNAP yang dipakai (riset 09 mencatat 1.0.2, September 2024), panjang maksimal kunci referensi dan keterangan, serta umur token akses. Kemampuan yang tidak ada di dokumentasi publik ditulis "belum diketahui", bukan "tidak ada". Profil `PERLU_CEK` hanya bisa dipakai di mode `SANDBOX`.
- **B2.4** Kode respons yang tidak dikenal adapter **selalu** dipetakan ke `PENDING` (status tidak pasti), tidak pernah ke `FAILED`. Tujuannya mencegah pengiriman ulang atas transfer yang mungkin sudah berhasil.
- **B2.5** Adapter berjalan di layanan server terpisah (worker persisten + antrean, bukan Edge Function). Kode di browser tidak pernah memanggil API bank dan tidak pernah memegang kredensial.

### B3. Validasi rekening (account inquiry)
- **B3.1** Setiap rekening tujuan `BANK_API`/`AGGREGATOR` wajib divalidasi dengan account inquiry sebelum pertama kali dipakai, dan diulang bila rekening berubah atau validasi terakhir lebih tua dari ambang tenant (usulan 180 hari).
- **B3.2** Nama hasil inquiry dicocokkan dengan nama karyawan memakai normalisasi (huruf besar, gelar, tanda baca, singkatan umum). Hasilnya: `COCOK`, `MIRIP` (skor di atas ambang), `TIDAK_COCOK`, atau `TIDAK_DAPAT_DINILAI`. `TIDAK_DAPAT_DINILAI` dipakai bila nama yang dikembalikan tersamar (misalnya "Axx Pxxxxxx" pada e-wallet), kosong, atau adapter tidak punya `account_inquiry`. Nama tersamar tidak pernah diberi skor kemiripan. Hasil ini diperlakukan seperti `TIDAK_COCOK`.
- **B3.3** `COCOK` langsung tervalidasi. `MIRIP`, `TIDAK_COCOK`, dan `TIDAK_DAPAT_DINILAI` masuk antrean tinjau pemegang `SALUR.SETUJUI_REKENING`. Rekening tidak bisa dipakai sampai disetujui dengan alasan. `TIDAK_COCOK` dan `TIDAK_DAPAT_DINILAI` hanya bisa disetujui lewat **approval khusus** (B8.4).
- **B3.4 Perubahan rekening:** mengikuti P4.2 PRD Fase 2. Perubahan wajib approval orang kedua (F8.5), diberi masa tunggu sebelum aktif (nilai kebijakan perusahaan, usulan 3 hari kerja, tidak boleh lebih pendek dari lantai platform `MASA_TUNGGU_REKENING_MIN`), hanya bisa dipercepat lewat approval khusus B8.4, dan memicu notifikasi ke karyawan lewat kanal yang tersedia. Karyawan tidak bisa menyetujui perubahan rekeningnya sendiri.
- **B3.5** Inquiry massal bisa dijalankan untuk seluruh entitas sebelum go-live. Biaya inquiry per bank/penyedia (`PERLU_CEK`) ditampilkan sebelum dijalankan.

### B4. Pemilihan metode transfer otomatis
- **B4.1** Batch dari run `DIKUNCI` dipecah per kanal × rekening sumber × metode. Metode dipilih oleh mesin aturan:
  1. bank tujuan = bank sumber → `INHOUSE`;
  2. bank tujuan **peserta BI-FAST**, jumlah record memenuhi minimal BI-FAST Bulk, dan nominal per record dalam rentang → `BIFAST_BULK` (bila adapter menyatakan `transfer_bulk`);
  3. bank tujuan peserta BI-FAST dan nominal ≤ batas efektif BI-FAST → `BIFAST`;
  4. selain itu: nominal ≤ batas efektif SKNBI → `SKN`, atau `RTGS` bila memenuhi nilai minimum RTGS dan dalam jam layanan, sesuai aturan tenant; di atas batas SKNBI → **hanya** `RTGS`;
  5. tidak ada metode yang memenuhi → tidak ada metode dipilih otomatis, alasannya ditampilkan, dan tenant ditawari kanal `BANK_FILE` atau `MANUAL_TRANSFER`. Bila penyebabnya hanya angka rule set berstatus `PERLU_CEK`, checker boleh memilih metode dengan alasan (`PERINGATAN`, B15.9).

  **Kepesertaan bank tujuan** dibaca dari rule set sebelum BI-FAST dipilih. Nasabah BPR tidak dapat memakai BI-FAST kecuali lewat kerja sama BPR dengan Bank Umum, dan bank non-peserta tidak dapat mengirim maupun menerima (riset 09 §2). Kepesertaan yang belum diketahui diperlakukan sebagai bukan peserta.
- **B4.2** Semua angka (minimal record, rentang nominal, batas per transaksi, jam layanan, cut-off, biaya per metode) diambil dari rule set `METODE_TRANSFER_INHOUSE`, `METODE_TRANSFER_BIFAST`, `METODE_TRANSFER_BIFAST_BULK`, `METODE_TRANSFER_SKN`, dan `METODE_TRANSFER_RTGS` serta profil adapter, berstatus `PERLU_CEK` sampai diverifikasi. Tidak ada angka di kode. **Batas efektif = `min(BI, bank, kontrak tenant)`.** Jam layanan dan cut-off disimpan **per tanggal**, bukan hanya per hari kerja, karena BI dapat mengubah jam lewat siaran pers. Tanggal dihitung dengan `hari_ini(entitas)` dan zona waktu penyedia, bukan `current_date`.
- **B4.3** Pratinjau batch menampilkan metode, jumlah record, total, dan **estimasi biaya** per metode sebelum disetujui. Tenant boleh mengganti metode per baris dengan alasan, selama masih dalam batas profil adapter. Melampaui batas rule set yang masih `PERLU_CEK` menjadi `PERINGATAN` beralasan (B15.9). Tidak ada opsi memotong biaya transfer dari gaji karyawan sampai ada opini hukum (riset 09 §5).
- **B4.4** Transfer yang tidak akan selesai sebelum tanggal bayar karena cut-off ditandai sebelum persetujuan. Cut-off diambil dari profil adapter, karena cut-off bank lebih awal daripada jadwal BI.
- **B4.5 Nilai awal rule set metode transfer (kode di B4.2)** (riset 09 §2). Semua berstatus `PERLU_CEK` sampai dicek manusia. Biaya adalah **batas maksimal ke nasabah**, bukan tarif bank.

  | Parameter | Nilai awal | `tingkat_bukti` |
  |---|---|---|
  | BI-FAST, maksimal per transaksi | Rp250.000.000; bank boleh lebih rendah | `PRIMER` |
  | BI-FAST, jam layanan | 24/7; jam bank tetap dicek | `PRIMER` |
  | BI-FAST biasa, biaya maksimal | Rp2.500 | `PRIMER` |
  | BI-FAST bulk, biaya maksimal per transaksi | Rp2.100 | `PRIMER` |
  | BI-FAST bulk, minimal transaksi per instruksi | 20. Hanya pada peserta yang siap | `PRIMER` |
  | BI-FAST bulk, nominal minimum dan jumlah baris maksimum | Kosong; wajib dari profil adapter | `TIDAK_DITEMUKAN` di sumber BI |
  | SKNBI transfer dana, maksimal per transaksi (DKE) | Rp1.000.000.000 | `PRIMER` |
  | SKNBI, biaya maksimal | Rp2.900 | `PRIMER` |
  | SKNBI, jadwal BI | Buka 06.30; setelmen 08.00–15.00 tiap jam dan 16.45; tutup 16.45 | `PRIMER` |
  | SKNBI pembayaran reguler, biaya maksimal per rincian | Rp5.000. Tidak dipakai sebagai default bulk karena lebih mahal daripada BI-FAST bulk | `PRIMER` |
  | BI-RTGS, nilai minimum | Rp100.000.000. Tepat Rp100 juta: "di atas" atau "atau lebih" | `BERTENTANGAN` |
  | BI-RTGS, biaya maksimal | Rp30.000 | `PRIMER` |
  | BI-RTGS, transaksi nasabah | 06.30–16.30 WIB; dana maksimal 2 jam sejak bank menerima perintah | `PRIMER` |

  Selama nilai minimum BI-RTGS masih `BERTENTANGAN`, nominal tepat Rp100.000.000 tidak dipilihkan `RTGS` otomatis (kebijakan platform). Saran metode di fase 2 (P2.5) memakai rule set yang sama.

### B5. Siklus batch dan transfer
- **B5.1** Memakai status fase 2 tanpa nilai baru: `DRAFT → APPROVED → SENT → PENDING → SUCCESS | FAILED | RETURNED | CANCELLED`. Transisi `SUCCESS → RETURNED` diizinkan dengan syarat B6.2.
- **B5.2** Batch hanya bisa dibuat dari run gaji `DIKUNCI`. Nominal per baris diambil dari `hasil_gaji` dan tidak bisa diedit di batch (larangan X1, X5). Perbaikan nominal hanya lewat run koreksi.
- **B5.3 Idempotency.** Setiap transfer punya `idempotency_key` unik per tenant yang dikirim sebagai referensi mitra (misalnya `partnerReferenceNo` di SNAP; nama field per bank `PERLU_CEK`). Kunci dibuat saat batch `APPROVED` dan tidak pernah berubah. Mengirim ulang permintaan dengan kunci yang sama tidak boleh menghasilkan transfer kedua di sisi aplikasi. **Idempotensi penyedia bukan jaminan**, karena umurnya pendek (`umur_idempotensi`). Jaminan utama ada di aplikasi: satu transfer diklaim satu worker secara atomik dan `percobaan_kirim` ditulis **sebelum** permintaan keluar. Panjang dan bentuk kunci mengikuti profil adapter. Kode referensi untuk pencocokan mutasi ≤14 karakter alfanumerik (P3.3 PRD Fase 2), terpisah dari kunci idempotensi.
- **B5.4 Pengiriman:** worker mengirim transfer sesuai antrean dengan batas laju per adapter. Coba ulang dengan kunci yang sama hanya boleh bila **ketiga** syarat terpenuhi: (a) terbukti dari respons bahwa bank belum menerima permintaan; (b) masih dalam `umur_idempotensi` penyedia; (c) tanggal pengiriman pertama dan tanggal sekarang **sama** menurut zona waktu penyedia (WIB atau UTC sesuai profil). **Kirim ulang lintas hari dilarang.** Bila satu syarat tidak terpenuhi atau zona waktu penyedia belum diketahui, status menjadi `PENDING` dan diselesaikan lewat inquiry. Pemeriksaan (b) dan (c) dilakukan worker tepat sebelum pengiriman.
- **B5.5 Tanpa retry otomatis untuk `PENDING`.** Status `PENDING` hanya diselesaikan lewat callback atau inquiry status terjadwal (B6). Setelah melewati batas waktu (dari profil adapter), transfer masuk antrean exception (`exception_rekonsiliasi`, P5.3 PRD Fase 2) untuk ditangani manusia. Batas hari ke belakang inquiry status ada di profil adapter. Exception **wajib selesai sebelum batas itu**; aplikasi mengingatkan bertahap dan menaikkan eskalasi. Lewat batas, status tetap `PENDING` sampai ada bukti mutasi atau surat bank.
- **B5.6** Transfer `FAILED` atau `RETURNED` hanya bisa dikirim ulang dalam **batch baru** dengan kunci baru yang melewati persetujuan ulang penuh. Nominal tetap tercatat di Utang Gaji sampai `SUCCESS`, dan kembali ke Utang Gaji bila `SUCCESS → RETURNED` (B6.2, jurnal fase 2).
- **B5.7 Pembatalan:** batch `APPROVED` yang belum `SENT` bisa dibatalkan oleh checker. Setelah `SENT`, pembatalan hanya bila adapter mendukung dan bank mengonfirmasi.
- **B5.8** Run gaji baru dinyatakan `DIBAYAR` setelah semua baris di semua kanal `SUCCESS` atau ditangani dan terekonsiliasi (aturan fase 2).

### B6. Callback, webhook, dan inquiry status
- **B6.1** Endpoint callback terpisah per adapter dan per tenant. Setiap callback wajib lolos verifikasi sesuai `verifikasi_callback` adapter (`PERLU_CEK` per penyedia). Callback yang gagal verifikasi ditolak, dicatat, dan memicu alarm.
  - `ASIMETRIS` dan `HMAC`: verifikasi tanda tangan atas isi, lalu cek stempel waktu dan nonce terhadap replay (atau ID peristiwa bila penyedia tidak mengirim keduanya).
  - `TOKEN_STATIS` (token tetap di header, misalnya `x-callback-token`): tidak membuktikan keutuhan isi. Hanya diizinkan bila adapter punya `inquiry_status`, dan **inquiry wajib berhasil sebelum status final dicatat**. Anti-replay memakai ID peristiwa penyedia. Isi callback hanya pemicu untuk bertanya, bukan sumber status. Token unik per tenant dan bisa dirotasi.
  - Adapter `TOKEN_STATIS` tanpa `inquiry_status` tidak bisa dinaikkan ke `PRODUKSI`.
- **B6.2** Callback diproses idempoten: callback ganda untuk status yang sama tidak mengubah apa pun. Satu transisi sesudah sukses **diizinkan**: `SUCCESS → RETURNED` (misalnya penyedia melaporkan `REVERSED`; Xendit mendokumentasikan `SUCCEEDED → REVERSED`). Transisi mundur lain (misalnya `SUCCESS` → `PENDING` atau `FAILED`) ditolak dan masuk antrean exception (`exception_rekonsiliasi`).
  - Laporan pengembalian membuka exception saat itu juga. Baris transisi `RETURNED` dicatat setelah ada bukti mutasi atau laporan transaksi penyedia (P3.1 PRD Fase 2).
  - **Jurnal balik** dibuat bersama transisi itu bila jurnal pembayaran sudah terbentuk (P6.3 PRD Fase 2, append-only). Utang Gaji terbuka kembali.
  - Karyawan dan Finance diberi tahu. Selama bukti pengembalian belum ada, transfer pengganti untuk nominal yang sama tidak bisa dibuat.
- **B6.3** Callback dibalas cepat (dalam batas waktu penyedia, `PERLU_CEK`), lalu diproses di antrean. Isi callback mentah disimpan terenkripsi untuk bukti.
- **B6.4** Status dari callback dikonfirmasi ulang lewat `inquiry_status` bila adapter mendukung (wajib untuk `TOKEN_STATIS`), sebelum status final (`SUCCESS`/`FAILED`) dicatat.
- **B6.5** Inquiry status terjadwal berjalan untuk semua transfer `SENT`/`PENDING` dengan interval yang makin jarang (backoff), dan berhenti setelah status final. Callback dan mutasi sesudah `SUCCESS` tetap diproses, karena `SUCCESS` bisa menjadi `RETURNED` (B6.2).

### B7. Maker-checker dua lapis dan pemisahan tugas
- **B7.1 Lapis aplikasi:** maker membuat batch, checker menyetujui. Maker tidak bisa menjadi checker batch yang sama. Semua larangan di sini dihitung **per orang**, tidak per kursi atau peran (B16). Penyusun run gaji tidak bisa menjadi checker batch dari run itu. Pemegang `INTEGRASI.KREDENSIAL` tidak bisa menjadi maker atau checker.
- **B7.2 Ambang approval berjenjang** berdasarkan total batch, ditetapkan tenant (misalnya di atas ambang tertentu wajib dua checker). Jenjang adalah subcakupan `JENJANG` dari `SALUR.SETUJUI_BATCH`: satu kursi per jenjang, masing-masing dengan `CADANGAN`, dan orangnya harus berbeda antar jenjang. Persetujuan wajib re-autentikasi MFA.
- **B7.3 Lapis bank/penyedia:** bila skema bank mewajibkan pelepasan (release) oleh pemegang token atau approver di dasbor penyedia, aplikasi berhenti di status `SENT` (menunggu otorisasi bank) dan tidak mencoba melewati lapis itu. Tenant wajib mengatur maker-checker di sisi bank; checklist onboarding (B10) memeriksanya.
- **B7.4** Kredensial API yang diberikan ke aplikasi sebaiknya hanya punya hak membuat transfer, bukan hak menyetujui di sisi bank, bila bank menyediakan pemisahan itu (`PERLU_CEK` per bank).
- **B7.5 Jenis pengajuan F14.** Fase 3 tidak membuat mesin persetujuan sendiri. Ia memakai atau menambah syarat pada jenis pengajuan F14.10 berikut beserta rute default ke F14.2; jejaknya di `pengajuan` dan `langkah_persetujuan` (F14.9):

  | Jenis pengajuan | `fitur_wajib` (F14.11) | Syarat penyetuju |
  |---|---|---|
  | `PENYALURAN_BATCH` (milik P3.2a; syarat tambahan kanal bank, termasuk batch kanal cadangan B14.5) | `SALUR.SETUJUI_BATCH` | Bukan maker, bukan penyusun run, bukan pemegang `INTEGRASI.KREDENSIAL`; non-gaji juga bukan penerima dan bukan penyetuju pengajuannya (P3.2a); berjenjang menurut B7.2 |
  | `LIMIT_BANK_NAIK` | `BANK.LIMIT_SETUJUI` | Dua orang, bukan pengaju |
  | `GO_LIVE_BANK` (B10.3) | `BANK.GO_LIVE_SETUJUI` | Dua orang di tenant, bukan pengaju |
  | `REKENING_UBAH` | `SALUR.SETUJUI_REKENING` | Mengikuti P4.2 PRD Fase 2 |
  | `APPROVAL_KHUSUS` (B8.4) | `SALUR.APPROVAL_KHUSUS` | Syarat tunggal B8.4 |
  | `TUTUP_EXCEPTION` | `REKON.TUTUP_EXCEPTION` | Bukan pencatat status |

  Semua langkah di atas berfitur, sehingga delegasi, eskalasi, dan kursi kosong mengikuti F14.11 dan B16.2: hanya ke pemegang sah lain atau `CADANGAN`, selain itu tertahan dan Pusat Kepatuhan diberi tahu. Persetujuan massal F14.8 tidak berlaku untuk `APPROVAL_KHUSUS`, `LIMIT_BANK_NAIK`, dan `GO_LIVE_BANK`.

### B8. Limit dan tujuan transfer
- **B8.1** Tenant menetapkan limit per rekening sumber: maksimal nilai per transfer, per batch, dan per hari. Limit diperiksa saat batch disetujui dan sekali lagi oleh worker sebelum setiap pengiriman.
- **B8.2** Melampaui limit menolak batch. Menaikkan limit wajib approval dua orang dengan masa tunggu dan tercatat di audit.
- **B8.3 Tujuan transfer terkunci.** Transfer hanya bisa ke rekening yang terdaftar atas nama karyawan dalam run, berstatus tervalidasi (B3), dan sudah melewati masa tunggu. Tidak ada kolom "rekening tujuan bebas" di batch.
- **B8.4 Approval khusus** dibutuhkan untuk pengecualian: rekening `TIDAK_COCOK` atau `TIDAK_DAPAT_DINILAI`, rekening atas nama pihak lain (misalnya ahli waris atau penerima kuasa), atau rekening dalam masa tunggu. Syaratnya: dokumen pendukung wajib diunggah, disetujui dua **orang berbeda** pemegang `SALUR.APPROVAL_KHUSUS` pada kursi aktifnya (B16) yang **bukan maker, bukan pengaju, dan bukan pemilik rekening** (satu syarat untuk fase 2 dan 3), berlaku untuk satu transfer saja, dan muncul di Pusat Kepatuhan. Mekanisme dan tabel `approval_khusus` sama dengan P4.2 PRD Fase 2, sehingga percepatan masa tunggu di kedua fase berperilaku sama.
  **Surat kuasa** untuk rekening pihak lain wajib mencantumkan **batas waktu atau periode** (PP 36/2021 Pasal 53 ayat (4) dan penjelasannya; riset 09 §5; `PERLU_CEK`). Kuasa tanpa batas waktu memunculkan `PERINGATAN` yang wajib beralasan dan masuk Pusat Kepatuhan. Bila rentang tercatat, transfer di luar rentang itu ditolak karena kewenangannya sudah berakhir (keamanan, B15.9). Aturan "satu approval untuk satu transfer" adalah **kebijakan produk**, bukan bunyi pasal tersebut, dan tetap berlaku. Kebijakan `KUASA_SEKALI_BAYAR` milik fase 2 dan nilainya menunggu pemilik.
- **B8.5** Limit dan daftar tujuan tidak bisa diubah oleh Super Admin Platform atau sesi support.

### B9. Kredensial bank per tenant
- **B9.1** Kunci privat, client secret, sertifikat, dan kredensial agregator disimpan di **secret manager/KMS**, bukan di tabel database. Database hanya menyimpan referensi rahasia, sidik jari (fingerprint), tanggal kedaluwarsa, dan status. Supabase Vault tidak dipakai untuk kredensial bank: siapa pun yang boleh membaca `vault.decrypted_secrets` melihat rahasia aslinya (riset 08 §2.6).
- **B9.2** Kredensial dipisah per tenant × rekening sumber × mode. **Kredensial platform bersama dilarang**: sidik jari kredensial produksi yang sama tidak bisa didaftarkan di dua tenant, dan kredensial wajib terbit untuk badan hukum tenant (bukti di B10.1). Worker mengambil rahasia saat dibutuhkan dengan identitas layanan berhak minimum. Rahasia tidak pernah ditulis ke log, audit, atau pesan galat.
- **B9.3** Bila skema mendukung, pasangan kunci dibuat di sisi aplikasi/KMS dan hanya kunci publik yang diserahkan ke bank. Kunci privat tidak pernah bisa diunduh siapa pun.
- **B9.4 Rotasi:** pengingat sebelum kedaluwarsa (usulan 30 hari), rotasi tanpa downtime (kunci lama dan baru berlaku bersamaan selama masa transisi), dan pencabutan segera bila ada dugaan kebocoran.
- **B9.5** Admin Integrasi bisa mengisi dan mengganti kredensial, tetapi tidak bisa membacanya kembali.

### B10. Onboarding bank, PKS, dan sandbox
- **B10.1 Checklist onboarding per rekening sumber**, bukan otomatisasi. Setiap butir dicentang manusia dengan bukti unggahan:
  1. PKS/perjanjian layanan ditandatangani **tenant** sebagai nasabah dan pihak kontrak; penyedia aplikasi hanya pihak pendukung teknis.
  2. Jawaban tertulis bank atau ASPI tentang jalur **pengguna untuk kepentingan sendiri**. Definisi Non-PJP Pengguna Layanan di PADG 23/15/PADG/2021 hanya menyebut "untuk kepentingan konsumennya", sehingga tenant yang membayar gaji sendiri **tidak terliput secara harfiah**. Anggapan bahwa tenant adalah Konsumen bank masih **inferensi** (riset 09 §1).
  3. **Verifikasi pengembang** untuk platform (PADG 23/15 Pasal 9 ayat (4) huruf c, Pasal 10 ayat (2) huruf b dan ayat (5) huruf b) beserta surat rekomendasinya. Apakah satu surat berlaku untuk semua tenant: `PERLU_CEK`, ditanyakan ke ASPI. SNAP dikelola ASPI sejak 1 September 2023; prosedur sesudah pengalihan `PERLU_CEK`.
  4. Uji di Developer Site dan uji fungsionalitas dengan berita acara (Pasal 16 ayat (1); bentuk berita acara dari cuplikan pedoman BI). **Pengajuan verifikasi dilakukan bank** sebagai Penyedia Layanan (Pasal 16 ayat (2)).
  5. Registrasi mitra API, pertukaran kunci, daftar IP/URL callback, dan pengaturan maker-checker di sisi bank.
  6. Uji tuntas bank atas penyedia aplikasi (PBI 10/2025 Pasal 59): paket bukti legalitas, risiko, TI, dan ketergantungan tersedia.
  7. Klausul insiden pelindungan data: pemberitahuan tertulis maksimal **3×24 jam** sejak diketahui (Pedoman Tata Kelola SNAP v1.0; versi ASPI terbaru belum dibandingkan).
  8. Klausul pertukaran data mutasi menurut PBI 10/2026 (berlaku 29 Oktober 2026).
  9. Uji sandbox, UAT, opini hukum (B10.5), dan persetujuan go-live.

  PADG 23/15 dipakai sepanjang tidak bertentangan dengan PBI 10/2025; ini **inferensi** dari Pasal 181 dan 184 PBI tersebut. Integrasi baru langsung memakai SNAP, karena tenggat Pasal 26 PADG 23/15 sudah lewat.
- **B10.2 Mode `SANDBOX`** per rekening sumber: memakai endpoint dan kredensial sandbox bank/penyedia, data uji, dan penanda visual jelas di semua layar. Batch sandbox tidak bisa memakai data karyawan produksi dan tidak masuk jurnal.
- **B10.3** Peralihan `SANDBOX` → `PRODUKSI` wajib: semua butir checklist lengkap, profil adapter `TERVERIFIKASI`, uji end-to-end lulus, opini hukum berlaku (B10.5), setiap fitur kritis B16 punya pemegang efektif dan `CADANGAN` serta fitur **2** punya dua orang efektif (`FITUR_KRITIS_TANPA_CADANGAN`), dan disetujui dua orang di tenant.
- **B10.4** Transfer pertama di produksi disarankan berupa uji nominal kecil ke rekening internal tenant yang tervalidasi.
- **B10.5 Gerbang izin dan opini hukum.** Peralihan ke `PRODUKSI` **tertutup di semua tenant** tanpa opini hukum tertulis yang berlaku. Penyusunnya menunggu keputusan pemilik (pertanyaan 7). Opini wajib menjawab, untuk model yang benar-benar dipakai:
  - **PJP:** apakah meneruskan instruksi tenant termasuk "penerusan perintah pembayaran" atau "perintah transfer dana" (PBI 10/2025 Pasal 10 ayat (2) dan (4), Pasal 34–37). Bacaan riset 09: huruf b sempit dan tidak tampak terpenuhi; huruf a **luas dan menjadi risiko tersisa**.
  - **Penyelenggara Penunjang:** Pasal 1 angka 9, 62, dan 65–70. Bila terkualifikasi kritikal atau penting, pendaftaran paling lambat **31 Maret 2029** (Pasal 67), dan bank wajib bekerja sama dengan yang terdaftar (Pasal 68).
  - **SNAP:** posisi tenant dan penyedia (B10.1 butir 2–3).

  Riset 09 tidak menemukan pengecualian tegas untuk software HR. Batang tubuh PADG 32/2025, Petunjuk Teknis, dan lampiran PADG 3/2026 belum dibaca. Kesimpulan bahwa model X7 "tidak tampak" sebagai PJP dan "tidak otomatis" Penyelenggara Penunjang adalah **inferensi dari bunyi pasal**, bukan pendapat hukum. Bila model kerja berubah, opini lama tidak berlaku dan gerbang tertutup lagi.

### B11. Agregator dan model saldo
- **B11.1** Untuk `AGGREGATOR`, skema `FACILITATOR` (dana dari rekening bank tenant sendiri) **diutamakan** bila tersedia; `DEPOSIT` (saldo milik tenant di penyedia) adalah pilihan kedua. Top-up dilakukan tenant lewat VA atau transfer dari rekeningnya sendiri. Aplikasi tidak pernah menampung dana.
- **B11.2** Sebelum batch dikirim, sistem memeriksa saldo (B2.2 `saldo`). Bila kurang, batch ditahan dan sistem menampilkan kekurangan beserta instruksi top-up. Untuk `DEPOSIT`, tenant mengatur sisa saldo minimum dan **batas saldo mengendap**; aplikasi menyarankan top-up dekat tanggal bayar dan memberi peringatan bila saldo mengendap melewati batas. Alasannya: agregator bisa berhenti berhari-hari (gangguan Flip Oktober 2026, `SEKUNDER_KONSISTEN`; tanggal mulai `BERTENTANGAN`; dampak ke layanan bisnisnya tidak ditemukan).
- **B11.3** Dana dari transfer yang dibatalkan atau gagal yang dikembalikan penyedia ke saldo direkonsiliasi sebagai pengembalian, bukan pembayaran.
- **B11.4** Biaya per transaksi penyedia (`PERLU_CEK`) dicatat per transfer untuk jurnal biaya admin.
- **B11.5** Status izin BI penyedia dicatat manusia dari register BI menurut badan hukum, dengan tanggal cek. Riset 09 §4 hanya punya sumber sekunder tunggal untuk sebagian penyedia dan tidak menemukan bukti untuk yang lain. Tanpa catatan itu, adapter agregator tidak bisa naik ke `PRODUKSI`.

### B12. E-wallet
- **B12.1** Fitur `EWALLET` default Off dan baru bisa diaktifkan setelah tenant mengunggah **opini hukum** yang menyatakan penyaluran upah ke e-wallet sah untuk kasusnya. Status legalitas di rule set: `PERLU_CEK`. Dasarnya lebih lemah daripada kesimpulan riset 05: PP 36/2021 Pasal 57 hanya menyebut upah dibayar langsung **atau melalui bank**, dan ketentuan uang elektronik untuk upah tidak ditemukan di UU 27/2026 (riset 09 §5). PP 36/2021 masih dipakai sementara sepanjang tidak bertentangan (UU 27/2026 Pasal 310).
- **B12.2** Karyawan wajib memberi **persetujuan tertulis** per akun e-wallet (tanda tangan elektronik atau formulir bertanda tangan yang diunggah), dengan teks persetujuan berversi. Persetujuan bisa dicabut kapan saja dan berlaku mulai periode berikutnya. Cara bayar e-wallet juga wajib tercantum di perjanjian kerja (UU 27/2026 Pasal 77 ayat (1) huruf e: cara pembayaran upah; `PERLU_CEK`); versi perjanjian ditautkan. Bila tidak tercantum, muncul `PERINGATAN` beralasan di Pusat Kepatuhan, bukan penolakan. Persetujuan tidak menggantikan opini hukum.
- **B12.3** Penyaluran tetap dalam rupiah, nama akun divalidasi, dan berlaku batas saldo atau transaksi e-wallet dari rule set (nilai awal akun terdaftar Rp20 juta saldo dan Rp40 juta per bulan, `SEKUNDER_KONSISTEN` dari sumber 2022; perubahan 2025–2026 `TIDAK_DITEMUKAN`; `PERLU_CEK`). Nama tersamar atau inquiry yang tidak tersedia menghasilkan `TIDAK_DAPAT_DINILAI` (B3.2). Kelebihan nominal dialihkan ke kanal lain lewat split.
- **B12.4** E-wallet tidak boleh menjadi kanal wajib. Karyawan selalu bisa memilih rekening bank atau tunai.

### B13. Rekonsiliasi otomatis
- **B13.1** Job harian menarik mutasi rekening sumber (`mutasi`) atau laporan transaksi penyedia, menyimpannya sebagai `impor_mutasi` dan `baris_mutasi` (P5.1 PRD Fase 2), lalu mencocokkan per transfer (referensi + nominal), per total batch, dan per biaya. Parser MT940 adalah plugin per bank, karena format bank bisa berbeda (contoh BCA: SWIFT atau format BCA), dengan cek kesinambungan saldo 60F/62F (P5.1 PRD Fase 2).
- **B13.2** Hasil per transfer: `COCOK`, `SELISIH_NOMINAL`, `TIDAK_ADA_DI_MUTASI`, `ADA_DI_MUTASI_TANPA_TRANSFER`, atau `GANDA`. Hasil `COCOK` ditulis ke `pasangan_rekonsiliasi`. Semua selain `COCOK` masuk `exception_rekonsiliasi` (P5.3 PRD Fase 2).
- **B13.3** Debit di rekening sumber yang tidak terkait transfer aplikasi tidak dianggap pembayaran gaji, tetapi bisa ditandai pemegang `REKON.COCOKKAN` sebagai terkait. Exception ditutup lewat pengajuan `TUTUP_EXCEPTION` oleh pemegang `REKON.TUTUP_EXCEPTION`, yang bukan pencatat status.
- **B13.4** Jurnal pembayaran dan biaya admin fase 2 dibuat dari hasil `COCOK`, bukan dari status callback saja. Pengembalian sesudah `COCOK` menghasilkan jurnal balik (B6.2).

### B14. Monitoring dan alarm
- **B14.1 Dasbor penyaluran tenant:** status per batch dan per transfer, saldo, transfer `PENDING` terlama, hasil rekonsiliasi, dan kedaluwarsa kredensial.
- **B14.2 Alarm** (in-app dan email ke peran terkait): verifikasi tanda tangan callback gagal, `PENDING` melewati batas waktu, rasio `FAILED` di atas ambang, saldo kurang, limit hampir habis, adapter tidak bisa dihubungi, kredensial akan kedaluwarsa, segel audit gagal diverifikasi, dan selisih rekonsiliasi.
- **B14.3 Monitoring platform** (Super Admin): ketersediaan, latensi, dan tingkat galat per adapter lintas tenant dalam bentuk agregat, **tanpa** nominal, nama, atau rekening.
- **B14.4** Pemutus sirkuit per adapter: bila tingkat galat melewati ambang, pengiriman baru ke adapter itu dihentikan sementara. Transfer yang sudah `SENT` tetap ditelusuri lewat inquiry.
- **B14.5 Rencana hari gajian.** Setiap entitas menetapkan kanal cadangan per rekening sumber sebelum go-live. Bila adapter gagal atau agregator berhenti:
  - Hanya baris yang **belum `SENT`** boleh dikirim lewat kanal lain. Bila pernah ada `percobaan_kirim`, semua percobaan harus terbukti belum diterima bank. Baris `SENT` atau `PENDING` **tidak boleh** dipindah.
  - Baris ditarik secara atomik dari antrean worker, batch lama menandainya `CANCELLED` dengan alasan, lalu batch baru di kanal cadangan melewati maker-checker penuh. Bila worker sudah mengklaim baris, pemindahan baris itu ditolak.
  - Layar hari gajian menampilkan jumlah baris yang aman dipindah, yang menunggu inquiry, dan sisa waktu ke cut-off kanal cadangan.

### B15. Keamanan, privasi, dan audit
- **B15.1** Nomor rekening, nama pemilik hasil inquiry, dan nominal bertingkat `TERBATAS` dengan perlakuan `SPESIFIK` (F5.2). Ketiganya terenkripsi, dimasking secara default (F8.4), dan setiap pembukaan dicatat di `log_akses_baca`.
- **B15.2** Semua langkah (pembuatan batch, approval, pengiriman, callback, inquiry, perubahan rekening, perubahan limit, perubahan kredensial, rekonsiliasi) masuk audit append-only yang disegel per batch dan dikirim ke WORM (F9.3). Segel mendeteksi pengubahan, tidak mencegahnya; jendela risiko sebelum segel mengikuti F9.3. Payload ke dan dari bank disimpan terenkripsi beserta hash-nya.
- **B15.3 Larangan X7 diterapkan teknis.** Penyedia aplikasi:
  - **tidak menjadi pihak kontrak** API dengan bank atau agregator (verifikasi pengembang B10.1 butir 3 bukan kontrak layanan transaksi);
  - **tidak memakai kredensial platform bersama** (B9.2);
  - **tidak menampung dana**; tidak ada tipe rekening sumber milik platform di skema;
  - **tidak memungut biaya per transfer**. Katalog harga tidak boleh memakai jumlah transfer sebagai satuan tagih. Biaya bank/penyedia ditagih langsung oleh mereka ke tenant (B11.4 hanya mencatat).

  Tidak ada peran platform, sesi support (F8.6), atau prosedur break-glass yang bisa membuat, menyetujui, melepas, mengubah, atau membatalkan transfer, mengubah rekening tujuan, mengubah limit, atau membaca kredensial tenant. Sesi support hanya bisa melihat status dan kode galat yang sudah dimasking.
- **B15.4** Persetujuan dan perubahan sensitif wajib re-autentikasi MFA. Sesi kelas A kedaluwarsa sesuai N5 PRD Fase 0.
- **B15.5** Ekspor laporan penyaluran mengikuti aturan ekspor fase 2: berkas terenkripsi, tercatat, dan memuat hash berkas.
- **B15.6 Insiden.** Dugaan kebocoran data atau kredensial dicatat di register insiden (F13) dengan dua tenggat yang dihitung terpisah: 3×24 jam menurut kontrak bank (B10.1 butir 7) dan 3×24 jam menurut pelindungan data pribadi (riset 07 §6). Sebagai prosesor, platform memberi tahu tenant pada kesempatan pertama.
- **B15.7 Lokasi data.** Pemilik memilih Supabase Singapura (N12 fase 0). Go-live produksi tertutup sampai ada opini hukum. Karena data berada di luar Indonesia, DPIA dan dasar transfer lintas batas wajib ada (PP 33/2026 berlaku 16 Januari 2027; naskah belum dibaca, `SEKUNDER_KONSISTEN`).
- **B15.8 Gerbang DPIA.** Mengikuti satu aturan fase 0 (F13.6, F10.7): modul `INTEGRASI_BANK` memproses data keuangan pribadi, sehingga tanpa entri `register_dpia` yang disetujui, `PRODUKSI` tertutup dan batch baru tidak bisa dibuat. Fase 3 tidak punya tabel DPIA sendiri. DPIA ditinjau bila adapter, agregator, atau lokasi data berubah. Bank, agregator, dan penyedia KMS yang menjadi subprosesor dicatat di `daftar_subprosesor` (F13.6).
- **B15.9 Dasar penolakan keras.** Aturan berstatus `PERLU_CEK` paling tinggi menghasilkan `PERINGATAN` beralasan. Penolakan keras di dokumen ini hanya berdasar salah satu dari:

  | Dasar | Penolakan |
  |---|---|
  | Format/skema | Field wajib, nominal bukan dari `hasil_gaji`, batas pesan dan batas nilai di profil adapter `TERVERIFIKASI` |
  | Keamanan | Maker = checker, tanpa MFA, rekening belum tervalidasi atau dalam masa tunggu, kuasa yang rentangnya berakhir, tujuan tidak terdaftar, limit tenant, verifikasi callback, transisi status, kirim ulang lintas hari, kredensial ganda |
  | `KEBIJAKAN_PLATFORM` | Gerbang opini hukum (B10.5), checklist (B10.3), profil `PERLU_CEK` hanya `SANDBOX`, cek izin agregator (B11.5), `EWALLET` tanpa opini atau persetujuan tertulis, larangan X7 (B15.3), tidak memotong biaya dari gaji |

  Angka BI di B4.5 dan batas e-wallet (B12.3) tidak termasuk, sehingga hanya memengaruhi pemilihan otomatis dan peringatan.
- **B15.10 Kode aturan.** Semua kode (metode transfer di B4.2, `MASA_TUNGGU_REKENING_MIN`, `EWALLET_BATAS`, `GERBANG_DPIA`, `GERBANG_BANK_OPINI`, `GERBANG_EWALLET_OPINI`, `GERBANG_ADAPTER_TERVERIFIKASI`) didaftarkan di registri kode aturan tunggal F10 dengan pemilik, pemakai, lantai, predikat, `status_verifikasi`, dan `tingkat_bukti`, dan dicek CI. Kode yang tidak ada di registri menggagalkan build.

### B16. Fitur khusus jabatan (F15)
- **B16.1** Legenda F7.10: **EX** `EKSKLUSIF`, **BS** `BERSAMA`, **K** kritis (wajib `CADANGAN`), **C** `perlu_pengganti_konflik` (wajib `CADANGAN`), **X** `tidak_untuk_plt`, **2** `min_kursi_efektif` 2. Golongan semua baris `KHUSUS_JABATAN`. Kelas U (`UANG`) dan S (`SPESIFIK`) wajib MFA; akun wajib untuk semua. Nama, cakupan, mode, dan penanda **mengikuti F7.10** v0.9 atau lebih baru dan tidak didefinisikan ulang di sini; bila berbeda, F7.10 yang dipakai. Isi paket adalah usulan yang baru aktif lewat `FITUR_KURSI_UBAH`.

  | Kode | Aksi di fase 3 | Cakupan (subcakupan) | Mode, penanda | Kelas | Usulan paket |
  |---|---|---|---|---|---|
  | `SALUR.SUSUN_BATCH` | Membuat dan mengajukan batch; memindah baris ke kanal cadangan | Entitas (`REKENING_SUMBER`) | EX, K | U | Staf Payroll |
  | `SALUR.SETUJUI_BATCH` | Menyetujui dan membatalkan batch | Entitas (`JENJANG`); rekening sumber diperiksa RPC | EX, K, C, X | U | Manajer Finance, Direktur Utama |
  | `SALUR.APPROVAL_KHUSUS` | Menyetujui pengecualian B8.4 | Entitas | BS, 2, X | U | Manajer Finance, Direktur/Manajer HRD, Direktur Utama |
  | `SALUR.SETUJUI_REKENING` | Meninjau hasil inquiry selain `COCOK`; perubahan rekening | Entitas | EX, C | U | Direktur/Manajer HRD |
  | `REKON.COCOKKAN` | Mencocokkan mutasi dan menangani exception | Entitas (`REKENING_SUMBER`) | EX | U | Manajer Finance |
  | `REKON.TUTUP_EXCEPTION` | Menutup exception | Entitas | EX, C | U | Direktur Utama |
  | `BANK.LIMIT_USUL` | Mengusulkan limit | Entitas (`REKENING_SUMBER`) | EX | U | Manajer Finance |
  | `BANK.LIMIT_SETUJUI` | Menyetujui kenaikan limit | Entitas | BS, 2, X | U | Direktur Utama, Direktur/Manajer HRD |
  | `BANK.GO_LIVE_SETUJUI` | Menyetujui `SANDBOX` → `PRODUKSI` | Entitas | BS, 2, X | U | Direktur Utama, Manajer Finance |
  | `INTEGRASI.KREDENSIAL` | Kredensial, uji sandbox, checklist | Entitas (`JENIS_INTEGRASI`); rekening sumber diperiksa RPC | EX, K | U | Kursi TI yang ditunjuk tenant |

  Status penyaluran sendiri, pengajuan rekening, dan persetujuan e-wallet tetap `UMUM_KARYAWAN`.
- **B16.2 Aturan bersama:**
  - **Akses hanya lewat `fitur_kursi` pada kursi aktif** (F15.5). Peran RBAC, kelas, penugasan langsung ke orang, delegasi bebas, Admin HRD tanpa kursi pemegang, sesi support, dan Super Admin **ditolak** di RLS, RPC, menu, klik kanan, pencarian, notifikasi, dan ekspor. Pemeriksaan himpunan memakai `fitur_khusus_saya(kanal)` dan `kursi_aktif_saya()`; `kursi_saya()` dilarang di policy. Kanal hanya `WEB`; kiosk dan `PROXY` ditolak.
  - **Langkah persetujuan berfitur (F14.11):** penyetuju **hanya** pemegang `fitur_wajib` pada kursi aktif dengan cakupan objeknya. Delegasi, eskalasi, kursi kosong, dan lompat kursi hanya boleh menuju pemegang sah lain atau kursi `CADANGAN`; selain itu pengajuan **tertahan** dengan peringatan. Delegasi bebas ditolak **[P]**.
  - **Pemegang efektif** (F15.15) dan **`CADANGAN`** (F15.16): cadangan adalah kursi dan orang berbeda yang disetujui di muka, aktif hanya selama utama tidak efektif atau, untuk objek itu saja, saat utama berkonflik. Bila keduanya berkonflik, objek tertahan. Dua orang tidak pernah memakai fitur `EKSKLUSIF` yang sama atas objek yang sama. Akun `TERKUNCI` tetap dihitung efektif.
  - PLT yang efektif menangguhkan fitur pemangku definitif dan mewarisi selain `X`; PLH hanya saat definitif tidak efektif **[P]**. Untuk fitur kritis, tempat `X` diisi `CADANGAN`.
  - **Pemisahan tugas dihitung per orang, hak dihitung per kursi aktif.** Hak tidak digabung lintas kursi. Setiap aksi mencatat orang dan kursi aktif. Orang yang membuat lewat satu kursi tidak bisa menyetujui lewat kursi lain, termasuk sesudah mutasi atau saat bertindak sebagai cadangan.
  - Kursi `KUOTA` dengan lebih dari satu pemangku tidak boleh memegang fitur `EKSKLUSIF` atau `CADANGAN` (F15.3).
  - **Zona dan job panjang:** `berlaku` fitur dinilai di zona cakupan (entitas). Job panjang memeriksa hak pemrakarsa tiap potongan dan saat commit dengan `clock_timestamp()`; bila hak berakhir, job berhenti dan potongan yang belum selesai tidak diproses. Persetujuan yang sudah sah tetap sah (F14.3), tetapi worker tetap memeriksa limit, modul, dan status objek sebelum mengirim.
  - Subcakupan hanya satu dimensi (F7.10). Batas kedua diperiksa RPC dan **tidak dijamin database**.
  - Tingkat 4 tidak membuka yang ditutup Tingkat 1–2, masking, DPIA, F10.7, atau X1–X7. Auditor/Direksi tetap melihat Pusat Kepatuhan, karyawan tetap melihat datanya sendiri, dan penonaktifan darurat F6.5 tetap bisa.
  - Satu orang tidak bisa menjadi pemegang utama atau cadangan dari `SALUR.SUSUN_BATCH` dan `SALUR.SETUJUI_BATCH` atas batch yang sama. Larangan satu kursi memegang `SALUR.SUSUN_BATCH` bersama `SALUR.SETUJUI_BATCH`, atau `INTEGRASI.KREDENSIAL` bersama salah satunya, adalah **usulan** (§9 butir 11).
  - Modul `INTEGRASI_BANK` mati sampai **tiga** orang efektif dengan fitur kritis dan cadangan lengkap (F1.5, F15.16).

---

## 4. Model data (ringkas)

```
dipakai dari fase 2 (tidak didefinisikan ulang):
  rekening_sumber, rekening karyawan di orang_sensitif, approval_khusus,
  batch_bayar, transfer, impor_mutasi, baris_mutasi,
  pasangan_rekonsiliasi, exception_rekonsiliasi, jurnal

ditambah fase 3 (khusus adapter dan kanal otomatis):
  adapter (global), profil_adapter(+_versi, status_verifikasi, tingkat_bukti),
  kepesertaan_metode (bank × metode, berlaku), jam_layanan_metode (per tanggal),
  opini_hukum_modul (global; dipakai juga fase 6),
  rekening_sumber_adapter (rekening_sumber × adapter × mode), referensi_kredensial (tanpa rahasia),
  checklist_onboarding, limit_penyaluran(+_versi), validasi_rekening (hasil inquiry, token_inquiry terenkripsi),
  persetujuan_ewallet(+_versi teks), percobaan_kirim,
  callback_masuk (payload terenkripsi + hash, id_peristiwa), inquiry_status_log,
  kanal_cadangan (entitas × rekening_sumber), alarm
```

- Tabel fase 2 dipakai apa adanya. Fase 3 hanya menambah nilai enum kanal (`BANK_API`, `AGGREGATOR`, `EWALLET`) dan kolom tautan ke tabel adapter bila perlu, misalnya `transfer.idempotency_key` sebagai referensi mitra (B5.3).
- Semua tabel tenant ber-`tenant_id` dengan RLS. `adapter`, `profil_adapter`, `kepesertaan_metode`, `jam_layanan_metode`, dan `opini_hukum_modul` global, hanya bisa ditulis Super Admin, dan immutable per versi (pola F10.4).
- `percobaan_kirim`, `callback_masuk`, dan `inquiry_status_log` bersifat append-only, sama dengan `transfer` di fase 2. Perubahan status ditulis sebagai baris transisi, bukan update di tempat, termasuk `SUCCESS → RETURNED`. `percobaan_kirim` menyimpan waktu kirim, tanggal menurut zona penyedia, dan bukti diterima atau belum. `callback_masuk.id_peristiwa` unik per adapter × tenant.
- `transfer` (fase 2) menyimpan tautan ke `hasil_gaji` (run `DIKUNCI`) dan ke versi rekening di `orang_sensitif` yang dipakai. `validasi_rekening` merujuk versi rekening yang sama.
- **Kelas retensi (F13.5).** `AUDIT` tidak lebih pendek daripada objek yang diaudit:

  | Data | Kelas |
  |---|---|
  | Transfer, batch, mutasi, pasangan, exception, dan jurnal (milik fase 2) | `PAYROLL_DAN_BUKTI_HAK` |
  | `percobaan_kirim`, `callback_masuk`, `inquiry_status_log`, `validasi_rekening`, `persetujuan_ewallet` | `PAYROLL_DAN_BUKTI_HAK` (bukti bayar) |
  | `rekening_sumber_adapter`, `checklist_onboarding`, `limit_penyaluran`, `kanal_cadangan`, `referensi_kredensial`, `alarm`, `pengajuan` dan langkahnya | `AUDIT` |
  | `adapter`, `profil_adapter`, `kepesertaan_metode`, `jam_layanan_metode`, `opini_hukum_modul` (global) | `AUDIT`; versi lama tidak dihapus selama dirujuk transfer |
  | Rahasia kredensial (di KMS, bukan database) | Dimusnahkan saat dicabut; jejaknya `AUDIT` |

- Tidak ada kolom yang menyimpan rahasia kredensial. Rahasia hanya ada di secret manager/KMS.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| BN1 | Tanpa transfer ganda | 0 transfer ganda di uji kacau (chaos test): putus jaringan, timeout, worker mati di tengah kirim, callback ganda, callback datang sebelum respons, **kirim ulang lewat tengah malam** (WIB dan UTC), kunci penyedia sudah kedaluwarsa, dan pemindahan kanal saat worker mengklaim baris. Dijalankan di CI terhadap adapter tiruan |
| BN2 | Isolasi tenant | 0 kebocoran lintas tenant untuk semua tabel, RPC, endpoint callback, dan rahasia KMS. Uji otomatis di CI (N1 PRD Fase 0) |
| BN3 | Kapasitas | Batch 50.000 transfer selesai disiapkan (validasi + pemilihan metode + pratinjau) ≤5 menit. Laju kirim mengikuti batas adapter (`PERLU_CEK`) tanpa menurunkan kinerja modul lain |
| BN4 | Callback | Callback dibalas ≤2 detik (p99) setelah verifikasi tanda tangan, lalu diproses di antrean. Tidak ada callback valid yang hilang (antrean tahan lama) |
| BN5 | Status | 95% transfer mencapai status final ≤1 jam setelah `SENT` untuk metode real-time, di luar gangguan bank. `PENDING` di atas batas profil adapter memicu alarm ≤5 menit |
| BN6 | Rekonsiliasi | ≥99% transfer `SUCCESS` cocok otomatis dengan mutasi pada H+1 di lingkungan uji |
| BN7 | Keamanan kredensial | 0 rahasia di database, log, audit, atau bundel klien (pemindaian rahasia di CI). Rotasi kredensial tanpa downtime |
| BN8 | Ketersediaan | Gangguan satu adapter tidak memengaruhi adapter lain (pemutus sirkuit per adapter). Layanan penyaluran 99,9% per bulan di luar gangguan bank |
| BN9 | Audit | Semua transisi status dan approval masuk segel batch (F9.3). Verifikasi segel harian lulus dan cocok dengan salinan WORM |

---

## 6. Kriteria penerimaan

1. Tenant tanpa modul `INTEGRASI_BANK` tidak melihat menu atau kanal fase 3, dan alur default (rekap → Finance transfer manual) berjalan tanpa perubahan.
2. Batch hanya bisa dibuat dari run `DIKUNCI`. Mencoba mengubah nominal baris di batch ditolak.
3. Maker tidak bisa menyetujui batch buatannya sendiri. Admin Integrasi tidak bisa menjadi maker atau checker. Persetujuan tanpa re-autentikasi MFA ditolak.
4. Rekening dengan hasil inquiry `TIDAK_COCOK` tidak bisa dipakai di batch sampai ada approval khusus dua orang dengan dokumen. Approval itu hanya berlaku untuk satu transfer.
5. Perubahan rekening karyawan tidak bisa dipakai sebelum masa tunggu berakhir, tidak bisa disetujui oleh karyawan itu sendiri, dan memicu notifikasi ke karyawan.
6. Tidak ada cara (UI, RPC, atau API) untuk membuat transfer ke rekening yang tidak terdaftar atas nama karyawan dalam run.
7. Dengan aturan contoh di rule set, batch campuran menghasilkan metode `INHOUSE`, `BIFAST_BULK`, `BIFAST`, `SKN`, dan `RTGS` sesuai B4.1. Mengubah angka di rule set mengubah hasil pemilihan tanpa mengubah kode.
8. Mengirim ulang permintaan transfer dengan `idempotency_key` yang sama (simulasi timeout) tidak menghasilkan transfer kedua di adapter tiruan, termasuk bila adapter tiruan **tidak** mendukung idempotensi.
9. Transfer dengan kode respons tidak dikenal menjadi `PENDING`, tidak pernah dikirim ulang otomatis, dan diselesaikan lewat inquiry status atau antrean pengecualian.
10. Callback `ASIMETRIS`/`HMAC` dengan tanda tangan salah, stempel waktu kedaluwarsa, atau nonce berulang ditolak dan memicu alarm. Callback valid yang dikirim dua kali hanya mengubah status satu kali.
11. Transfer `FAILED` hanya bisa dikirim ulang lewat batch baru yang disetujui ulang, dan nominalnya tetap di Utang Gaji sampai `SUCCESS`.
12. Batch yang melampaui limit per batch atau per hari ditolak, baik saat approval maupun saat dicek ulang worker sebelum kirim.
13. Pemindaian database, log, dan audit tidak menemukan rahasia kredensial. Admin Integrasi tidak bisa membaca kembali rahasia yang sudah disimpan.
14. Sesi support dan Super Admin Platform tidak bisa membuat, menyetujui, membatalkan, atau mengubah transfer, rekening, limit, atau kredensial tenant. Percobaan ditolak dan tercatat.
15. Rekening sumber mode `SANDBOX` tidak bisa memakai data karyawan produksi, dan peralihan ke `PRODUKSI` ditolak bila checklist belum lengkap atau profil adapter masih `PERLU_CEK`.
16. Kanal `EWALLET` tidak bisa diaktifkan tanpa unggahan opini hukum, dan karyawan tanpa persetujuan tertulis aktif tidak bisa disalurkan ke e-wallet.
17. Rekonsiliasi otomatis menandai transfer `SUCCESS` yang tidak ada di mutasi, dan debit tanpa transfer, sebagai pengecualian. Jurnal pembayaran hanya terbentuk dari hasil `COCOK`.
18. Membuka nomor rekening yang dimasking tercatat di `log_akses_baca`, dan seluruh transisi status batch dapat diverifikasi di segel audit.
19. Peralihan ke `PRODUKSI` ditolak tanpa opini hukum berlaku, walaupun semua butir checklist lain lengkap. Mencabut opini menutup pembuatan batch baru, sedangkan transfer `SENT`/`PENDING` tetap bisa ditelusuri.
20. Sidik jari kredensial produksi yang sama ditolak di tenant kedua. Skema menolak rekening sumber tanpa `tenant_id`, dan konfigurasi harga menolak satuan tagih per transfer.
21. Checklist B10.1 tanpa bukti jalur pengguna untuk kepentingan sendiri, verifikasi pengembang, pengajuan oleh bank, klausul insiden, atau klausul data mutasi dianggap belum lengkap.
22. Baris ke bank non-peserta, BPR tanpa kerja sama, atau bank dengan kepesertaan belum diketahui tidak pernah dipilihkan `BIFAST`/`BIFAST_BULK`.
23. Batas efektif mengikuti nilai terkecil dari BI, bank, dan kontrak. Nominal Rp1.000.000.001 tidak pernah dipilihkan `SKN`. Nominal tepat Rp100.000.000 tidak dipilihkan `RTGS` otomatis. Sembilan belas baris tidak dipilihkan `BIFAST_BULK`.
24. Mengubah jam layanan untuk satu tanggal mengubah peringatan cut-off hanya pada tanggal itu.
25. Permintaan yang gagal pukul 23.59 dan dicoba lagi pukul 00.01 pada zona waktu penyedia tidak dikirim ulang; statusnya `PENDING` dan inquiry berjalan. Hal yang sama berlaku bila umur kunci penyedia sudah habis atau zona waktunya belum diketahui.
26. Transfer `PENDING` mendekati batas hari inquiry memicu eskalasi, dan setelah lewat batas tidak menjadi `FAILED` tanpa bukti.
27. Adapter `TOKEN_STATIS` tanpa `inquiry_status` ditolak untuk `PRODUKSI`. Callback token statis berstatus sukses tidak mengubah transfer bila inquiry berkata lain atau gagal. ID peristiwa yang sama hanya diproses sekali.
28. Laporan `REVERSED` atas transfer `SUCCESS` membuka exception. Dengan bukti mutasi, status menjadi `RETURNED`, satu jurnal balik terbentuk, dan Utang Gaji terbuka. Callback `REVERSED` kedua tidak membuat jurnal balik kedua. `SUCCESS → PENDING` dan `SUCCESS → FAILED` ditolak.
29. Inquiry yang mengembalikan nama tersamar menghasilkan `TIDAK_DAPAT_DINILAI` dan rekening tidak bisa dipakai tanpa approval khusus.
30. Approval khusus memakai surat kuasa tanpa batas waktu/periode memunculkan `PERINGATAN` wajib beralasan dan masuk Pusat Kepatuhan. Transfer di luar rentang kuasa yang tercatat ditolak.
31. Saat adapter dimatikan di tengah batch, hanya baris yang belum `SENT` dan tanpa percobaan yang tidak pasti bisa dipindah. Baris `PENDING` ditolak. Uji balapan dengan worker menghasilkan paling banyak satu pengiriman per baris.
32. Adapter agregator tanpa catatan status izin BI ditolak untuk `PRODUKSI`. Saldo deposit di atas batas mengendap memicu peringatan.
33. Penyaluran e-wallet ke karyawan tanpa cara bayar e-wallet di perjanjian kerja memunculkan `PERINGATAN` beralasan; tanpa persetujuan tertulis aktif tetap ditolak. Tidak ada konfigurasi yang membebankan biaya transfer ke gaji karyawan.
34. Insiden yang dicatat menampilkan dua tenggat 3×24 jam yang dihitung terpisah (kontrak bank dan pelindungan data).
35. Tanpa entri `register_dpia` yang disetujui, `GO_LIVE_BANK` dan pembuatan batch produksi ditolak; transfer `SENT`/`PENDING` tetap bisa ditelusuri. Tidak ada tabel DPIA milik fase 3.
36. Setiap penolakan keras yang diuji membawa dasar format, keamanan, atau `KEBIJAKAN_PLATFORM`. Aturan `PERLU_CEK` yang disetel sebagai penolak ditolak CI. Memilih metode di atas angka BI yang `PERLU_CEK` hanya memunculkan `PERINGATAN`; melampaui batas profil adapter `TERVERIFIKASI` ditolak.
37. Batch, kenaikan limit, go-live, dan approval khusus muncul sebagai `pengajuan` F14. Skema fase 3 tidak memuat tabel persetujuan sendiri.
38. Approval khusus oleh maker, pengaju, atau pemilik rekening ditolak, juga bila jalannya lewat delegasi, eskalasi, atau kursi kosong. Bila tidak ada penyetuju yang memenuhi syarat, pengajuan tertahan dan tidak lolos otomatis.
39. CI gagal bila ada kode aturan di dokumen ini yang tidak ada di registri F10.
40. Setiap tabel fase 3 terpetakan ke tepat satu kelas retensi, dan audit atas `percobaan_kirim` tidak bisa kedaluwarsa lebih dulu daripada barisnya.
41. Setiap fitur B16 ditolak bagi orang dengan peran kustom apa pun, penugasan langsung, Admin HRD, sesi support, atau Super Admin tanpa `fitur_kursi`, lewat UI, RPC langsung, dan RLS. Memalsukan kursi aktif dari klien, kanal kiosk, dan `PROXY` ditolak.
42. Reshuffle pada tanggal X di zona entitas langsung memindahkan `SALUR.SETUJUI_BATCH` ke pengganti dan mencabutnya dari pemangku lama tanpa login ulang.
43. Orang yang rangkap kursi maker dan checker tidak bisa menyetujui batch buatannya dengan mengganti kursi aktif atau setelah mutasi, dan dua persetujuan dari orang yang sama lewat dua kursi dihitung satu.
44. Kursi kedua ditolak memegang fitur `EKSKLUSIF` pada cakupan sama (juga lewat SQL langsung) atau bertumpuk (RPC). Kursi dengan pasangan terlarang B16.2 ditolak.
45. Kursi kosong: fitur hanya bisa dipakai `CADANGAN`-nya, dan cadangan mati otomatis saat utama efektif lagi. PLT tidak mendapat `SALUR.SETUJUI_BATCH`, `SALUR.APPROVAL_KHUSUS`, `BANK.LIMIT_SETUJUI`, dan `BANK.GO_LIVE_SETUJUI`. Mematikan Tingkat 1 atau 2 mematikan fitur B16, kecuali penyelesaian batch berjalan (B1.2).
46. Eskalasi, delegasi bebas, atau lompat kursi ke kursi tanpa `fitur_wajib` ditolak; pengajuan tertahan dengan peringatan dan tidak pernah disetujui otomatis.
47. Pemegang utama yang menjadi maker: cadangan aktif untuk batch itu saja. Utama dan cadangan sama-sama berkonflik: batch tertahan. Akun utama `TERKUNCI` tidak menyalakan cadangan.
48. `GO_LIVE_BANK` ditolak bila satu fitur kritis tanpa cadangan atau fitur **2** hanya punya satu orang efektif, termasuk bila dua kursinya dipangku orang yang sama. Kursi `KUOTA` berpemangku dua ditolak memegang fitur `EKSKLUSIF`.
49. Penyiapan batch 50.000 baris berhenti di potongan berikutnya setelah hak pemrakarsa berakhir. CI gagal bila dokumen atau kode memakai kode fitur di luar F7.10.

---

## 7. Ketergantungan

| Ketergantungan | Status | Dampak |
|---|---|---|
| Fondasi (PRD Fase 0 v0.9 atau lebih baru) | Draf | Entitlement, fitur khusus jabatan F15 dan registri F7.10, F14.11, masking, audit bersegel, dan rule set wajib ada |
| Kalkulator Gaji (Fase 2 v0.5 atau lebih baru) | Draf | Run `DIKUNCI` adalah satu-satunya sumber nominal |
| Kepatuhan dan Penyaluran (Fase 2 v0.5 atau lebih baru) | Draf | Status transfer, rekonsiliasi, pengecualian, jurnal, dan kanal `BANK_FILE`/`CASH`/`MANUAL_TRANSFER` wajib ada lebih dulu |
| PKS per bank/penyedia | Tanggung jawab tenant | Tanpa PKS, rekening sumber hanya bisa di mode `SANDBOX` |
| Registrasi mitra SNAP dan sertifikasi/uji kepatuhan SNAP per bank | `PERLU_CEK` | Model kontrak sudah diputuskan (pertanyaan terbuka 1): tenant mendaftar sebagai mitra. SNAP dikelola ASPI; bank yang mengajukan verifikasi. Jalur pengguna untuk kepentingan sendiri dan cakupan surat verifikasi pengembang belum terjawab (B10.1) |
| Dokumentasi API dan sandbox resmi per bank/penyedia | Belum dibaca rinci | Setiap adapter dimulai dengan profil `PERLU_CEK` |
| Secret manager/KMS | Belum dipilih (keputusan pemilik) | Wajib sebelum kredensial produksi pertama |
| Opini hukum e-wallet | Belum ada | Fitur `EWALLET` tetap terkunci |
| **Opini hukum perizinan pembayaran** (PBI 10/2025: Pasal 10 dan 37 tentang PJP; Pasal 1 angka 9, 62, 65–70 tentang Penyelenggara Penunjang; tenggat daftar 31 Maret 2029) | Belum ada | **Gerbang keras:** go-live fase 3 tertutup di semua tenant (B10.5). Model X7 tidak tampak sebagai PJP menurut bunyi pasal, tetapi itu inferensi |
| Batang tubuh PADG 32/2025, Petunjuk Teknis, lampiran PADG 3/2026, dan jawaban tertulis BI | Belum dibaca / belum ditanya | Bahan opini hukum; nilai BI-FAST bulk yang kosong |
| Register izin BI per badan hukum agregator | Belum dicek manusia | Adapter agregator hanya `SANDBOX` (B11.5) |
| Opini hukum lokasi data dan DPIA (hosting diputuskan: N12 fase 0) | Menunggu opini hukum | Produksi tertutup (B15.7) |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Transfer ganda karena timeout atau retry | Jaminan di aplikasi (B5.3), larangan kirim ulang lintas hari (B5.4), tanpa retry otomatis untuk `PENDING` (B5.5), kode tak dikenal → `PENDING` (B2.4), uji kacau BN1 |
| Penipuan lewat penggantian rekening karyawan | Account inquiry + pencocokan nama (B3), approval orang kedua, masa tunggu, notifikasi ke karyawan (B3.4), tujuan terkunci (B8.3) |
| Orang dalam tenant mengalihkan dana | Maker-checker dua lapis (B7), limit per batch/hari (B8), approval khusus untuk pengecualian (B8.4), audit bersegel (B15.2) |
| Penyedia aplikasi atau stafnya menggerakkan uang klien | Larangan X7 diterapkan teknis (B15.3), kredensial hanya di KMS tanpa akses baca (B9), lapis approval bank tetap di tangan tenant (B7.3) |
| Kebocoran kredensial bank | Secret manager/KMS, kunci privat tidak bisa diunduh, rotasi dan pencabutan (B9), pemindaian rahasia BN7 |
| Callback palsu menandai transfer sukses | Verifikasi per skema + anti-replay (B6.1), inquiry wajib untuk token statis (B6.4), jurnal hanya dari rekonsiliasi (B13.4) |
| Spesifikasi bank berubah atau berbeda dari asumsi | Profil adapter berversi `PERLU_CEK`, hanya sandbox sampai terverifikasi (B2.3, B10.3) |
| Angka batas BI-FAST/SKN/RTGS berubah | Rule set berversi, tanpa hardcode (B4.2) |
| Gangguan bank atau agregator di hari gajian | Pemutus sirkuit (B14.4), alarm cut-off (B4.4), rencana hari gajian (B14.5), facilitator dan batas saldo mengendap (B11), alur default/`BANK_FILE`/`MANUAL_TRANSFER` tetap tersedia sebagai cadangan |
| E-wallet dinilai tidak sah sebagai pembayaran upah | Default Off, wajib opini hukum, dan persetujuan tertulis; peringatan bila cara bayar tidak ada di perjanjian kerja; tidak pernah wajib (B12) |
| Aplikasi dianggap PJP atau Penyelenggara Penunjang. BI dapat berkoordinasi dengan pihak berwenang atas penyelenggaraan yang diduga tanpa izin (PBI 10/2025 Pasal 169) | Larangan teknis X7 (B15.3), opini hukum sebelum go-live (B10.5), penilaian ulang bila model berubah |
| Transfer sukses dikembalikan kemudian | `SUCCESS → RETURNED` + jurnal balik + exception (B6.2) |
| Kunci idempotensi penyedia sudah kedaluwarsa | `umur_idempotensi` per adapter, larangan lintas hari, `PENDING` + inquiry (B5.4) |
| Pembobolan lewat BI-FAST (kasus sampai Maret 2025, `SEKUNDER_KONSISTEN`) | Maker-checker dua lapis (B7), limit dan tujuan terkunci (B8) |
| Bank menolak karena posisi tenant di SNAP tidak jelas | Jawaban tertulis sebelum pengembangan adapter (B10.1), jalur `BANK_FILE` tetap ada |

---

## 9. Pertanyaan terbuka

1. ~~Model kontrak SNAP~~ **Diputuskan (28 November 2026):** tenant adalah pihak dalam kontrak SNAP/H2H dengan bank dan mendaftar sebagai mitra. Penyedia aplikasi hanya penyedia teknis dan tidak pernah memulai transaksi atas nama tenant (larangan X7). Kredensial tetap per tenant di secret manager/KMS (B9).
2. Bank dan agregator mana yang dibangun lebih dulu sebagai adapter pertama (usulan riset 09: bank BCA lalu BRI; agregator Midtrans Payouts skema facilitator, cadangan Xendit)? Syarat usulan itu: tenant pilot, jawaban tertulis bank, dan konfirmasi Midtrans atas merchant baru, validasi rekening, serta facilitator. Ini hanya urutan pembangunan; tidak ada bank yang diistimewakan. **Menunggu keputusan pemilik.**
3. Ambang default: kedaluwarsa validasi rekening (usulan 180 hari), nilai lantai `MASA_TUNGGU_REKENING_MIN` (usulan 3 hari kerja, keputusan pemilik), dan skor kemiripan nama.
4. ~~Posisi `BANK_FILE`~~ **Diselaraskan (28 November 2026):** `BANK_FILE` adalah modul tersendiri `PENYALURAN_FILE_BANK` di fase 2, yang diaktifkan terpisah per tenant (PRD Fase 2 Kepatuhan dan Penyaluran). Modul `INTEGRASI_BANK` di fase 3 hanya mencakup kanal otomatis (`BANK_API`, `AGGREGATOR`, `EWALLET`). Keduanya sejalan dengan keputusan pemilik 2: bank diaktifkan tersendiri, dan default tetap rekap HR → transfer manual Finance.
5. Secret manager/KMS mana yang dipakai, dan apakah tenant besar boleh membawa kunci sendiri (BYOK)?
6. Model harga modul? Batas yang sudah diputuskan: penyedia aplikasi tidak memungut biaya per transfer (B15.3). Biaya tidak dipotong dari gaji karyawan sebelum ada opini hukum. Sisanya menunggu pemilik.
7. Siapa yang menyiapkan opini hukum e-wallet dan opini hukum perizinan pembayaran (B10.5): penyedia aplikasi untuk semua tenant, atau masing-masing tenant?
8. Apakah satu surat verifikasi pengembang SNAP berlaku lintas tenant, dan bagaimana prosedurnya setelah SNAP dikelola ASPI? Ditanyakan ke ASPI dan bank.
9. Apakah tenant yang membayar gaji sendiri termasuk Konsumen atau Pengguna Layanan? Ditanyakan tertulis ke bank dan ASPI.
10. Nilai minimum dan jumlah baris BI-FAST bulk, serta nilai tepat Rp100 juta pada BI-RTGS. Ditutup dengan lampiran PADG 3/2026 dan kontrak bank.
11. **Usulan, menunggu keputusan pemilik:** larangan satu kursi memegang pasangan fitur di B16.2, isi paket B16.1, serta butir **[P]** (delegasi bebas ditolak, cadangan aktif segera, PLH hanya saat definitif tidak efektif) yang dipakai sebagai default menurut PRD Fase 0 §9 butir 15.

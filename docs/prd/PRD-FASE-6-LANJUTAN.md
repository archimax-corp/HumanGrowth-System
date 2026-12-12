# PRD Fase 6: Integrasi Lanjutan Pihak Ketiga

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.6 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Perubahan v0.6:** menerapkan [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #2, #3, #5, #8, #13, #15, #16, dan Tambahan: L8 ditulis ulang dengan kode F7.10, `fitur_wajib` F14.11 (L2.5), cadangan, subcakupan, zona cakupan dan job panjang, hak lewat peran dihapus dari persona dan teks, kriteria 42, 45, dan 46 diubah dan 47–50 ditambah. Tafsir kenaikan F14 tanpa fitur dihapus.
**Perubahan v0.5:** menerapkan [keputusan fitur jabatan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md) bagian A (F15): L8 fitur khusus jabatan, kanal WhatsApp hanya `UMUM_KARYAWAN` (L5.2), maker-checker per orang (L2.5), dan kriteria 42–46.
**Perubahan v0.4:** menerapkan [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #11 (gerbang DPIA satu aturan fase 0, L7.1), #15 (jenis pengajuan F14 untuk PJAP, L2.5), #23 (`POTONGAN_UPAH_MAKS` menjadi `POTONGAN_MAKS_50`, registri kode F10, L7.8), #25 (kelas retensi, §4), dan #27 (urutan pembangunan dan tahap awal WhatsApp kembali menjadi **usulan** di §9; L5.6 dan kriteria 13 disamakan). Kriteria penerimaan 37–41 ditambah.
**Perubahan v0.3:** mengikuti [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md), riset 09 §7–§11, dan riset 07 §3 dan §6. Urutan pembangunan PJAP → TTE → WhatsApp → e-KYC (§1). **EWA tidak dibangun** sampai ada opini hukum; rancangan L6 disimpan dan ditandai. PJAP: PER-5/PJ/2025, keputusan penunjukan era Coretax, masa 6 tahun, bukti pemberitahuan ke DJP (L2). e-KYC: larangan biaya ke karyawan, larangan memberi data ke pihak ketiga, bukti PKS mitra (L3). TTE dan meterai per jenis dokumen, tenggat pencatatan PKWT (L4). WhatsApp: BSUID, harga per pesan, opt-in per kategori, penyamaran pesan masuk, batas per portofolio, Local Storage Indonesia (L5). PP 33/2026 (L7). Kriteria penerimaan 19–36 ditambah.
**Perubahan v0.2:** diselaraskan dengan [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md) untuk audit 1, 3, 7, 20, 22, 24, 25, dan 29: kredensial mitra hanya berupa referensi ke secret manager/KMS dan kata sandi Coretax tidak pernah disimpan (L1.3), status bupot memakai P7.6 PRD Fase 2 dengan substatus kanal di `status_kiriman` dan tabel `pengiriman_bupot` dihapus (L2), kanal manual bernama `UNDUH_MANUAL`, batas EWA membaca `absensi_harian` final lewat RPC khusus (L6.4), kode modul diselaraskan dengan katalog Tingkat 1, `metode_tanda_tangan` diganti atribut fondasi `dikonfirmasi_via` dan `asal_data` (L4.6), pertanyaan terbuka platform menjadi PJAP ditutup, dan rujukan basi diperbarui.
**Dasar:** [PRD Fase 0](PRD-FASE-0-FONDASI.md) (akun opsional F6, katalog fitur dan kanal `WHATSAPP` F7.1, toggle 3 tingkat F7, kiosk dan proxy F11, siklus data dan hak subjek data F13, larangan X1–X7 bagian 10, poin ToS bagian 11), [PRD Fase 2: Kalkulator Gaji](PRD-FASE-2-KALKULATOR-GAJI.md), [PRD Fase 2: Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md) (generator XML Coretax P7, status bupot P7.6, antarmuka kanal kirim P9, tabel `dokumen_instansi`, `kiriman`, dan `status_kiriman`), [PRD Fase 1: HRIS Inti](PRD-FASE-1-HRIS-INTI.md) (`absensi_harian` H7.7), riset bagian 3.4, 6, 8, dan 10 keputusan 1 dan 4, [04-regulasi-pemerintah.md](../riset/04-regulasi-pemerintah.md), [05-bank-payroll-dan-payroll-manual.md](../riset/05-bank-payroll-dan-payroll-manual.md), [07](../riset/07-pajak-bpjs-pdp.md) §3 dan §6, [08](../riset/08-verifikasi-teknis.md) §2.6 dan §2.10, [09](../riset/09-bank-dan-mitra.md) §7–§11.

> **Peringatan hukum:** fase ini paling bergantung pada aturan dan kontrak pihak ketiga. Semua rujukan regulasi di dokumen ini berstatus `PERLU_CEK` kecuali ditandai lain. Nomor pasal dari sumber sekunder atau cuplikan ditulis dengan `tingkat_bukti`-nya dan tidak bisa menaikkan status rule set sebelum manusia mencocokkannya dengan naskah resmi (F10.4). Modul EWA (L6) **tidak dibangun** sebelum ada opini hukum tertulis. Dokumen ini bukan nasihat hukum.

---

## 1. Tujuan

**Usulan** urutan pembangunan (belum diputuskan pemilik, §9 butir 1): PJAP (L2) → TTE (L4) → WhatsApp (L5) → e-KYC (L3). EWA (L6) tidak dibangun sampai ada opini hukum. Nomor kode tidak mengikuti urutan.

1. **Pengiriman bukti potong otomatis** ke Coretax lewat mitra PJAP, tanpa menghapus jalur ekspor XML manual dari fase 2.
2. **Verifikasi identitas** (NIK dan data kependudukan) lewat mitra e-KYC yang punya PKS dengan Dukcapil, saat onboarding dan impor massal.
3. **Tanda tangan elektronik tersertifikasi** (TTE) lewat PSrE berinduk Komdigi untuk dokumen ketenagakerjaan, dengan segel waktu dan verifikasi dokumen.
4. **ESS lewat WhatsApp** untuk karyawan kelas C (tanpa akun), memakai WhatsApp Business Platform resmi.
5. **Akses gaji yang sudah diperoleh (EWA)** lewat mitra berizin, **tidak dibangun** sampai ada opini hukum dan keputusan pemilik. Rancangannya disimpan di L6.

Prinsip yang berlaku untuk semua butir:
- **Modul terpisah per tenant.** Setiap integrasi adalah modul Tingkat 1 (F7.2) yang diaktifkan Super Admin sesuai paket, lalu dikonfigurasi pemegang fitur kursi L8. Tenant tanpa modul tetap memakai jalur fase sebelumnya (keputusan pemilik: kiosk dan proxy dulu, XML dulu).
- **Selalu ada jalur cadangan non-integrasi.** Kegagalan mitra tidak boleh menghentikan payroll, onboarding, atau penandatanganan.
- **Mitra adalah pemroses data tambahan.** Data yang dikirim ke mitra dibatasi seperlunya, tercatat, dan diatur dalam perjanjian.

**Di luar lingkup:** menjadi PJAP sendiri (tidak di rilis awal; PJAP adalah mitra pihak ketiga, larangan X7), integrasi langsung ke Dukcapil tanpa mitra, menjadi PSrE, SMS sebagai kanal ESS penuh (hanya OTP cadangan), pembangunan EWA sebelum opini hukum (L6), pinjaman karyawan berbunga, integrasi bank otomatis (fase 3), dan chatbot AI bebas di WhatsApp.

---

## 2. Persona

Nama persona menggambarkan **kursi** pemegang fitur di L8, bukan peran RBAC.

| Persona | Kelas | Akun | Kebutuhan utama di fase 6 |
|---|---|---|---|
| Super Admin Platform | (operator SaaS) | Wajib + MFA | Mendaftarkan mitra, mengaktifkan modul per tenant, memantau kesehatan integrasi. Tidak pernah memegang atau membaca kredensial tenant |
| Admin HRD | A | Wajib + MFA | Mengatur toggle fitur per kanal dan mengusulkan hibah fitur kursi. Memilih mitra dan mengisi kredensial hanya bila kursinya memegang `INTEGRASI.KONFIGURASI` atau `INTEGRASI.KREDENSIAL` |
| Kursi pemegang `INSTANSI.BUPOT`, `EKYC.MINTA`, atau `TTE.KIRIM` | A/B | Wajib (MFA menurut F7.10) | Menyusun kiriman bupot PJAP, memantau status, menangani galat; meminta verifikasi NIK; mengirim dokumen untuk ditandatangani. Masing-masing hanya menurut fiturnya |
| Kursi pemegang `TTE.TANDA_TANGAN_ENTITAS` (direksi/pejabat) | A/B | Ya | Menandatangani kontrak, surat PHK, dan Berita Acara dengan TTE |
| Manajer/atasan | B | Ya | Menandatangani Berita Acara sebagai pihak lama/baru, menyetujui cuti yang diajukan karyawan lewat WhatsApp (persetujuan di aplikasi, bukan di chat) |
| Staf kantor | B | Opsional | Menandatangani kontrak dengan TTE |
| Frontline/harian | C | Tidak | Memakai WhatsApp untuk cek slip, saldo cuti, ajukan cuti, status BPJS, konfirmasi Berita Acara; tanda tangan basah atau kiosk bila tidak memakai TTE |
| Finance | B | Opsional | Memantau biaya integrasi. Rekonsiliasi EWA hanya bila L6 dibuka |
| Mitra (PJAP, e-KYC, PSrE, BSP WhatsApp) | (sistem) | Kredensial API | Menerima permintaan, mengirim callback bertanda tangan |

---

## 3. Kebutuhan fungsional

### L1. Kerangka integrasi pihak ketiga (dipakai L2–L6)
- **L1.1 Registri mitra (global, dikelola platform):** `kode_mitra`, jenis (`PJAP`/`EKYC`/`PSRE`/`WA_BSP`/`EWA`), nama badan hukum, nomor izin atau penetapan beserta tanggal berlaku, status (`AKTIF`/`DITANGGUHKAN`/`DIHENTIKAN`), dokumen PKS dan DPA, wilayah penyimpanan data, dan SLA. Syarat tambahan per jenis:
  - `PJAP`: nomor dan tanggal keputusan penunjukan **era Coretax**, masa penunjukan (riset 09: 6 tahun, `SEKUNDER_TUNGGAL`), lokasi infrastruktur, dan bukti pemberitahuan kerja sama ke DJP (L2.3).
  - `EKYC`: salinan PKS Dukcapil yang mengizinkan verifikasi **untuk pelanggan mitra** (L3.1).
  - `PSRE`: status berinduk Komdigi dengan tanggal cek oleh manusia. Laman Komdigi hanya terbaca sebagai cuplikan (riset 09 §9), jadi daftar nama tidak disalin ke registri.
  - `EWA`: pendaftaran PSE, keanggotaan asosiasi, atau ISO 27001 **bukan izin jasa keuangan** dan tidak diterima sebagai isi kolom izin.

  Mitra yang syarat jenisnya belum lengkap berstatus `DITANGGUHKAN` dan tidak bisa dipilih tenant. Nama dari artikel penyedia tidak dimasukkan ke registri.
- **L1.2 Modul per tenant:** `INTEGRASI_PJAP`, `INTEGRASI_EKYC`, `INTEGRASI_TTE`, `KANAL_WHATSAPP`, `EWA`. Masing-masing adalah entitlement Tingkat 1. Kode `EWA` tetap ada di katalog tetapi **terkunci tidak tersedia** (L6). Setelah aktif, pemegang `INTEGRASI.KONFIGURASI` memilih satu mitra per jenis per entitas (boleh berbeda antarentitas), dengan tanggal berlaku maju (F2.5).
- **L1.3 Kredensial:** mengikuti B9 PRD Fase 3.
  - Kunci API, client secret, sertifikat, dan token mitra **hanya** disimpan di secret manager/KMS. Database (`kredensial_integrasi`) hanya menyimpan referensi rahasia, sidik jari, tanggal kedaluwarsa, dan status.
  - Rahasia tidak pernah tampil ulang setelah disimpan, tidak ditulis ke log, audit, atau pesan galat, bisa dirotasi tanpa downtime, dan setiap pemakaian tercatat.
  - Kata sandi Coretax dan kata sandi portal instansi lain **tidak pernah** diminta, disimpan, atau diketik oleh aplikasi (P13.4 PRD Fase 2).
  - Mitra yang tidak punya mekanisme otorisasi selain kata sandi (misalnya hanya menerima kata sandi Coretax tenant) **tidak boleh** dipilih. Registri mitra (L1.1) mencatat mekanisme otorisasi yang didukung (`PERLU_CEK` per mitra).
- **L1.4 Adapter per mitra:** antarmuka internal seragam per jenis (misalnya `kirim_bupot`, `cek_status`, `verifikasi_nik`, `minta_tanda_tangan`). Mengganti mitra tidak mengubah skema atau UI.
- **L1.5 Antrean keluar (outbox):** setiap permintaan ke mitra ditulis dulu ke tabel outbox di transaksi yang sama dengan perubahan bisnisnya, lalu dikirim worker. Setiap permintaan membawa `idempotency_key`. Retry memakai backoff eksponensial dengan batas, lalu masuk antrean galat manual.
- **L1.6 Callback masuk:** wajib bertanda tangan (HMAC atau sertifikat) dan diverifikasi. Callback ganda diabaikan secara idempoten. Callback yang gagal verifikasi ditolak dan dicatat.
- **L1.7 Pemutus sirkuit:** bila tingkat galat mitra melewati ambang, pengiriman baru ditahan, pemegang `INTEGRASI.KONFIGURASI` diberi tahu, dan UI menawarkan jalur cadangan modul tersebut.
- **L1.8 Log integrasi:** setiap panggilan mencatat mitra, operasi, objek, aktor, waktu, kode status, durasi, dan hash muatan. Isi muatan yang mengandung data spesifik tidak disimpan plaintext (F9.1).
- **L1.9 Biaya:** setiap operasi berbayar (per NIK, per tanda tangan, per **pesan** WhatsApp, per bupot bila ada) dicatat ke `pemakaian_integrasi` dengan tarif versi kontrak. Pemegang `INTEGRASI.KONFIGURASI` menetapkan **batas biaya bulanan** per modul (`WHATSAPP.KELOLA` untuk WhatsApp). Mendekati batas memicu peringatan; melewati batas menahan operasi non-wajib. Tarif disimpan berversi dengan tanggal berlaku dan `tingkat_bukti`. Tarif Dukcapil (PP 10/2023: Rp1.000 per NIK, Rp3.000 per wajah, `SEKUNDER_KONSISTEN`) bukan harga mitra dan tidak dipakai sebagai perkiraan biaya mitra.
- **L1.10 Peta Fitur (F7.7)** menampilkan status modul integrasi dan alasan bila fitur tidak aktif (misalnya "Mitra e-KYC belum dipilih untuk entitas ini").

### L2. PJAP Coretax (kanal kirim otomatis bukti potong)
- **L2.1 Dasar:** PER-5/PJ/2025 tentang PJAP, berlaku 2 Mei 2025, mencabut PER-11/PJ/2019 s.t.d.d. PER-10/PJ/2020 (`SEKUNDER_KONSISTEN`; naskah resmi belum dibaca, `PERLU_CEK`). Lima layanan wajib menurut riset 09 §7: validasi status wajib pajak, **bukti potong elektronik**, e-Faktur, kode billing, dan penyaluran SPT (`SEKUNDER_KONSISTEN`). Aplikasi penunjang butuh persetujuan DJP. API langsung wajib pajak–Coretax tanpa pihak ketiga belum tersedia (`SEKUNDER_TUNGGAL`), jadi jalur otomatis hanya lewat mitra PJAP. Apakah aplikasi ini termasuk aplikasi penunjang: ditanyakan ke mitra PJAP dan DJP.
- **L2.2 Kanal kirim baru:** fase 2 menghasilkan berkas atau muatan bupot (BPMP, BPA1, BP21, BP26, menurut PER-11/PJ/2025 jo. PER-12/PJ/2026) lewat antarmuka kanal kirim (P9.2 PRD Fase 2). Fase 6 menambah implementasi kanal `PJAP` di samping `UNDUH_MANUAL` (P9.3). Mesin hitung, validasi sebelum ekspor, dan pemecahan batch **tidak berubah**. Muatan ke PJAP dibangun dari data bupot yang sama persis dengan XML (larangan X1, X3). BPMP tidak punya unduhan PDF (P7 PRD Fase 2), jadi kanal `PJAP` tidak menunggu atau menjanjikan PDF BPMP. NPWP sementara `999…` tidak boleh dipakai untuk BPA1; validasi P7.3 berlaku sama di kanal ini.
- **L2.3 Pemilihan mitra PJAP:** daftar mitra memuat nomor keputusan penunjukan **era Coretax** dan masa berlakunya (6 tahun), jenis layanan yang didukung (bupot PPh 21/26, validasi status wajib pajak, dan layanan lain), format yang diterima (XML resmi atau API mitra), SLA, tarif, dan lokasi data. Tenant memilih per entitas (per NPWP pemotong). Mitra yang hanya bisa bekerja dengan kata sandi Coretax tenant tidak masuk daftar pilihan (L1.3). Gerbang pemilihan, dengan bukti unggahan:
  - keputusan penunjukan sesudah PER-5/PJ/2025. Penunjukan lama hanya sampai masa/tahun pajak 2024 dan penyesuaian layanan paling lambat 31 Desember 2025 (`SEKUNDER_TUNGGAL`);
  - **bukti PJAP sudah memberitahukan kerja sama integrasi ini ke DJP**. Menurut salinan teks, PJAP wajib memberitahukan, mengawasi, dan bertanggung jawab atas pihak yang diajak kerja sama (`SEKUNDER_TUNGGAL`);
  - daftar resmi DJP 2026 `TIDAK_DITEMUKAN`, sehingga status dicek manusia di laman DJP dan tanggal ceknya dicatat.

  Sistem mengingatkan H-180 sebelum penunjukan berakhir (usulan) dan menutup kiriman baru sesudah berakhir; `UNDUH_MANUAL` tetap terbuka.
- **L2.4 Otorisasi tenant:** pemotong (entitas tenant) memberi otorisasi ke PJAP sesuai mekanisme Coretax dan mitra (`TIDAK_DITEMUKAN`, tetap `PERLU_CEK`). L2 tidak go-live sebelum mekanisme otorisasi **tanpa kata sandi** terbukti. Aplikasi hanya menyimpan bukti otorisasi dan masa berlakunya, lalu mengingatkan H-30 sebelum kedaluwarsa.
- **L2.5 Alur kirim:** pemegang `INSTANSI.BUPOT` memilih masa pajak dan batch → validasi fase 2 harus lulus → pengajuan F14 jenis `KIRIM_BUPOT_PJAP` disetujui pemegang `INSTANSI.SETUJUI_KIRIM_BUPOT` pada kursi aktif (`fitur_wajib` F14.11) yang, dihitung **per orang**, bukan penyusun batch dan bukan pengaju → outbox → PJAP → status per bupot.
  Rute default didaftarkan ke F14.2 dan jejaknya di `langkah_persetujuan`; fase 6 tidak membuat mesin atau tabel persetujuan sendiri. Delegasi, eskalasi, dan kursi kosong mengikuti F14.11: hanya ke pemegang sah lain atau `CADANGAN`; selain itu batch tertahan dan pemegang `INSTANSI.BUPOT` ditawari `UNDUH_MANUAL` menurut aturan fase 2. Jenis lain yang didaftarkan: `AKTIVASI_INTEGRASI` (aktivasi modul per entitas; `fitur_wajib` `INTEGRASI.AKTIVASI_SETUJUI`, bukan pengaju). Aturan `approval_khusus` di fase 2 dan 3 (bukan maker, bukan pengaju, bukan pemilik rekening) tidak diduplikasi di sini.
- **L2.6 Status per bupot:** memakai status P7.6 PRD Fase 2 tanpa tambahan nilai: `DRAFT → DIEKSPOR → DIUNGGAH → FINAL | ERROR`. Status itu disimpan di `dokumen_instansi` dan sama untuk semua kanal, sehingga laporan tidak perlu tahu kanalnya. Kemajuan khusus kanal `PJAP` dicatat sebagai **substatus kanal** di `status_kiriman` (append-only) dan dipetakan ke status bupot:

  | Substatus kanal `PJAP` (`status_kiriman`) | Status bupot (P7.6) |
  |---|---|
  | `SIAP_KIRIM` (lulus validasi, menunggu konfirmasi maker-checker) | `DRAFT` |
  | `DIKIRIM_PJAP` (muatan diserahkan ke outbox atau mitra) | `DIEKSPOR` |
  | `DITERIMA_PJAP`, `DIPROSES_CORETAX` | `DIUNGGAH` |
  | `SELESAI` (nomor bupot diterima) | `FINAL` |
  | `DITOLAK` (galat data dari Coretax atau PJAP) | `ERROR` |
  | `GALAT_TEKNIS` (time out, mitra sibuk) | Tidak berubah. Ditangani lewat retry (L1.5) |

  Nomor bupot, waktu, dan pesan dari Coretax/PJAP disimpan. Syarat bukti P7.6 tetap berlaku: `FINAL` wajib nomor bupot, dan `ERROR` wajib pesan galat.
- **L2.7 Penanganan galat:**
  - Galat **data** (misalnya NIK tidak ditemukan, NPWP sementara, kombinasi NIK–NPWP tidak cocok) dipetakan ke pesan bahasa manusia dengan langkah perbaikan dan tautan ke data karyawan. Perbaikan membuat versi bupot baru, bukan menimpa.
  - Galat **teknis** (time out, PJAP sibuk) di-retry otomatis sesuai L1.5. Status `DIKIRIM_PJAP` yang tidak berubah dalam ambang waktu diperiksa ulang lewat `cek_status`, tidak dikirim ulang.
  - Bupot berstatus `FINAL` tidak bisa dikirim ulang. Pembetulan memakai alur pembetulan bupot yang disediakan Coretax/PJAP (`PERLU_CEK`) dan tercatat sebagai koreksi. Pembetulan boleh selama DJP belum memeriksa secara terbuka (`SEKUNDER_KONSISTEN`, riset 07 §3).
- **L2.8 Fallback:** kapan saja pemegang `INSTANSI.BUPOT` bisa memindahkan batch yang substatusnya belum `DITERIMA_PJAP` ke kanal `UNDUH_MANUAL`. Satu bupot hanya boleh aktif di satu `kiriman`; perpindahan kanal menutup kiriman lama dan membuka kiriman baru, dan keduanya tercatat. Pemutus sirkuit (L1.7) menawarkan fallback otomatis menjelang tenggat (kalender Pusat Kepatuhan).
- **L2.9 Rekonsiliasi:** laporan selisih antara bupot di aplikasi dan bupot berstatus `FINAL` di Coretax menurut PJAP, per masa pajak per entitas.

### L3. e-KYC Dukcapil (verifikasi NIK lewat mitra)
- **L3.1 Dasar:** akses data kependudukan lewat PKS dengan Dukcapil (Permendagri 102/2019 jo. 17/2023; tarif menurut PP 10/2023, riset mencatat Rp1.000 per NIK dan Rp3.000 per verifikasi wajah). Semua angka dan rujukan `PERLU_CEK`. Platform tidak ber-PKS langsung; verifikasi lewat mitra e-KYC yang punya PKS.
  - Salinan Permendagri 17/2023 **melarang pengguna memberikan Data Kependudukan ke pihak ketiga** dan memakainya di luar PKS (Pasal 7 huruf k, `SEKUNDER_TUNGGAL`). Apakah hasil cocok/tidak termasuk larangan itu belum terjawab, jadi legalitas mitra yang menjual hasil verifikasi **belum pasti**.
  - Gerbang: mitra menunjukkan PKS yang mengizinkan layanan ke pelanggan, atau konfirmasi tertulis Ditjen Dukcapil. Tanpa itu, modul `INTEGRASI_EKYC` tidak bisa diaktifkan.
  - **Istilah:** "Data Balikan" dalam Permendagri adalah data yang **wajib diserahkan pengguna kepada Dukcapil**. Respons mitra ke aplikasi disebut **respons mitra**. Dokumen ini tidak memakai "data balikan" untuk respons mitra. Alur Data Balikan mitra dinilai di DPIA (L7.1).
- **L3.2 Mode verifikasi:** `COCOK_DATA` (NIK + nama + tanggal lahir → hasil cocok/tidak per field) sebagai default. `VERIFIKASI_WAJAH` hanya bila diaktifkan tenant dan DPIA biometrik sudah ada (N6 PRD Fase 0).
- **L3.3 Persetujuan subjek data:** sebelum verifikasi, karyawan atau calon karyawan memberi persetujuan yang menyebut tujuan, data yang dikirim, dan nama mitra. **Biaya tidak boleh dibebankan ke karyawan atau calon karyawan** (salinan Permendagri 17/2023 Pasal 38A melarang memungut biaya kepada masyarakat, `SEKUNDER_TUNGGAL`; produk menerapkannya tanpa pengecualian). Opsi itu tidak ada di konfigurasi, dan komponen potongan gaji untuk e-KYC ditolak. Persetujuan diberikan lewat akun, kiosk, WhatsApp (L5), atau formulir cetak yang diunggah HRD. Tanpa persetujuan, verifikasi tidak dikirim. Dasar pemrosesan selain persetujuan (misalnya kewajiban hukum) hanya dipakai bila dikonfirmasi opini hukum (`PERLU_CEK`).
- **L3.4 Minimisasi respons mitra:** yang disimpan hanya hasil per field (`COCOK`/`TIDAK_COCOK`/`TIDAK_DITEMUKAN`), skor kemiripan wajah bila ada, nomor referensi transaksi mitra, waktu, dan versi persetujuan. **Data kependudukan yang dikembalikan mitra** (alamat lengkap, nama ibu, foto, dan sejenisnya) **tidak disimpan**. Adapter membuang field yang tidak diminta sebelum ditulis ke database. NIK di layar dan log hanya menampilkan 2 digit akhir (riset 08 §2.6).
- **L3.5 Titik pakai:**
  - Onboarding: tombol "Verifikasi NIK" di profil `orang_sensitif`.
  - Impor massal (F5.4): opsi verifikasi per batch setelah pratinjau. Biaya diperkirakan dan wajib dikonfirmasi sebelum dikirim. Hasil tidak cocok **tidak** menggagalkan impor (penegakan longgar); baris ditandai dan masuk Pusat Kepatuhan.
  - Sebelum kirim bupot (L2): daftar karyawan dengan NIK belum terverifikasi ditampilkan sebagai peringatan.
- **L3.6 Hasil tidak cocok:** HRD melihat field yang tidak cocok, bukan nilai dari Dukcapil. Perbaikan dilakukan dengan dokumen dari karyawan, lalu verifikasi ulang (berbayar, tercatat). Status verifikasi ditampilkan dengan tanggalnya dan kedaluwarsa sesuai kebijakan tenant.
- **L3.7 Pembatasan:** verifikasi hanya untuk orang yang punya `hubungan_kerja` atau status `CALON` di tenant. Pencarian bebas NIK yang tidak terkait karyawan ditolak. Ada batas jumlah verifikasi per pengguna per hari.

### L4. TTE tersertifikasi lewat PSrE
- **L4.1 Dasar:** UU ITE beserta perubahannya (UU 1/2024), PP 71/2019, dan ketentuan PSrE di bawah Komdigi. Kekuatan pembuktian TTE tersertifikasi, kewajiban e-meterai untuk dokumen tertentu, dan dokumen yang mungkin tetap butuh bentuk tertentu: semuanya `PERLU_CEK` dan butuh opini hukum.
  - UU 1/2024 (`SEKUNDER_TUNGGAL`, salinan teks): Pasal 5 ayat (4) menyatakan ketentuan dokumen elektronik tidak berlaku bila undang-undang lain mengatur lain; Pasal 13A memuat TTE, **segel elektronik**, dan **penanda waktu**. Klaim lain tentang isi Pasal 5 ayat (4) `BERTENTANGAN`.
  - Karena itu **tidak ada daftar tetap** dokumen yang boleh atau dilarang memakai TTE. Setiap jenis dokumen punya aturan di rule set dengan `tingkat_bukti`. Larangan khusus untuk PKWT, slip, SP, atau surat PHK `TIDAK_DITEMUKAN`; aturan tegas yang mengesahkan bentuk elektroniknya di UU 27/2026 juga `TIDAK_DITEMUKAN`.
  - Opini hukum per jenis wajib sebelum TTE menjadi jalur default, terutama perjanjian bersama yang didaftarkan ke PHI. Rilis awal dimulai dari kontrak kerja dan Berita Acara.
- **L4.2 Dokumen yang didukung:** kontrak kerja PKWTT, PKWT dan perpanjangannya, Berita Acara Serah Terima jabatan (F4.4), slip gaji, surat PHK, surat peringatan, dan perjanjian pemagangan. Jenis dokumen dikonfigurasi per tenant dengan urutan penanda tangan.
- **L4.3 Alur:** dokumen dibuat dari template → difinalkan dan di-hash (PDF/A) → dikirim ke PSrE → penanda tangan mendaftar atau masuk ke PSrE (verifikasi identitas oleh PSrE, bukan oleh aplikasi) → tanda tangan berurutan atau paralel → dokumen bertanda tangan dan **segel waktu (timestamp)** dikembalikan → disimpan di storage tenant dengan hash. Storage dicadangkan terpisah, karena backup database tidak memuat objek (riset 08 §2.10).
  **Tenggat PKWT:** segel waktu penanda tangan terakhir pada PKWT memicu tenggat pencatatan **3 hari kerja** (F5.6) di Pusat Kepatuhan, memakai hari kerja entitas. PKWT wajib tertulis dan berbahasa Indonesia; template lain ditandai sebelum dikirim. Bila tanda tangan basah, tenggat dihitung dari tanggal tanda tangan di dokumen.
- **L4.4 Isi dokumen terkunci:** setelah dikirim ke PSrE, isi tidak bisa diubah. Perubahan membatalkan permintaan tanda tangan dan membuat versi dokumen baru. Dokumen memuat tanggal berlaku dan tanggal dibuat (F2.5). Tanggal tanda tangan diambil dari segel waktu, bukan dari input pengguna (larangan X6).
- **L4.5 Verifikasi dokumen:** halaman verifikasi menerima unggahan PDF atau pindaian QR pada dokumen, lalu menampilkan status tanda tangan, penanda tangan, waktu segel, dan kecocokan hash dengan arsip. Halaman publik hanya menampilkan status valid/tidak dan metadata minimum, tanpa isi dokumen.
- **L4.6 Alternatif non-TTE:** tanda tangan basah (cetak, tanda tangan, unggah pindaian dengan hash) dan konfirmasi kiosk dengan QR + PIN (F11.2) tetap tersedia. Jalur tanda tangan tidak memakai enum tersendiri. Setiap penanda tangan dicatat dengan atribut fondasi `dikonfirmasi_via` (kanal F7.1) dan `asal_data` (F7.1):

  | Jalur | `dikonfirmasi_via` | `asal_data` |
  |---|---|---|
  | TTE lewat PSrE | Kanal tempat penanda tangan membuka permintaan (`WEB`, `MOBILE`, atau `WHATSAPP`) | `INTEGRASI` |
  | Tanda tangan basah, pindaian diunggah HRD | `CETAK` | `MANUAL` |
  | Konfirmasi kiosk | `KIOSK` | `MANUAL` |
  | Dicatat HRD atas nama karyawan | `PROXY` | `PROXY` |

  Jalur `PROXY` memberi hak sanggah sesuai F4.9. Tenant memilih jalur default per jenis dokumen dan per kelas karyawan.
- **L4.7 Slip gaji massal:** slip boleh disegel oleh entitas (segel elektronik badan usaha, bila PSrE mendukung, `PERLU_CEK`), bukan ditandatangani per karyawan, agar biaya terkendali. Isi slip identik dengan hasil run yang dikunci (G5.3 PRD Fase 2, larangan X5).
- **L4.8 E-meterai:** nilai awal rule set per jenis dokumen (UU 10/2020 Pasal 3 dan 7, `PRIMER` cuplikan, `PERLU_CEK`):
  - surat perjanjian (kontrak kerja, PKWT, perjanjian pemagangan): **default bermeterai**, tarif Rp10.000;
  - tanda terima pembayaran gaji: **default tanpa meterai**. "Slip gaji" tidak disebut harfiah, sehingga perlakuannya sama dengan tanda terima adalah **inferensi**;
  - jenis lain: tidak ada default, tenant memilih.

  Aplikasi menandai kebutuhan meterai dan memakai distributor resmi lewat mitra. Daftar distributor berubah antar tahun, jadi disimpan berversi dan dicek ulang. Biaya tercatat di L1.9.

### L5. ESS WhatsApp penuh (kelas C)
- **L5.1 Platform:** hanya **WhatsApp Business Platform resmi (Cloud API Meta)**, langsung atau lewat Business Solution Provider. API tidak resmi, otomasi WhatsApp pribadi, atau aplikasi pihak ketiga tidak resmi **dilarang** dan tidak bisa dikonfigurasi. Nomor pengirim milik entitas tenant dengan profil bisnis terverifikasi (`PERLU_CEK` per kebijakan Meta).
  **Batas pengiriman per portofolio bisnis:** mulai **250** pengguna unik per 24 jam di luar jendela layanan, naik ke 2.000, 10.000, 100.000, lalu tanpa batas (`PRIMER`, halaman Meta). Beberapa entitas dalam satu portofolio **berbagi batas**. Notifikasi massal (misalnya slip terbit) masuk antrean per portofolio, dikirim sesuai sisa batas, dan layar menampilkan perkiraan selesai. Yang tidak terkirim tetap tersedia di kiosk.
  **Local Storage region Indonesia wajib** saat nomor didaftarkan (dukungan Indonesia `PRIMER` cuplikan). Isi pesan tetap dapat diproses global sampai 60 menit dan buku kontak tidak ikut dilokalkan; sisa transfer itu dicatat (L7.2).
- **L5.2 Pengaktifan:** modul `KANAL_WHATSAPP` (Tingkat 1) → kanal `WHATSAPP` dinyalakan per fitur di Tingkat 2 dan 3 (F7.3, F7.4). Contoh: "Pengajuan cuti" ON via Kiosk, ON via Proxy, ON via WhatsApp untuk kelas C di unit Pabrik A. `fitur_aktif(orang_id, kode_fitur, 'WHATSAPP')` dipakai oleh pemroses pesan, sama seperti kanal lain.
  Kanal `WHATSAPP` **hanya menampilkan dan menjalankan fitur bergolongan `UMUM_KARYAWAN`**. Fitur `KHUSUS_JABATAN` dan `PERAN` tidak bisa mendaftarkan kanal ini di katalog F7.1; chat tidak punya kursi aktif dan tidak punya pengalih jabatan. Pemangku kursi boleh menerima notifikasi tanpa data spesifik dan tanpa nominal, tetapi tindakannya dilakukan di aplikasi.
- **L5.3 Verifikasi nomor milik karyawan:**
  - Nomor didaftarkan oleh HRD atau karyawan di kiosk, lalu diverifikasi lewat OTP yang dikirim ke nomor itu dan **dimasukkan di kiosk atau di hadapan HRD**, sehingga terbukti nomor dipegang orang yang benar.
  - Satu nomor hanya terikat ke satu orang per tenant. Nomor yang sama di dua karyawan ditolak.
  - Perubahan nomor membatalkan pengikatan lama dan memberi tahu nomor lama.
  - **BSUID** (pengenal pengguna per bisnis): `nomor_whatsapp` menyimpan BSUID selain nomor, karena sejak 2026 nomor dapat hilang dari webhook bila pengguna memakai username (`PRIMER`). Pesan masuk dicocokkan ke BSUID lebih dulu. BSUID hanya diikat dari percakapan yang nomornya sudah terverifikasi OTP. OTP selalu dikirim ke **nomor**, karena templat authentication tetap butuh nomor.
  - Peristiwa `user_changed_user_id` diproses idempoten: pengikatan lama ditutup, yang baru dibuat sebagai versi, semua sesi diakhiri, dan PIN diminta ulang. Bila tidak bisa dihubungkan ke pengikatan yang ada, karyawan verifikasi ulang di kiosk atau di hadapan HRD.
  - Pesan dari BSUID yang tidak terikat hanya dibalas petunjuk pendaftaran tanpa data apa pun.
- **L5.4 Opt-in dan opt-out:** karyawan menyatakan opt-in secara eksplisit **per kategori** (`AUTHENTICATION` untuk OTP, `UTILITY` untuk notifikasi, `SERVICE` untuk percakapan; kategori marketing tidak dipakai) (di kiosk, formulir, atau balasan "YA" atas pesan pertama setelah verifikasi) dengan teks persetujuan berversi. Opt-out kapan saja dengan kata kunci "BERHENTI" atau di kiosk. Setelah opt-out, hanya pesan yang wajib hukum lewat kanal lain; WhatsApp tidak dipakai. Status opt-in tercatat per kategori beserta waktunya. Opt-in `AUTHENTICATION` diambil di kiosk atau formulir sebelum OTP pertama. Opt-out yang disampaikan di luar WhatsApp (ke HRD atau kiosk) berlaku sama.
- **L5.5 Otentikasi sesi chat:** PIN WhatsApp (minimal 6 digit, di-hash, terpisah dari PIN kiosk atau boleh sama sesuai kebijakan tenant). Sesi berlaku pendek (usulan 10 menit tanpa aktivitas). Aksi berefek hukum (ajukan cuti, konfirmasi Berita Acara, persetujuan e-KYC) wajib PIN ulang. Salah PIN memakai backoff per orang (pola F11.2).
- **L5.6 Fitur yang tersedia** (lingkup penuh). Membatasi tahap awal hanya pada notifikasi dan tautan adalah **usulan** (§9 butir 14); bila disetujui, baris berefek hukum (ajukan cuti, konfirmasi Berita Acara) dinyalakan pada tahap berikutnya lewat toggle kanal per fitur, tanpa mengubah tabel ini:

  | Fitur | Isi lewat chat | Batas data |
  |---|---|---|
  | Cek slip gaji | Tautan berumur pendek ke halaman slip | **Bukan lampiran.** Tautan sekali pakai, kedaluwarsa usulan 15 menit, dibuka dengan PIN. Chat hanya memuat periode dan status "slip tersedia" |
  | Saldo cuti | Sisa hari per jenis cuti | Boleh di chat (bukan data spesifik) |
  | Ajukan cuti | Pilih jenis, tanggal mulai/selesai, alasan singkat lewat pesan interaktif | Masuk alur persetujuan yang sama dengan kanal lain; kanal `WHATSAPP` tercatat |
  | Status BPJS | Status per program `IKUT`/`DIKELOLA_LAIN`/`TIDAK_IKUT` | Nomor KPJ/JKN **dimasking** di chat; nomor lengkap lewat tautan ber-PIN |
  | Konfirmasi Berita Acara | Ringkasan Berita Acara + tombol "Konfirmasi" / "Sanggah" | Wajib PIN ulang; dokumen lengkap lewat tautan ber-PIN; tercatat `dikonfirmasi_via = WHATSAPP` (F4.9) |
  | Notifikasi | Persetujuan cuti, slip terbit, pengingat kontrak | Tanpa nominal gaji dan tanpa data spesifik |
  | `HUBUNGI HR` | Jalur ke manusia dari titik mana pun dalam percakapan | Membuat tiket ke HRD unit, tanpa PIN dan tanpa menampilkan data. Balasan HRD memakai aturan L5.7 |

- **L5.7 Larangan isi chat:** nominal gaji, nomor rekening, NIK KTP, NPWP, data kesehatan, dan data spesifik lain (F5.2) tidak pernah dikirim sebagai teks atau lampiran WhatsApp. Pemeriksaan ini ada di lapisan pengirim, bukan hanya di template.
  - Larangan berlaku juga untuk **meminta**: templat, balasan otomatis, dan balasan HRD tidak boleh meminta NIK, nomor rekening, nomor kartu, atau pengenal sensitif lain (kebijakan Meta, `PRIMER`).
  - **Pesan masuk** yang memuat pola NIK, NPWP, rekening, atau kartu **disamarkan sebelum disimpan** (tanpa salinan asli di database, log, atau antrean galat), dan karyawan dijawab dengan tautan aman ber-PIN. Deteksi pola tidak sempurna; sisa risikonya dicatat di DPIA. Salinan di sisi Meta/BSP berada di luar kendali aplikasi.
- **L5.8 Templat dan jendela layanan:** pesan yang dimulai aplikasi memakai templat yang disetujui Meta. Balasan di luar templat hanya di jendela layanan pelanggan yang dibuka karyawan (`PERLU_CEK` aturan Meta yang berlaku). Ketentuan Meta 23 September 2026 melarang AI sebagai fungsi utama, sehingga larangan chatbot AI bebas (§1) dipertahankan. Templat dikelola platform, tenant hanya memilih dan mengisi variabel.
- **L5.9 Biaya:** Meta menagih **per pesan terkirim** sejak 1 Juli 2025 (`PRIMER`).
  - Sejak **1 Oktober 2026**, pesan utility di dalam jendela layanan 24 jam **berbayar**, dan pesan service berbayar setelah **1.000 pesan gratis per nomor per bulan** (`PRIMER`). Setiap balasan slip atau saldo cuti dapat berbiaya.
  - Tarif awal Indonesia per 1 Oktober 2026, di luar PPN dan biaya BSP: utility, authentication, dan service Rp356,65 per pesan (`SEKUNDER_KONSISTEN`, ada sumber USD yang berbeda; kartu tarif resmi belum dibuka; `PERLU_CEK`). Contoh: 1.000 karyawan × 4 pesan utility = Rp1.426.600 per bulan.
  - Tarif disimpan **berversi per kuartal** (perubahan 1 Januari/April/Juli/Oktober, `SEKUNDER_TUNGGAL`). Jatah 1.000 service dihitung per nomor.
  - Biaya dicatat per pesan ke L1.9 dari laporan status terkirim, dengan batas biaya bulanan per entitas. Notifikasi non-wajib ditahan saat batas tercapai.
- **L5.10 Penyimpanan:** isi pesan masuk disimpan seperlunya untuk audit aksi (misalnya pengajuan cuti), bukan riwayat chat lengkap. Media yang dikirim karyawan (misalnya surat dokter) disimpan di storage tenant, bukan di BSP, dengan retensi sesuai kebijakan.
- **L5.11 Fallback:** semua fitur di L5.6 tetap tersedia lewat kiosk dan proxy. Kegagalan WhatsApp tidak memblokir apa pun.

### L6. EWA (Earned Wage Access) — RANCANGAN DISIMPAN, TIDAK DIBANGUN

> **Status: TIDAK DIBANGUN.** Tidak ada kode, tabel, RPC, komponen `POT_EWA`, atau layar EWA yang dibuat sampai ada **opini hukum tertulis** dan keputusan pemilik. Seluruh isi L6 adalah rancangan yang disimpan. Modul `EWA` terkunci untuk semua tenant, termasuk oleh Super Admin.

- **L6.1 Status hukum:** riset tidak menemukan POJK khusus EWA (riset 05 bagian A4). Pencarian singkat 28 November 2026 juga hanya menemukan aturan sekitar, misalnya POJK 32/2025 tentang paylater dan aturan perusahaan pembiayaan, yang belum tentu berlaku untuk EWA. Kualifikasi produk EWA (layanan pembayaran, pembiayaan, atau bukan keduanya), izin mitra, perlindungan konsumen, dan batas potongan upah menurut PP 36/2021: **semuanya `PERLU_CEK` dan wajib opini hukum** sebelum modul dibangun. Riset 09 §11: POJK/PBI khusus EWA tetap `TIDAK_DITEMUKAN`; ILO 2025 (sumber sekunder) mencatat penyedia EWA di Indonesia tidak diatur OJK maupun BI. Risiko menyerupai pinjaman naik bila ada pendana pihak ketiga, biaya menurut waktu, tenor lebih dari satu periode, limit di atas upah diperoleh, atau hak tagih langsung ke karyawan (**inferensi**).
- **L6.2 Default OFF di semua tingkat.** Aktivasi butuh: entitlement Tingkat 1, opini hukum tertulis yang diunggah platform, persetujuan Admin HRD tenant dengan maker-checker, dan dokumen kerja sama tenant–mitra. Tanpa salah satu, modul tidak bisa dinyalakan.
- **L6.3 Mitra saja yang menyalurkan dana.** Aplikasi **tidak** menyalurkan dana, tidak menalangi, dan tidak menjadi pemberi dana. Pemberi kerja juga tidak menjadi pemberi pinjaman berbunga lewat modul ini. Mitra wajib berizin sesuai kualifikasi hasil opini hukum. Produk mitra **ditolak** bila bertenor lebih dari satu periode gaji, berlimit di atas upah yang sudah diperoleh, atau berbiaya menurut waktu. Belum ditemukan jalur izin khusus di sandbox OJK.
- **L6.4 Batas yang dikunci platform** (nilai di rule set, `PERLU_CEK`):
  - Batas penarikan = persentase dari **upah bersih yang sudah diperoleh** sampai hari itu, dihitung dari hari kerja di `absensi_harian` (H7.7 PRD Fase 1) yang sudah berstatus final harian dan komponen tetap prorata (mesin G2 PRD Fase 2). `absensi_harian` dibaca lewat RPC khusus EWA yang hanya mengembalikan jumlah hari final per orang. Ini pengecualian yang dicatat di G3.1, karena kalkulator lain hanya membaca `ringkasan_absensi` periode. Usulan maksimal 50%.
  - Upah yang belum diperoleh tidak bisa ditarik. Karyawan dengan status `PROSES_PHK`, `SKORSING`, atau kontrak berakhir dalam periode berjalan tidak bisa menarik, atau batasnya dihitung khusus.
  - Batas frekuensi per periode.
- **L6.5 Biaya transparan:** biaya per transaksi tetap (bukan bunga atau persentase per hari) ditampilkan **sebelum** konfirmasi, beserta total yang akan dipotong di payroll dan **biaya setara tahunan**. Biaya ditanggung karyawan atau tenant sesuai pilihan tenant. Struktur biaya yang menyerupai bunga ditolak di konfigurasi mitra (`PERLU_CEK` batas hukumnya).
- **L6.6 Persetujuan karyawan:** persetujuan pemotongan upah per transaksi, ditandatangani elektronik (L4) atau dikonfirmasi dengan PIN, memuat nominal, biaya, dan periode potong. Persetujuan umum di awal tidak cukup. Pemotongan untuk pihak ketiga hanya dengan **surat kuasa** pekerja yang **setiap saat dapat ditarik kembali** (PP 36/2021 Pasal 64, `PRIMER`). Alur cabut tersedia di akun dan kiosk; sesudah dicabut, potongan yang belum masuk run terkunci tidak dilakukan, dan penyelesaiannya menjadi urusan karyawan dengan mitra tanpa sanksi kepegawaian otomatis.
- **L6.7 Potongan otomatis di payroll:** komponen bawaan `POT_EWA` (jenis `POTONGAN`) di kalkulator fase 2, bernilai dari transaksi EWA periode itu yang sudah dikonfirmasi mitra. Potongan tidak mengubah dasar PPh 21 dan BPJS (larangan X1–X3). Total potongan upah per periode dicek terhadap batas potongan (aturan `POTONGAN_MAKS_50` milik PRD Fase 2 Kalkulator, maksimal 50% dari setiap pembayaran upah, `PERLU_CEK`, lantai `PERINGATAN`). Batas 50% di PP 36/2021 Pasal 65 merujuk Pasal 63 dan tidak menyebut Pasal 64; memasukkan potongan mitra ke dalam 50% adalah **kebijakan aman produk**. Gaji bersih tidak boleh negatif.
- **L6.8 Rekonsiliasi:** daftar transaksi EWA per periode dicocokkan dengan laporan mitra. Selisih masuk antrean galat sebelum run bisa disetujui. Penyelesaian kewajiban tenant ke mitra mengikuti alur Finance (keputusan pemilik 2).
- **L6.9 Perlindungan karyawan:** karyawan melihat riwayat penarikan, biaya, dan potongan di slip ("Kenapa gaji saya segini?", G5.2). Kanal pengaduan ke mitra dan ke HRD tercantum. Tidak ada promosi agresif: notifikasi penawaran EWA dilarang; karyawan yang mencari sendiri fiturnya.
- **L6.10 Kanal:** akun (kelas B) dan kiosk. WhatsApp dan proxy **tidak** didukung untuk penarikan EWA (`kanal` di katalog fitur tidak memuat `WHATSAPP` dan `PROXY`), agar tidak ada penarikan atas nama karyawan.

### L7. Pelindungan data dan kepatuhan lintas integrasi
- **L7.1 DPIA** per modul integrasi sebelum aktivasi pertama di platform (UU PDP 27/2022; **PP 33/2026 berlaku 16 Januari 2027**, naskah resmi belum dibaca, `SEKUNDER_KONSISTEN`). Berlaku satu aturan fase 0 (F13.6, F10.7): fitur berisiko tinggi tanpa entri `register_dpia` yang disetujui **tertutup**, termasuk untuk modul yang sudah pernah aktif bila DPIA-nya dicabut. Fase 6 tidak punya tabel DPIA atau subprosesor sendiri. DPIA biometrik wajib untuk verifikasi wajah.
  - Setiap mitra dicatat sebagai subprosesor atau pihak penerima di ROPA dan `daftar_subprosesor` (F13.6). Subprosesor baru butuh **persetujuan tertulis tenant lebih dulu**.
  - Insiden di mitra masuk register insiden (F13): tenggat **3×24 jam** tertulis ke subjek data dan lembaga adalah kewajiban pengendali; platform memberi tahu tenant pada kesempatan pertama.
  - Persetujuan untuk orang di bawah 18 tahun (misalnya PKL) melibatkan orang tua/wali dengan verifikasi (nomor pasal `BERTENTANGAN`, riset 07 §6). Berlaku untuk L3.3 dan L5.4.
- **L7.2 Transfer data ke mitra** tercatat di catatan pemrosesan: jenis data, tujuan, mitra, lokasi penyimpanan mitra, dan dasar pemrosesan. Transfer ke luar Indonesia (misalnya infrastruktur Meta) dinilai berurutan menurut riset 07 §6: negara setara, pengaman mengikat, lalu persetujuan yang terbatas dan tidak berulang. Daftar negara setara dan klausul baku dari lembaga **belum tersedia**, jadi dasar transfer WhatsApp tetap risiko terbuka. Akses dari luar negeri juga transfer. WhatsApp wajib Local Storage Indonesia (L5.1), dan sisa transfernya dicatat di register transfer lintas negara (F13).
- **L7.3 Data bertingkat `SPESIFIK`** (NIK, NPWP, foto wajah, rekening) dan **`TERBATAS`** (nominal gaji) yang ikut integrasi (F5.2) tetap terenkripsi, dimasking, dan setiap pembukaan dicatat di `log_akses_baca` (F8.4). Data dikirim ke mitra lewat worker server, tidak pernah dari peramban. NIK dan NPWP yang memakai NIK dimasker dengan 2 digit akhir saja. Muatan dan lampiran disimpan di bucket privat; signed URL berumur pendek dan setiap penerbitannya dicatat (riset 08 §2.10).
- **L7.4 Hak subjek data (F13.3):** permintaan akses mencakup log integrasi orang itu. Penghapusan mencakup permintaan penghapusan ke mitra sesuai DPA, dengan bukti.
- **L7.5 Larangan X1–X7** berlaku penuh. Khusus X7: tim produk tidak mengirim bupot, meminta verifikasi, atau mengirim dokumen tanda tangan atas nama tenant. Semua aksi integrasi dilakukan oleh pengguna tenant.
- **L7.6 Penegakan longgar (F10.5):** hasil e-KYC tidak cocok, bupot ditolak, dan dokumen belum ditandatangani memunculkan peringatan dan catatan di Pusat Kepatuhan, tidak mengunci pekerjaan HR. Pengecualian: aturan yang dikunci di L3.1, L3.3 (biaya), L5.7, dan L6.
- **L7.7 Lokasi data:** go-live produksi setiap modul mengikuti keputusan hosting pemilik (Supabase Singapura, N12 fase 0) dan menunggu opini hukum. Infrastruktur PJAP berada di Indonesia menurut salinan PER-5/PJ/2025 (`SEKUNDER_TUNGGAL`); region worker integrasi disematkan, tidak mengikuti bawaan penyedia (riset 08 §2.10).
- **L7.8 Kode aturan:** semua kode yang dipakai fase 6 (`TTE_JENIS_DOKUMEN`, `METERAI_JENIS_DOKUMEN`, `POTONGAN_MAKS_50`, `EWA_BATAS`, `GERBANG_MITRA`, `GERBANG_DPIA`) terdaftar di registri kode aturan tunggal F10 dengan `status_verifikasi` dan `tingkat_bukti`, dan dicek CI. Kode milik fase lain hanya dirujuk.

### L8. Fitur khusus jabatan (F15)
- **L8.1** Legenda F7.10: **EX** `EKSKLUSIF`, **BS** `BERSAMA`, **K** kritis (wajib `CADANGAN`), **C** `perlu_pengganti_konflik` (wajib `CADANGAN`), **X** `tidak_untuk_plt`, **2** `min_kursi_efektif` 2. Golongan semua baris `KHUSUS_JABATAN`. Kelas U (`UANG`) dan S (`SPESIFIK`) wajib MFA; akun wajib untuk semua. Nama, cakupan, mode, dan penanda **mengikuti F7.10** v0.9 atau lebih baru dan tidak didefinisikan ulang di sini; bila berbeda, F7.10 yang dipakai. Isi paket adalah usulan yang baru aktif lewat `FITUR_KURSI_UBAH`.

  | Kode | Aksi di fase 6 | Cakupan (subcakupan) | Mode, penanda | Kelas | Usulan paket |
  |---|---|---|---|---|---|
  | `INSTANSI.BUPOT` (milik fase 2) | Menyusun dan mengajukan kiriman PJAP; memindah ke `UNDUH_MANUAL`; pembetulan | Entitas | EX, K | U | Staf Payroll |
  | `INSTANSI.SETUJUI_KIRIM_BUPOT` | Menyetujui `KIRIM_BUPOT_PJAP` | Entitas | EX, K, C | U | Manajer Finance |
  | `INTEGRASI.KONFIGURASI` | Memilih mitra; batas biaya; mengusulkan aktivasi | Entitas (`JENIS_INTEGRASI`) | EX | – | Direktur/Manajer HRD |
  | `INTEGRASI.AKTIVASI_SETUJUI` | Menyetujui `AKTIVASI_INTEGRASI` | Entitas (`JENIS_INTEGRASI`) | EX, C, X | – | Direktur Utama |
  | `INTEGRASI.KREDENSIAL` (milik fase 3) | Kredensial mitra; bukti otorisasi PJAP | Entitas (`JENIS_INTEGRASI`) | EX, K | U | Kursi TI yang ditunjuk tenant |
  | `EKYC.MINTA` | Meminta verifikasi NIK tunggal dan massal | Entitas/unit | EX | S | Staf Rekrutmen |
  | `TTE.KIRIM` | Mengirim dan membatalkan permintaan tanda tangan; meterai | Entitas (`JENIS_DOKUMEN`) | EX | – | Staf Hubungan Industrial |
  | `TTE.TANDA_TANGAN_ENTITAS` | Menandatangani atau menyegel atas nama entitas | Entitas (`JENIS_DOKUMEN`) | EX, K, X | – | Direktur Utama |
  | `WHATSAPP.KELOLA` | Nomor pengirim, pilihan templat, batas biaya, pengikatan nomor oleh HRD | Entitas/unit | EX | – | Direktur/Manajer HRD |

  Menandatangani dokumen atas nama diri sendiri, persetujuan e-KYC, opt-in/opt-out, dan semua fitur di L5.6 adalah `UMUM_KARYAWAN`. EWA tidak didaftarkan (L6). Apakah kuasa tanda tangan entitas boleh berpindah otomatis bersama kursi, termasuk ke `CADANGAN`, = `PERLU_CEK` hukum; sertifikat PSrE milik orang dan tidak pernah diwariskan, jadi cadangan menandatangani dengan sertifikatnya sendiri.
- **L8.2 Aturan bersama:**
  - **Akses hanya lewat `fitur_kursi` pada kursi aktif** (F15.5). Peran RBAC, kelas, penugasan langsung ke orang, delegasi bebas, Admin HRD tanpa kursi pemegang, sesi support, dan Super Admin **ditolak** di RLS, RPC, menu, klik kanan, pencarian, notifikasi, dan ekspor. Pemeriksaan himpunan memakai `fitur_khusus_saya(kanal)` dan `kursi_aktif_saya()`; `kursi_saya()` dilarang di policy. Kanal hanya `WEB`; kiosk dan `PROXY` ditolak.
  - **Langkah persetujuan berfitur (F14.11):** penyetuju **hanya** pemegang `fitur_wajib` pada kursi aktif dengan cakupan objeknya. Delegasi, eskalasi, kursi kosong, dan lompat kursi hanya boleh menuju pemegang sah lain atau kursi `CADANGAN`; selain itu pengajuan **tertahan** dengan peringatan. Delegasi bebas ditolak **[P]**.
  - **Pemegang efektif** (F15.15) dan **`CADANGAN`** (F15.16): cadangan adalah kursi dan orang berbeda yang disetujui di muka, aktif hanya selama utama tidak efektif atau, untuk objek itu saja, saat utama berkonflik. Bila keduanya berkonflik, objek tertahan. Dua orang tidak pernah memakai fitur `EKSKLUSIF` yang sama atas objek yang sama. Akun `TERKUNCI` tetap dihitung efektif.
  - PLT yang efektif menangguhkan fitur pemangku definitif dan mewarisi selain `X`; PLH hanya saat definitif tidak efektif **[P]**. Untuk fitur kritis, tempat `X` diisi `CADANGAN`.
  - **Pemisahan tugas dihitung per orang, hak dihitung per kursi aktif.** Hak tidak digabung lintas kursi. Setiap aksi mencatat orang dan kursi aktif. Orang yang membuat lewat satu kursi tidak bisa menyetujui lewat kursi lain, termasuk sesudah mutasi atau saat bertindak sebagai cadangan.
  - Kursi `KUOTA` dengan lebih dari satu pemangku tidak boleh memegang fitur `EKSKLUSIF` atau `CADANGAN` (F15.3).
  - **Zona dan job panjang:** `berlaku` fitur dinilai di zona cakupan (entitas). Job panjang memeriksa hak pemrakarsa tiap potongan dan saat commit dengan `clock_timestamp()`; bila hak berakhir, job berhenti dan potongan yang belum selesai tidak diproses. Persetujuan yang sudah sah tetap sah (F14.3), tetapi worker tetap memeriksa limit, modul, dan status objek sebelum mengirim.
  - Subcakupan hanya satu dimensi (F7.10). Batas kedua diperiksa RPC dan **tidak dijamin database**.
  - Tingkat 4 tidak membuka yang ditutup Tingkat 1–2, masking, DPIA, F10.7, atau X1–X7. Auditor/Direksi tetap melihat Pusat Kepatuhan, karyawan tetap melihat datanya sendiri, dan penonaktifan darurat F6.5 tetap bisa.
  - Larangan satu kursi memegang `INSTANSI.BUPOT` bersama `INSTANSI.SETUJUI_KIRIM_BUPOT`, `INTEGRASI.KONFIGURASI` bersama `INTEGRASI.AKTIVASI_SETUJUI`, atau `INTEGRASI.KREDENSIAL` bersama `INSTANSI.SETUJUI_KIRIM_BUPOT` adalah **usulan** (§9 butir 16).

---

## 4. Model data (ringkas)

```
platform:  mitra_integrasi, bukti_mitra (keputusan, PKS, pemberitahuan DJP; masa berlaku),
           tarif_mitra(+_versi, berlaku per kuartal), templat_whatsapp(+_versi),
           portofolio_whatsapp (batas, pemakaian 24 jam)
           opini_hukum_modul dipakai dari fase 3
tenant:    konfigurasi_integrasi (entitas × jenis × mitra, berlaku),
           kredensial_integrasi (hanya referensi KMS, sidik jari, kedaluwarsa, status),
           outbox_integrasi, callback_integrasi, log_integrasi, pemakaian_integrasi,
           batas_biaya_integrasi,
           otorisasi_pjap,
           persetujuan_subjek_data (tujuan × versi teks), verifikasi_identitas,
           dokumen_tanda_tangan(+_versi), penanda_tangan_dokumen, segel_waktu,
           nomor_whatsapp (+bsuid, versi pengikatan), optin_whatsapp (per kategori), pin_whatsapp, sesi_whatsapp, pesan_whatsapp,
           tautan_aman (token, objek, kedaluwarsa, dipakai_pada),

tidak dibuat (rancangan L6 disimpan):
           transaksi_ewa, persetujuan_potongan_ewa, rekonsiliasi_ewa
```

- Semua tabel tenant ber-`tenant_id` dengan RLS dan masuk uji isolasi N1 PRD Fase 0. Tabel platform masuk daftar putih baca-saja.
- `verifikasi_identitas` hanya menyimpan hasil per field, referensi mitra, dan versi persetujuan (L3.4). Tidak ada kolom untuk data kependudukan dari respons mitra.
- Fase 6 tidak membuat tabel status bupot sendiri. Status bupot tetap di `dokumen_instansi` (P7.6), kiriman per kanal di `kiriman`, dan substatus kanal `PJAP` di `status_kiriman` milik PRD Fase 2. Fase 6 hanya menambah nilai kanal `PJAP` dan nilai substatusnya (L2.6).
- **Kelas retensi (F13.5).** `AUDIT` tidak lebih pendek daripada objek yang diaudit:

  | Data | Kelas |
  |---|---|
  | Kiriman bupot, substatus kanal (milik fase 2), `otorisasi_pjap`, outbox dan callback PJAP | `BERKAS_INSTANSI` |
  | Slip bersegel dan `segel_waktu`-nya, pengajuan cuti dari WhatsApp | `PAYROLL_DAN_BUKTI_HAK` |
  | Kontrak, Berita Acara, SP, surat PHK (`dokumen_tanda_tangan`, `penanda_tangan_dokumen`, segelnya), `verifikasi_identitas` karyawan | `DATA_KARYAWAN_KELUAR`. Dokumen yang menjadi bukti hak atau bukti pembukuan mengikuti `PAYROLL_DAN_BUKTI_HAK` |
  | `verifikasi_identitas` calon yang tidak diterima | `PELAMAR` |
  | `persetujuan_subjek_data`, `optin_whatsapp`, `log_integrasi`, outbox dan callback selain PJAP, `pemakaian_integrasi`, `konfigurasi_integrasi`, `bukti_mitra`, `nomor_whatsapp` | `AUDIT` |
  | `pesan_whatsapp`, `sesi_whatsapp`, `tautan_aman`, `pin_whatsapp` | `PESAN_KANAL` (`HANYA_TURUN`, F13.5) |

- `kredensial_integrasi` tidak punya kolom rahasia. Rahasia hanya ada di secret manager/KMS (L1.3).
- `tautan_aman` menyimpan hash token, bukan tokennya. Tautan sekali pakai ditandai `dipakai_pada`.
- `log_integrasi`, `callback_integrasi`, dan `segel_waktu` bersifat append-only. `pesan_whatsapp` hanya menyimpan isi yang sudah disamarkan (L5.7).
- Kanal `WHATSAPP` sudah ada di enum kanal katalog fitur sejak fase 0 (F7.1), sehingga tidak ada perubahan skema toggle.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| LN1 | Ketahanan | Gangguan mitra tidak menghentikan payroll, onboarding, atau tanda tangan. Jalur cadangan tersedia ≤1 klik |
| LN2 | Idempotensi | 0 bupot ganda, 0 tagihan e-KYC ganda untuk `idempotency_key` yang sama, diuji dengan retry dan callback ganda |
| LN3 | Latensi WhatsApp | Balasan atas pesan karyawan ≤5 detik (p95), di luar latensi Meta |
| LN4 | Throughput PJAP | 50.000 bupot satu masa pajak masuk antrean ≤5 menit, dikirim sesuai batas laju mitra dengan progres terlihat |
| LN5 | Keamanan tautan | Tautan slip kedaluwarsa ≤15 menit, sekali pakai, wajib PIN. Token ≥128 bit acak |
| LN6 | Keamanan callback | 100% callback diverifikasi tanda tangannya. Callback tanpa tanda tangan sah ditolak dan dicatat |
| LN7 | Kredensial | Kredensial mitra tidak pernah muncul di log, respons API, atau UI setelah disimpan. Dipindai di CI |
| LN8 | Minimisasi | Uji otomatis memastikan field data kependudukan dari respons mitra tidak tersimpan di tabel mana pun, dan pola NIK/rekening dari pesan WhatsApp masuk tidak tersimpan di database, log, atau antrean |
| LN9 | Biaya | Pemakaian berbayar tercatat 100% dan sama dengan tagihan mitra (selisih 0 setelah rekonsiliasi bulanan). WhatsApp dihitung **per pesan terkirim** per kategori, dengan tarif kuartal dan jatah 1.000 service per nomor |
| LN10 | Pemantauan | Dasbor kesehatan per mitra (tingkat galat, latensi, antrean). Alarm bila tingkat galat >5% dalam 15 menit |

---

## 6. Kriteria penerimaan

1. Tenant tanpa modul `INTEGRASI_PJAP` hanya melihat kanal `UNDUH_MANUAL`. Setelah modul aktif dan mitra dipilih untuk satu entitas, kanal `PJAP` muncul hanya untuk entitas itu.
2. Kirim 1.000 bupot via PJAP: setiap bupot punya status sendiri. Callback ganda untuk bupot yang sama tidak mengubah status dua kali. Retry setelah time out tidak membuat bupot ganda di sisi mitra.
3. Bupot yang ditolak karena NIK tidak ditemukan menampilkan pesan bahasa manusia dengan tautan ke profil karyawan. Setelah diperbaiki, bupot dikirim ulang sebagai versi baru dan versi lama tetap utuh.
4. Saat mitra PJAP gangguan dan pemutus sirkuit aktif, pemegang `INSTANSI.BUPOT` memindahkan batch yang substatusnya belum `DITERIMA_PJAP` ke `UNDUH_MANUAL` dan berhasil mengekspor XML. Status bupot tetap mengikuti P7.6 di kedua kanal. Bupot yang sudah `FINAL` tidak bisa dipindah atau dikirim ulang.
5. Nilai di muatan PJAP sama persis dengan nilai di XML manual untuk masa pajak dan karyawan yang sama.
6. Verifikasi NIK tanpa persetujuan subjek data ditolak. Dengan persetujuan, hasil tersimpan per field. Tidak ada alamat, nama ibu, atau foto dari mitra yang tersimpan di database (diuji dengan respons mitra tiruan yang memuat field tersebut).
7. Impor 5.000 karyawan dengan verifikasi NIK menampilkan perkiraan biaya yang wajib dikonfirmasi. Baris tidak cocok ditandai dan masuk Pusat Kepatuhan, tetapi impor tetap berhasil.
8. Kontrak PKWT yang dikirim ke PSrE tidak bisa diedit. Mengubahnya membatalkan permintaan tanda tangan dan membuat versi baru. Dokumen bertanda tangan memuat segel waktu dari PSrE, dan tanggal tanda tangan tidak bisa diisi manual.
9. Halaman verifikasi menyatakan dokumen tidak valid bila satu byte PDF diubah, dan valid untuk berkas asli, tanpa menampilkan isi dokumen.
10. Karyawan kelas C yang memilih tanda tangan basah atau kiosk menyelesaikan Berita Acara tanpa TTE. `dikonfirmasi_via` dan `asal_data` tercatat sesuai jalurnya.
11. Nomor WhatsApp yang belum diverifikasi OTP tidak bisa memakai fitur apa pun. Nomor yang sama tidak bisa diikat ke dua karyawan dalam satu tenant.
12. Karyawan yang meminta slip lewat WhatsApp menerima tautan, bukan lampiran dan bukan nominal. Tautan gagal dibuka tanpa PIN, gagal dibuka kedua kali, dan gagal setelah 15 menit.
13. Pengajuan cuti lewat WhatsApp masuk alur persetujuan yang sama dengan kiosk, tercatat dengan kanal `WHATSAPP`, dan ditolak bila `fitur_aktif(..., 'WHATSAPP')` bernilai false untuk unit atau kelas orang itu. Kriteria ini berlaku untuk lingkup penuh L5.6; bila usulan tahap awal disetujui, pada tahap awal nilainya false sehingga pengajuan ditolak dengan petunjuk ke kiosk.
14. Karyawan yang mengirim "BERHENTI" tidak lagi menerima pesan WhatsApp apa pun, dan status opt-out tercatat dengan waktunya.
15. Upaya mengirim teks berisi NIK KTP atau nomor rekening lewat lapisan pengirim WhatsApp ditolak, walaupun templatnya mengizinkan variabel bebas.
16. Modul `EWA` tidak bisa dinyalakan oleh siapa pun, termasuk Super Admin. Skema tidak memuat tabel EWA dan komponen `POT_EWA` (status: tidak dibangun).
17. *(Disimpan, tidak diuji sampai L6 dibuka)* Penarikan di atas batas, tenor lebih dari satu periode, atau biaya menurut waktu ditolak; transaksi terkonfirmasi muncul sebagai `POT_EWA` tanpa mengubah dasar PPh 21 dan BPJS; surat kuasa yang dicabut menghentikan potongan; total potongan ≤50%; selisih dengan laporan mitra menahan persetujuan run.
18. Pemakaian berbayar e-KYC, TTE, dan WhatsApp yang mencapai batas biaya bulanan menahan operasi non-wajib dan memberi tahu pemegang `INTEGRASI.KONFIGURASI`, sedangkan jalur cadangan tetap berjalan.
19. Mitra PJAP tanpa nomor keputusan penunjukan era Coretax, dengan penunjukan berakhir, atau tanpa bukti pemberitahuan kerja sama ke DJP tidak bisa dipilih. Saat penunjukan berakhir, kiriman baru ditolak dan `UNDUH_MANUAL` tetap terbuka.
20. Mitra PJAP yang hanya mendukung kata sandi Coretax tidak bisa dipilih, dan tidak ada kolom masukan kata sandi di UI mana pun.
21. Kanal `PJAP` tidak menampilkan unduhan PDF untuk BPMP, dan BPA1 dengan NPWP sementara ditolak sama seperti di kanal `UNDUH_MANUAL`.
22. Modul e-KYC tidak bisa diaktifkan tanpa bukti PKS mitra yang mengizinkan layanan ke pelanggan atau konfirmasi Dukcapil.
23. Tidak ada konfigurasi, formulir persetujuan, atau komponen gaji yang membebankan biaya e-KYC ke karyawan; upaya membuatnya ditolak.
24. Aturan TTE berubah per jenis dokumen lewat rule set tanpa mengubah kode. Jenis tanpa opini hukum tidak bisa menjadikan TTE sebagai jalur default.
25. Segel waktu terakhir pada PKWT membuat tenggat pencatatan 3 hari kerja menurut kalender entitas. Template PKWT yang bukan bahasa Indonesia ditandai sebelum dikirim.
26. Kontrak kerja default bermeterai dan tanda terima gaji default tanpa meterai; keduanya berasal dari rule set.
27. Pesan masuk tanpa nomor tetapi dengan BSUID terikat dikenali sebagai karyawan yang benar. BSUID tidak terikat tidak mendapat data apa pun.
28. Peristiwa `user_changed_user_id` mengakhiri sesi, meminta PIN, dan bila dikirim dua kali hanya membuat satu versi pengikatan.
29. Karyawan yang opt-in `SERVICE` tetapi tidak `UTILITY` tidak menerima notifikasi. OTP tidak dikirim tanpa opt-in `AUTHENTICATION`.
30. `HUBUNGI HR` dari langkah mana pun membuat tiket ke HRD unit.
31. Pesan masuk berisi NIK atau nomor rekening tersimpan tersamar; pencarian nilai asli di database, log, dan antrean galat menghasilkan 0. Karyawan menerima tautan aman.
32. Templat atau balasan yang meminta NIK atau rekening ditolak lapisan pengirim.
33. Dengan batas portofolio 250, pengiriman notifikasi ke 1.000 karyawan di dua entitas satu portofolio diantrekan tanpa melewati batas, dan sisa antrean terlihat.
34. Biaya dihitung per pesan terkirim. Pesan utility di dalam jendela layanan sesudah 1 Oktober 2026 berbiaya; pesan service ke-1.001 di satu nomor dalam satu bulan berbiaya dan ke-1.000 tidak.
35. Nomor WhatsApp tanpa Local Storage Indonesia tidak bisa diaktifkan. Modul tanpa DPIA, dasar transfer tercatat, atau persetujuan tertulis subprosesor tidak bisa diaktifkan.
36. Persetujuan e-KYC atau opt-in WhatsApp untuk orang di bawah 18 tahun ditolak tanpa persetujuan orang tua/wali yang diverifikasi.
37. Modul tanpa entri `register_dpia` yang disetujui ditolak saat diaktifkan, dan mencabut DPIA menutup operasi baru modul itu sementara jalur cadangan tetap jalan. Skema fase 6 tidak memuat tabel DPIA atau subprosesor.
38. Kirim bupot PJAP muncul sebagai `pengajuan` F14 jenis `KIRIM_BUPOT_PJAP`. Persetujuan oleh penyusun atau pengaju ditolak, juga lewat delegasi, eskalasi, atau kursi kosong.
39. CI gagal bila ada kode aturan fase 6 yang tidak ada di registri F10, atau bila `POTONGAN_UPAH_MAKS` masih dipakai sebagai kode.
40. Setiap tabel fase 6 terpetakan ke satu kelas retensi, dan audit atas kiriman bupot tidak kedaluwarsa lebih dulu daripada bupotnya.
41. Menyalakan atau mematikan kanal `WHATSAPP` per fitur cukup untuk menjalankan lingkup penuh L5.6 maupun tahap awal notifikasi dan tautan, tanpa mengubah kode.
42. Setiap fitur L8 ditolak bagi orang dengan peran kustom, penugasan langsung, Admin HRD, sesi support, atau Super Admin tanpa `fitur_kursi`, lewat UI, RPC langsung, dan RLS. Kanal kiosk, `PROXY`, dan `WHATSAPP` ditolak untuk semuanya.
43. Mendaftarkan kanal `WHATSAPP` pada fitur `KHUSUS_JABATAN` atau `PERAN` ditolak. Manajer, Direktur, dan staf yang memakai WhatsApp hanya melihat fitur `UMUM_KARYAWAN` miliknya sendiri; perintah chat untuk menyetujui apa pun ditolak.
44. Orang yang rangkap kursi penyusun dan penyetuju PJAP tidak bisa menyetujui batch buatannya dengan mengganti kursi aktif atau setelah mutasi.
45. Reshuffle memindahkan fitur L8 pada tanggal efektif di zona entitas tanpa login ulang, sedangkan sertifikat PSrE, sandi, MFA, dan PIN tidak berpindah. PLT tidak mendapat `TTE.TANDA_TANGAN_ENTITAS` dan `INTEGRASI.AKTIVASI_SETUJUI`.
46. Kursi kosong: fitur L8 hanya bisa dipakai `CADANGAN`-nya bila ada, jalur cadangan non-integrasi tetap tersedia bagi pemegang fitur fase asalnya, dan mematikan Tingkat 1 atau 2 mematikan fitur L8.
47. `KIRIM_BUPOT_PJAP` yang dieskalasi atau didelegasikan ke kursi tanpa `INSTANSI.SETUJUI_KIRIM_BUPOT` ditolak dan tertahan. Pemegang utama yang menyusun batch: cadangan aktif untuk batch itu saja; keduanya berkonflik: tertahan.
48. Modul ditolak aktif untuk produksi bila `INSTANSI.BUPOT`, `INSTANSI.SETUJUI_KIRIM_BUPOT`, `INTEGRASI.KREDENSIAL`, atau `TTE.TANDA_TANGAN_ENTITAS` yang dibutuhkannya tanpa pemegang efektif atau tanpa `CADANGAN`.
49. `TTE.KIRIM` subcakupan PKWT dan SP boleh dipegang kursi berbeda; subcakupan `'*'` bersama subcakupan mana pun pada entitas yang sama ditolak.
50. Verifikasi NIK massal dan antrean bupot berhenti di potongan berikutnya setelah hak pemrakarsa berakhir. CI gagal bila dokumen atau kode memakai kode fitur di luar F7.10.

---

## 7. Ketergantungan

| Ketergantungan | Jenis | Status | Dampak bila belum ada |
|---|---|---|---|
| PRD Fase 0 v0.9 atau lebih baru (F7.10, F14.11, F15, F10.11) | Internal | Draf | Fitur L8 tidak bisa dihibahkan |
| PRD Fase 2 Kepatuhan dan Penyaluran v0.6 atau lebih baru (generator XML, antarmuka kanal kirim, status bupot) | Internal | Draf | L2 memakai `dokumen_instansi`, `kiriman`, dan `status_kiriman` dari fase 2 |
| PRD Fase 1 HRIS Inti v0.7 atau lebih baru (cuti, `absensi_harian` H7.7) | Internal | Draf | Fitur cuti di WhatsApp bergantung pada data fase 1. RPC khusus EWA (L6.4) tidak dibuat selama L6 disimpan |
| Kemitraan PJAP dengan keputusan penunjukan era Coretax, bukti pemberitahuan ke DJP, PKS, dan uji integrasi | Kemitraan | Belum dimulai | Hanya `UNDUH_MANUAL` |
| Naskah resmi PER-5/PJ/2025 dan ketentuan otorisasi PJAP di Coretax | Regulasi | `PERLU_CEK` | Alur otorisasi L2.4 belum final |
| Mitra e-KYC dengan PKS Dukcapil yang mengizinkan layanan ke pelanggan, DPA, tarif | Kemitraan | Belum dimulai | Verifikasi NIK manual dengan dokumen |
| PSrE berinduk Komdigi dengan API, segel waktu, segel badan usaha | Kemitraan + sertifikasi | Belum dimulai | Tanda tangan basah dan kiosk |
| Distributor e-meterai resmi | Kemitraan | `PERLU_CEK` | Dokumen yang butuh meterai ditandatangani basah |
| Akun WhatsApp Business Platform, verifikasi bisnis Meta per entitas tenant, BSP, kartu tarif resmi, Local Storage Indonesia | Kemitraan + verifikasi | Belum dimulai | Kiosk dan proxy |
| Opini hukum kualifikasi EWA dan keputusan pemilik (lalu mitra berizin) | Hukum + kemitraan | Belum ada | EWA **tidak dibangun** |
| Naskah resmi PP 33/2026 dan dasar transfer lintas batas WhatsApp | Regulasi | Belum dibaca | Aktivasi WhatsApp tertutup tanpa DPIA dan dasar transfer tercatat |
| Opini hukum TTE per jenis dokumen | Hukum | Belum ada | Tanda tangan basah menjadi default |
| DPIA per modul dan DPA tiga pihak (tenant–penyedia–mitra) | Hukum/privasi | Belum disusun | Modul tidak boleh diaktifkan |
| Sertifikasi keamanan yang mungkin diminta mitra (misalnya ISO 27001, uji penetrasi) | Sertifikasi | `PERLU_CEK` per mitra | Kemitraan tertunda |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Mitra tutup, dicabut izinnya, atau gangguan menjelang tenggat pajak | Adapter seragam (L1.4) agar ganti mitra cepat, jalur cadangan selalu ada (LN1), status izin mitra dipantau dan modul ditangguhkan otomatis bila izin berakhir |
| Ketergantungan pada satu mitra (vendor lock-in) | Minimal dua mitra kandidat per jenis sebelum rilis umum. Data bupot, dokumen, dan hasil verifikasi tetap milik tenant dan bisa diekspor |
| Kebocoran data lewat mitra | DPA dengan kewajiban notifikasi insiden, minimisasi data (L3.4, L5.7), hash muatan di log, audit kepatuhan mitra berkala |
| EWA dikualifikasi sebagai pinjaman atau layanan keuangan yang butuh izin | Tidak dibangun sampai ada opini hukum (L6). Rancangan menolak tenor, limit di atas upah diperoleh, dan biaya menurut waktu |
| EWA menjerat karyawan dalam siklus utang | Batas persentase dan frekuensi, larangan promosi, riwayat biaya terlihat di slip, kanal pengaduan |
| Nomor WhatsApp dipakai orang lain (ponsel dipinjam atau berganti pemilik) | Verifikasi OTP di hadapan HRD/kiosk, PIN per sesi, data sensitif hanya lewat tautan ber-PIN, notifikasi ke nomor lama saat ganti nomor |
| Nomor hilang dari webhook atau pengenal pengguna berubah | BSUID terikat, `user_changed_user_id` diproses, PIN ulang (L5.3) |
| Notifikasi slip massal tertahan batas portofolio | Antrean per portofolio, perkiraan selesai, kiosk (L5.1) |
| Karyawan mengirim NIK atau rekening lewat chat | Penyamaran sebelum simpan dan tautan aman (L5.7); salinan di Meta/BSP di luar kendali |
| Mitra e-KYC melanggar larangan memberi data ke pihak ketiga | Gerbang bukti PKS (L3.1), jalur dokumen, e-KYC terakhir dalam usulan urutan (§9 butir 1) |
| Penunjukan PJAP era lama atau tanpa pemberitahuan ke DJP | Gerbang L2.3, pengingat masa 6 tahun, `UNDUH_MANUAL` |
| Transfer lintas batas WhatsApp tanpa mekanisme lembaga | Local Storage Indonesia, DPIA, register transfer (L7.2) |
| Kebijakan harga atau templat Meta berubah | Tarif berversi di L1.9, batas biaya per entitas, templat dikelola platform, kiosk tetap jalur utama |
| Akun bisnis WhatsApp diblokir karena laporan spam | Opt-in eksplisit, tanpa pesan promosi, frekuensi notifikasi dibatasi, opt-out satu kata |
| TTE dianggap tidak cukup untuk jenis dokumen tertentu | Opini hukum per jenis dokumen (L4.1), metode tanda tangan bisa diatur per jenis, tanda tangan basah selalu tersedia |
| Biaya integrasi membengkak di tenant besar | Perkiraan biaya sebelum operasi massal, batas bulanan, segel badan usaha untuk slip (L4.7) |
| Penegakan longgar dipakai untuk mengirim bupot yang tahu salah | Pengiriman wajib maker-checker, muatan identik dengan hasil hitung (larangan X3), semua pengecualian di Pusat Kepatuhan |

---

## 9. Pertanyaan terbuka

1. **Usulan, menunggu keputusan pemilik:** urutan pembangunan PJAP → TTE → WhatsApp → e-KYC (riset 09). Alasannya: PJAP bernilai tertinggi dan punya cadangan XML; TTE punya jalur basah; aturan WhatsApp tertulis dan dapat diuji; legalitas mitra e-KYC belum pasti. Bahwa EWA tidak dibangun sampai ada opini hukum bukan bagian dari usulan ini (L6).
2. Siapa yang menanggung biaya per operasi (e-KYC, TTE, WhatsApp): diteruskan ke tenant sesuai pemakaian, termasuk dalam paket, atau campuran? Untuk e-KYC, **karyawan tidak pernah menanggung** (L3.3).
3. ~~Platform menjadi PJAP~~ **Diputuskan (28 November 2026):** platform tidak menjadi PJAP di rilis awal. PJAP adalah mitra pihak ketiga, dan penyedia aplikasi tidak mengirim bupot atas nama tenant (larangan X7).
4. PIN WhatsApp: terpisah dari PIN kiosk, atau satu PIN untuk semua kanal tanpa akun?
5. Masa kedaluwarsa tautan slip (usulan 15 menit) dan sesi chat (usulan 10 menit): disetujui?
6. *(Menunggu opini hukum)* Apakah EWA dibangun sama sekali bila opini hukum menyatakan butuh izin khusus dari pemberi kerja atau pembatasan berat?
7. *(Menunggu opini hukum)* Batas persentase EWA (usulan 50% dari upah bersih yang sudah diperoleh) dan siapa default penanggung biaya EWA.
8. Masa berlaku hasil verifikasi NIK sebelum wajib verifikasi ulang (misalnya hanya saat data berubah).
9. Dokumen mana yang wajib TTE per karyawan dan mana yang cukup segel badan usaha.
10. Apakah SMS dipakai sebagai cadangan OTP untuk karyawan tanpa WhatsApp?
11. Apakah aplikasi ini termasuk aplikasi penunjang yang butuh persetujuan DJP menurut PER-5/PJ/2025? Ditanyakan ke mitra PJAP dan DJP.
12. Apakah hasil cocok/tidak dari mitra e-KYC termasuk Data Kependudukan yang dilarang diberikan ke pihak ketiga? Ditanyakan ke Ditjen Dukcapil.
13. Apakah tiap tenant memakai portofolio WhatsApp sendiri, dan bolehkah beberapa entitas berbagi satu portofolio?
14. **Usulan, menunggu keputusan pemilik:** tahap awal WhatsApp hanya notifikasi dan tautan (riset 09); ajukan cuti dan konfirmasi Berita Acara menyusul.
15. Nilai retensi kelas `PESAN_KANAL` (`HANYA_TURUN`, F13.5) untuk pesan dan sesi WhatsApp: ditetapkan lewat DPIA.
16. **Usulan, menunggu keputusan pemilik:** larangan satu kursi memegang pasangan fitur di L8.2, isi paket L8.1, serta butir **[P]** yang dipakai sebagai default menurut PRD Fase 0 §9 butir 15.

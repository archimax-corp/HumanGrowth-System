# Penyaluran Gaji: Integrasi Bank Payroll dan Payroll Manual (per 27 November 2026)

**[TV]** = belum terverifikasi. Biaya bisa berubah, dan sebagian besar belum termasuk PPN. Konfirmasi ke RM bank atau vendor sebelum dipakai di PRD.

## A. Integrasi bank

### A1. Per bank

| Bank / kanal | Format file | H2H / API | Biaya antarbank | Cut-off / batas | Maker-checker |
|---|---|---|---|---|---|
| BCA (KlikBCA Bisnis) | .txt dari Multi-Transaction Converter + file checksum ([Accurate](https://accurate.id/tips-tutorial/cara-menggunakan-bca-payroll-addon/), [HReasily](https://hreasily-help.freshdesk.com/en/support/solutions/articles/72000646425--indonesia-how-to-upload-giro-file-to-bank-bca-portal)). Kode "BIF" untuk BI-FAST bulk. Kolom [TV] | SNAP: intrabank, BI-FAST, RTGS, SKNBI ([developer](https://developer.bca.co.id/en/pages/homepage/snap%20api)). Ada H2H ERP | BI-FAST bulk maks Rp2.100/record ([BCA](https://www.bca.co.id/id/informasi/edukatips/2024/12/20/09/31/manfaatkan-kemudahan-layanan-bi-fast-bulk-transfer-di-klikbca-bisnis-dan-h2h-erp-integration)) | Upload H-1 sebelum tanggal efektif ([BCA Payroll](https://www.bca.co.id/id/bisnis/solusi/cash-management/Payment/Payroll)). BI-FAST korporasi Rp250 juta/transaksi | [TV] |
| Mandiri (Kopra) | CSV/TXT/XLSX dari template ([panduan](https://www.its.ac.id/drpm/wp-content/uploads/sites/71/2026/03/Panduan-Kopra-by-Mandiri-Transfer-ID.pdf)). Maks 50.000 data per file | Kopra H2H, perlu PKS ([Mandiri](https://www.bankmandiri.co.id/variant-kopra-host-to-host)) | Wholesale Rp2.500, Retail Rp0, SKN ±Rp2.900, RTGS ±Rp25.000, BI-FAST ±Rp2.500 ([Mandiri](https://www.bankmandiri.co.id/payroll)) | SKN 15.15 WIB | Minimal 2 peran, akses detail file bisa dibatasi |
| BRI (QLola) | Bulk hingga 50.000 data ([Metro TV](https://www.metrotvnews.com/read/KvJCJ2dR-qlola-by-bri-dukung-pengelolaan-payroll-hingga-50-ribu-data)) | H2H SFTP, STP ([Babel Insight](https://www.babelinsight.id/qlola-bri-sediakan-fitur-otomatisasi-payroll)). SNAP account inquiry dan interbank transfer ([BRI dev](https://developers.bri.co.id/en/snap-bi/api-account-inquiry-external-interbank-transfer)) | [TV] | [TV] | [TV] |
| BNI (BNIDirect) | Mass/Payroll Transfer + checksum ([blog](https://kiakrikil.com/cara-payroll-gaji-karyawan-lewat-bni-direct/)) | [TV] | [TV] | [TV] | [TV] |
| CIMB Niaga (BizChannel) | Dokumen format resmi ([PDF](https://www.cimbniaga.co.id/content/dam/cimb/tb/2026/File-Format-Payroll-Bulk-Payment.pdf)), isi [TV] | [H2H PDF](https://www.cimbniaga.co.id/content/dam/cimb/tb/2026/Host-to-Host-Transaction.pdf), [API SNAP](https://api.cimbniaga.co.id/id/product/3251) | [TV] | [TV] | [TV] |
| Permata | CSV/XLSX ([GajiHub](https://gajihub.com/?p=1640)) | [TV] | Rp1.100/item + LLG/RTGS ([RIPLAY](https://permatabank.com/sites/default/files/2024-07/RIPLAY%20Umum%20-%20Permatae-Busines%20%28PeB%29_Ver%2001.2024.pdf)) | Limit per user | Tingkat otorisasi bisa diatur |
| OCBC | [TV] | [OCBC API](https://www.ocbc.id/id/digital-channel/ocbc-api) | SKN Rp1.000–2.900, RTGS Rp22.500–30.000, BI-FAST Rp2.500 ([tarif](https://www.ocbc.id/id/tarif-dan-biaya/bunga-dan-biaya-korporasi)) | RTGS 14.00 WIB | [TV] |
| BSI, Danamon | [TV] | | | | |

### A2. SNAP dan BI-FAST
- **SNAP (PADG 23/15/PADG/2021):** token B2B ditandatangani SHA256withRSA, transaksi ditandatangani HMAC_SHA512, OAuth 2.0 ([BI](https://www.bi.go.id/id/layanan/Standar/SNAP/default.aspx), [DOKU](https://dashboard.doku.com/docs/docs/jokul-direct/virtual-account/snap-overview)).
- **Layanan SNAP untuk payroll:** account inquiry (validasi nama rekening), intrabank, interbank, RTGS, SKNBI, dan interbank bulk ([BI Guideline](https://www.bi.go.id/elicensing/helps/Guideline%20Verifikasi.pdf)).
- **BI-FAST:** maks Rp2.500 per transfer, Rp250 juta per transaksi ([FAQ BI](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Documents/FAQ_SP_2327021.pdf)).
- **BI-FAST Bulk (sejak 21 Desember 2024):** minimal 20 record, Rp10.000 sampai Rp250 juta per record, maks Rp2.100 per record, berjalan 24/7 ([infobanknews](https://infobanknews.com/hore-mulai-21-desember-bi-fast-mendukung-transaksi-hingga-500-rekening-sekaligus/)).

### A3. Agregator

| Penyedia | Bulk | Biaya | Kontrol |
|---|---|---|---|
| Xendit | 10.000 per batch | Rp2.500 per transaksi sukses ([help](https://help.xendit.co/hc/en-us/articles/360046511691-What-is-the-fee-charged-for-payouts-)) | Webhook [TV] |
| Midtrans Iris | Dashboard dan API | Bank Rp5.000, GoPay Rp1.500, validasi rekening Rp250, sudah termasuk PPN ([docs](https://docs.midtrans.com/docs/how-much-do-you-charge-for-the-disbursement-service)) | Creator ≠ Approver ([docs](https://docs.midtrans.com/docs/disbursement-account-dashboard-usage)) |
| Flip for Business | `POST /v3/disbursement` | [TV] | Callback DONE/CANCELLED, wajib dibalas HTTP 200 dalam 30 detik. Dana batal dikembalikan ke saldo ([docs](https://beta-docs-flip.netlify.app/docs/handling-notification)) |
| OY! | Lebih dari 20.000 penerima | Rp4.000 ([OY](https://www.oyindonesia.com/send-money)) | Tersedia versi API dan tanpa integrasi |
| Durianpay | Bulk dan terjadwal | [TV] ([pricing](https://durianpay.id/pricing)) | Maker-approver ([docs](https://docs.durianpay.id/docs/overview)) |

### A4. Pola vendor HR dan EWA
- **Talenta:** CSV per bank ([fitur](https://talenta.co/fitur/sistem-penggajian/)). Mekari Payroll Disbursement memakai model VA top-up ke 150+ bank ([FAQ](https://help-center.talenta.co/hc/en-us/articles/11810011936793)).
- **Gadjian:** lewat Flip ([help](https://intercom.help/GadjianHQ/id/articles/3114807-integrasi-gadjian-dengan-flip-for-business)) dan BCA lewat Brankas ([blog](https://www.gadjian.com/blog/2024/06/26/sistem-payroll-gaji-bca-gadjian/)).
- **LinovHR:** CSV per bank ([LinovHR](https://www.linovhr.com/en/payroll-modul/)).
- **Tiga pola umum:** file per bank, agregator dengan VA, atau H2H/API langsung.
- **EWA:** Wagely ([TechCrunch](https://techcrunch.com/2024/03/03/wagely-funding-indonesia-earned-wage-access/)) dan GajiGesa (diakuisisi Kredivo, [DealStreetAsia](https://dealstreetasia.com/stories/kredivo-gajigesa-431589)). POJK khusus EWA tidak ditemukan [TV]. Perlakukan sebagai integrasi pihak ketiga dan minta opini hukum.

### A5. Keamanan
- Maker-checker dua lapis.
- Status transfer diambil dari inquiry atau callback.
- File H2H dikirim lewat SFTP. PGP [TV].
- Rekening gaji termasuk data keuangan spesifik menurut UU PDP ([Hukumonline](https://www.hukumonline.com/berita/a/poin-poin-penting-bagi-tim-hr-dalam-melaksanakan-isi-uu-pdp-lt65587caf9a370)). Konsekuensi: enkripsi, masking, dan RBAC.

## Pola desain
1. **Kanal bayar per karyawan, effective-dated:**
   - Jenis kanal: `BANK_API`, `BANK_FILE`, `AGGREGATOR`, `EWALLET`, `CASH`, `MANUAL_TRANSFER`.
   - Bisa dipecah ke beberapa tujuan (split).
   - Rekening divalidasi dengan account inquiry, dan nama rekening dicocokkan dengan nama karyawan.
   - Perubahan rekening wajib di-approve dan diberi masa tunggu.
2. **Payroll run dikunci**, lalu dipecah menjadi batch per kanal × bank sumber × metode. Metode dipilih dengan aturan berikut:
   - Sesama bank: inhouse.
   - BI-FAST bulk bila ≥20 record dan ≤Rp250 juta.
   - BI-FAST tunggal atau SKN untuk sisanya.
   - RTGS untuk nominal di atas batas.
3. **Maker-checker:**
   - Lapis HRIS: payroll admin membuat, Finance/HR Head menyetujui. Ada ambang approval tambahan berdasarkan nilai.
   - Lapis bank: pemegang token melepas transfer.
   - Pembuat batch tidak boleh menyetujui batch yang sama.
4. **Status per transfer:** `DRAFT → APPROVED → SENT → PENDING → SUCCESS | FAILED | RETURNED | CANCELLED`. Pakai idempotency key (partnerReferenceNo).
5. **Retry:** hanya untuk FAILED/RETURNED, dalam batch baru, lewat approval ulang. Tidak ada retry otomatis untuk PENDING.
6. **Format bank sebagai plugin:**
   - Buat checksum dan kontrol total.
   - Simpan hash file dan file terenkripsi.
   - Catat setiap unduhan.
   - Impor laporan hasil bank.
7. **Rekonsiliasi:** cocokkan dengan mutasi rekening (API, MT940, atau CSV) per transfer, per total, dan per biaya. Selisih masuk antrean exception.
8. **Jurnal:**
   - Akrual: Dr Beban Gaji / Cr Utang Gaji, Utang PPh 21, Utang BPJS.
   - Bayar: Dr Utang Gaji / Cr Bank, plus biaya admin.
   - Transfer gagal: tetap di Utang Gaji.
   - Tunai: Cr Kas Lapangan saat tanda terima diunggah.
9. **Audit trail tak bisa diubah** untuk perubahan rekening, approval, unduhan, dan status.

## B. Payroll manual dan tunai

### B1. Dasar hukum
> ⚠️ Rujukan UU 13/2003 di bawah perlu dicek ulang terhadap UU 27/2026 (lihat `04-regulasi-pemerintah.md`).

- **Upah tunai sah:** upah berbentuk uang, dibayar langsung atau lewat bank (PP 36/2021 Pasal 57). Wajib rupiah. Pembayaran dengan pulsa tidak sah ([Hukumonline](https://www.hukumonline.com/klinik/a/gaji-dibayar-pakai-pulsa-memang-boleh-lt612f7f2c84a04/)).
- **Bukti pembayaran upah wajib memuat rincian** (PP 36/2021 Pasal 53). Sanksinya administratif sampai pembekuan usaha ([Hukumonline](https://www.hukumonline.com/klinik/a/sanksi-hukum-bagi-pengusaha-yang-tak-memberikan-slip-gaji-lt5f503bbe3a6af/)).
- **Tempat bayar:** sesuai PK/PP/PKB. Bila tidak diatur, di tempat kerja (Pasal 56).
- **Waktu bayar:** paling lama per bulan. Ada denda keterlambatan ([BPK](https://peraturan.bpk.go.id/Details/161909)) [TV verbatim].
- **Kuasa pihak ketiga:** satu kuasa untuk satu kali bayar (ketentuan lama PP 78/2015) [TV padanan di aturan baru].
- **Slip digital sah** menurut UU ITE ([Hukumonline](https://www.hukumonline.com/klinik/a/bolehkah-slip-gaji-melalui-sms-lt4fe578f09f7b0/)).

### B2. E-wallet
Tidak ditemukan larangan. Syaratnya rupiah, bisa dicairkan pada tanggal bayar, dan diatur di perjanjian kerja. Kesimpulan ini **inferensi [TV]**. Wajib persetujuan tertulis karyawan.

### B3. Dokumentasi tunai dan manual
- **Daftar gaji per amplop:** nama, NIK karyawan, periode, bruto, potongan, neto, tanda tangan atau cap jempol, tanggal, juru bayar, saksi. Bisa dicetak dari sistem lalu fotonya diunggah, atau ditandatangani di tablet dengan foto dan geotag.
- **Peran terpisah:** penyiap amplop, juru bayar, dan verifikator dipegang orang berbeda. Amplop yang tidak diambil masuk status `UNCLAIMED` dengan berita acara.
- **PPh 21 tetap dipotong** apa pun kanalnya (bupot BP21 untuk pegawai harian, [DJP](https://pajak.go.id/sites/default/files/2026-01/Membuat%20Bukti%20Pemotongan%20PPh%20Pasal%2021%20Masa%20Pajak%20Terakhir%20bagi%20Instansi%20Pemerintah_0.pdf)). Syarat deductible biaya gaji tunai [TV].
- **Transfer manual di luar sistem:** status `MANUAL`, wajib bukti transfer dan nomor referensi, direkonsiliasi dengan mutasi, approval tetap dua orang.
- **Impor spreadsheet offline:**
  - Template terkunci dengan validasi skema.
  - Kontrol jumlah baris dan total.
  - Hash file.
  - Tetap melewati approval normal.
- **Skenario campuran:** satu run menghasilkan banyak batch per kanal. Run baru dinyatakan selesai setelah semua batch terekonsiliasi.

## Tidak dicek
- Layout kolom file BCA, BNI, BRI, dan CIMB.
- BSI dan Danamon.
- Status OJK untuk EWA.
- Teks verbatim PP 36/2021 Pasal 54–57 dan 61.
- Beberapa biaya bersumber dari data 2021–2024.

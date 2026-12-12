# Riset 09: Bank, Agregator, dan Mitra Integrasi (per 30 November 2026)

Melengkapi `05-bank-payroll-dan-payroll-manual.md`. Menjawab `PERLU_CEK` dan pertanyaan terbuka di PRD Fase 3, PRD Fase 6, dan bagian kanal bayar PRD Fase 2 Kepatuhan dan Penyaluran. Dokumen ini bukan nasihat hukum.

## Cara membaca label

| Label | Arti di dokumen ini |
|---|---|
| `PRIMER` | Halaman resmi regulator, bank, penyedia, atau Meta dibuka langsung |
| `PRIMER (cuplikan)` | Situs resmi, tetapi yang terbaca hanya cuplikan mesin pencari. Buka halaman aslinya sebelum nilai dinaikkan menjadi `TERVERIFIKASI` |
| `SEKUNDER-KONSISTEN` | Dua sumber independen atau lebih sepakat |
| `SEKUNDER-TUNGGAL` | Satu sumber, termasuk salinan teks peraturan di situs pihak ketiga |
| `BERTENTANGAN` | Sumber saling berbeda |
| `TIDAK DITEMUKAN` | Dicari, tidak ada atau tidak terbaca |

Batas metode:
- Alat pencarian hanya WebSearch dan WebFetch. WebFetch meringkas isi halaman, jadi bunyi pasal yang **tidak** bertanda `(dibaca)` belum dicek kata per kata.
- **Pembaruan kedua (30 November 2026):** PDF yang sudah tersimpan dibaca dengan `pdftotext -layout`, pada bagian yang relevan: PBI 10/2025 beserta penjelasan, FAQ PADG 32/2025, PADG 23/15/PADG/2021, Pedoman Tata Kelola SNAP v1.0, FAQ BI-FAST, PP 36/2021 (Lembaran Negara), UU 27/2026 (OCR JDIH Kemnaker), ILO EWA, dan CIMB H2H. Butir hasilnya bertanda `(dibaca)`.
- **Sebagian hanya gambar:** PDF CIMB "File Format Payroll & Bulk Payment" memuat teks panduan, tetapi contoh kolom Excel/CSV-nya tidak ada di lapisan teks (tangkapan layar), jadi kolomnya tidak terbaca. Tidak ada PDF yang seluruhnya gambar.
- **Batang tubuh PADG 32/2025, Petunjuk Teknis, dan lampiran PADG 3/2026 tidak pernah tersimpan**, jadi belum dibaca.
- Semua angka tetap masuk rule set atau profil adapter berstatus `PERLU_CEK`, sampai dicek manusia (F10.4, B2.3).

---

## Ringkasan

1. **Kerangka izin BI berubah (dibaca langsung).** PBI 10/2025 berlaku 31 Maret 2026. Menurut bunyi pasal, software HR yang hanya meneruskan instruksi tenant lewat API bank tenant **tidak tampak** menjalankan "penerusan perintah transfer dana" (Penjelasan Pasal 10 ayat (4) huruf b: *pengaksepan dan pelaksanaan* perintah) dan **tidak otomatis** Penyelenggara Penunjang (Pasal 1 angka 9, Pasal 62: fungsi yang dialihdayakan **PSP**). Risiko tersisa ada pada "penerusan perintah pembayaran" (Pasal 10 ayat (4) huruf a) yang penjelasannya luas. Tidak ada pengecualian tegas untuk software HR, jadi opini hukum tetap syarat go-live.
2. **SNAP dikelola ASPI sejak 1 September 2023.** Definisi PJP Pengguna Layanan memuat "konsumennya dan/atau dirinya sendiri", sedangkan Non-PJP Pengguna Layanan **hanya** "untuk kepentingan konsumennya" (Pasal 1 angka 7–8). Tenant yang membayar gaji sendiri **tidak terliput secara harfiah**. Sebaliknya, penyedia aplikasi yang berkontrak API untuk para tenant dapat menjadi Non-PJP Pengguna Layanan. Pengembang aplikasi dapat **diverifikasi sendiri** dan menerima surat rekomendasi SRO (Pasal 9 ayat (4) huruf c, Pasal 10 ayat (2) huruf b dan ayat (5) huruf b).
3. **Angka sistem pembayaran kini bersumber BI:** BI-FAST bulk minimal 20 transaksi, maksimal Rp250 juta dan Rp2.100 per transaksi; BI-FAST biasa Rp2.500; SKNBI maksimal Rp1 miliar dan Rp2.900; RTGS untuk nilai Rp100 juta ke atas, biaya maksimal Rp30.000, transaksi nasabah 06.30–16.30 WIB.
4. **Idempotensi pihak luar berumur pendek.** BCA hanya menjamin `X-EXTERNAL-ID` unik pada hari yang sama, dan kunci Midtrans Payouts dihapus setelah 24 jam. Kirim ulang lintas hari dengan kunci yang sama **tidak** aman.
5. **`SUCCESS` bisa berubah.** Xendit mendokumentasikan `SUCCEEDED` → `REVERSED`. Aturan B6.2 (menolak status mundur) harus menerima transisi `SUCCESS → RETURNED`.
6. **Agregator bisa berhenti berhari-hari.** Flip mengalami gangguan sekitar 3/4–7 Oktober 2026 dan BI ikut memantau. Model saldo deposit berisiko pada hari gajian.
7. **WhatsApp berubah per 1 Oktober 2026:** pesan utility di dalam jendela layanan tidak lagi gratis, pesan service berbayar setelah 1.000 pesan gratis per nomor per bulan. Sejak 2026 nomor telepon bisa hilang dari webhook (BSUID/username).
8. **Dukcapil:** salinan Permendagri 17/2023 melarang pengguna memberikan data kependudukan ke pihak ketiga dan memungut biaya dari masyarakat. Model "mitra e-KYC menjual hasil verifikasi" butuh pemeriksaan kontrak, dan biaya tidak boleh dibebankan ke karyawan.
9. **PJAP:** salinan PER-5/PJ/2025 memuat lima layanan wajib (termasuk bukti potong elektronik), masa penunjukan 6 tahun, infrastruktur di Indonesia, dan kewajiban PJAP memberitahukan serta mengawasi kerja samanya. Daftar resmi 2026 tidak ditemukan.
10. **EWA:** tidak ditemukan POJK/PBI khusus. Praktik pasar melebar ke produk mirip kredit (wagely "Gaji Besar": 0,75–2 kali gaji, potongan 3–6 bulan). Rekomendasi: jangan dibangun sampai ada opini hukum.
11. **PP 33/2026 (pelaksana UU PDP) berlaku 16 Januari 2027**, mencakup transfer lintas batas. Relevan langsung untuk WhatsApp.

---

## 1. SNAP dan perizinan

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| Pengelolaan SNAP beralih dari BI ke ASPI sejak 1 September 2023 | `PRIMER` | [BI, Standar SNAP](https://www.bi.go.id/id/layanan/Standar/SNAP/default.aspx) | B10.1: verifikasi melalui ASPI/bank |
| Dokumen SNAP direvisi ke versi 1.0.2 (September 2024) | `PRIMER` | [ASPI API Dev Portal](https://apidevportal.aspi-indonesia.or.id/) | B2.3: profil adapter menyimpan versi SNAP |
| Penyedia Layanan = PJP (Pasal 1 angka 5). PJP Pengguna Layanan: "untuk kepentingan konsumennya **dan/atau dirinya sendiri**" (angka 7). Non-PJP Pengguna Layanan: "untuk kepentingan **konsumennya**" (angka 8) | `PRIMER` (dibaca) | [PADG 23/15/PADG/2021](https://www.bi.go.id/elicensing/helps/PADG_231521_SNAP.pdf) | Tenant untuk diri sendiri tidak terliput secara harfiah. Penyedia aplikasi **jangan** menjadi pihak kontrak API |
| Konsumen = pemilik akun/rekening atau pihak yang memanfaatkan jasa Penyedia/Pengguna Layanan (Pasal 1 angka 9). Tenant sebagai pemilik rekening adalah Konsumen bank | `PRIMER` (dibaca); penerapan ke tenant inferensi | idem | Dasar argumen tenant = nasabah bank, bukan Non-PJP Pengguna Layanan. Perlu jawaban bank/ASPI |
| **Pengembang sistem/aplikasi** boleh memakai aplikasi uji (Pasal 9 ayat (4) huruf c), diverifikasi terpisah bila bekerja sama dengan Penyedia atau Pengguna Layanan (Pasal 10 ayat (2) huruf b), dan menerima surat rekomendasi (ayat (5) huruf b) | `PRIMER` (dibaca) | idem | **B10.1: verifikasi pengembang untuk platform; apakah satu surat berlaku lintas tenant perlu ditanya ke ASPI** |
| Wajib: uji di Developer Site, uji fungsionalitas, prosedur dan dokumentasi, permintaan verifikasi ke SRO, patuh hukum (Pasal 16 ayat (1)). Pengajuan dilakukan **Penyedia Layanan** sekaligus untuk penggunanya (Pasal 16 ayat (2)), dan wajib bila akan bekerja sama dengan Non-PJP (Pasal 20 ayat (2)). SRO boleh memungut biaya dengan persetujuan BI (Pasal 10 ayat (6)) | `PRIMER` (dibaca) | idem | B10.1: urutan checklist; bank yang mengajukan |
| Bank wajib memastikan Non-PJP menerapkan SNAP, kontraknya sesuai standar, dan memenuhi Pasal 16 (Pasal 14 ayat (2), 16 ayat (4)). Aturan penerapan bagi PJP Pengguna berlaku mutatis mutandis bagi Non-PJP (Pasal 28). Non-PJP **dan pihak lainnya** wajib menyampaikan data menurut tata cara BI (Pasal 29 ayat (3)). BI dapat mengawasi pihak yang bekerja sama (Pasal 30 ayat (2)). Sanksi: teguran, penghentian termasuk kerja sama, pencabutan izin **PJP** (Pasal 31) | `PRIMER` (dibaca) | idem | B10.1 |
| Tenggat integrasi pengguna: 30 Juni 2022, 30 Juni 2024, dan 30 Juni 2025 untuk UMKM dan nirlaba (Pasal 26). Semua sudah lewat | `PRIMER` (dibaca) | idem | Integrasi baru langsung memakai SNAP |
| Kegagalan pelindungan data: pemberitahuan tertulis maksimal **3×24 jam** sejak diketahui ke konsumen, mitra, dan/atau otoritas; laporan Non-PJP ke BI lewat Penyedia Layanan. Kewajiban dicantumkan di kontrak | `PRIMER` (dibaca, v1.0 Agustus 2021; versi ASPI terbaru belum dibandingkan) | [Pedoman Tata Kelola](https://www.bi.go.id/id/layanan/Standar/SNAP/Documents/SNAP_Pedoman_Tata_Kelola.pdf) | B15, B10.1: SLA insiden mengikuti kontrak bank |
| Permohonan diajukan melalui e-Licensing. Uji terdiri atas uji internal Penyedia dan uji end-to-end dengan Pengguna, dilampiri berita acara | `PRIMER (cuplikan)` | [Guideline Verifikasi BI](https://www.bi.go.id/elicensing/helps/Guideline%20Verifikasi.pdf), [PADG SNAP](https://www.bi.go.id/elicensing/helps/PADG_231521_SNAP.pdf) | B10.1. Alur setelah pengalihan ke ASPI perlu dicek |
| BCA: pengguna ber-PJP, atau Non-PJP yang memakai API untuk konsumennya, mengajukan verifikasi ke BI lebih dulu | `PRIMER (cuplikan)` | [BCA Migrasi SNAP](https://www.bca.co.id/en/Campaign/2023/Migrasi-SNAP) | B10.1 |
| BCA: penerima fasilitas yang bekerja sama dengan **Pihak Pendukung** wajib memastikan pihak itu memenuhi standar regulator/BCA dan menjaga kerahasiaan data | `PRIMER (cuplikan)` | [Ketentuan Fasilitas API BCA](https://www.bca.co.id/-/media/Files/Bisnis/solusi/API/20240220-ebs-0098-c-2024-ind) | Mendukung model "tenant pihak kontrak, penyedia aplikasi pihak pendukung" |
| Token: `SHA256withRSA` atas `client_ID\|X-TIMESTAMP`. Transaksi: `HMAC-SHA512` Base64. Token 900 detik (contoh BCA) | `PRIMER` | [BCA Dokumentasi](https://developer.bca.co.id/id/Dokumentasi) | B2.2 `autentikasi`, B9.3 |
| PBI 23/6/2021, 23/7/2021, 23/11/2021 **beserta peraturan pelaksanaannya** tetap berlaku sepanjang tidak bertentangan (Pasal 184); standar yang berjalan tetap dapat dipakai (Pasal 181); PBI 22/23/2020 dicabut (Pasal 185). PADG 23/15 berdasar PBI 22/23, 23/6, dan 23/11 | `PRIMER` (dibaca) | [PBI 10/2025](https://www.bi.go.id/id/publikasi/peraturan/Documents/PBI-102025.pdf) | PADG SNAP **masih dapat dipakai** sepanjang tidak bertentangan (inferensi dari Pasal 181 dan 184). Mengganti `TIDAK DITEMUKAN` versi sebelumnya |

### 1.1 Apakah software HR perlu izin PJP?

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| PBI 10/2025 berlaku 31 Maret 2026 (Pasal 186). "Setiap pihak yang bertindak sebagai PJP … harus memperoleh izin dari Bank Indonesia" (Pasal 37 ayat (1)). Paket 1 (1A/1B), 2, 3 (Pasal 34–35) | `PRIMER` (dibaca) | [PBI 10/2025](https://www.bi.go.id/id/publikasi/peraturan/Documents/PBI-102025.pdf); [FAQ PADG 32/2025](https://www.bi.go.id/id/publikasi/peraturan/Documents/FAQ-PADG-322025.pdf) butir 12, 14, 27 | Bagian 7 PRD Fase 3 |
| Jasa = penatausahaan sumber dana dan penerusan transaksi. Penerusan = (a) data transaksi dan **perintah pembayaran**; dan/atau (b) **perintah transfer dana** (Pasal 10 ayat (2), (4)) | `PRIMER` (dibaca) | idem | Dasar uji kategori |
| **(b) sempit:** "pengaksepan dan pelaksanaan perintah transfer dana yang sumber dananya bukan berasal dari akun yang ditatausahakan" PSP itu; contoh remitansi (Penjelasan Pasal 10 ayat (4) huruf b). "Digital" = lewat aplikasi mobile/web untuk Pengguna Jasa (Penjelasan Pasal 34) | `PRIMER` (dibaca) | idem | Aplikasi tidak mengaksep atau melaksanakan transfer (bank yang melakukannya): **tidak tampak (b) menurut bunyi teks**. Koreksi: versi sebelumnya menilai (b) sebagai risiko utama |
| **(a) luas:** perintah pembayaran diteruskan "melalui alat, media, dan/atau seperangkat prosedur …" (Penjelasan Pasal 10 ayat (4) huruf a); contoh acquirer dan payment gateway (Penjelasan Pasal 34 ayat (3)) | `PRIMER` (dibaca) | idem | **Risiko tersisa.** Hindari ciri gateway: menerima dana, rekening penampung, biaya per transaksi, kontrak API atas nama penyedia |
| Penyelenggara Penunjang "menunjang penyelenggaraan … yang **dilakukan oleh PSP dan/atau peserta**" (Pasal 1 angka 9). Kerja samanya untuk **mengalihdayakan fungsi** PSP lewat perjanjian (Pasal 62 ayat (1) dan penjelasan; contoh platform managed services untuk inisiasi). PSP wajib memegang kendali; penunjang tidak dapat mengakses/menatausahakan sumber dana (Pasal 62 ayat (2) huruf c dan penjelasan) | `PRIMER` (dibaca) | idem | Vendor **milik tenant** tanpa perjanjian alih daya dengan bank tidak tampak memenuhi definisi. Menjadi reseller, managed service, atau kanal resmi bank **dapat** memenuhinya (inferensi) |
| Kritikal/penting: layanan pada tahap **inisiasi**, otorisasi, kliring, setelmen (Pasal 65 ayat (5)). Standar: pratransaksi/pascatransaksi (ayat (6)). Kritikal = untuk PSP utama dan/atau PSP lain dalam ambang tertentu; penting = PSP selain utama dalam ambang tertentu (Penjelasan Pasal 65 ayat (2)) | `PRIMER` (dibaca) | idem | Rekap, file bank, rekonsiliasi lebih dekat ke standar; kirim instruksi dekat ke inisiasi (inferensi) |
| Kritikal/penting wajib daftar maksimal 3 tahun sejak berlaku, yaitu 31 Maret 2029, termasuk yang sudah bekerja sama (Pasal 67 ayat (3), (6); FAQ butir 20–21). Pemohon: penunjang dan/atau PSP; syarat SDM, proses, teknologi. PSP wajib bekerja sama dengan yang **terdaftar** (Pasal 68). Standar tidak disebut dalam kewajiban daftar | `PRIMER` (dibaca) | [PBI 10/2025](https://www.bi.go.id/id/publikasi/peraturan/Documents/PBI-102025.pdf); [FAQ PADG 32/2025](https://www.bi.go.id/id/publikasi/peraturan/Documents/FAQ-PADG-322025.pdf) | Mengganti sumber Baker McKenzie |
| Kewajiban penunjang: manajemen risiko SDM/proses/teknologi dan asesmen berkala (Pasal 69). Perjanjian kritikal/penting: keamanan dan pelindungan data, BCP/DRP, kapabilitas keuangan, kewajiban ke BI (Pasal 70 ayat (2)). Sanksi penunjang terdaftar: teguran, larangan/pembatasan kerja sama, penghapusan dari daftar (FAQ butir 24) | `PRIMER` (dibaca) | idem | Checklist cadangan bila opini hukum menyatakan penunjang |
| PSP dapat bekerja sama dengan PSP lain, penunjang, dan/atau "pihak lain" (Pasal 58 ayat (1)); wajib perjanjian tertulis (ayat (2)), **uji tuntas** legalitas, risiko, TI, dependensi (Pasal 59), dan penghentian bila merugikan/melanggar/diminta BI (Pasal 61). Kerja sama yang berdampak pada tahapan pemrosesan butuh persetujuan BI (Pasal 53) | `PRIMER` (dibaca) | idem | Bank dapat meminta uji tuntas penyedia aplikasi; siapkan paket bukti |
| BI dapat berkoordinasi dengan pihak berwenang atas penyelenggaraan yang diduga **tanpa izin** (Pasal 169) | `PRIMER` (dibaca) | idem | Risiko bila kualifikasi salah |
| Pernyataan eksplisit bahwa software HR/ERP bebas izin | `TIDAK DITEMUKAN` (27 butir FAQ dan pasal PBI terkait dibaca; batang tubuh PADG 32/2025 belum) | – | Opini hukum tetap gerbang go-live |
| PBI 10/2026 (Data Sistem Pembayaran) berlaku 29 Oktober 2026. Pertukaran data di luar infrastruktur BI: PSP wajib memenuhi standar minimum kontrak | `PRIMER` | [PBI 10/2026](https://www.bi.go.id/id/publikasi/peraturan/Pages/PBI_102026.aspx) | B10.1, B13.1: klausul data mutasi di PKS |

**Kesimpulan (inferensi dari bunyi pasal, bukan opini hukum):** (1) model X7, yaitu tenant berkontrak, memerintah, dan memegang kredensial, sedangkan penyedia tidak memegang dana, tidak menjadi pihak kontrak API, dan tidak mengenakan biaya per transfer, **tidak tampak** sebagai PJP dan **tidak otomatis** Penyelenggara Penunjang. (2) Penilaian berubah bila penyedia berkontrak sendiri dengan bank/agregator, memakai satu kredensial platform, menampung dana, atau menjadi kanal alih daya bank. (3) Frasa "penerusan perintah pembayaran" yang luas dan PADG 32/2025 yang belum dibaca membuat opini hukum dan pertanyaan tertulis ke BI (bicara@bi.go.id, 131) tetap wajib.

---

## 2. BI-FAST, SKNBI, dan RTGS

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| BI-FAST (ICT, BCT, RFP, DDT): maksimal Rp250 juta per transaksi; bank boleh menetapkan batas lebih rendah | `PRIMER` | [BI Infrastruktur Ritel](https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/infrastruktur/default.aspx) | B4.2: batas = `min(BI, bank, kontrak)` |
| Biaya maksimal ke nasabah: ICT Rp2.500; **BCT Rp2.100 per transaksi individual** | `PRIMER` | idem | B4.3 |
| BCT minimal **20 transaksi** per instruksi, sejak 21 Desember 2024 | `PRIMER` | [Siaran pers 26/279](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2627924.aspx), [Cerita BI](https://www.bi.go.id/id/publikasi/ruang-media/cerita-bi/Pages/cara-penggunaan-fitur-bifast.aspx) | B4.1 butir 2 |
| BCT: minimum Rp10.000 per transaksi dan maksimum jumlah baris per instruksi | `TIDAK DITEMUKAN` di BI (Rp10.000 hanya dari riset 05 sekunder) | – | Ambil dari profil adapter |
| Ketersediaan BCT bertahap, hanya peserta yang siap (butir 32) | `PRIMER` (dibaca) | [FAQ BI-FAST](https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/infrastruktur/Documents/FAQ_BI-FAST.pdf) | B2.2 `transfer_bulk` dinyatakan per bank |
| BI-FAST 24/7 tanpa batasan jam operasional (butir 14) | `PRIMER` (dibaca) | idem | B4.2. Jam bank tetap dicek |
| **Nasabah BPR tidak dapat memakai BI-FAST**, kecuali lewat kerja sama BPR dengan Bank Umum; bank non-peserta tidak dapat menerima maupun mengirim (butir 34–35) | `PRIMER` (dibaca) | idem | **B4.1: cek kepesertaan bank tujuan sebelum memilih BI-FAST; alternatif SKN/RTGS/manual** |
| PADG 3/2026 (perubahan ketiga PADG 17/2023) berlaku 31 Maret 2026; peserta wajib uji tuntas Penyelenggara Penunjang. Halaman ringkasan tidak memuat perubahan angka batas | `PRIMER` | [PADG 3/2026](https://www.bi.go.id/id/publikasi/peraturan/Pages/PADG_032026.aspx) | Cek lampiran PDF |
| SKNBI transfer dana: maksimal Rp1 miliar per DKE | `PRIMER` | [BI Infrastruktur](https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/infrastruktur/default.aspx), [PADG 21/11/2019](https://www.bi.go.id/id/publikasi/peraturan/Pages/PADG_211119.aspx) | B4.1 butir 4: SKN sampai Rp1 miliar, di atasnya RTGS |
| SKNBI biaya maksimal nasabah Rp2.900 | `PRIMER`. FAQ BI tahun 2019 menyebut Rp3.500 (angka lama) | idem | B4.2. Nilai `05` dikonfirmasi |
| SKNBI: buka 06.30; setelmen 08.00, 09.00, … 15.00, dan 16.45; tutup 16.45. Cut-off **bank** lebih awal | `PRIMER`. FAQ lama menyebut 16.30 | idem | B4.4: cut-off dari profil adapter, bukan jadwal BI |
| SKNBI "pembayaran reguler" (satu ke banyak): Rp1 miliar per rincian, maksimal Rp5.000 per rincian | `PRIMER` | idem | Jangan dipakai sebagai default bulk: lebih mahal dari BCT |
| RTGS biaya maksimal nasabah Rp30.000 | `PRIMER` | [BI-RTGS](https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/nilai-besar/rtgs/default.aspx) | B4.2 |
| RTGS transaksi nasabah 06.30–16.30 WIB; tutup sistem 19.00; dana maksimal 2 jam sejak bank menerima perintah | `PRIMER` | idem | B4.4 |
| RTGS: "di atas Rp100 juta" (FAQ BI-FAST butir 5, dibaca) atau "Rp100 juta atau lebih" (halaman BI-RTGS) | `BERTENTANGAN` (tepat Rp100 juta) | FAQ BI-FAST vs BI-RTGS | Uji nilai tepat Rp100 juta |
| Jam layanan akhir tahun diubah lewat siaran pers (contoh 31 Desember 2025) | `PRIMER (cuplikan)` | [SP 27/303](https://www.bi.go.id/id/publikasi/ruang-media/news-release/Pages/sp_2730325.aspx) | B4.2: jam per **tanggal**, bukan hanya per hari kerja |
| Kasus pembobolan lewat BI-FAST sampai Maret 2025; BPK menilai deteksi fraud BI-FAST kurang efektif | `SEKUNDER-KONSISTEN` | [Kontan](https://keuangan.kontan.co.id/news/bpk-temukan-kelemahan-bi-fast-insiden-fraud-berpotensi-terulang), [Tirto](https://tirto.id/bi-cermati-perkembangan-kasus-pembobolan-bank-via-bi-fast-hnsC), [Bisnis](https://finansial.bisnis.com/read/20251221/90/1938532/sederet-fakta-soal-peretasan-rp200-miliar-via-bi-fast-apa-langkah-ojk) | Menguatkan B7, B8 |

---

## 3. API bank

Tanda "–" berarti tidak ada di halaman publik yang terbaca, bukan berarti bank tidak menyediakannya.

| Bank | Yang terdokumentasi publik | Sandbox | Inquiry nama | Status/callback | Idempotensi | Bulk/payroll API | Label dan sumber |
|---|---|---|---|---|---|---|---|
| **BCA** | Intrabank (`v1.0/transfer-intrabank`), interbank switching/BI-FAST (`v2.0/transfer-interbank`, `transferType` 1/2, `purposeCode` wajib untuk 2), SKNBI, RTGS, saldo, mutasi (maksimal 31 hari dan 20.000 baris) | Ya, untuk intrabank, interbank, SKNBI, RTGS, inquiry, status | Internal dan External Account Inquiry | Transaction Status Inquiry (31 hari ke belakang); notifikasi gagal RTGS/SKNBI | `X-EXTERNAL-ID` numerik, unik **pada hari yang sama**; duplikat HTTP 409; timeout 504 | – | `PRIMER` ([SNAP API](https://developer.bca.co.id/en/Pages/HomePage/SNAP-API), [Sandbox](https://developer.bca.co.id/en/Sandbox), [Dokumentasi](https://developer.bca.co.id/id/Dokumentasi) bagian saldo/mutasi/VA). Detail transfer `PRIMER (cuplikan)` |
| **BRI** | External inquiry (`serviceCode` 16 interbank, 81 BI-FAST), transfer (18/80), transfer BI-FAST memakai `referenceNo` dan `externalId` dari inquiry, mutasi SNAP v2.1, MT940 lewat SFTP/email | Ya (`sandbox.partner.api.bri.co.id`) | Ya | Halaman Transaction Status Inquiry ada, isi gagal terbaca | Panjang `X-EXTERNAL-ID` `BERTENTANGAN` antarhalaman (36 dan 9) | – | `PRIMER (cuplikan)` ([Interbank](https://developers.bri.co.id/en/snap-bi/api-account-inquiry-external-interbank-transfer), [Rekonsiliasi](https://developers.bri.co.id/en/docs/reconciliation-procedure)) |
| **Mandiri** | Transfer (SKN, RTGS, online, BI-FAST), **pembayaran payroll**, saldo, riwayat, verifikasi nama. Syarat: nasabah giro aktif, badan hukum, izin ≥1 tahun, memakai ERP/sistem, PKS | Ya ("Try the Self API") | Ya | Review status transaksi | Spesifikasi di balik pendaftaran | Payroll disebut, spesifikasi tidak publik | `PRIMER` ([Mandiri API](https://bankmandiri.co.id/en/web/guest/mandiri-api)) |
| **BNI** | SDK: saldo, inquiry internal/eksternal, intrabank, interbank, RTGS, SKNBI, status | Opsi lingkungan sandbox di SDK PHP | Ya | Status inquiry | – | Tidak ada metode payroll/bulk | `SEKUNDER-TUNGGAL` (paket resmi, rilis terakhir September 2024: [PyPI](https://pypi.org/project/bnipython/)) |
| **CIMB Niaga** | Portal sandbox swadaya dan kepatuhan SNAP; produk API yang terlihat QRIS, VA, binding. **H2H file lewat FTP:** Bulk Payment/Payroll, rekening CIMB, SKN, RTGS, **BI-FAST**, OCTO Pay; acknowledgement terenkripsi (dibuka dengan Company Key); approver masuk lewat situs; return file | Ya (API) | – | Acknowledgement dan return file | – | Bulk/payroll lewat H2H file, bukan API | H2H `PRIMER` (dibaca, [PDF](https://www.cimbniaga.co.id/content/dam/cimb/tb/2026/Host-to-Host-Transaction.pdf)); API `PRIMER (cuplikan)` ([portal](https://api.cimbniaga.co.id)). `product/3251` kini **404** |
| **OCBC** | Intrabank, interbank (SKN, RTGS, online, BI-FAST), cek penerima, saldo, status VA | Tidak disebut | Ya ("beneficiary checker") | – | – | Payroll ada di menu lain, bukan API | `PRIMER` ([API OCBC](https://www.ocbc.id/en/korporasi/digital-bisnis/integrasi-api/api-ocbc)) |

Dampak PRD:
- B2.2: `transfer_bulk` lewat API publik **belum terbukti** di satu bank pun. Rancang pengiriman satu per satu; bulk hanya kemampuan opsional.
- B3 bergantung pada External Account Inquiry. BRI menunjukkan referensi inquiry dipakai lagi saat transfer, jadi kontrak adapter perlu menyimpan token inquiry.
- B5.3: idempotensi bank tidak permanen. Lihat B5.3–B5.4 di Daftar perubahan PRD.

## 4. Agregator

| Penyedia | Terdokumentasi | Label dan sumber |
|---|---|---|
| **Xendit** | `idempotency-key` ≤100 karakter per business ID; isi berbeda → `DUPLICATE_ERROR`; isi sama → objek pertama (v3). Status termasuk `PENDING_COMPLIANCE_ASSESSMENT`, `CANCELLED`, `REVERSED`, kode gagal `ACCOUNT_NAME_MISMATCH`. **`SUCCEEDED` dapat menjadi `REVERSED`** | `PRIMER` ([v3](https://docs.xendit.co/apidocs/create-payout-v3.md), [lifecycle](https://docs.xendit.co/docs/payout-status-lifecycle.md)). Kecocokan v3 untuk IDR domestik belum dicek |
| | Webhook diamankan **token statis** `x-callback-token`, balas 200 dalam 30 detik, ulang otomatis 24 jam. Mode uji tersedia | `PRIMER (cuplikan)` (docs.xendit.co) |
| | Indonesia: BI-FAST ±15 menit, maks Rp250 juta; RTGS ±2 jam, cut-off 14.00 WIB; e-wallet memakai nomor ponsel; panjang keterangan beda per bank (BNI/Mandiri 14, BCA 15/30) | `PRIMER` ([Indonesia](https://docs.xendit.co/docs/payouts-indonesia)) |
| | Inquiry nama rekening | `TIDAK DITEMUKAN` |
| **Midtrans Payouts (Iris)** | Skema **Aggregator** (deposit) dan **Facilitator** (dana dari rekening tenant sendiri) | `PRIMER` ([overview](https://docs.midtrans.com/docs/disbursement-overview)) |
| | `X-Idempotency-Key` ≤100, **dihapus setelah 24 jam (tengah malam UTC)**; kunci API Creator dan Approver terpisah; sandbox; `Iris-Signature` = SHA512(isi + merchant key) | `PRIMER (cuplikan)` ([header](https://docs.midtrans.com/reference/https-header), [validasi notifikasi](https://docs.midtrans.com/reference/validating-payout-notification)) |
| | Validasi rekening disebut di halaman produk; endpoint tidak terbaca. Indeks `llms.txt` yang terbaca tidak memuat halaman Payouts | `PRIMER (cuplikan)` / `TIDAK DITEMUKAN`. **Tanyakan apakah Payouts masih menerima merchant baru** |
| **Flip** | `POST /v3/disbursement`, `Idempotency-Key`, inquiry rekening (`SUCCESS`, `INVALID_ACCOUNT_NUMBER`, `SUSPECTED_ACCOUNT`, `BLACK_LISTED`, `CLOSED`, dll.) dengan callback, default Rp10 miliar per hari, `PENDING` jangan dikirim ulang, sandbox | `SEKUNDER-TUNGGAL`: situs [beta-docs](https://beta-docs-flip.netlify.app/docs/faq/disbursement-faq) di netlify.app, bukan domain flip.id |
| | **Gangguan sekitar 3/4–7 Oktober 2026**, saldo sempat tidak bisa dipakai, BI memantau. Penyebab, dampak ke Flip for Business, dan kondisi November tidak ditemukan | `SEKUNDER-KONSISTEN` (tanggal mulai `BERTENTANGAN`) ([Kompas](https://money.kompas.com/read/2026/10/09/092110026/bi-turun-tangan-pantau-penanganan-gangguan-transaksi-di-aplikasi-flip), [Bisnis](https://teknologi.bisnis.com/read/20261007/84/2010633/bos-flip-pastikan-saldo-pengguna-kembali-bisa-dipakai-minta-maaf-sempat-error)) |
| **OY!** | Account inquiry, host staging, API key + whitelist IP. Aturan idempotensi, callback, dan batas tidak terbaca (halaman 404 saat dibuka langsung) | `PRIMER (cuplikan)` ([docs](https://api-docs.oyindonesia.com)) |
| **Durianpay** | Alur SNAP: `/account-inquiry-external` dan `/emoney/account-inquiry` sinkron (nama e-wallet sering disamarkan, misalnya "Axx Pxxxxxx"); tidak ada pencocokan nama. API lama usang sejak Q2 2025 | `PRIMER` ([recipients](https://docs.durianpay.id/docs/checking-recipients)) |
| | Dua kunci idempotensi, sandbox SNAP, webhook RSA-2048/SHA-256 | `PRIMER (cuplikan)` ([idempotent](https://docs.durianpay.id/docs/idempotent-request-implementation-guide), [webhook](https://docs.durianpay.id/docs/handling-webhooks)) |
| **Izin BI** | Baris register: PT Midtrans kategori 2; PT Sinar Digital Terdepan (Xendit) kategori 1 dan 2, dicek 11 September 2026. Label lama dikonversi ke paket setelah evaluasi BI | `SEKUNDER-TUNGGAL` ([Webarq](https://www.webarq.com/blog/best-payment-gateway-indonesia)). Register BI tidak bisa disaring lewat WebFetch |
| | Status izin Flip, OY!, Durianpay saat ini | `TIDAK DITEMUKAN` (hanya klaim sendiri/ulasan) |
| | Gateway yang menerima dana wajib memisahkannya dari rekening operasional (PADG 32/2025 Pasal 182) | `SEKUNDER-TUNGGAL` (Webarq) |

## 5. Gaji ke e-wallet

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| PP 36/2021 Pasal 57: "Upah dapat dibayarkan secara langsung kepada Pekerja/Buruh atau melalui bank"; lewat bank harus sudah dapat diuangkan pada tanggal bayar. Pasal 54: rupiah, dibayar seluruhnya. Pasal 53 ayat (3): menurut PK/PP/PKB. E-wallet tidak disebut | `PRIMER` (dibaca) | PP 36/2021 (salinan Lembaran Negara 2021 No. 46); [Hukumonline](https://www.hukumonline.com/klinik/a/gaji-dibayar-pakai-pulsa-memang-boleh-lt612f7f2c84a04/) | B12: e-wallet lebih lemah dari kesimpulan riset 05 |
| Upah boleh dibayar ke pihak ketiga berdasarkan surat kuasa; kuasa harus mencantumkan **batasan waktu atau periode** (Pasal 53 ayat (4) dan penjelasan). Syarat "satu kuasa satu kali bayar" tidak ada di pasal ini (riset 05 merujuk PP 78/2015) | `PRIMER` (dibaca) | PP 36/2021 (salinan Lembaran Negara 2021 No. 46) | **P3.4, B8.4: ganti syarat satu kali bayar dengan batas waktu/periode; satu kali boleh tetap sebagai kebijakan produk** |
| UU 27/2026: PK tertulis memuat "besarnya Upah dan cara pembayarannya" (Pasal 77 ayat (1) huruf e); "bentuk dan cara pembayaran Upah" bagian kebijakan pengupahan (Pasal 134 ayat (4) huruf f); wajib bayar sesuai kesepakatan (Pasal 135 ayat (3)). Penelusuran kata: ketentuan bank atau uang elektronik untuk upah **tidak ditemukan** | `PRIMER` (dibaca, teks OCR berderau) | [JDIH Kemnaker](https://jdih.kemnaker.go.id/asset/data_puu/2026uu027.pdf) | B12.2: cara bayar tertulis di PK. Rincian menunggu PP pelaksana |
| Pasal 310: peraturan pelaksana UU 13/2003 dan UU 6/2023 masih tetap berlaku sepanjang tidak bertentangan. Pasal 312: aturan baru maksimal 1 tahun | Pasal 310 `PRIMER` (dibaca, OCR); Pasal 312 `SEKUNDER-TUNGGAL` | idem; [regulasikerja.com](https://regulasikerja.com/teks/uu-27-2026/) | Rujukan PP 36/2021 masih dipakai, berstatus sementara |
| Batas uang elektronik registered Rp20 juta saldo dan Rp40 juta per bulan sejak 1 Juli 2022; unregistered Rp2 juta | `SEKUNDER-KONSISTEN`, sumber tahun 2022. Perubahan 2025–2026 `TIDAK DITEMUKAN` | [Kontan](https://keuangan.kontan.co.id/news/limit-saldo-uang-elektronik-naik-bi-atur-pengelolaan-dana-mengendapnya), [Bisnis](https://finansial.bisnis.com/read/20220419/90/1524565/saldo-gopay-ovo-e-money-dll-bisa-diisi-sampai-rp20-juta-per-1-juli-2022) | B12.3: rule set |
| Nama e-wallet sering disamarkan | `PRIMER` | [Durianpay](https://docs.durianpay.id/docs/checking-recipients) | B3.2: tambah hasil `TIDAK_DAPAT_DINILAI` |
| Biaya akibat ganti bank tidak boleh dibebankan ke karyawan | `SEKUNDER-TUNGGAL` | Hukumonline bank | B4.3/pertanyaan 6: jangan beri opsi biaya transfer memotong gaji sebelum opini hukum |

## 6. Mutasi MT940 dan CSV

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| MT940: 20, 25, 28C, 60F, 62F wajib; 61/86 berulang; 86 tanpa 61 berlaku untuk seluruh pesan; 60F biasanya sama dengan 62F hari sebelumnya | `SEKUNDER-KONSISTEN` | [ING](https://assets.ing.com/m/4dac40a51dd3ec00/original/ING-Format-Description-Structured-MT940-MT942-1.pdf), [CSOB](https://www.csob.sk/documents/11005/123723/SWIFT_format_description_MT940.docx) | P5.1: cek kesinambungan saldo 60F/62F dan nomor 28C |
| BCA: MT940 format SWIFT **atau format BCA sendiri**; sejak 14 September 2024 dikirim tiap hari kalender lewat SWIFT | `PRIMER (cuplikan)` | [BCA MT940](https://www.bca.co.id/id/bisnis/solusi/cash-management/Account-dan-Liquidity/MT940) | P5.1: parser per bank |
| Mandiri EBS: MT940, MT942, MT950 lewat email, MFT, Kopra, SWIFT | `PRIMER (cuplikan)` | [Mandiri EBS](https://www.bankmandiri.co.id/layanan-electronic-banking-statement) | P5.1 |
| BRI: MT940 lewat SFTP atau email | `PRIMER (cuplikan)` | [BRI](https://developers.bri.co.id/en/docs/reconciliation-procedure) | P5.1, B13.1 |
| Kolom CSV BCA, Mandiri, BRI, BNI, CIMB; isi 61/86 versi bank Indonesia; MT940 BNI | `TIDAK DITEMUKAN` | – | P5.1 tetap pemeta kolom berversi |
| Akhir dukungan MT940 ke camt.053 | `TIDAK DITEMUKAN` | – | Buat parser sebagai plugin |
| Panjang keterangan dapat 14 karakter | `PRIMER` | [Xendit](https://docs.xendit.co/docs/payouts-indonesia) | P3.3/P5.2: kode referensi ≤14 karakter alfanumerik |

## 7. PJAP

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| PER-5/PJ/2025 berlaku 2 Mei 2025, mencabut PER-11/PJ/2019 s.t.d.d. PER-10/PJ/2020 | `SEKUNDER-KONSISTEN` | [DDTC News](https://news.ddtc.co.id/berita/nasional/1813810/ada-pembaruan-sistem-pajak-djp-revisi-ketentuan-soal-pjap), [Pajakku](https://pajakku.com/artikel/jenis-layanan-pjap-terbaru-berdasarkan-per-5pj2025) | L2.1 |
| Lima layanan wajib: validasi status WP, **bukti potong elektronik**, e-Faktur, kode billing, penyaluran SPT. Aplikasi penunjang butuh persetujuan DJP | `SEKUNDER-KONSISTEN` | [DDTC teks](https://perpajakan.ddtc.co.id/id/sumber-hukum/peraturan-pusat/peraturan-direktur-jenderal-pajak-per-5pj2025) Pasal 2 | L2.3 |
| Syarat: badan hukum Indonesia, NPWP/PKP, >50% saham langsung WNI/badan hukum Indonesia, seluruh infrastruktur TI di Indonesia, SLA; penunjukan 6 tahun; seleksi lima tahap | `SEKUNDER-TUNGGAL` (salinan teks) | idem Pasal 3–5, 10 | L1.1: masa berlaku dan lokasi data. Menguatkan keputusan tidak menjadi PJAP |
| PJAP memberitahukan kerja sama, mengawasi dan bertanggung jawab atas pihak yang diajak kerja sama | `SEKUNDER-TUNGGAL` | idem Pasal 12 | **L2.3: minta bukti PJAP sudah memberitahu DJP tentang integrasi ini** |
| Penunjukan lama hanya sampai masa/tahun pajak 2024; penyesuaian layanan paling lambat 31 Desember 2025 | `SEKUNDER-TUNGGAL` | idem Pasal 18 | L2.3: wajib keputusan penunjukan era Coretax |
| ISO 27001 dan mekanisme host-to-host | `TIDAK DITEMUKAN` di teks | idem | Bagian 7 PRD Fase 6 |
| 12 nama: Mitra Pajakku, Nebula Surya Corpora, Achilles Advanced Systems, BNI, BRI, Fintek Integrasi Digital, Garda Bina Utama, Hexa Sarana Intermedia, Integral Data Prima, Jurnal Consulting Indonesia, Prima Wahana Caraka, Sarana Prima Telematika | `SEKUNDER-TUNGGAL` (artikel penyedia, Desember 2024, diperbarui Mei 2026) | [Pajakku](https://pajakku.com/artikel/daftar-lengkap-pjap-tahun-2025) | Bukan daftar resmi; jangan dimasukkan ke registri |
| Daftar resmi DJP 2026 dan keputusan terbaru | `TIDAK DITEMUKAN` (pajak.go.id tidak terbaca) | – | L2.3 |
| API langsung WP–Coretax tanpa pihak ketiga belum tersedia | `SEKUNDER-TUNGGAL` (unggahan Kring Pajak, cuplikan) | [X @kring_pajak](https://x.com/kring_pajak/status/2102305222492369008) | L2.1 |
| Akses pihak lain di Coretax lewat peran/impersonate; mekanisme memberi otorisasi ke **PJAP** | Peran `PRIMER (cuplikan)`; otorisasi PJAP `TIDAK DITEMUKAN` | [pajak.go.id](https://www.pajak.go.id/en/node/113654) | L2.4 tetap `PERLU_CEK` |

## 8. Dukcapil dan e-KYC

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| Pengguna = badan hukum Indonesia/OPD. Alur: permohonan ke Dirjen Dukcapil → nota kesepahaman atau PKS | `SEKUNDER-TUNGGAL` (salinan), definisi juga `PRIMER (cuplikan)` | [pasal.id](https://pasal.id/peraturan/permen/permendagri-no-17-tahun-2023) Pasal 4, 7; [BPK](https://peraturan.bpk.go.id/Download/339460/Permendagri%20Nomor%2017%20Tahun%202023.pdf) | L3.1 |
| **Dilarang memberikan Data Kependudukan ke pihak ketiga** dan memakai data di luar PKS | `SEKUNDER-TUNGGAL` | idem Pasal 7 huruf k | **L3.1: minta bukti PKS mitra mengizinkan verifikasi untuk pelanggan** |
| **Dilarang memungut biaya kepada masyarakat** | `SEKUNDER-TUNGGAL` | idem Pasal 38A | L3.3, pertanyaan 2: karyawan tidak boleh menanggung biaya |
| Wajib sertifikat standar keamanan (prioritas SNI) dan **Data Balikan** ke Dukcapil | `SEKUNDER-TUNGGAL` | idem Pasal 18A, 38 | L7.2: alur data balikan masuk DPIA. Istilah "data balikan" di PRD berbeda arti |
| Alur berubah sejak Permendagri 17/2023 | `PRIMER` | [Dukcapil](https://dukcapil.kemendagri.go.id/blog/read/alur-pemberian-hak-akses-pemanfaatan-data-kependudukan-melalui-pks-berubah-dukcapil-gelar-rapat-penyamaan-persepsi) | Rincian alur tidak dimuat |
| Tarif PP 10/2023: Rp1.000 per NIK, Rp3.000 per wajah, Rp2.000 per sidik jari | `SEKUNDER-KONSISTEN` | [Katadata](https://katadata.co.id/amp/finansial/makro/642eb3d1c998b/akses-data-nik-kini-dikenakan-tarif-rp-1000-ini-kata-kemenkeu), [Bisnis](https://teknologi.bisnis.com/read/20230401/101/1642827/pp-102023-resmi-berlaku-berikut-tarif-untuk-akses-data-dukcapil) | L1.9. Tarif Dukcapil, bukan harga mitra |
| Usulan tarif wajah Rp600 (operator seluler) masih dibahas per akhir September 2026 | `SEKUNDER-KONSISTEN` | [Bisnis](https://teknologi.bisnis.com/read/20261009/101/2011178/operator-seluler-dan-pemerintah-bahas-penyesuaian-tarif-biometrik-pekan-depan), [Investortrust](https://investortrust.id/business/117935/dukcapil-balas-surat-cinta-atsi-janji-tarif-verifikasi-biometrik-turun) | Tarif berversi |
| Retensi wajib hasil verifikasi, durasi PKS, daftar mitra yang boleh menjual kembali | `TIDAK DITEMUKAN` | – | L3.4 tetap: simpan hasil per field saja |

## 9. PSrE dan TTE

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| UU 1/2024 Pasal 5 ayat (4): ketentuan dokumen elektronik **tidak berlaku bila UU lain mengatur lain**. Pasal 13A: TTE, **segel elektronik**, **penanda waktu**, preservasi. Pasal 17 ayat (2a): transaksi berisiko tinggi wajib TTE ber-Sertifikat Elektronik | `SEKUNDER-TUNGGAL` (salinan teks) | [Wikisource UU 1/2024](https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_1_Tahun_2024) | L4.1, L4.7: dasar segel badan usaha ada di UU |
| Klaim jurnal bahwa Pasal 5 ayat (4) baru tetap mencantumkan akta notaris/PPAT | `BERTENTANGAN` dengan salinan teks di atas | [Jurnal](https://journal.univpancasila.ac.id/index.php/otentik/article/download/7939/3465) | Jangan buat daftar tetap; aturan per jenis dokumen di rule set |
| PP 71/2019 Pasal 60: tersertifikasi = syarat Pasal 59 ayat (3), sertifikat PSrE Indonesia, perangkat tersertifikasi. Revisi PP direncanakan; status `TIDAK DITEMUKAN` | `SEKUNDER-KONSISTEN` | [Hukumonline](https://www.hukumonline.com/berita/a/tanda-tangan-online-lt617a055f57edf?page=all), [SIP](https://siplawfirm.id/id/publikasi/legalitas-tanda-tangan-digital-dalam-transaksi-elektronik), [Bisnis](https://finansial.bisnis.com/read/20250927/563/1915279/tanda-tangan-elektronik-dinilai-jadi-tantangan-baru-bagi-transaksi-digital) | L4.1 |
| 11 PSrE per 1 Januari 2026. Nama di laman Komdigi: Solusi Identitas Global Net, Indonesia Digital Security, Vipas Inovasi Teknologi, Solusi Net Internusa, Privy Identitas Digital, Indonesia Digital Identity (VIDA), Peruri, Tilaka Nusa Teknologi, Digital Tandatangan Asli, Grahadi Digital Technology; instansi: BSrE BSSN | `PRIMER (cuplikan)`; laman menolak WebFetch (403) | [Komdigi TTE](https://tte.komdigi.go.id/), [unggahan 1 Januari 2026](https://www.threads.com/@tandatangandigital/post/DTKQnAQgZJQ/update-psre-indonesiaper-1-januari-2026-telah-terdapat-11-penyelenggara-sertifik) | L1.1. Status per November 2026 belum dicek |
| Dipakai di Coretax (ditunjuk Menkeu): Privy, VIDA, Vinotek, Xignature | `SEKUNDER-TUNGGAL` (mengutip DJP) | [DDTC](https://news.ddtc.co.id/berita/nasional/1816387/ini-daftar-psre-swasta-yang-sertelnya-bisa-digunakan-di-coretax) | Kandidat L4 yang sekaligus dikenal DJP |
| Perjanjian kerja boleh lisan/tertulis; **PKWT tertulis**, bahasa Indonesia, huruf latin; minimal dua rangkap; PKWT dicatatkan maksimal **3 hari kerja** sejak ditandatangani | `SEKUNDER-KONSISTEN` untuk PKWT dan pencatatan; rangkap `SEKUNDER-TUNGGAL` | [Hukumonline](https://www.hukumonline.com/klinik/a/sahkah-perjanjian-kerja-secara-lisan-lt501a22cbaec25/), [regulasikerja.com](https://regulasikerja.com/teks/uu-27-2026/) | L4.3: waktu segel memicu tenggat pencatatan |
| Jenis dokumen HR yang **dilarang** memakai TTE | `TIDAK DITEMUKAN`. Tidak ditemukan larangan khusus PKWT, slip, SP, surat PHK; juga tidak ditemukan aturan tegas yang mengesahkan bentuk elektroniknya di UU 27/2026 | – | L4.1: opini hukum per jenis, terutama perjanjian bersama yang didaftarkan ke PHI |
| Surat perjanjian objek bea meterai Rp10.000; **tanda terima pembayaran gaji dikecualikan** | `PRIMER (cuplikan)` | [UU 10/2020](https://pajak.go.id/sites/default/files/2020-11/UU%20Nomor%2010%20Tahun%202020%20tentang%20Bea%20Materai.pdf) Pasal 3, 7 | L4.8: default meterai untuk kontrak, tidak untuk tanda terima gaji. "Slip gaji" tidak disebut harfiah |
| Distributor e-meterai berubah antar tahun (2026: Peruri Digital Security, Mitra Pajakku, Pos Indonesia, Mitracomm Ekasarana) | `SEKUNDER-KONSISTEN`, daftar lengkap belum pasti | [Okezone](https://economy.okezone.com/read/2026/03/26/622/3208904/ini-daftar-distributor-resmi-e-meterai-di-indonesia), [Warta Ekonomi](https://wartaekonomi.co.id/read617597/begini-cara-dapatkan-e-meterai-dari-kanal-resmi-peruri-untuk-legalitas-dokumen-digital) | L4.8 |

## 10. WhatsApp Business Platform

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| Harga per **pesan terkirim** sejak 1 Juli 2025 (bukan per percakapan) | `PRIMER` | [Meta Pricing](https://developers.facebook.com/docs/whatsapp/pricing) | L5.9: hapus "per percakapan" |
| **Sejak 1 Oktober 2026 utility di dalam jendela 24 jam berbayar**; service 1.000 gratis per nomor per bulan lalu berbayar | `PRIMER` | idem | L5.9: setiap balasan slip/saldo cuti dapat berbiaya |
| Indonesia mulai 1 Oktober 2026: marketing Rp586,33; utility, authentication, service Rp356,65; authentication-international Rp1.940,13; di luar PPN | `SEKUNDER-KONSISTEN`; satu sumber memuat angka USD berbeda; kartu tarif Meta tidak terbuka | [PayPerWA](https://payperwa.com/blog/whatsapp-business-api-pricing-indonesia-2026), [Flowcall](https://www.flowcall.co/blog/whatsapp-business-api-pricing) | L1.9, L5.9. Contoh: 1.000 karyawan × 4 pesan utility = Rp1.426.600 per bulan sebelum PPN dan biaya BSP |
| Tarif berubah hanya 1 Januari/April/Juli/Oktober, pemberitahuan minimal satu bulan; tier utility/auth mulai 750.000 | `SEKUNDER-TUNGGAL` | Flowcall | Versi tarif per kuartal |
| Batas awal **250** pengguna unik/24 jam, naik 2.000 (verifikasi bisnis atau mutu), 10.000, 100.000, tanpa batas. Dihitung **per portofolio**, di luar jendela layanan | `PRIMER` | [Messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits) | L5.1: satu portofolio untuk banyak entitas berbagi batas. Antrean notifikasi slip massal |
| Opt-in wajib dan sebaiknya **per kategori**; opt-out di dalam maupun luar WhatsApp wajib dihormati; otomasi wajib punya jalur ke manusia | `PRIMER` | [Kebijakan](https://whatsappbusiness.com/id/policy/) | L5.4: opt-in per kategori dan perintah "HUBUNGI HR" |
| **Dilarang membagikan atau meminta** nomor kartu penuh, nomor rekening, **nomor identitas pribadi**, atau pengenal sensitif lain | `PRIMER` | idem | L5.7 benar, tetapi berlaku juga untuk **pesan masuk**: jangan meminta NIK/rekening |
| Pinjaman payday/P2P termasuk yang dibatasi/dilarang | `PRIMER` | idem | L6.10 benar |
| Ketentuan diperbarui 23 September 2026; AI sebagai fungsi utama dilarang; data platform tidak boleh melatih AI (kecuali model khusus sendiri) | `PRIMER` | [Meta Terms](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform) bagian 4.7 | Larangan chatbot AI bebas (bagian 1) dipertahankan |
| BSUID di webhook sejak April 2026. Nomor bisa hilang bila pengguna memakai username dan tidak ada kontak 30 hari/contact book. Templat authentication tetap butuh nomor | `PRIMER` | [BSUID](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-scoped-user-ids) | **L5.3: `nomor_whatsapp` wajib menyimpan BSUID dan memproses `user_changed_user_id`** |
| Local Storage: isi pesan at rest di negara pilihan; diproses global sampai 60 menit; contact book tidak ikut | `PRIMER`; **Indonesia didukung** `PRIMER (cuplikan)`, dikuatkan penyedia lain | [Local Storage](https://developers.facebook.com/documentation/business-messaging/whatsapp/local-storage.md), [Clickatell](https://guides.clickatell.com/release-notes/q3-jul-sep-2024/channel-updates/whatsapp-data-localization) | L7.2: wajib region Indonesia, catat sisa transfer lintas batas |
| PP 33/2026 diundangkan 16 Juli 2026, berlaku **16 Januari 2027**; transfer lintas batas Pasal 160–174 (kecukupan, SCC/BCR, persetujuan terbatas) | `SEKUNDER-KONSISTEN` | [SIP Law Firm](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi), [RSM](https://www.rsm.global/indonesia/en/node/439) | L7.1, L7.2: DPIA dan dasar transfer sebelum aktivasi |

## 11. EWA

| Fakta | Label | Sumber | Dampak PRD |
|---|---|---|---|
| POJK/PBI khusus EWA dan batas biayanya | `TIDAK DITEMUKAN`. ILO 2025 (dibaca, bagian regulasi): di Indonesia penyedia EWA tidak diatur OJK maupun BI dan sering hanya mendaftar sebagai platform digital/penyedia pembayaran; pertanyaan intinya apakah EWA pinjaman. ILO juga mencatat sebagian penyedia secara global ber-APR di atas 300% | [ILO](https://www.ilo.org/sites/default/files/2025-04/Earned%20wage%20access.pdf) (sumber sekunder untuk hukum Indonesia) | L6.1 tetap; L6.5: tampilkan biaya setara tahunan |
| Sandbox OJK: tujuh peserta lulus, yang disebut tokenisasi, stablecoin, kripto; bukan EWA | `PRIMER (cuplikan)` | [OJK Oktober 2026](https://ojk.go.id/en/berita-dan-kegiatan/siaran-pers/Pages/Board-of-Commissioners-of-OJK-Meeting-October-2026.aspx) | L6.3: belum ada jalur izin khusus |
| Praktik: wagely 2021 maksimal 50% upah diperoleh, biaya tetap. wagely **"Gaji Besar": 0,75–2 kali gaji, potong 3–6 bulan, biaya admin dan keanggotaan** | `SEKUNDER-TUNGGAL` / `PRIMER` (situs penyedia) | [Jakarta Post](https://www.thejakartapost.com/news/2021/07/13/exclusive-column-wagely-bills-itself-as-on-demand-alternative-to-predatory-lending.html), [FAQ wagely](https://www.wagely.app/portfolio/faq-gaji-besar/) | **Tolak produk di atas upah yang sudah diperoleh atau bertenor** |
| GajiGesa: "bukan pinjaman", izin yang dicantumkan PSE, AFTECH, ISO 27001; potong siklus berikutnya. Pendana dan batas tidak disebut | `PRIMER` (situs penyedia) | [FAQ GajiGesa](https://gajigesa.com/faq/) | L1.1: PSE bukan izin jasa keuangan |
| Total potongan Pasal 63 maksimal 50% **dari setiap pembayaran upah** (Pasal 65). Uang muka upah sesuai PK/PP/PKB; utang/cicilan wajib kesepakatan tertulis (Pasal 63 ayat (2)–(3)) | `PRIMER` (dibaca) | PP 36/2021 (salinan Lembaran Negara 2021 No. 46); [Hukumonline](https://www.hukumonline.com/klinik/a/potong-gaji-karyawan-lt51485bcf197d3/) | L6.6, L6.7 |
| **Pemotongan untuk pihak ketiga hanya dengan surat kuasa pekerja, yang setiap saat dapat ditarik kembali** (Pasal 64). Batas 50% di Pasal 65 merujuk Pasal 63, tidak menyebut Pasal 64 | `PRIMER` (dibaca) | PP 36/2021 (salinan Lembaran Negara 2021 No. 46) | **L6.6: potongan untuk mitra EWA butuh surat kuasa dan alur cabut; L6.7: hitung tetap dalam 50% sebagai kebijakan aman** |
| POJK 32/2025 BNPL berlaku 15 Desember 2025; cakupan EWA tidak dinyatakan | `SEKUNDER-TUNGGAL` (cuplikan) | Chambers Fintech 2026 | Risiko kualifikasi |

**Risiko kualifikasi (inferensi):** makin mirip pinjaman bila pihak ketiga mendanai, ada biaya yang naik menurut waktu, tenor lebih dari satu periode, limit di atas upah diperoleh, atau hak tagih langsung ke karyawan.

---

## Rekomendasi

### Adapter bank pertama: **BCA SNAP**, kedua **BRI**
- BCA punya dokumentasi publik paling lengkap dari yang terbaca: transfer empat jalur, inquiry internal/eksternal, status 31 hari, mutasi, dan sandbox. MT940 juga tersedia untuk rekonsiliasi.
- BRI menyusul karena dokumentasi dan sandbox publik; Mandiri bila tenant pilot sudah memakai Kopra (payroll API disebut resmi, spesifikasi setelah pendaftaran).
- Syarat mulai: satu tenant pilot bernasabah BCA, jawaban tertulis BCA tentang pengguna untuk kepentingan sendiri, dan opini hukum. Tidak ada bank yang diistimewakan dalam produk (keputusan pemilik 2); ini hanya urutan pembangunan.

### Agregator pertama: **Midtrans Payouts skema Facilitator**, cadangan **Xendit**
- Facilitator memakai rekening tenant sendiri (paling cocok B11.1), Creator/Approver terpisah (B7), notifikasi bertanda tangan (B6.1).
- Syarat: Midtrans mengonfirmasi Payouts masih menerima merchant baru, endpoint validasi rekening, dan facilitator untuk bank tenant. Bila gagal, pakai Xendit dengan kompensasi token statis (konfirmasi inquiry wajib).
- Durianpay unggul secara teknis (RSA, inquiry e-wallet) tetapi izin terkini belum terbukti. Flip ditunda sampai dampak gangguan Oktober 2026 jelas. OY! ditunda karena dokumentasi tidak terbaca.

### Urutan fase 6: **PJAP → TTE → WhatsApp → e-KYC → EWA (tidak dibangun)**
1. **PJAP:** nilai tertinggi, dasar hukum jelas, cadangan XML sudah ada. Gerbang: keputusan penunjukan era Coretax dan mekanisme otorisasi tanpa kata sandi.
2. **TTE:** dasar segel dan penanda waktu ada di UU, banyak PSrE, risiko terkendali dengan jalur basah. Mulai dari kontrak dan Berita Acara.
3. **WhatsApp** naik di atas e-KYC: aturannya tertulis dan dapat diuji, region penyimpanan Indonesia tersedia. Gerbang: PP 33/2026 dan biaya Oktober 2026. Tahap awal hanya notifikasi dan tautan.
4. **e-KYC:** turun karena larangan memberi data ke pihak ketiga membuat legalitas mitra belum pasti, dan nilainya bisa diganti dokumen.
5. **EWA:** tidak dibangun sebelum opini hukum; hanya simpan rancangan L6.

---

## Daftar perubahan PRD

| Kode | Usulan |
|---|---|
| Bagian 7–8 PRD Fase 3 | Gerbang izin: Pasal 10, 37 (PJP) dan Pasal 1 angka 9, 62, 65–70 (Penyelenggara Penunjang) PBI 10/2025; tenggat daftar 31 Maret 2029. Tulis larangan teknis: penyedia tidak menjadi pihak kontrak API, tidak memakai satu kredensial platform, tidak menampung dana. Go-live tertutup tanpa opini hukum |
| B2.2 | Tambah `verifikasi_callback` (`ASIMETRIS`/`HMAC`/`TOKEN_STATIS`), `umur_idempotensi`, `token_inquiry`; `transfer_bulk` opsional |
| B3.2, B12.3 | Tambah hasil `TIDAK_DAPAT_DINILAI` untuk nama tersamar, diperlakukan seperti `TIDAK_COCOK` |
| B4.1–B4.4 | Isi nilai awal bersumber BI; SKN hanya ≤Rp1 miliar; batas efektif `min(BI, bank, kontrak)`; jam per tanggal; cek kepesertaan BI-FAST bank tujuan (BPR dan non-peserta) |
| **B5.3–B5.4** | Kirim ulang dengan kunci sama hanya bila terbukti belum diterima **dan** masih dalam umur kunci penyedia serta tanggal WIB/UTC yang sama. Selain itu `PENDING` dan inquiry. Hapus klaim idempotensi penyedia sebagai jaminan; jaminan utama ada di aplikasi. Tambah uji BN1 "kirim ulang lewat tengah malam" |
| B5.5 | Batas inquiry status (contoh 31 hari BCA) masuk profil adapter; exception wajib selesai sebelum batas |
| B6.1 | Penyedia token statis diizinkan hanya bila `inquiry_status` tersedia dan wajib sebelum status final; anti-replay memakai ID peristiwa |
| **B6.2** | Izinkan `SUCCESS → RETURNED` (misalnya `REVERSED`) dengan jurnal balik dan exception; transisi mundur lain tetap ditolak |
| B10.1 | Tambah: verifikasi pengembang (Pasal 9–10 PADG SNAP), pengajuan verifikasi oleh bank, uji Developer Site dan fungsionalitas, klausul insiden 3×24 jam, uji tuntas bank atas penyedia (Pasal 59 PBI 10/2025), jalur pengguna untuk kepentingan sendiri, klausul data PBI 10/2026 |
| B11.1–B11.2 | Utamakan facilitator; untuk deposit, top-up dekat tanggal bayar dan sisa saldo minimum, batas saldo mengendap |
| B12 | Ubah dasar: PP 36/2021 hanya menyebut langsung atau bank; wajib tercantum di perjanjian kerja |
| B14 | Tambah rencana hari gajian: bila adapter gagal, kirim baris yang **belum** `SENT` lewat kanal lain; baris `PENDING` tidak boleh |
| P3.3, P5.1, P5.2 | Kode referensi ≤14 karakter alfanumerik; cek saldo 60F/62F; parser MT940 per bank |
| P3.4, B8.4 | Kuasa pihak ketiga: wajib batas waktu/periode (Penjelasan Pasal 53 ayat (4) PP 36/2021) |
| P2.5 | Saran metode memakai rule set yang sama dengan B4 |
| L1.1, L2.3 | Tambah nomor keputusan penunjukan era Coretax, masa 6 tahun, bukti pemberitahuan kerja sama ke DJP |
| L3.1, L3.3 | Bukti PKS mitra mengizinkan layanan ke pelanggan; hapus opsi biaya ditanggung karyawan; definisikan "Data Balikan" Dukcapil terpisah dari respons mitra |
| L4.1, L4.8 | Dasar Pasal 5 ayat (4) dan 13A; meterai default untuk perjanjian, tidak untuk tanda terima gaji; segel memicu tenggat pencatatan PKWT |
| L5.3 | Simpan BSUID; OTP hanya ke nomor; tangani perubahan ID |
| L5.4, L5.6 | Opt-in per kategori; perintah jalur ke manusia |
| L5.7 | Larangan juga untuk meminta; pesan masuk berisi NIK/rekening disamarkan dan karyawan diarahkan ke tautan |
| L5.9, LN9 | Per pesan; utility dan service berbayar; tarif per kuartal; jatah 1.000 service per nomor |
| L5.1 | Batas per portofolio, mulai 250; notifikasi massal diantrekan |
| L6.3–L6.7 | Tolak tenor >1 periode, limit di atas upah diperoleh, biaya menurut waktu; potongan mitra wajib surat kuasa yang dapat dicabut (Pasal 64); total ≤50% |
| L7.1–L7.2 | Tambah PP 33/2026 (16 Januari 2027), Local Storage Indonesia wajib |
| Bagian 9 butir 1 PRD Fase 6 | Urutan baru sesuai rekomendasi |
| Riset 05 | Tautan CIMB `product/3251` sudah 404 |

## Daftar terbuka dan cara menutup

| # | Hal | Cara menutup |
|---|---|---|
| 1 | Kualifikasi "penerusan perintah pembayaran" untuk software HR | Baca batang tubuh PADG 32/2025 dan Petunjuk Teknis (belum tersimpan); surat ke BI; opini hukum |
| 2 | Tenant untuk kepentingan sendiri di SNAP, dan prosedur verifikasi pengembang | Tanya ASPI dan RM BCA/BRI; bandingkan dengan pedoman terbaru |
| 3 | Nilai minimum, jumlah baris, dan jam BI-FAST bulk; lampiran PADG 3/2026 | Baca lampiran PDF; kontrak bank |
| 4 | Endpoint, batas, jam, dan kode respons BCA/BRI/Mandiri/BNI/CIMB/OCBC | Manusia mendaftar sandbox dan mengunduh spesifikasi |
| 5 | Format file CIMB (kolom hanya gambar; template di cimb.id/tb/ffoctobiz), BCA, BNI, BRI; kolom CSV dan 61/86 | Manusia mengunduh template; berkas contoh tersamar dari tenant pilot |
| 6 | Midtrans Payouts: pendaftaran baru, inquiry, facilitator per bank | Hubungi sales |
| 7 | Izin BI Flip, OY!, Durianpay, Xendit, Midtrans saat ini | Manusia menyaring register BI menurut badan hukum |
| 8 | Penyebab dan dampak gangguan Flip terhadap Flip for Business | Surat ke Flip; pantau siaran BI |
| 9 | Upah ke e-wallet; siapa penanggung biaya transfer; batas uang elektronik 2026 | Opini hukum; tanya Kemnaker; PADG BI terbaru |
| 10 | Cara bayar, potongan, dan bentuk elektronik setelah UU 27/2026 | OCR UU sudah ditelusuri dan tidak memuatnya; pantau PP pelaksana |
| 11 | Daftar PJAP resmi dan otorisasi PJAP di Coretax | Laman PJAP pajak.go.id lewat peramban; Kring Pajak; surat dua PJAP kandidat |
| 12 | Mitra e-KYC yang PKS-nya sah untuk pelanggan; retensi; harga | Minta salinan PKS dan DPA; konfirmasi Ditjen Dukcapil |
| 13 | Daftar dan status PSrE November 2026; revisi PP 71/2019 | Laman Komdigi lewat peramban; JDIH Komdigi |
| 14 | TTE untuk PHK, perjanjian bersama, dan pencatatan PKWT | Opini hukum; tanya Disnaker/PHI |
| 15 | Kartu tarif IDR resmi Meta dan biaya BSP | Unduh kartu tarif dari Meta; penawaran dua BSP |
| 16 | Transfer lintas batas WhatsApp menurut PP 33/2026 | Baca naskah resmi Pasal 160–174; DPIA |
| 17 | EWA | Konsultasi ITSK OJK dan opini hukum; keputusan pemilik |

PDF tersimpan dibaca dengan `pdftotext` (Git Bash, `/ucrt64/bin/pdftotext`).

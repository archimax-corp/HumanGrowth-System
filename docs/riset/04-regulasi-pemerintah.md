# Peta Regulasi dan Sistem Pemerintah untuk HRIS (per 27 November 2026)

> **Diperbarui riset 06 dan 07 (30 November 2026).** Bila berbeda, riset 06 dan 07 yang dipakai. Catatan B di bawah adalah ringkasan pihak kedua sebelum naskah UU 27/2026 dibaca dan dipertahankan sebagai riwayat. Koreksi utama: PKWT 2+1+1; alih daya 4 jenis + jalur khusus; PER-12/PJ/2026 mengubah PER-11/PJ/2025; batas JP 2026 Rp11.086.300; PP 33/2026 berlaku 16-01-2027; angka transisi alih daya 1 tahun berasal dari UU 27/2026, bukan Permenaker 7/2026.

✅ = sudah dicek di sumber resmi atau media hukum/pajak tepercaya. ⚠️ = sumber sekunder, saling bertentangan, atau belum dicek.

**Temuan terbesar:** UU 27/2026 tentang Pelindungan Ketenagakerjaan diundangkan 28 Oktober 2026 dan langsung berlaku. UU ini mencabut UU 13/2003 dan sebagian UU 6/2023 ([JDIH Kemnaker](https://jdih.kemnaker.go.id/peraturan/detail/3126/undang-undang-nomor-27-tahun-2026)) ✅. Rujukan pesangon, PKWT, dan lembur di PP 35/2021 wajib dicek ulang terhadap UU ini.

## Tabel

| # | Regulasi | Kewajiban aplikasi | Sistem pemerintah | Jalur integrasi |
|---|---|---|---|---|
| 1 | PPh 21/26: PP 58/2023, PMK 168/2023 ✅ ([DDTC](https://news.ddtc.co.id/berita/nasional/1799658/pmk-baru-ketentuan-pelaksanaan-pemotongan-pph-pasal-21-direvisi), [DJP](https://pajak.go.id/sites/default/files/2025-12/Pembuatan%20Bukti%20Pemotongan%20PPh%20Pasal%2021-Tahunan%20A1%20%20%281%29.pdf)) | TER A/B/C untuk Januari–November. Desember atau bulan keluar dihitung ulang dengan Pasal 17 ([DDTC](https://news.ddtc.co.id/berita/nasional/1816071/bukan-ter-pph-21-masa-pajak-desember-dipotong-pakai-tarif-pasal-17)). THR ikut dipotong ([DDTC](https://news.ddtc.co.id/berita/nasional/1817651/jangan-lupa-thr-turut-dipotong-pph-pasal-21)) | Coretax e-Bupot | Lihat baris 3–4 |
| 2 | PTKP: PMK 101/2016 | PTKP per pegawai per 1 Januari | – | Kenaikan PTKP 2027 direncanakan, instrumen belum terbit ⚠️ ([DDTC](https://news.ddtc.co.id/berita/nasional/1822906/fasilitas-pajak-2027-disiapkan-ada-kenaikan-ptkp-hingga-pph-21-dtp)). Jadikan data berversi |
| 3 | Bukti potong: PER-11/PJ/2025 (BPMP, BPA1, BP21/26) ✅ ([DDTC](https://news.ddtc.co.id/berita/nasional/1818044/ada-beragam-menu-bupot-di-coretax-apa-bedanya)) | BPMP bulanan, BPA1 masa terakhir | Coretax | Manual, XML massal, atau PJAP ([Ortax](https://ortax.org/pasca-implementasi-coretax-djp-sesuaikan-layanan-yang-wajib-disediakan-pjap)). Template dan converter XML resmi ([DJP](https://www.pajak.go.id/reformdjp/coretax/template-xml-dan-converter-excel-ke-xml)). Skema berganti versi, BPMP sudah v3 ([DDTC](https://news.ddtc.co.id/berita/nasional/1813503/perhatian-ada-update-format-converter-excel-xml-bupot)) |
| 4 | PJAP: PER-5/PJ/2025 | – | Coretax ↔ PJAP | Tidak ada API publik DJP untuk vendor HRIS ⚠️. Jalur otomatis: bermitra dengan PJAP atau ditunjuk menjadi PJAP |
| 5 | PPh 21 DTP: PMK 105/2025 (Januari–Desember 2026) ✅ ([DJP](https://www.pajak.go.id/id/artikel/resmi-pph-21-dtp-2026-melalui-pmk-1052025-strategi-pemerintah-jaga-daya-beli-dan)) | Flag sektor/KLU, gaji ≤Rp10 juta, DTP dibayar tunai, dicatat di bupot | Coretax | DTP 2027 kemungkinan untuk semua sektor, PMK belum terbit ⚠️ ([IKPI](https://ikpi.or.id/articles/pph-21-dtp-2027-belum-final-djp-sebut-cakupan-penerima-bisa-berubah)) |
| 6 | BPJS Ketenagakerjaan: PP 44/2015, PP 45/2015, PP 6/2025 | JHT 3,7%+2%, JKK 0,24–1,74%, JKM 0,3%, JP 2%+1%, JKP ✅ ([BPJSTK](https://www.bpjsketenagakerjaan.go.id/artikel/18913/artikel-berapa-besaran-iuran-jht-jkk-jkm-jp-dan-jkp)) | SIPP Online | Portal dan unggah file. API/H2H tidak ditemukan ⚠️ ([BPJSTK](https://www.bpjsketenagakerjaan.go.id/artikel/18900/artikel-mengenal-sipp-online-bpjs-ketenagakerjaan-dan-cara-daftarnya.bpjs)) |
| 6a | Batas upah JP 2026 | Parameter berversi, berlaku per Maret | – | ⚠️ Bertentangan: Rp11.086.300 ([Legal500](https://www.legal500.com/intelligence/indonesia/employment-and-hr/socialization-of-pension-wage-limit-regulations-for-the-year-2026-indonesia)) vs Rp10.547.000 (artikel BPJSTK). Angka 2025 menurut surat BPJSTK Rp10.547.400 ([surat](https://ramco.com/hubfs/compliance-portal/surat-informasi-ketentuan-batasan-upah-jaminan-pensiun-tahun-2025.pdf)). Minta surat resmi |
| 7 | BPJS Kesehatan: Perpres 82/2018 dst.; KRIS Perpres 59/2024 | 5% (4%+1%), +1% per anggota keluarga tambahan, batas UMK s.d. Rp12 juta ⚠️ ([GNFI](https://www.goodnewsfromindonesia.id/2026/01/02/daftar-tarif-iuran-bpjs-kesehatan-terbaru-yang-berlaku-di-1-januari-2026-kelas-1-2-dan-3)) | eDabu | Portal/unggah. Tarif KRIS belum ditetapkan ([CNBC](https://www.cnbcindonesia.com/news/20260802092453-4-755779/pemerintah-hapus-kelas-1-2-3-bpjs-kesehatan-ini-iuran-per-2-agustus)) |
| 8 | UU 27/2026 Pelindungan Ketenagakerjaan ✅ | Lihat catatan B | Kemnaker | – |
| 9 | Pengupahan: PP 36/2021 jo. PP 51/2023 jo. PP 49/2025 ✅ ([Bisnis](https://ekonomi.bisnis.com/read/20251218/12/1937865/resmi-terbit-ini-aturan-formula-ump-umk-terbaru-yang-diteken-prabowo)) | Master UMP/UMK/UMSP per wilayah dan tahun. Upah minimum sektoral kembali berlaku | Kepgub | Manual. Tenggat 2027: UMP 21 November, UMK 25 November, berlaku 1 Januari 2027 ([Fortune IDN](https://www.fortuneidn.com/news/kemnaker-ump-2027-ditetapkan-paling-lambat-21-november-2026-00-my5jv-vmc375)) |
| 10 | THR: Permenaker 6/2016 + SE M/3/HK.04.00/III/2026 | Paling lambat H-7, dibayar penuh, denda 5% bila terlambat ✅ ([Bisnis](https://ekonomi.bisnis.com/read/20260317/12/1961005/menaker-pastikan-perusahaan-yang-langgar-ketentuan-thr-bakal-didenda-5)) | Posko THR | – |
| 11 | WLKP: UU 7/1981, Permenaker 18/2017 jo. 4/2019 | Laporan tahunan data perusahaan dan tenaga kerja | wajiblapor.kemnaker.go.id (OSS/Sisnaker) | Input web manual ⚠️ ([PPID Banten](https://permohonan-ppid.bantenprov.go.id/storage/document/pandual-wajib-lapor-ketenagakerjaan-perusahaan-wlkp-202407051126.pdf), [Pasardana](https://pasardana.id/news/2026/10/19/kemnaker-permudah-akses-wlkp-sediakan-tiga-pusat-aduan)) |
| 12 | TKA: PP 34/2021, Permenaker 8/2021 | RPTKA, notifikasi, masa izin, DKPTKA, pendamping | TKA Online | Portal. Denda nyata Rp4,48 miliar untuk 12 perusahaan ([Bisnis](https://ekonomi.bisnis.com/read/20260224/12/1955141/kemnaker-denda-12-perusahaan-langgar-aturan-tka-rp448-miliar-ini-daftarnya)) |
| 13 | Alih daya: Permenaker 7/2026 | Penanda pekerja alih daya, hanya 6 bidang yang diizinkan, transisi 1 tahun | – | ([Bisnis](https://ekonomi.bisnis.com/read/20260430/12/1970484/jelang-hari-buruh-aturan-baru-pembatasan-outsourcing-resmi-terbit)) |
| 14 | Disabilitas: UU 8/2016 | Kuota swasta 1%, data sensitif, dasbor kuota | – | ([Katadata](https://katadata.co.id/berita/industri/6af19bf00644c/swasta-wajib-pekerjakan-1-penyandang-disabilitas-pemerintah-dan-bumn-2)) |
| 15 | Tapera: PP 21/2024 | **Kewajiban bagi pekerja swasta gugur** lewat Putusan MK 96/PUU-XXII/2024 ✅ ([MKRI](https://www.mkri.id/berita/uu-tapera-inkonstitusional-jika-tidak-ditata-ulang-dalam-2-tahun-23845)) | BP Tapera | Hanya komponen opsional |
| 16 | PDP: UU 27/2022 + PP 33/2026 | DPIA, hak subjek data, notifikasi kebocoran, retensi, DPO, denda sampai 2% pendapatan | Lembaga PDP belum terbentuk | Transisi PP 33/2026 kemungkinan sampai sekitar Januari 2027 ⚠️ ([SIP Law](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi), [Bisnis](https://teknologi.bisnis.com/read/20261028/101/2016478/lembaga-pdp-sudah-harmonisasi-tinggal-tunggu-restu-prabowo)) |
| 17 | Verifikasi NIK Dukcapil: Permendagri 102/2019 jo. 17/2023; PP 10/2023 | Verifikasi NIK (tanpa menyalin data) | Dukcapil | PKS. Rp1.000 per NIK, Rp3.000 per verifikasi wajah ([Bisnis](https://teknologi.bisnis.com/read/20230401/101/1642827/pp-102023-resmi-berlaku-berikut-tarif-untuk-akses-data-dukcapil)). Realistis lewat mitra e-KYC |
| 18 | TTE/PSrE: UU 1/2024, PP 71/2019 | Kontrak dan slip dengan TTE tersertifikasi | Komdigi (PSrE) | API PSrE komersial ([Hukumonline](https://www.hukumonline.com/berita/a/cara-membuat-tanda-tangan-elektronik-tersertifikasi-resmi-tte-psre-lt68f9a3a256a0c)). E-meterai dan pendaftaran PSE ⚠️ |

## Catatan

**A. Mesin pajak.**
- Tiga mode: masa TER, masa terakhir (Pasal 17), dan PPh 26.
- Simpan histori PTKP, kategori TER, dan flag DTP per masa pajak.
- Kunci versi skema XML per masa pajak.
- Otomasi penuh hanya lewat PJAP.

**B. UU 27/2026.** Ringkasan antarsumber saling bertentangan. Cek naskah asli sebelum dipakai.
- **PKWT:** maksimal 4 tahun ([AFU](https://afu.id/nasional/tujuh-poin-penting-uu-pelindungan-ketenagakerjaan-pkwt-pesangon-cuti-hingga-larangan-tahan-ijazah)) atau tetap 5 tahun ([SIP Law](https://siplawfirm.id/id/publikasi/uu-pelindungan-ketenagakerjaan-2026)) ⚠️.
- **Pesangon:** indeks 0,5 dihapus, minimal 1. Dana cadangan pesangon akan diatur lewat PP ([Katadata](https://katadata.co.id/berita/nasional/6ac49691cef70/uu-pelindungan-ketenagakerjaan-disahkan-formula-uang-pesangon-berubah)).
- **Lembur:** maksimal 4 jam/hari dan 18 jam/minggu, dengan persetujuan pekerja tiap kali. Jam normal 40 jam/minggu. Cuti bersama tidak memotong cuti tahunan. Rumus 1/173 (1,5× lalu 2×) masih dari PP 35/2021 ⚠️.
- **Cuti:**
  - Melahirkan minimal 3 bulan, bisa ditambah 3 bulan. UU KIA 4/2024: upah 100% untuk 4 bulan, 75% untuk bulan 5–6 ([Katadata](https://katadata.co.id/amp/berita/nasional/665fc28ec77fe/6-aturan-cuti-melahirkan-berdasar-uu-kia-suami-dapat-tambahan-libur)).
  - Haid sampai 2 hari.
  - Pendampingan istri 2–3 hari.
- **Lain-lain:** larangan menahan ijazah, magang maksimal 6 bulan, amanat integrasi data ketenagakerjaan, dan upah didahulukan saat pailit.
- **Aturan pelaksana:** PP turunan menyusul. Semua aturan dibangun sebagai rule set berversi dengan tanggal efektif.

**C. Integrasi.**
- Hanya pajak yang punya jalur mesin-ke-mesin resmi (XML/PJAP).
- BPJSTK, BPJS Kesehatan, WLKP, dan TKA hanya lewat portal atau unggah file. Program H2H perlu dikonfirmasi langsung.
- Dukcapil dan PSrE lewat PKS atau vendor.

**D. Parameter berversi wajib:**
- PTKP
- TER
- DTP
- Batas JP (berganti tiap Maret)
- Batas BPJS Kesehatan
- JKK per risiko
- UMP/UMK/UMSP
- PKWT dan pesangon

**E. Data spesifik:** NIK, disabilitas, kesehatan, dan biometrik wajib dilindungi dengan DPIA, enkripsi, log akses, dan retensi.

**F. Jadwal:**
- UMP/UMK 2027 berlaku 1 Januari 2027.
- PMK DTP dan PTKP 2027 diperkirakan terbit sebelum 1 Januari 2027.
- Batas JP baru Maret 2027.
- Transisi alih daya berakhir sekitar Oktober 2027.
- Revisi UU Tapera paling lambat September 2027.

## Belum dicek
- Teks asli UU 27/2026, PP 33/2026, dan PMK 105/2025.
- Nomor surat batas JP 2026.
- Batas Rp12 juta BPJS Kesehatan dari sumber resmi.
- Kewajiban PSE dan e-meterai.
- Struktur dan skala upah setelah UU 27/2026.
- Rumus lembur setelah UU 27/2026.

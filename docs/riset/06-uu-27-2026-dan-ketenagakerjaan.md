# Riset 06 — UU 27/2026 dan hukum ketenagakerjaan

**Tanggal riset:** 30 November 2026
**Menjawab:** audit Fase 0 bagian C butir 1, 2, 4 (bagian internship), dan `PERLU_CEK` ketenagakerjaan di PRD Fase 0–5.
**Batas:** dokumen ini bahan rule set, bukan nasihat hukum. Tafsir diberi tanda "Tafsir" dan tetap harus dikonfirmasi penasihat hukum.

---

## 0. Apakah naskah resmi berhasil dibaca?

**Ya. Batang tubuh UU 27/2026 (Pasal 1–313, halaman 1–128) dan Penjelasan (halaman 129–176) terbaca dari salinan pindaian naskah resmi.**

| Hal | Keterangan |
|---|---|
| Berkas yang dibaca | PDF pindaian 176 halaman, 2,6 MB, dengan nomor "SK No … A" di tiap halaman dan "Salinan sesuai dengan aslinya, Kementerian Sekretariat Negara" di halaman 128. Diambil dari cermin pihak ketiga: <https://pelindungan-ketenagakerjaan.id/pdf/UU-27-2026-Pelindungan-Ketenagakerjaan.pdf> |
| Mengapa cermin | Berkas di situs resmi (BPK, JDIH Kemnaker, DDTC; sekitar 12 MB) melebihi batas 10 MB alat WebFetch. peraturan.go.id dan Wikisource: 404. Halaman JDIH Setneg tidak memuat isi |
| Bukti bahwa naskahnya sama | (1) Lapisan OCR halaman pertama ("PRESIDE}I REPUBUK lrITX)tiIEstrA…") sama persis dengan yang diindeks mesin pencari dari BPK dan JDIH Kemnaker. (2) Metadata cocok: 28-10-2026, LN 2026/179, TLN 7222, 176 halaman ([BPK](https://peraturan.bpk.go.id/Details/359755/uu-no-27-tahun-2026-pelindungan-ketenagakerjaan), [JDIH Kemnaker](https://jdih.kemnaker.go.id/peraturan/detail/3126)). (3) Transkrip mesin dari salinan BPK ([regulasikerja.com](https://regulasikerja.com/teks/uu-27-2026/)) memberi pengali Pasal 236–249 serta Pasal 310 dan 312 yang sama |
| Yang belum | Pencocokan hash dengan berkas resmi belum bisa dilakukan. Sebelum mengubah status menjadi `TERVERIFIKASI`, pemverifikasi manusia membuka PDF di [BPK](https://peraturan.bpk.go.id/Details/359755/uu-no-27-tahun-2026-pelindungan-ketenagakerjaan) dan mencocokkan halaman yang dirujuk (±30 menit) |
| Cara baca | Teks OCR, ditambah pemeriksaan **gambar halaman** untuk halaman 20, 21, 30, 37, 39, 42, 47, 52, 54, 62, 67, 97, 98, 100, 101, 102, 104, 116, 119, 125, 127. Halaman lain hanya lewat OCR (angka di naskah selalu disertai huruf, sehingga salah baca angka mudah terlihat) |
| Dibaca sekilas | Pasal 187–226 (PKB, serikat, mogok, penutupan perusahaan) tidak dibaca rinci karena di luar fitur PRD |

Naskah lain yang dibaca langsung pada riset ini: PP 35/2021, PP 36/2021 (naskah **asli**, sebelum diubah PP 51/2023 dan PP 49/2025), Permenaker 7/2026, Permenaker 6/2016, Permenaker 18/2017 dan 4/2019, Permenaker 11/2026 (sebagian), UU 4/2024 (Pasal 4–6), Permendiktisaintek 39/2025 (Pasal 16–18), dan daftar perubahan di Permendiktisaintek 10/2026.

**Singkatan dasar:** "Ps" = pasal UU 27/2026; "hlm" = halaman PDF UU 27/2026. Bila kolom URL berisi **[UU]**, artinya tautan cermin di atas (resmi: [BPK](https://peraturan.bpk.go.id/Details/359755/uu-no-27-tahun-2026-pelindungan-ketenagakerjaan)).

**Label:** `PRIMER` · `SEKUNDER-KONSISTEN` · `SEKUNDER-TUNGGAL` · `BERTENTANGAN` · `TIDAK DITEMUKAN`.

---

## 1. Ringkasan temuan terpenting

1. **UU 27/2026 berlaku penuh sejak 28-10-2026** (Ps 313) dan mencabut UU 13/2003 serta Pasal 80 huruf a dan Pasal 81 lampiran UU 6/2023 (Ps 311). Aturan pelaksana lama tetap berlaku "sepanjang tidak bertentangan" (Ps 310). Aturan pelaksana baru paling lama 1 tahun (Ps 312), yaitu sampai 28-10-2027. **Belum ada satu pun PP atau Permenaker pelaksana yang ditemukan terbit** sampai 30-11-2026.
2. **Istirahat panjang kini hak statutori semua pekerja:** 30 hari kalender setiap 5 tahun berturut-turut, upah tetap dibayar, dan menghapus cuti tahunan tahun itu (Ps 118). PRD H5.2 masih menulis "diatur PK/PP/PKB".
3. **PKL siswa tidak dibatasi 3 jam per hari oleh UU ini.** Batas 3 jam berlaku untuk *pekerjaan ringan* anak 15–<18 tahun (Ps 107). Pekerjaan yang merupakan bagian kurikulum memakai Ps 108: usia minimal **14 tahun**, bimbingan, dan K3. Aturan `PKL_JAM_REMAJA` di PRD salah dasar.
4. **Pengali PHK pindah ke undang-undang dan naik** (Ps 236–249). Alasan **efisiensi** dan **pelanggaran mendesak** tidak ada lagi di daftar alasan PHK (Ps 231).
5. **Mangkir dikualifikasikan mengundurkan diri** (Ps 243 ayat (1)). Ini membalik catatan audit H15 dan pesan F5.7. Haknya: UPH + uang pisah.
6. **Pemagangan hanya lewat lembaga pelatihan kerja (pemerintah/swasta) atau program pemerintah**, maksimal 6 bulan, hanya untuk pencari kerja, wajib **JKK dan JKM** (Ps 36–38). Ini menjawab "program BPJS magang".
7. **Alih daya:** 4 jenis di UU (Ps 95), ditambah jalur khusus pertambangan/perminyakan dan BUMN lewat **anak perusahaan** (Ps 96–97). Permenaker 7/2026 (6 bidang, transisi 2 tahun) belum direvisi dan **bertentangan** sebagian.
8. **Tagihan upah dan pembayaran dari hubungan kerja tidak punya batas waktu** (Ps 152). Ini berdampak langsung ke retensi data payroll dan bukti absensi (F13.5).
9. **Hubungan pekerjaan tertentu** (kemitraan, platform, dan perjanjian lainnya) menjadi kategori baru dengan hak jaminan sosial dan K3 (Ps 102), bahkan kewajiban pembayaran saat pengakhiran berdasarkan kesepakatan (Ps 251). Jenis `TENAGA_AHLI` perlu ditinjau.
10. **Kewajiban baru yang belum ada di PRD:** upah pokok ≥75% dari pokok + tunjangan tetap, larangan menahan ijazah, dana cadangan pesangon, pencatatan PKWT 3 hari kerja, pelaporan lowongan, mekanisme pengaduan internal, kuota disabilitas 1%, pemeriksaan kesehatan tahunan, LKS Bipartit dan PP mulai 10 pekerja.
11. **Pidana meluas.** Tidak membayar lembur, tidak memberi cuti, tidak melindungi data pribadi tenaga kerja, dan tidak membuka data ke pengawas kini diancam pidana (Ps 268–296).

---

## 2. Tabel per topik

### 2.1 PKWT

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Jenis | Berdasarkan jangka waktu **atau** selesainya pekerjaan tertentu | Ps 82 ayat (1), hlm 37 | PRIMER | [UU] | F5.6 |
| Durasi dan perpanjangan | "paling lama 2 (dua) tahun dan hanya dapat diperpanjang 2 (dua) kali", masing-masing paling lama 1 tahun. Total 4 tahun. Berlaku untuk **kedua** jenis, termasuk proyek | Ps 82 ayat (2), hlm 37 | PRIMER | [UU] | F5.6 `PKWT_WAKTU`, `PKWT_PROYEK`, musiman, produk baru; M6.3; C6.4 |
| PP 35/2021 Ps 8 (5 tahun) dan Ps 9 ayat (4) (perpanjangan sampai pekerjaan selesai) | Bertentangan dengan Ps 82 ayat (2), sehingga tidak bisa dipakai untuk melebihi 2+1+1 | Ps 310; PP 35/2021 Ps 8–9 | PRIMER (naskah); Tafsir, sejalan dengan [BP Lawyers](https://bplawyers.co.id/2026/11/11/pkwt-uu-27-2026/) | [UU] | F5.6, rule set versi 28-10-2026 |
| Pemberitahuan perpanjangan | Tertulis, paling lambat 7 hari sebelum berakhir | Ps 82 ayat (3), hlm 37 | PRIMER | [UU] | F5.6, pengingat kontrak; P11.1 |
| Bentuk | Tertulis, bahasa Indonesia dan huruf latin. Versi Indonesia yang berlaku bila berbeda | Ps 83, hlm 37 | PRIMER | [UU] | F5.6, dokumen |
| Tidak tertulis | "demi hukum menjadi Perjanjian Kerja waktu tidak tertentu" | Ps 85, hlm 38 | PRIMER | [UU] | F5.6: aturan baru `PKWT_TANPA_TULISAN` |
| Pekerjaan yang boleh | Sekali selesai/sementara; penyelesaian paling lama 2 tahun; musiman; produk/kegiatan baru atau percobaan; **pekerjaan tidak tetap** | Ps 87 ayat (1), hlm 38 | PRIMER | [UU] | F5.6: field dasar pekerjaan wajib |
| Pekerjaan tetap | Dilarang. Bila dilanggar, demi hukum PKWTT | Ps 87 ayat (2) dan (5), hlm 39; definisi di Penjelasan hlm 148 | PRIMER | [UU] | F5.6 |
| Pencatatan | Wajib paling lambat **3 hari kerja** sejak ditandatangani, ke Pusat atau Daerah sesuai kewenangan | Ps 87 ayat (3), hlm 39 | PRIMER | [UU] | F5.6, P11.1; aturan baru `PKWT_PENCATATAN` |
| Akibat tidak mencatat | Ps 87 ayat (5) hanya merujuk ayat (1) dan (2), jadi telat mencatat **tidak** otomatis PKWTT. Sanksi khusus untuk ayat (3) tidak ditemukan di UU | Ps 87, 84, 89 | PRIMER (naskah); Tafsir, sejalan BP Lawyers | [UU] | Pesan `PKWT_PENCATATAN` jangan menyebut "menjadi PKWTT" |
| Uang kompensasi | Wajib saat PKWT berakhir "sebagaimana dimaksud dalam Pasal 81 ayat (1)", sesuai masa kerja. Rincian menunggu PP | Ps 88, hlm 39 | PRIMER | [UU] | F5.6, G1.2, G4.7 |
| Rumus kompensasi sementara | Masa kerja ≥1 bulan; (bulan/12) × upah (pokok + tunjangan tetap); dibayar di tiap akhir periode termasuk sebelum perpanjangan; tetap dibayar prorata bila diakhiri lebih awal | PP 35/2021 Ps 15–17 (tetap berlaku lewat Ps 310) | PRIMER | [PP 35](https://jdih.kemnaker.go.id/asset/data_puu/PP352021.pdf) | G1.2 |
| Kompensasi bagi TKA | PP 35/2021 Ps 15 ayat (5) mengecualikan TKA. UU Ps 88 ayat (1) **tidak** memuat pengecualian itu | Ps 88 vs PP 35/2021 Ps 15 ayat (5) | BERTENTANGAN (belum ada penegasan) | [UU] | F5.6: pertahankan `PERLU_CEK`, default peringatan |
| Ganti rugi sisa kontrak | Pihak yang mengakhiri sebelum waktunya (di luar Ps 81 ayat (1)) membayar upah sampai akhir jangka waktu. Terpisah dari kompensasi | Ps 90, hlm 40 | PRIMER | [UU] | F5.7, fase terminasi; G4.7 |
| Sanksi kompensasi | Peringatan tertulis, denda administratif, penghentian usaha | Ps 89, hlm 40 | PRIMER | [UU] | P11 |
| PKWT yang dibuat sebelum 28-10-2026 | Bab Peralihan (Ps 300–306) tidak mengaturnya | Ps 300–306 | PRIMER (tidak ada norma); tafsir terbuka, [AHP](https://www.ahp.id/indonesias-new-manpower-protection-law-law-no-27-of-2026-part-2-fixed-term-employment-outsourcing-foreign-workers-and-other-employment-relationships/) dan BP Lawyers sama-sama menyebut belum pasti | [UU] | F5.6, migrasi data: daftar tinjauan, jangan vonis otomatis |

### 2.2 Isi perjanjian, masa percobaan, dokumen pribadi

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Isi minimal perjanjian kerja tertulis | Nama/alamat/jenis usaha; nama, jenis kelamin, usia, alamat pekerja; jabatan; tempat; upah dan cara bayar; syarat kerja; mulai dan jangka waktu; tempat/tanggal; tanda tangan. Minimal 2 rangkap, satu wajib diberikan ke pekerja | Ps 77, hlm 35 | PRIMER | [UU] | F5.9 template dokumen, M6.5, M7.2 |
| Masa percobaan | Hanya PKWTT, paling lama 3 bulan, harus tertulis di perjanjian atau surat pengangkatan, dihitung masa kerja | Ps 92 ayat (1), (4)–(6), hlm 40–41 | PRIMER | [UU] | F5.6 `PKWTT` |
| Masa percobaan di PKWT | Batal demi hukum, masa kerja tetap dihitung | Ps 86, hlm 38 | PRIMER | [UU] | AC Fase 0 nomor 14 |
| Upah masa percobaan | ≥75% upah jabatan itu **dan** tidak di bawah upah minimum; jaminan sosial wajib | Ps 92 ayat (2), hlm 40 | PRIMER | [UU] | F5.6, G (validasi), M6.3 |
| PKWTT lisan | Wajib surat pengangkatan tertulis (5 butir isi). Sanksi administratif | Ps 93–94, hlm 41 | PRIMER | [UU] | M7.2 |
| Ijazah dan dokumen pribadi | Dilarang mensyaratkan atau menahan sebagai jaminan. Dikecualikan: sertifikat dari pelatihan yang dibiayai pemberi kerja berdasarkan perjanjian tertulis | Ps 78–79, hlm 35–36; Penjelasan hlm 146 | PRIMER | [UU] | M7.2, M17: larangan status "dokumen asli ditahan" |

### 2.3 Pekerja harian

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Pekerja harian di UU 27/2026 | Perjanjian harian tidak disebut. Yang ada: "pekerjaan … bersifat tidak tetap" sebagai dasar PKWT | Ps 87 ayat (1) huruf e | PRIMER (pencarian kata di naskah) | [UU] | F5.6 |
| Batas 21 hari | <21 hari/bulan; ≥21 hari selama 3 bulan berturut-turut atau lebih: perjanjian harian tidak berlaku dan demi hukum PKWTT | PP 35/2021 Ps 10 | PRIMER; tidak bertentangan dengan UU (Tafsir, [sekunder sejalan](https://siplawfirm.id/resources/uu-27-2026-perubahan-ketenagakerjaan-perusahaan-pekerja)) | [PP 35](https://jdih.kemnaker.go.id/asset/data_puu/PP352021.pdf) | H `HARIAN_LEPAS_21_HARI` |
| Durasi total | Karena harian adalah PKWT, batas 2+1+1 dan pencatatan 3 hari kerja ikut berlaku | Ps 82, 87 | Tafsir dari PRIMER | [UU] | F5.6 |
| Perjanjian tertulis dan jaminan sosial | Wajib, boleh kolektif | PP 35/2021 Ps 11 | PRIMER | idem | F5.6, F7.9 |
| Upah sebulan harian untuk lembur | Upah sehari × 25 (6 hari) atau × 21 (5 hari) | PP 35/2021 Ps 33 | PRIMER | idem | G1.2 |
| Upah sebulan harian untuk pesangon | Upah sehari × 30; satuan hasil = rata-rata 12 bulan, lantai upah minimum | Ps 234 ayat (2)–(4), hlm 100 | PRIMER | [UU] | Fase terminasi |

### 2.4 Pemagangan, internship, PKL

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Peserta | Pencari kerja, tidak berstatus pekerja di perusahaan itu. Bukan hubungan kerja | Ps 36 ayat (1)–(4), hlm 19 | PRIMER | [UU] | F5.6 `MAGANG` |
| Penyelenggara | Hanya lembaga pelatihan kerja **pemerintah atau swasta**, atau program pemerintah. Lembaga pelatihan **perusahaan** tidak disebut. LPK harus bekerja sama dengan perusahaan dan mendapat persetujuan | Ps 36 ayat (5)–(6), 37 ayat (1)–(3), hlm 19–20 | PRIMER | [UU] | F5.6: field penyelenggara, nomor persetujuan, kerja sama |
| Durasi | Paling lama **6 bulan**; 8 jam/hari; 40 jam/minggu | Ps 38, hlm 21 | PRIMER | [UU] | F5.6; H6/H7 |
| Jaminan sosial | **JKK dan JKM** | Ps 37 ayat (6) huruf d, ayat (9) huruf e, hlm 20–21 | PRIMER | [UU] | F7.9 `MAGANG_PROGRAM_TERBATAS` |
| Uang saku | Wajib; meliputi transportasi, uang makan, insentif | Ps 37 ayat (6) huruf c; Penjelasan hlm 141 | PRIMER | [UU] | G1.1 |
| Sertifikat | Sertifikat atau surat keterangan wajib diberikan | Ps 37 ayat (6) huruf e | PRIMER | [UU] | M/F dokumen |
| Tanpa perjanjian | Tidak sah dan peserta **berubah menjadi pekerja** perusahaan | Ps 37 ayat (10), hlm 21 | PRIMER | [UU] | F5.6: ganti dasar dari Permenaker 6/2020 |
| Permenaker 6/2020 | Tercatat "Berlaku". Durasi 1 tahun bertentangan dengan Ps 38; batas peserta 20% dan usia tetap dari Permenaker | [BPK](https://peraturan.bpk.go.id/Details/145067/permenaker-no-6-tahun-2020); Ps 310 | SEKUNDER-KONSISTEN (JDIH BPK dan Kemnaker); PDF >10 MB tidak terbaca | idem | F5.6 |
| Program magang lulusan PT (bantuan pemerintah) | Permenaker 8/2025 terakhir diubah Permenaker 12/2026 | [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/3084/peraturan-menteri-ketenagakerjaan-nomor-12-tahun-2026) | PRIMER (metadata) | idem | F5.6: sub-program |
| Internship mahasiswa | Magang adalah bentuk pemenuhan beban belajar. Wajib bagi D1–D3 dan sarjana terapan. Sarjana boleh belajar di luar prodi, termasuk di lembaga luar kampus, dalam program yang ditentukan Kementerian/pemimpin PT dengan pembimbing. Durasi ditetapkan PT | Permendiktisaintek 39/2025 Ps 16 ayat (1), (4)–(6); Ps 17 ayat (4)–(5); Ps 18 ayat (4)–(7) | PRIMER | [BPK](https://peraturan.bpk.go.id/Details/333967/permendikti-saintek-no-39-tahun-2025) | F5.6 `INTERNSHIP`: dasar hukum terisi |
| Status aturan itu | Mencabut Permendikbudristek 53/2023. Diubah Permendiktisaintek 10/2026 (14/16-7-2026); Pasal 16–18 **tidak** ada di daftar pasal yang diubah | [BPK](https://peraturan.bpk.go.id/Details/333967/permendikti-saintek-no-39-tahun-2025); [naskah 10/2026](https://lamdepilar.or.id/wp-content/uploads/2026/07/Salinan-Permendiktisaintek-Nomor-10-Tahun-2026.pdf) | PRIMER (pencabutan; daftar perubahan terbaca OCR). Halaman BPK belum memuat perubahan itu | idem | F5.6 |
| Nama program | MSIB/MBKM berganti menjadi Magang Berdampak (diluncurkan Juni 2025). Dasar keputusan, uang saku, dan asuransi pesertanya tidak ditemukan | Situs kampus | SEKUNDER-KONSISTEN (nama); TIDAK DITEMUKAN (dasar keputusan dan hak) | [UNESA](https://ai.fmipa.unesa.ac.id/post/luncurkan-program-magang-berdampak-kemdiktisaintek-buka-pendaftaran-melalui-simbelmawa) | F5.6 |
| PKL siswa | Permendikbud 50/2020; pencabutan tidak ditemukan | Pencarian umum | TIDAK DITEMUKAN (bukti dicabut) | — | F5.6 `PKL` |
| PKL di bawah 18 tahun | Anak boleh bekerja di tempat kerja sebagai bagian kurikulum yang disahkan pejabat berwenang; minimal **14 tahun**; petunjuk, bimbingan, pengawasan, K3. **Tanpa** batas 3 jam | Ps 108, hlm 47 | PRIMER | [UU] | F5.6 `PKL`, H `PKL_JAM_REMAJA` |

### 2.5 Pekerja anak dan remaja, perempuan, disabilitas

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Definisi dan larangan | Anak = <18 tahun; dilarang dipekerjakan | Ps 1 angka 32, Ps 106, hlm 6 dan 46 | PRIMER | [UU] | M7.8, M2.5 |
| Pekerjaan ringan | Hanya 15–<18 tahun; izin tertulis orang tua/wali; perjanjian dengan orang tua/wali; ≤3 jam/hari; siang hari (06.00–18.00); tidak mengganggu sekolah; K3; upah | Ps 107, Ps 1 angka 33, hlm 46–47 | PRIMER | [UU] | M7.8, H `JAM_REMAJA` |
| Bakat dan minat | ≤3 jam/hari dan 12 jam/minggu, akses pengawasan orang tua | Ps 109, hlm 47–48 | PRIMER | [UU] | H `JAM_REMAJA` varian |
| Pemisahan tempat | Tempat kerja anak dipisah dari pekerja dewasa | Ps 110, hlm 48 | PRIMER | [UU] | M7.8 |
| Audit rantai pasok | Usaha menengah/besar wajib memastikan bebas pekerjaan terburuk anak | Ps 112 ayat (3) | PRIMER | [UU] | Informasi P11 |
| Penempatan lewat pelaksana | Usia paling rendah 18 tahun | Ps 46 ayat (4) huruf e | PRIMER | [UU] | M2 |
| Perempuan <18 tahun | Dilarang 21.00–07.00 | Ps 114 ayat (2) huruf a, hlm 49 | PRIMER | [UU] | H6 roster |
| Perempuan hamil | Dilarang 23.00–07.00; dilarang pekerjaan berisiko (surat medis) | Ps 114 ayat (2) huruf c–d, hlm 50 | PRIMER | [UU] | H6: aturan baru `SHIFT_HAMIL` (data kesehatan = `SPESIFIK`) |
| Perempuan shift malam | 23.00–07.00: makanan/minuman bergizi, antar-jemput, keamanan | Ps 114 ayat (3) | PRIMER | [UU] | H6: aturan baru `SHIFT_MALAM_PEREMPUAN` |
| Laktasi | Ruang, fasilitas, kesempatan selama waktu kerja | Ps 114 ayat (1) huruf b, Ps 122 | PRIMER | [UU] | H7: jeda laktasi bukan pengurang jam |
| Kuota disabilitas | Perusahaan ≥1%; pemerintah/BUMN/BUMD ≥2% dari jumlah pekerja | Ps 105, hlm 46 | PRIMER | [UU] | M7.7, C6.6 |

### 2.6 TKA

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Izin | RPTKA disahkan Menteri **dan** pengesahan penggunaan TKA | Ps 62 ayat (1), hlm 29 | PRIMER | [UU] | M7.9 dua dokumen |
| Larangan personalia/SDM | Dilarang "pada jabatan atau pekerjaan yang memiliki fungsi dalam pengelolaan urusan personalia atau sumber daya manusia". Mencakup **fungsi**, bukan hanya nama jabatan | Ps 62 ayat (3), hlm 30 | PRIMER | [UU] | F5.6, M2.5, C: cek fungsi kursi, bukan hanya unit HRD |
| Sanksi | Administratif (peringatan sampai pencabutan izin) | Ps 64, hlm 31 | PRIMER | [UU] | P11 |
| Hubungan kerja | "hanya dalam Hubungan Kerja untuk jabatan tertentu dan waktu tertentu". Frasa larangan PKWTT tidak eksplisit, tetapi maknanya waktu tertentu | Ps 62 ayat (5), hlm 30 | PRIMER | [UU] | F5.6 pertahankan peringatan |
| Pengecualian RPTKA | Diplomat; keadaan darurat produksi, kunjungan bisnis, penelitian; TKA menikah sah ≥5 tahun dengan WNI. Direksi/komisaris pemegang saham tidak ada di daftar | Ps 62 ayat (4), hlm 30 | PRIMER | [UU] | M7.9 |
| Kewajiban lain | Pendamping WNI, pelatihan, bahasa Indonesia, dana kompensasi (DKPTKA), pemulangan | Ps 65, 67, 70 | PRIMER | [UU] | M7.9 daftar dokumen |
| Peralihan TKA di HR | Tidak diatur | Ps 300–306 | PRIMER (tidak ada norma) | [UU] | F5.6: peringatan, bukan blokir |
| PP 34/2021 | JDIH: "Berlaku"; tetap berlaku sepanjang tidak bertentangan. Keputusan Bersama 3 Menteri 1/2026 (9-9-2026) ada di daftar, isinya belum dibaca | [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/1722/peraturan-pemerintah-nomor-34-tahun-2021) | SEKUNDER-KONSISTEN | idem | M7.9 |

### 2.7 Alih daya

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Bidang umum | Jasa penunjang: kebersihan; makanan bagi pekerja; tenaga pengaman; angkutan bagi pekerja | Ps 95 ayat (2)–(3), hlm 42 | PRIMER | [UU] | F5.6 `ALIH_DAYA` |
| Tambang/minyak | Hanya jasa penunjang bidang itu, lewat **anak perusahaan PT** | Ps 96, hlm 42 | PRIMER | [UU] | F5.6: field jalur + bukti anak perusahaan |
| BUMN | Lewat anak perusahaan PT; jasa penunjang atau tidak terkait kegiatan utama | Ps 97, hlm 42–43 | PRIMER | [UU] | idem |
| Dipakai di proses produksi | "demi hukum" hubungan kerja beralih ke perusahaan pemberi pekerjaan | Ps 98 ayat (1), hlm 43 | PRIMER | [UU] | F5.6: `PERLU_CEK` bisa ditutup |
| Pergantian vendor | PKWT wajib memuat pengalihan pelindungan; masa kerja dihitung **kumulatif** untuk batas 2+1+1 bila objek pekerjaan sama | Ps 99 ayat (3)–(4), hlm 44 | PRIMER | [UU] | F5.6: riwayat vendor per orang |
| Vendor | PT berizin; wajib struktur skala upah; dilarang memotong hak normatif | Ps 99 ayat (5)–(7) | PRIMER | [UU] | F5.6 dokumen vendor |
| Transisi | Penyesuaian 1 tahun; **perjanjian lama tetap berlaku sampai berakhir** | Ps 306, hlm 125; Ps 308–309 | PRIMER | [UU] | Tanggal 28-10-2027 di rule set |
| Permenaker 7/2026 | 6 bidang (tambah layanan penunjang operasional; pertambangan, perminyakan, gas, ketenagalistrikan); pencatatan perjanjian alih daya 3 hari kerja oleh vendor; transisi **2 tahun** sejak 30-4-2026 | Permenaker 7/2026 Ps 3, 5, 10 | PRIMER | [JDIH](https://jdih.kemnaker.go.id/asset/data_puu/2026pmnaker007.pdf) | F5.6 |
| UU vs Permenaker 7/2026 | Bidang "layanan penunjang operasional", gas, ketenagalistrikan, serta transisi 2 tahun tidak sejalan dengan Ps 95–96 dan 306. Ps 310 memenangkan UU | — | BERTENTANGAN (UU lebih tinggi) | — | F5.6: pakai daftar UU |
| Revisi Permenaker 7/2026 | Dijanjikan Juli 2026; **belum terbit**. JDIH: status Berlaku, tanpa riwayat perubahan | [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/3027/peraturan-menteri-ketenagakerjaan-nomor-7-tahun-2026), [Kompas](https://www.kompas.id/artikel/revisi-permenaker-outsourcing-ditargetkan-selesai-akhir-juli-2026) | PRIMER (status JDIH) | idem | audit C2 ditutup sementara |

### 2.8 Waktu kerja, istirahat, lembur

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Waktu kerja | 7 jam × 6 hari atau 8 jam × 5 hari; 40 jam/minggu. Sektor tertentu dikecualikan (PP) | Ps 115, hlm 50 | PRIMER | [UU] | H6.1 `JAM_KERJA_MINGGUAN` |
| Istirahat antara | ≥½ jam setelah 4 jam terus-menerus, tidak dihitung jam kerja | Ps 118 ayat (2) huruf a, hlm 52 | PRIMER | [UU] | H `ISTIRAHAT_HARIAN` |
| Istirahat mingguan | 1 hari (6 hari kerja) atau 2 hari (5 hari kerja), upah penuh | Ps 118 ayat (2) huruf b; Ps 123 ayat (1) | PRIMER | [UU] | H `ISTIRAHAT_MINGGUAN` |
| Syarat lembur | Persetujuan pekerja **dan** perintah tertulis/media digital | Ps 116 ayat (1) huruf a–b, hlm 51; cara daftar: PP 35/2021 Ps 28 | PRIMER | [UU] | H10.1: tambah perintah, bukan hanya persetujuan |
| Batas | 4 jam/hari dan 18 jam/minggu | Ps 116 ayat (1) huruf c, hlm 51 | PRIMER | [UU] | H10.2 |
| Apakah lembur hari istirahat/libur masuk batas 18 jam | Penjelasan Ps 116 ayat (1) huruf c (hlm 153) memasukkan kerja hari istirahat mingguan/libur ke "waktu kerja lembur". PP 35/2021 Ps 26 ayat (2) mengecualikannya dari batas, dan Ps 125 menyediakan tarif sampai jam ke-11/12 | — | BERTENTANGAN | [UU], PP 35 | H10.2: hitung dua angka, peringatan bila gabungan >18 |
| Tarif hari kerja | Jam ke-1: 1,5×; jam berikutnya: 2× | Ps 116 ayat (2), hlm 51 | PRIMER | [UU] | G1.2 |
| Tarif istirahat/libur, 6 hari kerja | Jam 1–7: 2×; jam 8: 3×; jam 9–11: 4×. Libur jatuh di hari kerja terpendek: jam 1–5: 2×; jam 6: 3×; jam 7–9: 4× | Ps 125 ayat (3), hlm 54–55 | PRIMER | [UU] | H10.5, G1.2 |
| Tarif istirahat/libur, 5 hari kerja | Jam 1–8: 2×; jam 9: 3×; jam 10–12: 4× | Ps 125 ayat (4), hlm 55 | PRIMER | [UU] | H10.5, G1.2 |
| Upah sejam | (Upah pokok + tunjangan tetap) / 173 | Ps 116 ayat (3), 125 ayat (5); definisi tunjangan tetap hlm 153 | PRIMER | [UU] | G1.1 `masuk_dasar_lembur` hanya pokok + tetap |
| Lantai 75% bila ada tunjangan tidak tetap | PP 35/2021 Ps 32 ayat (4). Tidak disebut UU; menguntungkan pekerja, tidak jelas bertentangan | PP 35/2021 Ps 32 | PRIMER; status Tafsir | PP 35 | G1.2 tetap terapkan, `PERLU_CEK` |
| Golongan jabatan tanpa lembur | PP 35/2021 Ps 27 ayat (2)–(5) membolehkan bila diatur PK/PP/PKB. UU Ps 116 tidak memuat pengecualian jabatan | — | BERTENTANGAN (belum ada penegasan) | — | H10/G: default lembur dibayar; pengecualian = `pengecualian_kepatuhan` |
| Makanan lembur ≥4 jam | ≥1.400 kkal, tidak boleh diganti uang | PP 35/2021 Ps 29 | PRIMER | PP 35 | H10 informasi |
| Hari libur resmi | Tidak wajib bekerja; boleh bekerja bila jenis pekerjaan terus-menerus atau kesepakatan, dibayar lembur | Ps 125 ayat (1)–(3) | PRIMER | [UU] | H4.4: "masuk kerja biasa" tanpa lembur di **hari libur resmi** tidak boleh |

### 2.9 Cuti dan izin

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Tahunan | ≥12 hari kerja setelah 12 bulan terus-menerus; upah penuh | Ps 118 ayat (5), 123 ayat (1), hlm 52, 54 | PRIMER | [UU] | H5.2 `CUTI_TAHUNAN` |
| Gugur/hangus | UU tidak menetapkan batas waktu gugur. Pelaksanaan diatur PK/PP/PKB (Ps 118 ayat (7)); cuti "belum diambil dan belum gugur" masuk UPH (Ps 232 ayat (4)) | — | PRIMER | [UU] | H5.6: hangus boleh bila diatur PK/PP/PKB; wajib dasar dokumen |
| Cuti bersama | "pelaksanaannya **tidak mengurangi** hak cuti tahunan" | Ps 118 ayat (6), hlm 52 | PRIMER | [UU] | H4.3: bisa `TERVERIFIKASI`; opsi memotong = pelanggaran |
| Istirahat panjang | **30 hari kalender setelah 5 tahun berturut-turut atau kelipatannya**; tidak mengurangi upah; tidak berhak cuti tahunan tahun berjalan. Tanpa syarat ukuran perusahaan | Ps 118 ayat (2) huruf c, (3), (4), hlm 52 | PRIMER | [UU] | H5.2 `ISTIRAHAT_PANJANG` berubah total; G liabilitas; C6.5 |
| Masa kerja sebelum 28-10-2026 untuk istirahat panjang | Tidak diatur | — | TIDAK DITEMUKAN | — | H5: kebijakan sementara + `PERLU_CEK` |
| Haid | Sakit dan memberi tahu: tidak wajib bekerja **paling lama 2 hari pada masa haid** (bukan lagi "hari pertama dan kedua"); dibayar | Ps 120 ayat (1), 149 ayat (2) huruf b, hlm 53, 65 | PRIMER | [UU] | H5.2 `CUTI_HAID`; jangan minta surat dokter sebagai syarat bawaan |
| Melahirkan | ≥3 bulan pertama; dapat diperpanjang ≤3 bulan dengan surat dokter (kondisi khusus ibu/anak). Upah: bulan 1–4 100%; bulan 5–6 75% | Ps 121 ayat (2)–(3), 123 ayat (2)–(3), hlm 53–54 | PRIMER | [UU] | H5.2 `CUTI_MELAHIRKAN` |
| Hubungan dengan UU 4/2024 | Nilai sama: Ps 4 ayat (3)–(5) dan Ps 5 ayat (2). UU 27/2026 tidak mencabut UU 4/2024. Hak dan pelindungan dari PHK berlapis | UU 4/2024 Ps 4–5 | PRIMER | [BPK](https://peraturan.bpk.go.id/Details/289997/uu-no-4-tahun-2024) | H5.2 dasar ganda |
| Keguguran | 1,5 bulan atau sesuai surat dokter/bidan; upah penuh | Ps 121 ayat (4), 123 ayat (2) | PRIMER | [UU] | H5.2 `CUTI_KEGUGURAN` |
| Pendampingan istri | Persalinan: 2 hari, dapat diberikan ≤3 hari **berikutnya** atau sesuai kesepakatan (2 + sampai 3, bukan "2–3"); keguguran: 2 hari | Ps 124, hlm 54; UU 4/2024 Ps 6 | PRIMER | [UU] | H5.2 `CUTI_PENDAMPINGAN_SUAMI` |
| Alasan penting (dibayar) | Menikah 3; menikahkan/mengkhitankan/membaptiskan anak masing-masing 2; istri melahirkan/keguguran 2 (+≤3); suami/istri/orang tua/mertua/anak/menantu meninggal 2; anggota serumah meninggal 1 | Ps 149 ayat (2) huruf c, ayat (4), hlm 66–67 | PRIMER | [UU] | H5.2 `IZIN_ALASAN_PENTING` |
| Sakit (surat dokter) | 4 bulan I 100%; II 75%; III 50%; selanjutnya 25% sampai PHK | Ps 149 ayat (3), hlm 66 | PRIMER | [UU] | H5.2 `SAKIT`, G |
| Ibadah, kewajiban negara, tugas serikat, tugas belajar, mogok sah, hak istirahat | Upah dibayar. Lama hari ibadah tidak ditetapkan UU | Ps 119, 149 ayat (2), hlm 53, 66 | PRIMER | [UU] | H5.2 `IBADAH_KEAGAMAAN` + jenis baru |
| Bersedia bekerja tetapi tidak dipekerjakan (dirumahkan) | Upah wajib dibayar | Ps 149 ayat (2) huruf f, hlm 66 | PRIMER | [UU] | F5.7 `DIRUMAHKAN`, G |

### 2.10 Upah, THR, denda, potongan, ikatan dinas

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Upah minimum | UMP, UMK, UMSP, UMSK. UMP dan UMSP wajib; UMK/UMSK "dapat"; UMK > UMP; sektoral > umumnya. Untuk masa kerja <1 tahun | Ps 137, 140 ayat (1), 142, hlm 60–64 | PRIMER | [UU] | F10.2 tambah UMSP/UMSK; P11 `UMK_BERLAKU` |
| Formula | Inflasi + pertumbuhan × indeks 0,5–1, **atau KHL; dipakai nilai tertinggi** | Ps 139, hlm 61–62 | PRIMER | [UU] | Informasi |
| Alfa PP 49/2025 | 0,5–0,9, bertentangan dengan 0,5–1 | CNBC, Bisnis | SEKUNDER-KONSISTEN; BERTENTANGAN dengan UU | [CNBC](https://www.cnbcindonesia.com/news/20251219112547-4-695682/kadin-buka-suara-ingatkan-ancaman-bahaya-akibat-aturan-upah-terbaru) | — |
| Penetapan 2027 | Surat Menaker B-M/209/HI.01.00/XI/2026 (16-11-2026): alfa 0,50–1; UMP ≤21-11, UMK ≤25-11, sektoral +5 hari; berlaku 1-1-2027 | Beberapa media | SEKUNDER-KONSISTEN (surat tidak terbaca) | [FSP KEP](https://spkep-spsi.org/menaker-surati-seluruh-gubernur-tetapkan-pedoman-upah-minimum-2027-khl-jadi-acuan-alfa-050-1-dan-ump-ditetapkan-21-november/) | P11 `UMK_BERLAKU`; F10.2 |
| Komponen pembanding upah minimum | Upah tanpa tunjangan, atau pokok + tunjangan tetap. Bila hanya pokok + tunjangan **tidak** tetap: pokok ≥ upah minimum | Ps 140 ayat (2)–(3), hlm 62 | PRIMER | [UU] | G validasi UMK |
| Larangan | Pengusaha dilarang membayar di bawah upah minimum; pengecualian lewat gubernur + bipartit + audit eksternal | Ps 140 ayat (5)–(8) | PRIMER | [UU] | F10.5 predikat: wajib bukti keputusan gubernur |
| Usaha mikro/kecil | Kesepakatan ≥50% upah minimum (dulu 50% rata-rata konsumsi, PP 36/2021 Ps 36) | Ps 144, hlm 64 | PRIMER | [UU] | F1.2 skala usaha; G |
| Upah pokok | ≥75% dari (pokok + tunjangan tetap) | Ps 150, hlm 67 | PRIMER | [UU] | G: aturan baru `UPAH_POKOK_75`; M6.3 |
| Struktur dan skala upah | Wajib disusun dan diterapkan, berbasis upah pokok, dilampirkan di PP/PKB | Ps 146–147, hlm 64–65 | PRIMER | [UU] | F3 grade, P11 dokumen |
| Komponen upah lain | THR, lembur, denda, dan potongan didelegasikan ke PP | Ps 134 ayat (4)–(5), hlm 59 | PRIMER | [UU] | — |
| THR wajib dan tenggat | Masa kerja ≥1 bulan; ≥12 bulan = 1 bulan upah; di bawahnya prorata/12; H-7; rupiah. Upah = pokok + tunjangan tetap (atau tanpa tunjangan) | Permenaker 6/2016 Ps 2, 3, 5, 6; PP 36/2021 Ps 9 | PRIMER | [Permenaker 6/2016](https://peraturan.bpk.go.id/Details/146101/permenaker-no-6-tahun-2016), [JDIH: Berlaku](https://jdih.kemnaker.go.id/peraturan/detail/1207/peraturan-menteri-ketenagakerjaan-nomor-6-tahun-2016) | G1.2, P12 |
| THR harian lepas | Rata-rata 12 bulan terakhir, atau rata-rata selama masa kerja bila <12 bulan | Permenaker 6/2016 Ps 3 ayat (3) | PRIMER | idem | G1.2 |
| THR saat berhenti | PKWTT yang di-PHK sejak H-30: berhak. PKWT yang berakhir sebelum hari raya: tidak | Permenaker 6/2016 Ps 7 | PRIMER | idem | G4.7 |
| Satu hari raya untuk semua | Default sesuai hari raya masing-masing, "kecuali ditentukan lain sesuai dengan kesepakatan" di PK, PP, atau PKB | Permenaker 6/2016 Ps 5 ayat (3) | PRIMER | idem | **P12.3 dan pertanyaan terbuka 8 terjawab** |
| Denda THR terlambat | 5% dari total THR; kewajiban tetap | PP 36/2021 Ps 62 | PRIMER (naskah asli PP) | [BPK](https://peraturan.bpk.go.id/Details/161909) | P12 `THR_DENDA_PERSEN` |
| Denda upah terlambat | Hari 4–8: 5%/hari; setelah hari 8: +1%/hari (maksimal 50% upah dalam 1 bulan); setelah sebulan ditambah bunga tertinggi bank pemerintah. UU hanya menyebut "persentase tertentu" | Ps 135 ayat (6); PP 36/2021 Ps 61 | PRIMER | idem | G/P11: rule set baru `UPAH_DENDA_TERLAMBAT` |
| Denda ke pekerja | Boleh; yang sudah didenda tidak boleh kena sanksi lain untuk pelanggaran sama (Ps 135 ayat (7)–(8)). Harus diatur tegas di PK/PP/PKB dan hanya untuk kepentingan pekerja | PP 36/2021 Ps 59–60 | PRIMER | [UU], idem | G1 potongan; disiplin |
| Potongan upah | Denda, ganti rugi, uang muka (sesuai PK/PP/PKB); sewa dan utang (perjanjian tertulis); kelebihan bayar (tanpa persetujuan). Pihak ketiga: surat kuasa, bisa ditarik. Total **≤50%** tiap pembayaran | PP 36/2021 Ps 63–65; Penjelasan Ps 134 ayat (4) huruf g, hlm 157 | PRIMER | idem | G1: aturan `POTONGAN_MAKS_50`; P2 kuasa |
| Cara bayar | Langsung atau lewat bank, rupiah, seluruhnya per tanggal; bukti rincian wajib. "surat kuasa satu kali bayar" tidak ada di Ps 53–57 | PP 36/2021 Ps 53–57 | PRIMER; TIDAK DITEMUKAN (satu kuasa satu bayar) | idem | P3 (kuasa pihak ketiga) |
| Upah tidak dibayar bila tidak bekerja | Asas, dengan 10 pengecualian | Ps 149 | PRIMER | [UU] | G prorata alpa |
| Kedaluwarsa | "tuntutan **tanpa batas waktu**" atas upah dan pembayaran dari hubungan kerja | Ps 152, hlm 68 | PRIMER | [UU] | F13.5, N7, H9 |
| Ikatan dinas | UU hanya menyebut syarat resign "tidak terikat dalam ikatan dinas" dan pengecualian sertifikat pelatihan. Nilai, masa ikatan, dan penagihan tidak diatur | Ps 231 huruf i angka 2, hlm 97; Ps 78 ayat (2) | PRIMER; sisanya TIDAK DITEMUKAN | [UU] | M17.4; M17.5 tunduk batas 50% |

### 2.11 PHK dan hak akhir

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Pencegahan bertahap | 10 langkah (kurangi lembur, sif, jam; tidak memperpanjang PKWT; rumahkan; pensiun dini) | Ps 228 ayat (2), hlm 93–94 | PRIMER | [UU] | Fase terminasi; C6 `EFISIENSI` |
| Prosedur | Bipartit ≤30 hari kerja, lalu PHI; tanpa kesepakatan/putusan inkracht: **batal demi hukum** | Ps 228 ayat (3)–(7), hlm 94 | PRIMER | [UU] | F5.7 `PROSES_PHK` |
| Tanpa bipartit | Resign, PKWT berakhir, pensiun, meninggal | Ps 229, hlm 95 | PRIMER | [UU] | F5.7 |
| Pemberitahuan 14 hari kerja (7 di masa percobaan) | PP 35/2021 Ps 37; tidak ada di UU | PP 35/2021 Ps 37 | PRIMER; status Tafsir (tidak jelas bertentangan) | PP 35 | Fase terminasi |
| Larangan PHK | 10 alasan (sakit ≤12 bulan, hamil, menikah, serikat, mengadukan pidana, dll.) | Ps 230, hlm 95–96 | PRIMER | [UU] | M13.2, F5.7 |
| Alasan sah | 15 (huruf a–o). **Efisiensi** dan **pelanggaran mendesak** tidak ada | Ps 231, hlm 96–97 | PRIMER | [UU] | F5.7 enum alasan; C6.3 skenario `EFISIENSI` |
| Pelanggaran | Wajib SP1, SP2, SP3 berturut-turut, masing-masing ≤6 bulan kecuali ditetapkan lain | Ps 231 huruf k, hlm 97 | PRIMER | [UU] | Fase disiplin; M13.6 |
| Mangkir | ≥5 hari kerja berturut-turut tanpa keterangan tertulis + bukti, 2 panggilan patut dan tertulis: "dikualifikasikan mengundurkan diri"; bukti paling lambat hari pertama masuk. Hak: UPH + uang pisah | Ps 231 huruf j, 243, hlm 97, 103–104 | PRIMER | [UU] | F5.7, H `MANGKIR_5_HARI` |
| Resign | Tertulis ≥30 hari sebelumnya, tidak terikat ikatan dinas, tetap bekerja. Hak: UPH + uang pisah | Ps 231 huruf i, 242 | PRIMER | [UU] | F5.7 |
| Uang pisah | Alasan ditetapkan PK/PP/PKB; bila besaran tidak diatur "dapat ditetapkan" ≥1 bulan upah; yang lebih baik dipakai | Ps 233, hlm 99 | PRIMER | [UU] | Fase terminasi |
| Dasar upah | Pokok + tunjangan tetap | Ps 234, hlm 99–100 | PRIMER | [UU] | Fase terminasi |
| Uang pesangon (UP) | <1 th: 1; 1–<2: 2; 2–<3: 3; 3–<4: 4; 4–<5: 5; 5–<6: 6; 6–<7: 7; 7–<8: 8; ≥8: 9 bulan upah | Ps 232 ayat (2), hlm 98 | PRIMER | [UU] | idem |
| UPMK | 3–<6: 2; 6–<9: 3; 9–<12: 4; 12–<15: 5; 15–<18: 6; 18–<21: 7; 21–<24: 8; ≥24: 10 bulan upah | Ps 232 ayat (3), hlm 98–99 | PRIMER | [UU] | idem |
| UPH | Cuti tahunan belum diambil/gugur; ongkos pulang; hal lain di PK/PP/PKB | Ps 232 ayat (4), hlm 99 | PRIMER | [UU] | idem |
| Skors saat proses PHK | Upah dan hak biasa tetap dibayar | Ps 235 ayat (2) | PRIMER | [UU] | F5.7 `SKORSING`, G |
| Ditahan pihak berwajib | Upah tidak wajib; bantuan keluarga 25/35/45/50% upah ≤6 bulan | Ps 245, hlm 104–106 | PRIMER | [UU] | G komponen |
| Pensiun dengan program pensiun | Iuran pemberi kerja dapat diperhitungkan; selisih dibayar | Ps 248, hlm 107 | PRIMER | [UU] | Fase terminasi, C6.4 |
| Usaha mikro/kecil | Besaran menurut kesepakatan | Ps 250, hlm 108 | PRIMER | [UU] | F1.2 |
| Dana cadangan pesangon | Wajib (kecuali mikro/kecil), dikelola lembaga pemerintah; rincian menunggu PP; sanksi sampai pencabutan izin | Ps 253, hlm 108–109 | PRIMER | [UU] | P6 jurnal, P11, C6.5 |
| PHK yang sedang berjalan | Gugatan terdaftar di PHI sebelum UU berlaku memakai aturan lama. Tahap lain tidak diatur | Ps 300, hlm 124 | PRIMER | [UU] | Fase terminasi |

**Pengali (Ps 236–249, hlm 100–107), semuanya `PRIMER`:**

| Alasan | UP | UPMK | UPH | Pembanding PP 35/2021 yang dibaca |
|---|---|---|---|---|
| Merger dsb., pekerja tidak bersedia (236 ayat (1)) | 1 | 1 | ya | Penggabungan 1/1 (Ps 41); pengambilalihan dengan perubahan syarat 0,5 (Ps 42) |
| Merger dsb., pemberi kerja tidak bersedia (236 ayat (2)) | **2** | 1 | ya | 1 (Ps 41) |
| Tutup, rugi 2 tahun terus-menerus (237) | **1** | 1 | ya | 0,5 (Ps 44 ayat (1)) |
| Tutup permanen keputusan pemilik (238) | 1 | **1,5** | ya | 1/1 (Ps 44 ayat (2), tutup bukan karena rugi) |
| Kahar (239) | **1** | 1 | ya | 0,5 bila tutup (Ps 45) |
| PKPU atau pailit (240) | **1** | 1 | ya | PKPU karena rugi 0,5, bukan karena rugi 1 (Ps 46); pailit 0,5 (Ps 47) |
| Perbuatan pemberi kerja (241 ayat (1)) | **2** | 1 | ya | 1 (Ps 48) |
| Perbuatan tidak terbukti (241 ayat (2)) | 0 | 0 | ya + uang pisah | — |
| Resign (242) / mangkir (243) | 0 | 0 | ya + uang pisah | — |
| Pelanggaran setelah SP3 (244) | **1** | 1 | ya | 0,5 (Ps 52) |
| Ditahan 6 bulan/bersalah, merugikan perusahaan (245 ayat (3), (6)) | 0 | 0 | ya + uang pisah | — |
| Ditahan, tidak merugikan (245 ayat (4), (7)) | 0 | 1 | ya | — |
| Sakit berkepanjangan/disabilitas akibat kecelakaan kerja >12 bulan, atas permohonan pekerja (246) | 2 | **2** | ya | 2/1 (Ps 55) |
| Pensiun (247) | **2** | 1 | ya | 1,75 (Ps 56) |
| Meninggal (249) | 2 | 1 | ya | 2/1 (Ps 57) |

Dikonfirmasi sumber sekunder: [AHP Part 1](https://www.ahp.id/indonesias-new-manpower-protection-law-law-no-27-of-2026-part-1-termination-of-employment/).

### 2.12 Hubungan di luar hubungan kerja

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Hubungan pekerjaan tertentu | Fleksibel; perjanjian kemitraan (termasuk platform digital) atau perjanjian lain. Hak: penghasilan layak, K3, jaminan sosial | Ps 102, hlm 45 | PRIMER | [UU] | F5.6 `TENAGA_AHLI` |
| Aturan lanjut | Kemitraan: **Undang-Undang** tersendiri; perjanjian lain: Permen | Ps 103 | PRIMER | [UU] | Terbuka |
| Pengakhiran | Pemberi kerja wajib membayar pesangon/UPMK/UPH/uang pisah dengan **besaran kesepakatan** | Ps 251, hlm 108 | PRIMER | [UU] | F5.6, fase terminasi |
| Sektor informal | Upah adil dan layak; jaminan sosial | Ps 58–61 | PRIMER | [UU] | Informasi |

### 2.13 Kewajiban kelembagaan, pelaporan, pengawasan

| Aturan | Nilai | Dasar | Label | URL | Dampak PRD |
|---|---|---|---|---|---|
| Pelindungan tenaga kerja | Data pribadi, K3, anti kekerasan/diskriminasi, anti perundungan, beban kerja, konseling, **pengaduan internal** | Ps 46 ayat (8), hlm 24 | PRIMER | [UU] | F13, P11; modul pengaduan (tidak ada di PRD) |
| Lapor lowongan | Pemberi kerja melaporkan lowongan dan lowongan terisi ke Kementerian | Ps 46 ayat (2), hlm 23 | PRIMER | [UU] | M2, P11.1 |
| Jaminan sosial | JKN, JKK, JKM, JHT, JP, JKP wajib diikutkan | Ps 155–157, hlm 69–70 | PRIMER | [UU] | F7.9 |
| LKS Bipartit | ≥10 pekerja | Ps 171–172 | PRIMER | [UU] | P11 |
| Peraturan perusahaan | ≥10 pekerja (kecuali ada PKB); berlaku ≤2 tahun; salinan dibagikan cetak/elektronik | Ps 175–184 | PRIMER | [UU] | P11, kiosk F11 |
| SMK3 dan MCU | ≥100 pekerja atau risiko tinggi; MCU ≥1×/tahun; komite K3 | Ps 130–131, 307 | PRIMER | [UU] | M16, P11 |
| Pengawasan | Wajib memberi akses dan data (Ps 259) dan melaporkan kondisi ketenagakerjaan (Ps 264). Pengawas pindah ke pusat ≤2 tahun (Ps 302–303) | hlm 110–112, 124 | PRIMER | [UU] | F9, F13; "mode pengawas" ekspor |
| WLKP dasar | UU 7/1981 (tidak dicabut Ps 311); Permenaker 18/2017 jo. 4/2019 | Ps 311; naskah Permenaker | PRIMER | [BPK 18/2017](https://peraturan.bpk.go.id/Download/252447/Kemnaker%20No.%2018%20Tahun%202017.pdf), [4/2019](https://jdih.kemnaker.go.id/asset/data_puu/Permen_4_2019.pdf) | H13.4 |
| WLKP tenggat | Berkala **setiap tahun pada bulan Desember**; 30 hari setelah/sebelum peristiwa; pertama kali lewat OSS | Permenaker 18/2017 Ps 5; 4/2019 Ps 5A | PRIMER | idem | P11 `WLKP_LAPOR` terjawab |
| WLKP isian (lampiran 2017) | Keadaan perusahaan; tenaga kerja (L/P, disabilitas); TKA; pendidikan; jabatan; perencanaan; pelatihan, pemagangan; kesempatan kerja; PP/PKB, PKWT/PKWTT, pemborongan/penyedia jasa; WKWI (sif, perempuan 23.00–07.00, lembur); pengupahan; jaminan sosial; serikat/LKS; perselisihan; K3, kesejahteraan | Permenaker 18/2017 Lampiran Format II | PRIMER (versi 2017); formulir portal 2026 TIDAK DITEMUKAN | idem | H13.4 templat v1 |
| WLKP 2026 | Kemnaker menegaskan kewajiban WLKP pada November 2026; tidak ada formulir/aturan baru yang ditemukan | [ANTARA](https://www.antaranews.com/berita/5874831/kemnaker-tegaskan-wlkp-sebagai-bentuk-akuntabilitas-perusahaan), [MCINEWS](https://mcinews.id/2026/11/25/kemnaker-tegaskan-wlkp-wajib-bagi-seluruh-perusahaan/) | SEKUNDER-KONSISTEN | idem | H13.4 |
| Tata cara pengawasan | Permenaker 11/2026 (29-6/3-7-2026) mengganti 33/2016 | Permenaker 11/2026 Ps 55 | PRIMER | [JDIH](https://jdih.kemnaker.go.id/asset/data_puu/2026pmnaker011.pdf) | Informasi |

### 2.14 Pidana

Semua `PRIMER`, hlm 114–123. "Korporasi IV–VI" = denda paling sedikit kategori IV, paling banyak kategori VI.

| Perbuatan | Ancaman | Pasal |
|---|---|---|
| Tidak melindungi **data pribadi**, K3, pemerasan, kekerasan/diskriminasi, perundungan (46 ayat (8) a–e) | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 269 |
| Upah percobaan kurang / tanpa jaminan sosial | ≤2 tahun dan/atau ≤III; korporasi IV–VI | 274 |
| Mempekerjakan anak | ≤10 tahun dan/atau ≤VI; korporasi IV–VII | 276 |
| Melanggar syarat pekerjaan ringan anak | ≤4 tahun dan/atau ≤IV | 277 |
| Pekerjaan terburuk anak | ≤15 tahun dan/atau ≤VII; korporasi IV–VIII | 279 |
| Pelanggaran perlindungan perempuan (114 ayat (2)) | ≤1 tahun dan/atau ≤II | 280 |
| Tidak membayar lembur hari kerja / hari istirahat-libur | ≤1 tahun dan/atau ≤II; korporasi IV–VI | 281 / 285 |
| Tidak memberi istirahat dan cuti | ≤1 tahun dan/atau ≤II; korporasi IV–VI | 282 |
| Tidak memberi kesempatan ibadah | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 283 |
| Tidak memberi cuti melahirkan/keguguran | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 284 |
| Tidak membayar upah sesuai kesepakatan | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 287 |
| Upah di bawah minimum | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 288 |
| Tidak membayar upah Ps 149 ayat (2) (sakit, izin) | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 289 |
| Tidak mengikutkan jaminan sosial (setelah sanksi administratif tidak dipatuhi; mikro/kecil dikecualikan) | ≤4 tahun dan/atau ≤IV; korporasi IV–VI | 290 |
| Tidak mempekerjakan kembali (PHK batal) | ≤2 tahun dan/atau ≤III; korporasi IV–VI | 294 |
| Sengaja tidak membayar pesangon/UPMK/UPH | ≤4 tahun atau ≤IV; korporasi IV–VI | 295 |
| Tidak memberi akses/data ke pengawas, tidak melapor | ≤2 tahun dan/atau ≤III; korporasi IV–VI | 296 |

Nilai kategori denda KUHP (UU 1/2023 Pasal 79): II Rp10 juta; III Rp50 juta; IV Rp200 juta; V Rp500 juta; VI Rp2 miliar; VII Rp5 miliar; VIII Rp50 miliar. Label `SEKUNDER-KONSISTEN` ([pasal.id](https://pasal.id/peraturan/uu/uu-no-1-tahun-2023/pasal-79), Wikisource). UU 1/2026 tentang Penyesuaian Pidana belum dicek. Dampak: teks risiko P10/P11 dan bagian 11 PRD Fase 0.

Catatan audit H17 benar: Ps 140 ayat (5) dan Ps 288 terkonfirmasi.

### 2.15 Peralihan dan status aturan lama

| Aturan | Status per 30-11-2026 | Dasar | Label |
|---|---|---|---|
| UU 13/2003; UU 6/2023 Ps 80 huruf a dan Ps 81 | Dicabut | Ps 311, hlm 127 | PRIMER |
| Peraturan pelaksana UU 13/2003 dan UU 6/2023 | Tetap berlaku sepanjang tidak bertentangan | Ps 310, hlm 126–127 | PRIMER |
| PP 35/2021 | Berlaku sebagian. Tidak lagi dipakai: Ps 8–9 (durasi), pengali PHK Ps 41–57 yang berbeda, pelanggaran mendesak Ps 52 ayat (2), efisiensi Ps 43. Dipakai: Ps 10–11, 15–17, 23–24, 28–29, 32–33 | Ps 310 | PRIMER (naskah); pemilahan = Tafsir |
| PP 36/2021 jo. PP 51/2023 jo. PP 49/2025 | Berlaku sebagian. Tidak lagi dipakai: Ps 36 (upah mikro/kecil), rentang alfa. Dipakai: Ps 9, 53–65 | Ps 310 | PRIMER untuk naskah asli; **isi PP 51/2023 dan PP 49/2025 tidak dibaca** |
| PP 34/2021 | JDIH: Berlaku | [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/1722/peraturan-pemerintah-nomor-34-tahun-2021) | SEKUNDER-KONSISTEN |
| Permenaker 6/2016 (THR) | JDIH: Berlaku | [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/1207/peraturan-menteri-ketenagakerjaan-nomor-6-tahun-2016) | PRIMER |
| Permenaker 6/2020 (magang) | JDIH/BPK: Berlaku; durasi 1 tahun bertentangan | lihat 2.4 | SEKUNDER-KONSISTEN |
| Permenaker 7/2026 (alih daya) | JDIH: Berlaku, belum direvisi; sebagian bertentangan | lihat 2.7 | PRIMER |

### 2.16 Aturan yang terbit sejak 28-10-2026

| Aturan | Isi | Pelaksana UU 27/2026? | Label |
|---|---|---|---|
| Permenaker 16/2026 (28-10-2026) | Perubahan kedua Permenaker 10/2022, bantuan subsidi upah Rp300.000 × 3 bulan | Tidak | PRIMER (metadata [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/3117/peraturan-menteri-ketenagakerjaan-nomor-16-tahun-2026)) |
| Permenaker 17/2026 (12/17-11-2026) | Mencabut Permenaker 4/2023 tentang jaminan sosial PMI | Tidak | PRIMER (metadata [JDIH](https://jdih.kemnaker.go.id/peraturan/detail/3128/peraturan-menteri-ketenagakerjaan-nomor-17-tahun-2026)) |
| Kepmenaker 315 dan 316/2026 | Internal kementerian | Tidak | PRIMER (metadata JDIH) |
| Surat Menaker B-M/209/HI.01.00/XI/2026 (16-11-2026) | Pedoman upah minimum 2027 | Surat, bukan peraturan | SEKUNDER-KONSISTEN |
| PP pelaksana UU 27/2026 | Tidak ada. [Inventarisasi JDIH Kemnaker 2026](https://jdih.kemnaker.go.id/inventarisasi) hanya memuat PP 27/2026 (aset BPJS TK, 29-6-2026) dan PP 31/2026 (konsesi disabilitas, 2-7-2026), keduanya sebelum UU | — | TIDAK DITEMUKAN (dicek 30-11-2026) |

PP 31/2026 tentang konsesi penyandang disabilitas dan insentif perusahaan belum dibaca isinya. Relevan untuk C6.6.

---

## 3. Perubahan yang harus dilakukan di PRD

Prinsip: nilai berlabel `PRIMER` boleh masuk rule set versi `berlaku_mulai = 2026-10-28`. Status dinaikkan ke `TERVERIFIKASI` **setelah** Super Admin mencocokkan halaman dengan PDF resmi (bagian 0). Sampai saat itu tetap `PERLU_CEK` (tidak bisa `BLOKIR`). Butir `BERTENTANGAN`, Tafsir, dan `TIDAK DITEMUKAN` tetap `PERLU_CEK`.

### Fase 0 (F)
1. **Peringatan hukum** (baris 12): ganti menjadi "naskah UU 27/2026 sudah dibaca (riset 06); aturan pelaksana belum terbit".
2. **F5.6 PKWT:** hapus 5 tahun. Batas 2+1+1 untuk semua jenis PKWT, termasuk proyek dan harian. Tambah: pemberitahuan 7 hari, pencatatan 3 hari kerja, wajib tertulis berbahasa Indonesia (tanpa itu demi hukum PKWTT), dasar pekerjaan Ps 87 ayat (1).
3. **F5.6 migrasi:** PKWT yang ditandatangani sebelum 28-10-2026 masuk daftar tinjauan hukum, tanpa vonis otomatis.
4. **F5.6 `MAGANG`:** 6 bulan; peserta bukan pekerja; penyelenggara LPK pemerintah/swasta atau program pemerintah (bukan perusahaan sendiri) dengan nomor persetujuan; dasar konversi menjadi pekerja = Ps 37 ayat (10).
5. **F7.9 `MAGANG_PROGRAM_TERBATAS`:** program wajib = JKK + JKM.
6. **F5.6 `INTERNSHIP`:** dasar = Permendiktisaintek 39/2025 jo. 10/2026; wajib surat PT, pembimbing, dan status program. Bukan Permendikbudristek 53/2023.
7. **F5.6 `PKL`:** hapus "maksimal 3 jam/hari". Ganti: minimal 14 tahun, kurikulum disahkan, bimbingan, K3 (Ps 108).
8. **F5.6 `ALIH_DAYA`:** daftar 4 jenis + jalur tambang/minyak dan BUMN (anak perusahaan PT); transisi 28-10-2027 dan perjanjian lama sampai berakhir; masa kerja kumulatif lintas vendor; peralihan hubungan kerja Ps 98.
9. **F5.6 TKA:** larangan berbasis **fungsi** personalia/SDM (atribut kursi), bukan hanya unit HRD. Kompensasi PKWT bagi TKA kembali `PERLU_CEK`.
10. **F5.6 `TENAGA_AHLI`:** tambah subjenis "hubungan pekerjaan tertentu" (Ps 102) dengan jaminan sosial dan ketentuan pengakhiran.
11. **F5.7:** `MANGKIR` = PHK yang dikualifikasikan mengundurkan diri (Ps 243), hak UPH + uang pisah. Koreksi audit H15. Enum alasan PHK mengikuti Ps 231; tandai efisiensi dan pelanggaran mendesak sebagai "tidak ada di UU 27/2026". `DIRUMAHKAN` dan `SKORSING` tetap dibayar.
12. **F13.5/N7:** tambah kelas `PAYROLL_DAN_BUKTI_HAK` berarah `HANYA_NAIK` karena Ps 152 (tanpa kedaluwarsa). Foto absen 90 hari hanya aman bila **kejadian absen** (waktu, lokasi, hasil verifikasi) disimpan panjang.
13. **F1.2:** skala usaha (mikro/kecil/menengah/besar), jenis BUMN/BUMD, dan risiko K3, karena menentukan Ps 144, 250, 253, 105, dan 130.
14. **F10.2:** wilayah upah minimum ditambah UMSP/UMSK.

### Fase 1 (H)
15. **H4.3** cuti bersama: opsi memotong cuti tahunan = pelanggaran `wajib_hukum` (Ps 118 ayat (6)).
16. **H4.4** hari libur **resmi**: opsi "masuk kerja biasa" harus memicu lembur Ps 125. Cuti bersama dipisah dari hari libur resmi.
17. **H5.2** ganti nilai: `ISTIRAHAT_PANJANG` 30 hari kalender/5 tahun; `CUTI_HAID` ≤2 hari pada masa haid; `CUTI_PENDAMPINGAN_SUAMI` 2 + ≤3, keguguran 2; `IZIN_ALASAN_PENTING` daftar Ps 149 ayat (4); `SAKIT` 100/75/50/25%. Tambah tugas serikat, tugas belajar, kewajiban negara.
18. **H5:** mengambil istirahat panjang meniadakan cuti tahunan tahun berjalan (aturan ledger baru).
19. **H5.6:** hangus wajib merujuk dokumen PK/PP/PKB.
20. **H6:** aturan baru `SHIFT_MALAM_PEREMPUAN`, `SHIFT_HAMIL`, `JAM_REMAJA` (3 jam, 06.00–18.00; varian bakat 12 jam/minggu), perempuan <18 tahun 21.00–07.00, dan pemisahan tempat kerja.
21. **H `PKL_JAM_REMAJA`:** hapus, atau jadikan kebijakan perusahaan.
22. **H10.1:** perintah lembur tertulis/digital **dan** persetujuan pekerja, keduanya wajib.
23. **H10.2:** tampilkan total lembur hari kerja dan total gabungan dengan hari istirahat/libur; peringatan pada keduanya sampai PP terbit.
24. **H10.5:** pengali lengkap Ps 116 dan 125, termasuk hari kerja terpendek.
25. **H13.4:** templat WLKP v1 dari lampiran Permenaker 18/2017; kolom "kelompok usia" tidak ada di Format II 2017 (cek portal).
26. **AC Fase 1** nomor 5 dan seluruh tabel aturan kepatuhan: perbarui dasar dan status.

### Fase 2 (G, P)
27. **G1.1/G1.2:** dasar lembur = pokok + tunjangan tetap; lantai 75% (PP 35 Ps 32 ayat (4)) tetap diterapkan dengan `PERLU_CEK`.
28. **G (validasi):** `UPAH_POKOK_75` (Ps 150); upah pokok ≥ UM bila tanpa tunjangan tetap (Ps 140 ayat (3)); upah percobaan ≥75% dan ≥UM; `POTONGAN_MAKS_50`; mikro/kecil ≥50% UM.
29. **G1.2 THR:** harian lepas memakai rata-rata; PKWTT H-30; PKWT berakhir sebelum hari raya tidak berhak.
30. **G4.7:** komponen uang pisah, bantuan keluarga saat ditahan, ganti rugi sisa PKWT.
31. **P12.3 dan pertanyaan terbuka 8:** tutup. Boleh satu hari raya bila **disepakati** dan tertulis di PK/PP/PKB; wajib unggah dasar.
32. **P12 denda THR 5%** (PP 36/2021 Ps 62) dan **denda upah terlambat** (Ps 61): rule set baru.
33. **P11.1:** tambah `PKWT_PENCATATAN`, `PKWT_PERPANJANGAN_H7`, `WLKP_LAPOR` = Desember, `LOWONGAN_LAPOR`, `PP_PEMBARUAN` (2 tahun), `MCU_TAHUNAN`, `ALIH_DAYA_TRANSISI`, `DANA_CADANGAN_PESANGON` (menunggu PP).
34. **P6:** kandidat akun kewajiban pesangon dan istirahat panjang (menunggu PP; keputusan akuntansi terpisah).
35. **P3, "satu kuasa untuk satu kali bayar":** dasar tidak ditemukan; jadikan kebijakan platform.

### Fase 4 (M)
36. **M2:** pelaporan lowongan dan lowongan terisi.
37. **M6.3:** tambah `UPAH_POKOK_75` dan upah percobaan 75%.
38. **M7.2:** perjanjian memuat butir Ps 77 dan satu rangkap untuk karyawan; dilarang mencatat penahanan ijazah atau dokumen asli.
39. **M7.7/C6.6:** 1% swasta dan 2% BUMN/BUMD terkonfirmasi (Ps 105).
40. **M7.8:** anak hanya 15–<18 pekerjaan ringan; perjanjian ditandatangani orang tua/wali; di bawah 15 tahun hanya lewat Ps 108 (≥14) atau Ps 109.
41. **M7.9:** RPTKA dan pengesahan sebagai dua dokumen, pendamping, bahasa, DKPTKA.
42. **M13:** larangan Ps 230; PHK pelanggaran butuh SP1–SP3.
43. **M17.4:** UU tidak mengatur nilai ikatan dinas; potongan tunduk batas 50% dan perjanjian tertulis; resign dalam masa ikatan tidak memenuhi syarat Ps 231 huruf i.

### Fase 5 (C)
44. **C6.3 `EFISIENSI`:** peringatan bahwa efisiensi bukan alasan PHK; rujuk langkah Ps 228.
45. **C6.4/C6.5:** pensiun 2×UP + 1×UPMK; istirahat panjang dan dana cadangan pesangon masuk biaya; kuota PKWT 2+1+1.

### Audit yang perlu diberi catatan koreksi
H2, H7, H8, H9, H15, H18 (nilai kini dari naskah), H4 (TKA), dan C1, C2, C4 (internship). Judul putusan MK tidak seragam di situs: gambar naskah hlm 2 dan hlm 130 menulis 168/PUU-XXI/2023; ringkasan JDIH Kemnaker menulis "XXII". Pakai XXI.

---

## 4. Yang tetap terbuka dan cara menutupnya

| # | Hal | Cara menutup |
|---|---|---|
| 1 | Pencocokan salinan cermin dengan PDF resmi | Super Admin membuka PDF BPK/Setneg di peramban, cocokkan halaman yang dirujuk, catat pemverifikasi (F10.4) |
| 2 | Semua PP pelaksana (PKWT, alih daya, upah, lembur, PHK, dana cadangan pesangon, sanksi) | Pantau JDIH Kemnaker tiap minggu sampai 28-10-2027; tugas berkala Super Admin |
| 3 | Nasib PKWT, PHK, dan TKA-HR yang sudah berjalan | Opini penasihat hukum; pantau surat edaran Kemnaker |
| 4 | Kompensasi PKWT bagi TKA | Opini hukum/PP |
| 5 | Masa kerja sebelum 28-10-2026 untuk istirahat panjang; hangus bila tidak diambil | Opini hukum/PP; Buku QnA Ditjen PHI (disebut di pelindungan-ketenagakerjaan.id, tautannya 404 saat dicek) |
| 6 | Lembur hari istirahat/libur terhadap batas 18 jam; golongan jabatan tanpa lembur | PP baru atau penegasan Kemnaker |
| 7 | PP 51/2023 dan PP 49/2025: apakah mengubah Ps 53–65 PP 36/2021 | Baca [naskah PP 49/2025](https://www.peraturan.go.id/files/pp-no-49-tahun-2025.pdf) dan PP 51/2023 |
| 8 | Permenaker 6/2020 (usia, kuota 20%) terhadap Ps 36–38 | PDF >10 MB; baca manual di BPK; tunggu Permenaker baru (Ps 39) |
| 9 | Naskah surat B-M/209/2026 dan daftar lengkap UMP/UMK 2027 | Minta ke Disnaker; keputusan gubernur per wilayah |
| 10 | Formulir WLKP portal 2026 | Tangkapan layar dari akun tenant yang sah |
| 11 | Dasar hukum dan sanksi wajib lapor lowongan selain Ps 46 | Cek Perpres pelaporan lowongan di BPK (Bisnis.com menolak akses, 403) |
| 12 | Dasar keputusan Magang Berdampak dan hak pesertanya; status Permendikbud 50/2020 | JDIH Kemdiktisaintek/Kemendikdasmen |
| 13 | Kemitraan/platform (Ps 103) | Menunggu UU dan Permen |
| 14 | Ikatan dinas: kewajaran nilai dan penagihan | Opini hukum perdata |
| 15 | Keputusan Bersama 3 Menteri 1/2026 (TKA), PP 31/2026 (disabilitas), Permenaker 15/2026, UU 1/2026 (denda) | Baca di JDIH/BPK |
| 16 | Kategori PPh 21 magang, Perpres 82/2018, JP usia pensiun | Di luar berkas ini (riset 07) |

### Sumber yang gagal
- Melebihi 10 MB: PDF UU di BPK, JDIH Kemnaker, DDTC; PDF Permenaker 6/2020 (BPK dan JDIH).
- 404: peraturan.go.id (halaman UU 27/2026), Wikisource, GitHub `inayasha/uu-27-2026`, Buku QnA.
- 403: Bisnis.com. Tanpa isi: JDIH Setneg, penampil BPK, paralegal.id. DNS gagal: PPID Banten.

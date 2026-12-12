# Riset 07: Pajak, BPJS, Tapera, PDP, dan Retensi (per 30 November 2026)

Lingkup: menjawab `PERLU_CEK` pajak, BPJS, dan PDP di PRD Fase 0 (F7.9, F10, F13) dan PRD Fase 2. UU 27/2026 dan aturan ketenagakerjaan lain tidak dibahas. Dokumen ini bukan nasihat hukum atau pajak.

## Cara membaca label

| Label | Arti |
|---|---|
| `PRIMER` | Naskah atau halaman resmi dibaca. URL dan pasal disebut |
| `SEKUNDER-KONSISTEN` | Minimal dua sumber sekunder sependapat, atau salinan naskah di situs tidak resmi yang cocok dengan sumber lain |
| `SEKUNDER-TUNGGAL` | Satu sumber sekunder |
| `BERTENTANGAN` | Sumber tidak sependapat |
| `TIDAK DITEMUKAN` | Tidak ada sumber yang bisa dipakai |

Tanda tambahan pada `PRIMER`:
- **(naskah)**: PDF resmi dibaca langsung halaman demi halaman.
- **(halaman)**: halaman resmi dibaca lewat ringkasan WebFetch, bukan kata demi kata. Cocokkan bunyi pasal sebelum status rule set menjadi `TERVERIFIKASI`.
- **(panduan)**: panduan atau FAQ resmi instansi, bukan peraturan.

Naskah yang dibaca penuh: [PMK 168/2023](https://jdih.kemenkeu.go.id/api/download/e60a82e0-b218-40f5-9d18-b924aa1e11ce/2023pmkeuangan168.pdf) (69 halaman), [PMK 105/2025](https://jdih.kemenkeu.go.id/api/download/cb203b0c-bdc8-409d-bf9c-a71264d96f60/2025pmkeuangan105.pdf) (43 halaman), [PP 6/2025](https://berkas.dpr.go.id/jdih/document/pp/4983.pdf) (16 halaman).

---

## Ringkasan

1. **Peserta magang adalah Peserta Kegiatan** (PMK 168/2023 Pasal 3 ayat (3) huruf d). Uang saku dipotong tarif Pasal 17 atas bruto tiap pembayaran, tanpa PTKP dan tanpa TER, lalu dibuat BP21. Audit C4 bagian pajak bisa ditutup.
2. **Uji emas tersedia dari sumber resmi:** lebih dari 25 kasus di Lampiran PMK 168/2023 dan 4 kasus di Lampiran PMK 105/2025. **Dua contoh resmi salah hitung** (bagian 2) dan tidak boleh dipakai mentah.
3. **PER-11/PJ/2025 sudah diubah PER-12/PJ/2026**, berlaku 1 Oktober 2026. PRD masih merujuk aturan lama saja.
4. **BPMP bukan bukti potong yang bisa diunduh.** Empat formulir bukti potong resmi adalah BPA1, BPA2, BP21, dan BP26. P7.7 perlu diubah.
5. **BPA1 wajib diserahkan paling lama 1 bulan setelah masa pajak terakhir berakhir.** Kelebihan potong wajib dikembalikan paling lambat akhir bulan berikutnya. Kewajiban kedua belum ada di kalender P11.
6. **Batas upah JP 2026 = Rp11.086.300 mulai Maret 2026** (akun resmi BPJSTK dan Antara). Batas 2027 belum ada.
7. **Peserta baru JP paling lambat 1 bulan sebelum usia pensiun. TKA tidak bisa ikut JP dan JKP** (FAQ resmi BPJSTK). F7.9 belum memuat keduanya.
8. **Magang wajib JKK.** JKM dan JHT bersifat pilihan (FAQ resmi BPJSTK, Permenaker 5/2021).
9. **PP 33/2026 benar ada**, diundangkan 16 Juli 2026, dan **berlaku 16 Januari 2027**. Naskah resminya gagal diambil. Banyak hak subjek data bertenggat 3×24 jam.
10. **Lokasi server adalah risiko arsitektur.** Supabase tidak punya region Indonesia (yang terdekat Singapura). Akibatnya: ada transfer lintas negara menurut PP 33/2026, dan ada pertanyaan terhadap UU KUP Pasal 28 ayat (11) yang mewajibkan dokumen pajak disimpan 10 tahun **di Indonesia**.
11. **PTKP dan DTP 2027 belum ditetapkan.** PTKP 2026 tetap Rp54 juta untuk TK/0.
12. **Tarif BPJS Kesehatan tidak berubah karena KRIS** sampai Oktober 2026. Tenggatnya tanggal 10, berbeda dari BPJSTK (tanggal 15).

---

## 1. PPh 21: kategori penerima, dasar, dan tarif

Semua baris bersumber dari PMK 168/2023, `PRIMER (naskah)`, kecuali disebut lain. Di halaman status yang dibaca tidak tampak perubahan atau pencabutan ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/25454), `SEKUNDER-TUNGGAL`).

| Topik | Nilai | Dasar | Label | Dampak PRD |
|---|---|---|---|---|
| Pegawai tetap | Penghasilan teratur, termasuk pegawai kontrak yang bekerja penuh, komisaris, dan pengawas | Pasal 1 angka 10 | `PRIMER` | F5.6: PKWT penuh waktu = pegawai tetap |
| Pegawai tidak tetap | Dibayar hanya bila bekerja (hari, unit, atau penyelesaian pekerjaan) | Pasal 1 angka 11 | `PRIMER` | F5.6 |
| **Peserta magang** | **Peserta Kegiatan**: "peserta pendidikan, pelatihan, dan magang". Termasuk uang saku | Pasal 3 ayat (3) huruf d; Pasal 5 ayat (1) huruf f | `PRIMER` | F5.6, P7.1: hapus `PERLU_CEK` |
| Tarif magang | Pasal 17 ayat (1) huruf a × bruto yang utuh dan tidak dipecah. Tanpa PTKP dan biaya jabatan | Pasal 12 ayat (6), Pasal 16 ayat (4) | `PRIMER` | G1, G4 |
| Peserta Kegiatan yang juga pegawai tetap pemberi | Digabung ke penghasilan pegawai tetap masa itu | Lampiran B, petunjuk V angka 2 | `PRIMER` | G1 |
| Bulan selain masa terakhir | TER bulanan × bruto | Pasal 15 ayat (1) huruf a | `PRIMER` | G1 |
| Masa pajak terakhir | Pasal 17 setahun dikurangi yang sudah dipotong. Masa terakhir = Desember atau masa berhenti | Pasal 1 angka 18, Pasal 15 ayat (1)–(2) | `PRIMER` | G1, G4.7 |
| Kewajiban subjektif mulai/berakhir di tengah tahun (misalnya WNA) | Neto disetahunkan, pajak diproporsionalkan | Pasal 15 ayat (3) | `PRIMER` | G1: **berbeda** dari WNI yang masuk/keluar tengah tahun (tidak disetahunkan) |
| Biaya jabatan | 5%, maksimal Rp500.000/bulan atau Rp6.000.000/tahun, dihitung per jumlah bulan bekerja | Pasal 10 ayat (2) | `PRIMER` | G1 |
| Pengurang lain | Iuran pensiun/hari tua bagian pekerja; zakat/sumbangan wajib **lewat pemberi kerja** ke lembaga yang disahkan | Pasal 10 ayat (1) | `PRIMER` | G1: JHT 2% dan JP 1% mengurangi neto **hanya** di masa terakhir |
| Pembulatan PKP | Ke bawah hingga ribuan rupiah | Pasal 8 ayat (4) | `PRIMER` | G1.1 |
| Iuran yang menambah bruto | JKK, JKM, dan BPJS Kesehatan bagian pemberi kerja; premi asuransi dari pemberi kerja | Pasal 5 ayat (3) huruf d–f | `PRIMER` | G1.1 `kena_pajak` |
| Iuran yang bukan objek | Iuran pensiun dan hari tua bagian pemberi kerja (JHT, JP) | Pasal 7 huruf c | `PRIMER` | G1.1 `kena_pajak` |
| Harian, mingguan, satuan, borongan ≤Rp2,5 juta/hari | TER harian × bruto sehari atau rata-rata sehari | Pasal 12 ayat (2) huruf a | `PRIMER` | G1 |
| Sama, >Rp2,5 juta/hari | Pasal 17 × 50% bruto | Pasal 12 ayat (2) huruf b | `PRIMER` | G1 |
| Pegawai tidak tetap dibayar bulanan | TER bulanan. Tidak ada hitung ulang Desember (contoh IV.2) | Pasal 12 ayat (2) huruf c | `PRIMER` | G1 |
| Bukan pegawai | Pasal 17 × 50% bruto, tidak kumulatif | Pasal 12 ayat (3), Pasal 16 ayat (3) | `PRIMER` | G1 |
| Komisaris tidak teratur | TER bulanan × bruto | Pasal 16 ayat (1) | `PRIMER` | G1 |
| Mantan pegawai | Pasal 17 × bruto | Pasal 16 ayat (6) | `PRIMER` | G4.7: bonus setelah keluar |
| WPLN (PPh 26) | 20% bruto, final, atau tarif P3B | Pasal 14 | `PRIMER` | G1, BP26 |
| Saat terutang | Pembayaran atau terutangnya penghasilan, yang lebih dulu. Dipotong paling lambat akhir bulan | Pasal 19 | `PRIMER` | G4 |
| Nihil | Bupot dan pelaporan tetap wajib bila ada penghasilan | Pasal 20 ayat (3)–(4) | `PRIMER` | P7 |
| **Lebih potong** | Wajib dikembalikan bersama bupot paling lambat **akhir bulan berikutnya** setelah masa terakhir. Tidak berlaku untuk DTP | Pasal 21 ayat (1)–(2) | `PRIMER` | P11: tenggat baru |
| Kertas kerja per penerima | Wajib dibuat dan disimpan | Pasal 20 ayat (1) huruf c–d | `PRIMER` | F13.5, G4 |
| PTKP karyawati kawin | Diri sendiri saja, kecuali ada surat kecamatan bahwa suami tidak berpenghasilan | Pasal 9 ayat (2)–(3) | `PRIMER` | F5: butuh field dan unggahan bukti |
| Waktu PTKP | Keadaan awal tahun. Pendatang baru menetap: awal bulan | Pasal 9 ayat (4)–(5) | `PRIMER` | F2, F5 |
| Kategori TER | A: TK/0, TK/1, K/0. B: TK/2, TK/3, K/1, K/2. C: K/3 | PP 58/2023 Pasal 2 | `SEKUNDER-KONSISTEN` ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/25443), [DJP](https://pajak.go.id/en/node/104155)) | F10.2 |
| Tabel TER lengkap | Isi lapisan belum dicocokkan satu per satu. Dokumen resmi: [PP 58/2023 BPK](https://peraturan.bpk.go.id/Download/332609/PP%20Nomor%2058%20Tahun%202023.pdf), [lampiran DJP](https://pajak.go.id/sites/default/files/lampiran/Lampiran%20PP58TAHUN2023.pdf) | Lampiran PP 58/2023 | `TIDAK DITEMUKAN` (isi) | F10.2 tetap `PERLU_CEK` |
| Lapisan Pasal 17 di contoh resmi | 5% s.d. Rp60 juta; 15% Rp60–250 juta; 25% di atasnya (contoh I.1 sampai Rp382,86 juta) | Lampiran PMK 168/2023 | `PRIMER` | F10.2. Lapisan 30% dan 35% tidak muncul di contoh, perlu dicek ke UU HPP |

### PTKP

| Topik | Nilai | Label dan URL | Dampak PRD |
|---|---|---|---|
| PTKP 2026 | TK/0 Rp54.000.000; kawin +Rp4.500.000; tanggungan +Rp4.500.000 per orang, maksimal 3 | Angka diri sendiri, kawin, dan s.d. 3 anak `PRIMER (naskah)` dari contoh 2026 di PMK 105/2025 dan contoh PMK 168/2023. Dasar PMK 101/2016 `SEKUNDER-KONSISTEN` ([DDTC](https://news.ddtc.co.id/berita/nasional/1822906/fasilitas-pajak-2027-disiapkan-ada-kenaikan-ptkp-hingga-pph-21-dtp)) | F10.2 |
| PTKP 2027 | Kenaikan direncanakan, besaran belum ditetapkan. Satu sumber menyebut tidak mulai Januari 2027 | `SEKUNDER-KONSISTEN` untuk "belum terbit" ([DDTC](https://news.ddtc.co.id/berita/nasional/1823568/bebas-pajak-karyawan-hingga-kenaikan-ptkp-masuk-paket-insentif-2027), [Binus](https://taxation.binus.ac.id/2026/10/01/pemerintah-berencana-menaikkan-ptkp-pada-2027/)); waktu berlaku `SEKUNDER-TUNGGAL` | F10.2: versi PTKP bisa berganti di **tengah tahun**. TER juga bisa ikut berubah |

### PPh 21 ditanggung pemerintah (DTP)

| Topik | Nilai | Dasar dan label | Dampak PRD |
|---|---|---|---|
| Periode | Masa Januari–Desember 2026 | PMK 105/2025 Pasal 2 ayat (3), `PRIMER (naskah)` | F10 |
| Sektor | Alas kaki; tekstil dan pakaian jadi; furnitur; kulit; pariwisata. **133 KLU** di Lampiran A. Yang dipakai KLU utama di basis data DJP per 1 Januari 2026 atau tanggal terdaftar | Pasal 3 | F1: simpan `klu_utama` per entitas |
| Pegawai tetap | Penghasilan **tetap dan teratur** ≤Rp10 juta pada **Januari 2026** atau bulan pertama bekerja. Status tidak gugur bila naik gaji atau bonus kemudian (contoh 2) | Pasal 4 ayat (2) | G1: kunci kelayakan satu kali, bukan per bulan |
| Pegawai tidak tetap | Rata-rata ≤Rp500.000/hari, atau ≤Rp10 juta bila bulanan | Pasal 4 ayat (3) | G1 |
| Syarat identitas | NPWP dan/atau NIK terintegrasi DJP; tidak menerima DTP lain | Pasal 4 | P7.3 |
| Pembayaran | **Tunai** saat gaji dibayar, juga bila perusahaan memberi tunjangan pajak atau menanggung pajak. Bukan penghasilan kena pajak | Pasal 5 ayat (1)–(2) | G1, G5, G6.2: skenario gross-up tetap menambah tunai DTP |
| Lebih DTP | Tidak dikembalikan ke pegawai, tidak bisa direstitusi atau dikompensasi | Pasal 5 ayat (5)–(6) | G4.7, jurnal P6 |
| **Batas lapor** | SPT Masa dan pembetulannya untuk Januari–Desember 2026 paling lambat **31 Januari 2027** (hari Minggu). Lewat batas: insentif tidak diberikan dan PPh wajib disetor | Pasal 6 ayat (4)–(6) | P11: tenggat baru. Jangan menggeser otomatis; target internal 29 Januari 2027 |
| DTP magang nasional | PMK 6/2026, masa Oktober 2025–Desember 2026. Hanya Program Pemagangan Lulusan Perguruan Tinggi dengan penghasilan dari pemerintah. BP21 kode 21-100-16 | `SEKUNDER-KONSISTEN` ([ringkasan JDIH](https://jdih.kemenkeu.go.id/dok/pmk-6-tahun-2026/summary) buatan AI, [DDTC](https://news.ddtc.co.id/berita/nasional/1818102/peserta-magang-belum-berhak-thr-tetapi-pph-21-ditanggung-pemerintah)) | Tidak berlaku untuk magang yang dibayar tenant |
| DTP 2027 | Rencana semua sektor, ≤Rp10 juta. PMK belum terbit sampai akhir November 2026 | `SEKUNDER-KONSISTEN` ([IKPI](https://ikpi.or.id/articles/pph-21-dtp-2027-belum-final-djp-sebut-cakupan-penerima-bisa-berubah), [CNBC](https://www.cnbcindonesia.com/news/20261111122319-4-784229/tak-semua-pajak-gaji-pekerja-ditanggung-pemerintah-2027-ini-syaratnya)) | F10: jangan isi nilai 2027 |

---

## 2. Uji emas (GN2)

Sumber: Lampiran huruf B Bagian Kedua PMK 168/2023 (halaman 33–57) dan Lampiran huruf B PMK 105/2025 (halaman 38–43). Semua `PRIMER (naskah)`.

| Kode uji | Contoh | Masukan utama | Hasil yang diharapkan |
|---|---|---|---|
| UE-01 | I.1 Tuan A, K/0, setahun | Bruto Rp450.960.000, iuran pensiun Rp1,2 juta, zakat Rp2,4 juta | TER Jan–Nov Rp50.120.000; terutang Rp64.715.000; **Desember Rp14.595.000** |
| UE-02 | I.2.1.1 Tuan B, TK/0, masuk September | Rp15,5 juta × 4; iuran pensiun Rp100.000 | TER Rp3.255.000; terutang Rp280.000; **lebih potong Rp2.975.000** |
| UE-03 | I.2.1.2 Tuan C, WNA baru menetap | Rp15,5 juta × 4; sumbangan Rp775.000 | Disetahunkan; terutang Rp3.835.000; **Desember Rp580.000** |
| UE-04 | I.2.2.1 Tuan D, keluar September | Rp17,5 juta × 8; iuran Rp100.000 | Terutang Rp6.180.000; **lebih potong Rp3.620.000** |
| UE-05a | I.2.2.2 Tuan D, tanpa bupot lama | Rp22,5 juta × 4 | Terutang Rp1.680.000; **lebih potong Rp4.395.000** |
| UE-05b | I.2.2.2 Tuan D, bupot lama diserahkan | Neto lama Rp135,2 juta | **Desember Rp7.065.000** |
| UE-06 | I.2.2.3 Tuan E, keluar dan hilang subjektif | Rp17,5 juta × 8 | Terutang Rp11.000.000; **Agustus Rp1.200.000** |
| UE-07 | I.3 Tuan F, K/3, mata uang asing | US$2.000 × Rp15.000 | TER C 11% = Rp3.300.000 |
| UE-08 | I.4 Tuan G, gross-up penuh, TK/0 | Gaji Rp51.827.997 | Bruto Rp65.605.059; TER 21% = **Rp13.777.062** (pecahan 0,39 rupiah dibuang) |
| UE-09 | I.5 Tuan H, K/2, tunjangan pajak | Rp6,5 juta + Rp300.000 | TER B 0,5% = Rp34.000; iuran pensiun **tidak** mengurangi bruto |
| UE-10 | III Tuan P, komisaris tidak teratur | Rp60 juta | TER A 20% = Rp12.000.000 |
| UE-11 | IV.1.1 Tuan K, harian | Rp500.000/hari | 0,5% = Rp2.500/hari |
| UE-12 | IV.1.2 Tuan L, borongan 10 hari | Rp4,5 juta | Rata-rata Rp450.000, 0% = Rp0, bupot tetap dibuat |
| UE-13 | IV.1.3 dan IV.1.4 | Rp3 juta/hari | 5% × 50% = Rp75.000/hari |
| UE-14 | IV.2 Tuan N, tidak tetap bulanan, TK/0 | 12 bulan, total Rp73 juta | Total Rp870.000 |
| UE-15 | V.1 Tuan U, bukan pegawai | Rp400 juta | Rp24.000.000 |
| UE-16 | V.4 Tuan V, dengan bahan dan tenaga | Rp10 juta − Rp5,5 juta | Rp112.500 |
| UE-17 | VI.1 Tuan W, Peserta Kegiatan | Rp200 juta | Rp24.000.000 (pola yang sama dipakai untuk magang) |
| UE-18 | VI.3 Tuan O, mantan pegawai | Rp60 juta | Rp3.000.000 |
| UE-19 | VII.1 dan VII.2, PPh 26 | Rp40 juta; US$2.500 × Rp15.000 | Rp8.000.000; Rp7.500.000 |
| UE-20 | DTP 1 Tuan A, TK/0 | Rp8 juta × 12 | TER 1,5% = Rp120.000; Desember Rp540.000; total Rp1.860.000 |
| UE-21 | DTP 2 Tuan B, K/1, bonus dan promosi | Bruto Rp136 juta | Desember Rp480.000; total Rp4.050.000 |
| UE-22 | DTP 3 Tuan C, masuk Maret | Bruto Rp95 juta | Terutang Rp1.812.500; lebih Rp287.500 tidak dikembalikan |
| UE-23 | DTP 4 Tuan E, borongan | Rp5 juta / 10 hari | Rp2.500/hari |

**Kesalahan di dokumen resmi (temuan hitung ulang):**
- **PMK 168/2023 contoh I.6** (Tuan I, K/1): bruto Rp55.000.000 tetapi pajak dihitung dari Rp55.500.000 menjadi Rp10.545.000. Menurut rumusnya 19% × Rp55.000.000 = **Rp10.450.000**. Jangan jadikan uji emas.
- **PMK 105/2025 contoh 3**: baris total menulis Rp1.822.500. Jumlah kolomnya (8 × Rp157.500 + Rp840.000 − Rp287.500) adalah **Rp1.812.500**, sama dengan rincian pasal 17 di bawahnya.

Sumber uji tambahan yang belum dibaca: [Buku PPh 21/26 DJP rilis 8 Januari 2024](https://static.pajak.go.id/download/kalkulator/Buku_PPh2126_Release_20240108.pdf), [Leaflet TER DJP](https://www.pajak.go.id/sites/default/files/2024-02/Leaflet%20PPh%2021%20TER.pdf).

---

## 3. Tenggat pajak dan bukti potong

| Topik | Nilai | Dasar | Label dan URL | Dampak PRD |
|---|---|---|---|---|
| Setor PPh 21/26 | Tanggal 15 bulan berikutnya | PMK 81/2024 Pasal 94 ayat (2) | `SEKUNDER-KONSISTEN` ([DDTC](https://news.ddtc.co.id/berita/nasional/1806640/pmk-812024-terbit-coretax-seragamkan-tanggal-setor-pajak), [Kontan](https://nasional.kontan.co.id/news/sri-mulyani-ubah-tanggal-jatuh-tempo-penyetoran-pajak-jadi-paling-lambat-tanggal-15)) | P11 `PPH21_SETOR`: isi pasal |
| Setor jatuh di hari libur | Hari kerja berikutnya | PMK 81/2024 Pasal 100 | `SEKUNDER-TUNGGAL` | P11 |
| Lapor SPT Masa PPh 21/26 | 20 hari setelah masa pajak berakhir | PMK 81/2024 Pasal 171 | `SEKUNDER-KONSISTEN` ([DDTC](https://news.ddtc.co.id/berita/nasional/1818210/ingat-lapor-spt-masa-pph-februari-2026-paling-lambat-hari-ini), [SIPajak](https://www.sipajak.com/post/otomatisasi-kepatuhan-pajak-perusahaan-coretax)) | P11 `PPH21_LAPOR` |
| Lapor jatuh di hari libur | Hari kerja berikutnya. Libur = Sabtu, Minggu, libur nasional, libur pemilu, **cuti bersama**. Bukti: masa Februari 2026 mundur dari 20 ke 25 Maret 2026 | Pasal 173 ayat (1) | `SEKUNDER-KONSISTEN` ([DDTC 1](https://news.ddtc.co.id/berita/nasional/1818124/ada-libur-panjang-batas-waktu-pelaporan-spt-masa-pph-dimundurkan), [DDTC 2](https://news.ddtc.co.id/berita/nasional/1818210/ingat-lapor-spt-masa-pph-februari-2026-paling-lambat-hari-ini)) | P11: kalender harus memuat cuti bersama |
| Perubahan PMK 81/2024 | Terakhir PMK 1/2026 (perubahan keempat), isi yang tampak soal nilai buku dan BUMN. Tidak terlihat perubahan tenggat | – | `SEKUNDER-KONSISTEN` ([JDIH](https://jdih.kemenkeu.go.id/dok/pmk-81-tahun-2024/summary), [Pajakku](https://pajakku.com/artikel/pmk-12026-atur-ulang-ketentuan-pajak-restrukturisasi-bumn)) | F10: naskah konsolidasi tetap perlu dicek |
| Denda telat lapor | Rp100.000 per masa | UU KUP Pasal 7 ayat (1) | `SEKUNDER-TUNGGAL` (DDTC) | P11 |
| Aturan bupot terbaru | PER-11/PJ/2025 **diubah PER-12/PJ/2026**, berlaku **1 Oktober 2026** | Pasal II ayat (2) | `PRIMER (halaman)` ([DJP](https://www.pajak.go.id/id/peraturan/yNdK4DJlB8-per-12-pj-2026)); [DDTC](https://news.ddtc.co.id/berita/nasional/1822887/djp-rilis-per-12pj2026-ini-poin-penting-perubahan-aturan-e-bupot) | P7.1: ganti rujukan |
| Jenis formulir | BPA1 (pegawai tetap dan pensiunan), BPA2 (ASN dan sejenis), BP21 (lainnya, final dan tidak final), BP26 | Pasal 6 ayat (1) | `PRIMER (halaman)` | P7.1 |
| **BPMP** | Bukti bulanan pegawai tetap selain masa terakhir. **Tidak dicetak dan tidak ada unduhan PDF.** Pegawai menerima notifikasi di akun wajib pajak. Tidak disebut di Pasal 6 | Panduan Coretaxpedia | `PRIMER (panduan)` ([DJP](https://pajak.go.id/id/coretaxpedia/bupot-monthly-payroll)) | P7.6, P7.7 |
| BPA1: waktu dibuat | Setiap masa pajak terakhir: Desember atau masa berhenti | Pasal 7 ayat (1) | `PRIMER (halaman)`; cocok dengan PMK 168/2023 Pasal 1 angka 18 | P7.1 |
| **BPA1: diserahkan** | Paling lama **1 bulan setelah masa pajak terakhir berakhir** | Pasal 7 ayat (2) | `PRIMER (halaman)`; konsisten dengan contoh PMK 168/2023 (akhir Januari; akhir bulan berikutnya bagi yang keluar) | P11 `PPH21_BPA1_SERAH` |
| BP21/BP26: dibuat | Per transaksi **atau** per masa pajak. Diberikan setiap kali dibuat | Pasal 7 ayat (1) huruf f, ayat (3) | `PRIMER (halaman)` | P7: harian boleh satu BP21 per orang, per kode objek, per masa |
| Satuan bupot | BPA1/BPA2: satu orang, satu kode objek, satu tahun atau bagian tahun. BP21/BP26: satu orang, satu kode objek, satu masa | Pasal 7 ayat (4)–(5) | `PRIMER (halaman)` | P7: kunci unik |
| Penandatangan | Pemotong boleh menunjuk satu atau lebih pejabat/pegawai lewat portal | Pasal 6 ayat (2a)–(2b) | `PRIMER (halaman)` | P7: kursi penandatangan bupot |
| Identitas pemotong | NPWP **dan** NITKU untuk membuat bupot | PER-11/PJ/2025 Pasal 5 ayat (2) | `SEKUNDER-TUNGGAL` ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/26241), salinan naskah) | P7.3: NITKU wajib per entitas/lokasi |
| Identitas penerima | WPDN: NPWP atau NIK. WPLN: TIN negara asal atau identitas pajak lain | Pasal 9 | `SEKUNDER-TUNGGAL` (Ortax) | P7.3 |
| Pembetulan | Boleh selama DJP belum memeriksa secara terbuka | Pasal 10 | `SEKUNDER-KONSISTEN` (Ortax, [SMR](https://www.smrkonsultan.com/ketentuan-baru-e-bupot-dalam-per-12-pj-2026/)) | P7.6: status `TIDAK_BISA_DIBETULKAN` |
| NIK belum terdaftar | Sistem menawarkan NPWP sementara `9990000000999000`. Bupot tidak masuk akun penerima | – | `SEKUNDER-KONSISTEN` ([Kring Pajak](https://x.com/kring_pajak/status/1967779149906620637), [MUC](https://muc.co.id/id/article/nik-tak-terdaftar-di-coretax-djp-terbitkan-npwp-sementara-untuk-pembuatan-bukti-potong-pph-21)) | P7.3 |
| **BPA1 dengan NPWP 999** | Tidak boleh. NIK harus diaktivasi atau "hanya registrasi" | – | `SEKUNDER-KONSISTEN` ([DDTC](https://news.ddtc.co.id/berita/nasional/1816621/nik-tak-valid-di-coretax-bisakah-pakai-npwp-999-untuk-buat-bupot-a1), [Pajakku](https://artikel.pajakku.com/bukti-potong-a1-wajib-pakai-nik-valid-bukan-npwp-sementara)) | P7.3: blok ekspor BPA1; peringatan sejak Oktober |
| NITKU 22 digit | Panjang dan aturan untuk penerima | – | `TIDAK DITEMUKAN` | P7.3 tetap `PERLU_CEK` |

### Template XML dan converter DJP

| Topik | Nilai | Label dan URL | Dampak PRD |
|---|---|---|---|
| Halaman resmi | [Template XML dan Converter](https://www.pajak.go.id/reformdjp/coretax/template-xml-dan-converter-excel-ke-xml), juga [node 112031](https://www.pajak.go.id/en/node/112031). Keduanya membalas 404 ke WebFetch, jadi isinya hanya terbaca lewat WebSearch | – | P7.2 `sumber_url` |
| Versi berkas | Template BPMP, BP21, BP26, BPA1: 7/11/2024. Converter BPMP dan BP21: 17/04/2025. Converter BP26 dan BPA1: 7/11/2024. Halaman terakhir diperbarui 20 November 2026 | `SEKUNDER-TUNGGAL` (cuplikan WebSearch atas halaman DJP) | P7.2 |
| Nomor versi BPMP | v3 | `SEKUNDER-KONSISTEN` ([Ortax](https://ortax.org/ada-update-djp-perbarui-converter-xml-bupot-pph-pasal-21), [PR GitHub](https://github.com/yarafalyaz/nextjserpisf/pull/379)) | P7.2 |
| Nama elemen | `MmPayrollBulk/ListOfMmPayroll/MmPayroll`, `TIN`, `TaxPeriodMonth`, `TaxPeriodYear`, `CounterpartOption`, `CounterpartPassport`, `CounterpartTin`, `StatusTaxExemption`, `Position`, `TaxCertificate`, `TaxObjectCode`, `Gross`, `Rate`, `IDPlaceOfBusinessActivity`, `WithholdingDate`; kode objek pegawai tetap `21-100-01` | `SEKUNDER-TUNGGAL` (kode pihak ketiga, bukan skema DJP) | P7.2: **jangan** dipakai sebelum berkas resmi dibuka |
| Batas unggah bupot PPh 21 | Tidak ada angka untuk XML bupot. Angka 100 MB, saran awal ±30 MB, dan 50.000 baris berasal dari **SPT PPh Badan** ([Ortax](https://ortax.org/djp-update-format-impor-xml-untuk-spt-pph-badan-coretax)). Angka 1.000 baris/5 MB berasal dari unggah CSV satu PJAP ([OnlinePajak](https://www.online-pajak.com/tips-bukti-potong/tutorial-e-bupot-bulk/)) | `TIDAK DITEMUKAN` | P7.5 tetap `PERLU_CEK`; nilai awal kebijakan platform, bukan aturan DJP |

---

## 4. BPJS Ketenagakerjaan

| Topik | Nilai | Dasar | Label dan URL | Dampak PRD |
|---|---|---|---|---|
| JHT | 3,7% pemberi kerja + 2% pekerja | – | `PRIMER (panduan)` ([BPJSTK](https://www.bpjsketenagakerjaan.go.id/artikel/18913/artikel-berapa-besaran-iuran-jht-jkk-jkm-jp-dan-jkp), 17-12-2025) | F10.2 |
| JKK total yang dibayar | 0,24 / 0,54 / 0,89 / 1,27 / 1,74% | PP 44/2015 Pasal 16 | `PRIMER (panduan)` | F10.2 |
| JKK setelah rekomposisi | 0,10 / 0,40 / 0,75 / 1,13 / 1,60%. Selisih 0,14% untuk JKP | PP 6/2025 (Pasal 11 ayat (5)) | `PRIMER (naskah)` | G1: total perusahaan **tetap** 0,24–1,74%; jangan menambah 0,14% lagi |
| JKM | 0,30% pemberi kerja | PP 44/2015 Pasal 18 | `PRIMER (panduan)` | F10.2 |
| JP | 2% + 1% | PP 45/2015 Pasal 28 | `PRIMER (panduan)` | F10.2 |
| JKP | 0,36% = 0,22% pemerintah pusat + 0,14% rekomposisi JKK. Batas upah Rp5.000.000. Pekerja 0%. **Rekomposisi JKM sudah tidak ada**, jadi contoh JKM di artikel BPJSTK 18913 tidak sesuai naskah | PP 6/2025 (Pasal 11) | `PRIMER (naskah)` | F10.2 |
| Syarat JKP | WNI; belum 54 tahun saat mendaftar; punya hubungan kerja; usaha besar/menengah: JKK, JHT, JP, JKM, JKN; mikro/kecil: JKK, JHT, JKM, JKN | PP 6/2025 (Pasal 4) | `PRIMER (naskah)` | F7.9: cocok |
| Manfaat JKP | 60% upah, maksimal 6 bulan; masa iur 12 bulan dalam 24 bulan kalender; klaim ≤6 bulan sejak PHK. Tidak untuk mengundurkan diri, cacat total tetap, pensiun, meninggal. PKWT hanya bila di-PHK **sebelum** kontrak berakhir | PP 6/2025 (Pasal 19–21, 40) | `PRIMER (naskah)` | Alur keluar: info hak JKP per alasan |
| Menunggak JKK >3 bulan lalu PHK | Pengusaha wajib membayar manfaat tunai JKP lebih dulu | PP 6/2025 (Pasal 39 ayat (3)) | `PRIMER (naskah)` | P10: temuan tunggakan ≥3 bulan = risiko tinggi |
| **Batas upah JP 2026** | **Rp11.086.300**, mulai Maret 2026. Dasar 5,11% atas Rp10.547.400 | Surat B/1226/022026 tanggal 25-02-2026 (nomor `SEKUNDER-TUNGGAL`) | Nilai: `SEKUNDER-KONSISTEN`, termasuk akun resmi ([BPJSTKinfo](https://x.com/BPJSTKinfo/status/2028647882178388161), [Antara](https://jateng.antaranews.com/berita/625410/bpjs-ketenagakerjaan-sosialisasikan-batasan-upah-jaminan-pensiun), [Legal500](https://www.legal500.com/intelligence/indonesia/employment-and-hr/socialization-of-pension-wage-limit-regulations-for-the-year-2026-indonesia)) | F10.2, P11: konflik riset 04 baris 6a selesai; angka Rp10.547.400 adalah batas 2025 |
| Batas upah JP 2027 | Belum ada. Disesuaikan tiap tahun dengan pertumbuhan PDB, paling lambat 1 bulan setelah BPS mengumumkan PDB | FAQ BPJSTK (Upah 5) | Aturan: `PRIMER (panduan)` ([FAQ](https://faq-int.bpjsketenagakerjaan.go.id/)). Nilai: `TIDAK DITEMUKAN` | F10 |
| Usia pensiun JP | 56 (2015), 57 (2019), +1 tiap 3 tahun: 59 (2025) sampai 65 | PP 45/2015 Pasal 15 | `SEKUNDER-KONSISTEN` ([pasal.id](https://pasal.id/peraturan/pp/pp-no-45-tahun-2015), [Republika](https://news.republika.co.id/berita/spv48w409/usia-pensiun-akan-terus-bertambah-hingga-65-tahun-pada-2043-ini-penjelasan-pp-452015)). 60 pada 2028 adalah turunan rumus | F7.9: cocok |
| **Peserta baru JP** | Paling lambat **1 bulan sebelum usia pensiun** yang berlaku (2025–2027: 58 tahun 11 bulan) | FAQ BPJSTK (PU 23) | `PRIMER (panduan)` | F7.9: audit C5 selesai; tambah kode alasan |
| Tetap bekerja setelah usia pensiun | Manfaat bisa diambil atau ditunda s.d. 3 tahun dengan tetap mengiur | PP 45/2015; FAQ | `SEKUNDER-KONSISTEN` | F7.9: batas atas 3 tahun |
| **TKA** | WNA **tidak bisa** didaftarkan JP dan JKP. Yang bekerja ≥6 bulan bisa didaftarkan (paspor, formulir F1a) | FAQ BPJSTK (Pendaftaran 3–4) | `PRIMER (panduan)` | F7.9: JP default nonaktif untuk TKA |
| TKA <6 bulan | Asuransi di perusahaan asuransi, minimal risiko kecelakaan kerja. Di atas 6 bulan: jaminan sosial nasional. Pasalnya **Pasal 8**, bukan Pasal 7 | PP 34/2021 Pasal 8 | `SEKUNDER-KONSISTEN` ([Jogloabang](https://www.jogloabang.com/gaya/pp-34-2021-penggunaan-tenaga-kerja-asing), [pasal.id](https://pasal.id/peraturan/pp/pp-no-34-tahun-2021)) | F7.9 `TKA_KURANG_6_BULAN`: isi pasal (audit C3) |
| **Magang dan siswa praktik** | **JKK wajib**, iuran memakai persentase JKK peserta PU di perusahaan itu. JKM pilihan. FAQ menyebut JHT juga pilihan | Permenaker 5/2021 Pasal 35 dan 45; FAQ (Umum 9) | Wajib JKK dan JKM/JHT pilihan: `PRIMER (panduan)`; pasal: `SEKUNDER-KONSISTEN` ([pasal.id](https://pasal.id/peraturan/permen/permenaker-no-5-tahun-2021), [naskah BPK](https://peraturan.bpk.go.id/Download/257489/Permenaker%20Nomor%205%20Tahun%202021.pdf) belum dibuka) | F7.9: ganti `MAGANG_PROGRAM_TERBATAS` |
| JKM magang | Media menulis JKK **dan** JKM wajib; FAQ dan Permenaker menulis JKM pilihan | – | `BERTENTANGAN` ([Kontan](https://kiaton.kontan.co.id/news/panduan-lengkap-bpjs-ketenagakerjaan-untuk-mahasiswa-dan-siswa-magang) vs [FAQ](https://faq-int.bpjsketenagakerjaan.go.id/)) | Ikuti sumber resmi: JKM tidak wajib, disarankan |
| Dasar upah iuran magang | Rp16.800/bulan atau 1% dari penghasilan (Rp10.000–207.000) | – | `BERTENTANGAN` | G1 tetap `PERLU_CEK` |
| Permenaker 1/2025 | Mengubah Permenaker 5/2021. Ketentuan magang tidak terbaca lengkap | – | `SEKUNDER-KONSISTEN` (perubahan ada) ([naskah](https://www.bpjsketenagakerjaan.go.id/assets/uploads/peraturan/Permen_1_Thn_2025_Perub_Permen_5_Thn_2021.pdf) belum dibuka) | – |
| Diskon JKK/JKM 2026 | PP 50/2025 hanya untuk **BPU** (transportasi s.d. Maret 2027; lainnya s.d. Desember 2026). Diskon JKK padat karya untuk PU berakhir Januari 2026 | PP 50/2025; PP 7/2025 | `SEKUNDER-KONSISTEN` ([BPJSTK](https://www.bpjsketenagakerjaan.go.id/artikel/18931/artikel--diskon-50-persen-iuran-bpjs-ketenagakerjaan-ini-dia-syaratnya.bpjs), [CNBC](https://www.cnbcindonesia.com/market/20260204140501-17-708135/prabowo-beri-diskon-50-iuran-jkk-jkm-pekerja-informal-ojol-termasuk)) | F10: versi JKK diskon berakhir 01-2026 |
| Tenggat bayar | Tanggal 15 bulan berikutnya; libur: hari kerja berikutnya | FAQ (Upah 68); PP 44/2015; PP 45/2015 | `PRIMER (panduan)` | P11 `BPJS_TK_SETOR` |
| Denda | 2% per bulan, maksimal 12 bulan, ditanggung pemberi kerja | FAQ (Upah 73–77) | `PRIMER (panduan)` | P11 |
| Daftar pekerja baru JP | ≤30 hari sejak mulai bekerja | PP 45/2015 Pasal 4 ayat (2) | `SEKUNDER-TUNGGAL` (pasal.id) | P11 `BPJS_DAFTAR_BARU`. JKK/JKM: `TIDAK DITEMUKAN` |
| Format SIPP | Menu Tambah TK → Tambah Massal. Template terpisah: **TK mendaftar** dan **TK lanjutan** (sudah punya KPJ). **Nama file tidak boleh diubah**, data berupa teks, XLS/XLSX | – | `SEKUNDER-KONSISTEN` ([Tirto](https://tirto.id/panduan-cara-menggunakan-dan-daftar-sipp-online-bjs-ketenagakerjaan-ddxT), [Janaloka](https://janalokajournal.id/cara-pengkinian-data-bsu-2026-melalui-aplikasi-sipp/)). Kolom: `TIDAK DITEMUKAN` | P8.2, P8.4: aplikasi **mengisi templat unggahan tenant**, bukan membuat berkas baru |

---

## 5. BPJS Kesehatan dan Tapera

| Topik | Nilai | Dasar | Label dan URL | Dampak PRD |
|---|---|---|---|---|
| Tarif PPU | 5% = 4% pemberi kerja + 1% pekerja | Perpres 82/2018 jo. 64/2020 Pasal 30 | `SEKUNDER-KONSISTEN` ([DDTC](https://perpajakan.ddtc.co.id/id/sumber-hukum/peraturan-pusat/peraturan-presiden-64-tahun-2020), [naskah BPK](https://peraturan.bpk.go.id/Download/127554/Perpres%20Nomor%2064%20Tahun%202020.pdf) hanya cuplikan) | F10.2 |
| Batas upah | Atas **Rp12.000.000**; bawah UMK, atau UMP bila tidak ada UMK | Pasal 32 | `SEKUNDER-KONSISTEN` | F10.2 |
| Dampak KRIS | Perpres 59/2024 tidak menetapkan iuran baru. Sampai Oktober 2026 tarif belum berubah | Pasal 103B ayat (8) | `SEKUNDER-KONSISTEN` ([Metro TV](https://www.metrotvnews.com/read/NP6CPY1y-tarif-iuran-bpjs-kesehatan-oktober-2026-cek-rincian-biaya-setiap-kelas), [Warta Ekonomi](https://wartaekonomi.co.id/read640051/iuran-bpjs-kesehatan-per-oktober-2026-belum-berubah), [Medminutes](https://medminutes.io/kris/)) | F10: jangan buat versi tarif KRIS |
| Tenggat | **Tanggal 10 setiap bulan** | Perpres 82/2018 Pasal 39 ayat (1) | `SEKUNDER-KONSISTEN` ([pasal.id](https://pasal.id/peraturan/perpres/perpres-no-82-tahun-2018), [OnlinePajak](https://www.online-pajak.com/pajak/iuran-bpjs-kesehatan-2026-tarif-dan-cara-hitung/)) | P11; pertanyaan terbuka PRD nomor 4 selesai: BPJSTK 15, Kesehatan 10 |
| Keluarga ditanggung | Paling banyak 4 anggota keluarga selain pekerja (5 jiwa) | Pasal 5 ayat (1) | `SEKUNDER-TUNGGAL` (pasal.id) | P8.3 |
| Keluarga tambahan +1% | Tidak dibaca di riset ini | – | `TIDAK DITEMUKAN` | F10.2 tetap `PERLU_CEK` |
| Denda keterlambatan | Denda layanan rawat inap 5% × bulan tertunggak, maksimal 12 bulan dan Rp30 juta, bila dirawat dalam 45 hari setelah aktif kembali | Pasal 42 ayat (5)–(6) | `SEKUNDER-TUNGGAL` (DDTC) | P11 |
| PBI yang bekerja | Beralih ke PPU; didaftarkan dan diiur oleh pemberi kerja. Perubahan status tetap mewajibkan pendaftaran di jenis kepesertaan baru | Perpres 82/2018 Pasal 13 dan 20 ayat (4) | Praktik: `SEKUNDER-KONSISTEN` ([Inilah Koran](https://www.inilahkoran.id/bpjs-pbi-nonaktif-ini-cara-beralih-ke-peserta-ppu-agar-aktif-kembali), [Suara Cirebon](https://suaracirebon.com/2022/07/20/perusahaan-diminta-alih-status-bpjs-pbi-ke-ppu/)); pasal khusus PBI→PPU: `TIDAK DITEMUKAN` | F7.9: alur "perlu alih segmen" tetap; pasal audit C3 terbuka |
| Urutan PBI→PPU | Dinonaktifkan dulu atau langsung lewat HRD | – | `BERTENTANGAN` | F7.9: kedua jalur didukung |
| Lapor perubahan data | 7 hari | – | `BERTENTANGAN` (disebut satu artikel, tidak ditemukan di salinan naskah) | P11 tetap `PERLU_CEK` |
| Format eDabu | Upload 16 kolom dan Excel 34 kolom (NIK belum terdaftar); lalu menu Approval. Batas 2 MB | – | Kolom 16/34: `SEKUNDER-KONSISTEN` ([Scribd](https://id.scribd.com/document/602511001/New-Edabu-V3-1-KC-JAKARTA-UTARA-2), [PDFCoffee](https://pdfcoffee.com/user-manual-new-edabu-bupdf-pdf-free.html)), dokumen lama. 2 MB: `SEKUNDER-TUNGGAL` | P8.3, P8.4 tetap `PERLU_CEK` |
| Tapera | Kewajiban pekerja swasta gugur (Putusan MK 96/PUU-XXII/2024, 29-09-2025; penataan ≤2 tahun). RUU Perumahan menyiapkan tabungan **sukarela** | – | `SEKUNDER-KONSISTEN` ([MK](https://en.mkri.id/news/details/2025-09-29/Tapera_Law_Unconstitutional_If_Not_Improved_Within_2_Years), [Detik](https://www.detik.com/properti/berita/d-8766357/iuran-tapera-jadinya-sukarela-ini-skema-baru-yang-disiapkan)) | Tetap komponen opsional, default Off |

---

## 6. Pelindungan data pribadi

**PP 33/2026 ada.** Judul: peraturan pelaksanaan UU 27/2022. Diundangkan 16 Juli 2026, 225 pasal, berlaku 16 Januari 2027 (Pasal 225). Label: `SEKUNDER-KONSISTEN` ([RSM](https://www.rsm.global/indonesia/sites/default/files/media/publications/Client%20Alert/2026/RSM%20Indonesia%20Client%20Alert%20-%20PP%20332026%20Six%20Implementation%20Priorities%20before%2016%20January%202027.pdf) (dibaca penuh), [SIP Law](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi), [Kres.id](https://www.kres.id/pp-33-2026-aturan-pelaksana-uu-pdp), [Legaltrans](https://legaltrans.id/insight/pp-33-2026-pelindungan-data-pribadi-bisnis), [Mekari](https://mekari.com/blog/pp-33-2026-data-pribadi-karyawan-payroll/)). Catatan: satu situs (Justisio) menampilkan "120 pasal", berbeda dari semua sumber lain. Naskah resmi **tidak** berhasil diambil.

| Topik | Nilai | Dasar | Label | Dampak PRD |
|---|---|---|---|---|
| Data spesifik | Kesehatan, **biometrik**, genetika, catatan kejahatan, **anak**, **keuangan pribadi** | UU PDP Pasal 4 ayat (2); PP Pasal 6 | `SEKUNDER-KONSISTEN` ([pasal.id](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022)) | Gaji dan rekening = data spesifik |
| DPIA | Wajib sebelum pemrosesan bila: keputusan otomatis, data spesifik, skala besar, penilaian/skor/pemantauan sistematis, pencocokan data, teknologi baru (AI, IoT), pembatasan hak. Ditinjau bila risiko berubah | UU Pasal 34; PP Pasal 120–121 | `SEKUNDER-KONSISTEN` | Payroll, absensi wajah, 360°, dan matriks talenta masing-masing butuh DPIA **sebelum rilis** |
| DPO/PPDP | Wajib bila pelayanan publik, pemantauan teratur skala besar, **atau** data spesifik skala besar sebagai kegiatan inti. Boleh eksternal. Putusan MK 151/PUU-XXII/2024: syarat alternatif | UU Pasal 53; PP Pasal 142–146 | `SEKUNDER-KONSISTEN` | Platform (prosesor) kemungkinan wajib. F9/F13: kontak PPDP per tenant dan platform |
| Ambang "skala besar" | – | – | `TIDAK DITEMUKAN` | Terbuka |
| Notifikasi kebocoran | Tertulis ≤**3×24 jam** ke subjek **dan** Lembaga. Prosesor lapor ke pengendali pada kesempatan pertama. Dokumentasi dan kebijakan wajib | UU Pasal 46; PP Pasal 114–118 | `SEKUNDER-KONSISTEN` | F13: alur insiden. Awal hitungan ("diketahui secara pasti") `SEKUNDER-TUNGGAL` |
| **Tenggat hak subjek** | Akses (77), koreksi (71), penarikan persetujuan (92), pembatasan (99): masing-masing **3×24 jam**. Salinan (78): `BERTENTANGAN` (3×24 jam vs "kesempatan pertama") | PP | `SEKUNDER-KONSISTEN` untuk 71 dan 77; lainnya `SEKUNDER-TUNGGAL`/Mekari dan Kres | F13.3: tenggat default 72 jam kalender |
| Hak portabilitas | Hanya bila dasar = persetujuan atau perjanjian **dan** pemrosesan otomatis | PP Pasal 111–113 | `SEKUNDER-KONSISTEN` | F13.3: tambah |
| Keberatan atas keputusan otomatis | Berhak, dengan telaah manusia | PP Pasal 93–96 | `SEKUNDER-KONSISTEN` | Fase 4–6 |
| Dasar pemrosesan payroll | Perjanjian dan kewajiban hukum, bukan persetujuan | PP Pasal 30 | `SEKUNDER-TUNGGAL` (Mekari) | F13: jangan pakai persetujuan sebagai dasar tunggal |
| ROPA | Wajib mencatat semua pemrosesan, minimal 13 unsur termasuk pemetaan aliran data | UU Pasal 31; PP Pasal 74 | Wajib: `SEKUNDER-KONSISTEN`; 13 unsur: `SEKUNDER-TUNGGAL` | Fitur baru F13 |
| Perjanjian prosesor | Minimal 11 unsur; subprosesor butuh persetujuan tertulis pengendali lebih dulu | PP Pasal 14–15 | `SEKUNDER-KONSISTEN` | §11 butir 7 DPA: daftar subprosesor (Supabase, hosting, WA, PSrE) |
| Retensi | Wajib **kebijakan retensi tertulis**. Angka tidak ditetapkan. Akhiri, hapus, musnahkan saat masa habis | UU Pasal 42–44; PP Pasal 75, 79–88 | `SEKUNDER-KONSISTEN` | F13.5 |
| Data anak | Persetujuan orang tua/wali, dengan verifikasi. Anak: <18 tahun dan belum menikah | UU Pasal 25; PP Pasal 1 dan 38 | Kewajiban: `SEKUNDER-KONSISTEN`. Nomor pasal: `BERTENTANGAN` (38 di empat sumber, 41 ayat (2) di Mekari) | F13.3: tambah verifikasi persetujuan; tanggungan karyawan <18 tahun ikut |
| Biometrik | Data spesifik, butuh DPIA. Pasal khusus biometrik tidak ditemukan | PP Pasal 6, 120 | `SEKUNDER-KONSISTEN` | Fase 1 absen wajah: alternatif non-biometrik |
| Audit PDP | Internal dan eksternal, frekuensi tidak diatur | PP Pasal 138 dan 141 | `SEKUNDER-KONSISTEN` | N-nonfungsional |
| Transfer ke luar negeri | Berurutan: (1) negara setara; (2) pengaman mengikat (SCC Lembaga atau BCR); (3) persetujuan, hanya bila tidak berulang dan terbatas. Akses dari luar negeri juga transfer. Wajib nilai risiko dan beri tahu subjek | UU Pasal 56; PP Pasal 160–173 | `SEKUNDER-KONSISTEN` | Lihat baris berikut |
| Status mekanisme transfer | Daftar negara setara dan SCC dari Lembaga **belum tersedia**. Pemrosesan boleh berlanjut sepanjang tidak bertentangan | PP Pasal 167–170, 223 | `SEKUNDER-KONSISTEN` (RSM, Kres, SIP Law) | Risiko terbuka |
| **Region Supabase** | Asia: Mumbai, Singapura (`ap-southeast-1`), Tokyo, Seoul. **Tidak ada Jakarta** | – | `PRIMER (halaman)` ([Supabase](https://supabase.com/docs/guides/platform/regions.md)) | Keputusan pemilik diperlukan |
| Sanksi | Peringatan, penghentian, penghapusan, denda ≤2% pendapatan tahunan | UU Pasal 57; PP Pasal 184–185 | `SEKUNDER-KONSISTEN` | §11 |
| Lembaga PDP | Belum terbentuk | – | `SEKUNDER-KONSISTEN` ([Bisnis](https://teknologi.bisnis.com/read/20261028/101/2016478/lembaga-pdp-sudah-harmonisasi-tinggal-tunggu-restu-prabowo)) | Alamat lapor insiden dibuat sebagai parameter |

---

## 7. Retensi dokumen

| Kelas (F13.5) | Angka berdasar hukum | Dasar | Label | Usulan nilai |
|---|---|---|---|---|
| `BERKAS_INSTANSI` (bupot, XML, SPT, berkas BPJS) | **10 tahun, di Indonesia** | UU KUP Pasal 28 ayat (11) | `SEKUNDER-KONSISTEN` ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/12761), [DDTC](https://perpajakan.ddtc.co.id/id/sumber-hukum/peraturan-pusat/undang-undang-konsolidasi-kup-setelah-uu-hpp)) | 10 tahun sejak akhir tahun buku, `HANYA_NAIK` |
| Payroll, slip, jurnal, kertas kerja PPh, daftar upah pendukung pembukuan | **10 tahun sejak akhir tahun buku** | UU 8/1997 Pasal 11 ayat (1); KUP Pasal 28 ayat (11); PMK 168/2023 Pasal 20 ayat (1) huruf d | UU 8/1997: `SEKUNDER-KONSISTEN` ([DDTC](https://perpajakan.ddtc.co.id/id/sumber-hukum/peraturan-pusat/undang-undang-8-tahun-1997), [JDIH MA](https://jdih.mahkamahagung.go.id/storage/uploads/produk_hukum/file/97uu008.doc)); PMK: `PRIMER (naskah)` | 10 tahun, `HANYA_NAIK`. **Buat kelas baru `PAYROLL`** |
| `AUDIT` | Tidak ada angka khusus | – | `TIDAK DITEMUKAN` | 10 tahun sebagai `KEBIJAKAN_PLATFORM`, menyamai dokumen yang diaudit |
| `DATA_KARYAWAN_KELUAR` (non-keuangan) | Tidak ada angka. Data pendukung bukan bukti pembukuan dan dokumen lain mengikuti jadwal retensi yang ditetapkan pimpinan | UU 8/1997 Pasal 11 ayat (2)–(4) | `SEKUNDER-KONSISTEN` | Jadwal retensi per tenant; pisahkan dari payroll |
| Daluwarsa tuntutan upah | Putusan MK 100/PUU-X/2012 menyatakan batas 2 tahun tidak mengikat. Dampaknya diperdebatkan, dan status setelah UU 27/2026 bukan lingkup dokumen ini | – | `BERTENTANGAN` ([BPHN](https://bphn.go.id/data/documents/100_puu_2012_-_telah_ucap_19_september_2013.pdf)) | Jangan hapus bukti upah sebelum 10 tahun |
| `PELAMAR`, `FOTO_ABSEN`, `BIOMETRIK` | Tidak ada angka. Wajib kebijakan tertulis dan seminimal tujuan | UU PDP Pasal 42–44; PP 33/2026 Pasal 75 | `SEKUNDER-KONSISTEN` (prinsip); angka `TIDAK DITEMUKAN` | `KEBIJAKAN_PLATFORM`, `HANYA_TURUN`; usulan 90 hari foto absen tetap usulan |
| Dokumen BPJS | – | – | `TIDAK DITEMUKAN` | Ikut 10 tahun |

---

## 8. Audit H20: pidana pajak dan KUHP baru

| Topik | Nilai | Label dan URL | Dampak PRD |
|---|---|---|---|
| KUP Pasal 39A | Sengaja menerbitkan dan/atau menggunakan faktur, bukti pemungutan, **bukti pemotongan**, atau bukti setor yang tidak berdasarkan transaksi sebenarnya: penjara 2–6 tahun dan denda 2–6 kali pajak | `SEKUNDER-KONSISTEN` ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/12761), [Gosri](https://www.gosriconsulting.com/pasal-39a-uu-ketentuan-umum-dan-tata-cara-perpajakan-kup-mengenai-faktur-pajak-pidana)) | Audit H20 benar; dasar X3 tetap |
| KUP Pasal 43 ayat (1) | Pasal 39 dan 39A berlaku juga bagi wakil, kuasa, pegawai, atau pihak lain yang menyuruh, turut serta, menganjurkan, atau membantu | `SEKUNDER-KONSISTEN` (Ortax, [PDB](https://pdb-lawfirm.id/penjatuhan-pidana-terhadap-pihak-lain-yang-membantu-melakukan-tindak-pidana-pajak/)) | Dasar bagian 11 PRD |
| **UU 1/2026 Penyesuaian Pidana** | Pasal I: minimum khusus dalam UU lain dihapus dan ancaman kumulatif menjadi kumulatif alternatif, kecuali beberapa UU. Denda kelipatan kerugian tidak dikonversi ke kategori. Penerapannya ke UU KUP belum terbaca (Lampiran dan Pasal VIII–IX) | `SEKUNDER-TUNGGAL` ([Ortax](https://datacenter.ortax.org/ortax/aturan/show/26832)) | PRD jangan menyebut "minimal 2 tahun" |
| KUHP Pasal 20 | Pelaku: melakukan sendiri, lewat perantara/menyuruh, turut serta, menggerakkan (termasuk memberi sarana atau keterangan) | `SEKUNDER-TUNGGAL` ([pasal.id](https://pasal.id/peraturan/uu/uu-no-1-tahun-2023/pasal-20)) | H20 benar |
| KUHP Pasal 21 | Pembantu: sengaja memberi kesempatan, **sarana**, keterangan, atau bantuan. Tidak berlaku untuk tindak pidana yang hanya diancam denda ≤kategori II | `SEKUNDER-KONSISTEN` (cuplikan beberapa salinan) | Relevan untuk pembuat perangkat lunak |
| Berlaku | KUHP baru sejak 2 Januari 2026, diubah UU 1/2026 (termasuk Pasal 37 dan 49 tentang korporasi) | `SEKUNDER-KONSISTEN` ([Setneg](https://www.setneg.go.id/baca/index/kuhp_dan_kuhap_baru_resmi_berlaku_penegakan_hukum_di_indonesia_masuki_era_baru), Ortax) | Bagian 11: rujuk "KUHP jo. UU 1/2026" |

---

## 9. Daftar perubahan PRD yang diusulkan

### PRD Fase 0
1. **F5.6** Magang, PKL, dan internship → `PESERTA_KEGIATAN`, tarif Pasal 17, tanpa PTKP.
2. **F5** Karyawati kawin: PTKP TK/0 kecuali ada surat kecamatan (unggahan bukti, berlaku per awal tahun).
3. **F1** Tambah `klu_utama` (dengan tanggal acuan) dan `NITKU` per entitas/lokasi.
4. **F7.9** Kode alasan baru: `LEWAT_BATAS_DAFTAR_JP` (≥1 bulan sebelum usia pensiun) dan `WNA_TIDAK_BISA_JP_JKP`. `USIA_PENSIUN`: opsi lanjut mengiur dibatasi 3 tahun.
5. **F7.9** Default magang: JKK wajib `IKUT`; JKM dan JHT pilihan. JKM disarankan. Dasar upah iuran tetap `PERLU_CEK`.
6. **F7.9** `TKA_KURANG_6_BULAN`: dasar PP 34/2021 **Pasal 8**.
7. **F10.2** Batas JP 2026 = Rp11.086.300 (berlaku 2026-03-01). Status bisa naik setelah surat resmi diunggah. JKP 0,36%, batas Rp5 juta.
8. **F13.3** Tenggat 72 jam kalender untuk hak akses, koreksi, penarikan, dan pembatasan; tambah portabilitas dan verifikasi persetujuan wali.
9. **F13 (baru)** ROPA, register DPIA, register insiden dengan jam 3×24, kontak PPDP, daftar subprosesor, register transfer lintas negara.
10. **F13.5** Kelas baru `PAYROLL` = 10 tahun; `BERKAS_INSTANSI` = 10 tahun; sisanya `KEBIJAKAN_PLATFORM`.
11. **F13.1 dan F9.3** Konflik yang harus diputuskan: salinan dokumen pajak 10 tahun **di Indonesia**. Opsi: ekspor WORM berkala ke penyimpanan di Indonesia per tenant, atau memindahkan basis data ke penyedia di Indonesia. Crypto-shredding tenant tidak boleh memusnahkan satu-satunya salinan pajak sebelum 10 tahun.

### PRD Fase 2 Kalkulator
12. **G1.1** Penanda pajak bawaan: JKK, JKM, dan JKN pemberi kerja = kena pajak; JHT dan JP pemberi kerja = bukan objek; JHT dan JP pekerja = pengurang neto hanya di masa terakhir.
13. **G1** DTP: kelayakan dikunci di bulan pertama; tunai terpisah di slip; lebih DTP tidak dikembalikan.
14. **G1/G4.7** Bedakan keluar biasa (tidak disetahunkan) dan hilang kewajiban subjektif (disetahunkan).
15. **G1** Bupot pemberi kerja sebelumnya: field neto dan PPh lama untuk masa terakhir (UE-05b).
16. **G6.2** Uji gross-up UE-08 dan skenario gross-up + DTP.
17. **GN2** Masukkan UE-01 s.d. UE-23; tandai dua contoh resmi yang salah.

### PRD Fase 2 Kepatuhan dan Penyaluran
18. **P7.1** Rujukan = PER-11/PJ/2025 jo. PER-12/PJ/2026. Magang → BP21. BPMP = bukti bulanan tanpa PDF.
19. **P7.3** Blok BPA1 dengan NPWP `9990000000999000`; peringatan NIK tidak valid sejak Oktober; izinkan untuk BPMP dan BP21 dengan peringatan.
20. **P7.6** BPMP: jangan mewajibkan PDF; simpan bukti status dari Coretax. BP21 boleh digabung per masa.
21. **P7.7** Karyawan mengunduh BPA1/BP21 dari Coretax atau dari unggahan HR. Untuk BPMP tampilkan rincian slip saja.
22. **P8.2–P8.4** Generator mengisi templat unduhan tenant. Nama file SIPP dipertahankan; TK mendaftar dan TK lanjutan dipisah.
23. **P11** Tenggat baru atau diperbarui:

| Kode | Nilai |
|---|---|
| `PPH21_BPA1_SERAH` | 1 bulan setelah masa pajak terakhir berakhir |
| `PPH21_LEBIH_POTONG_KEMBALI` (baru) | Akhir bulan berikutnya setelah masa pajak terakhir |
| `PPH21_DTP_2026_AKHIR` (baru) | 31 Januari 2027, target internal 29 Januari 2027 |
| `BPJS_KES_SETOR` | Tanggal 10 |
| `BPJS_TK_SETOR` | Tanggal 15 bulan berikutnya, libur → hari kerja berikutnya |
| `PDP_PP33_BERLAKU` (baru) | 16 Januari 2027 |

24. **P11** Kalender libur harus memuat cuti bersama. Pergeseran hari libur menjadi atribut per kode, bukan global.
25. **P13.1** Masa simpan berkas keluaran 10 tahun.

### Audit
26. H20: ubah menjadi "BENAR (sekunder)", tambah UU 1/2026. C4 (bagian pajak) dan C5: tutup. C3: PP 34/2021 Pasal 8 tercatat; pasal PBI→PPU masih terbuka. C7: terisi sebagian.

---

## 10. Yang tetap terbuka dan cara menutupnya

| # | Butir | Cara menutup |
|---|---|---|
| 1 | Naskah PP 33/2026 (peraturan.go.id dialihkan ke beranda atau 404; salinan lain 403/berbayar) | Pemilik mengunduh PDF dari JDIH Setneg lewat peramban, lalu cocokkan Pasal 14–15, 38, 71–99, 114–121, 142, 160–173 |
| 2 | Boleh tidaknya basis data di Singapura terhadap KUP Pasal 28 ayat (11) dan PP 33/2026 | Opini tertulis konsultan pajak dan hukum; keputusan arsitektur pemilik **sebelum** produksi |
| 3 | Isi tabel TER A/B/C dan harian | Buka lampiran PP 58/2023 (URL bagian 1), masukkan dua orang terpisah, bandingkan, lalu jalankan uji emas |
| 4 | Lapisan Pasal 17 30% dan 35% | Baca UU 7/2021 di JDIH Kemenkeu |
| 5 | Skema XML, kolom wajib, NITKU, batas unggah bupot | Unduh manual template BPMP, BP21, BP26, BPA1 dari DJP; uji unggah di akun Coretax tenant; tanya Kring Pajak 1500200 |
| 6 | Bunyi PER-11 jo. PER-12 dan Lampiran A (kode objek) | Baca [halaman DJP](https://www.pajak.go.id/id/peraturan/yNdK4DJlB8-per-12-pj-2026) dan [PDF PER-11](https://www.pajak.go.id/sites/default/files/lampiran/PER-11_PJ_2025_0.pdf) lewat peramban |
| 7 | Bunyi PMK 81/2024 Pasal 94, 100, 171, 173 | [PDF JDIH](https://jdih.kemenkeu.go.id/api/download/637047be-3dba-4347-aba1-98fa7fd5ab3f/2024pmkeuangan081.pdf) (±640 halaman, tidak dibuka) dan PMK perubahannya |
| 8 | Surat batas JP 2026 dan angka 2027 | Minta salinan surat B/1226/022026 ke kantor cabang; pantau Februari–Maret 2027 |
| 9 | PTKP, TER, dan DTP 2027 | Cek JDIH Kemenkeu pekan terakhir Desember 2026 |
| 10 | Iuran magang (dasar upah) dan Permenaker 1/2025 | Tanya kantor cabang BPJSTK; baca dua PDF di bagian 4 |
| 11 | Tenggat daftar pekerja baru JKK/JKM/JKN, lapor perubahan data JKN | Baca PP 44/2015 jo. 49/2023 dan Perpres 82/2018 di JDIH |
| 12 | Pasal alih segmen PBI→PPU; iuran keluarga tambahan 1% | Perpres 82/2018 konsolidasi, PP 76/2015, kantor BPJS Kesehatan |
| 13 | Templat SIPP dan eDabu terkini | Unduh dari akun tenant uji; simpan sebagai template berversi |
| 14 | Ambang skala besar, SCC, daftar negara setara, alamat lapor insiden | Menunggu peraturan Lembaga PDP |
| 15 | Angka retensi ketenagakerjaan, pelamar, foto, biometrik | Opini hukum; tetapkan sebagai kebijakan platform dengan DPIA |
| 16 | Dampak UU 1/2026 pada KUP 39A | Baca Pasal VIII–IX dan Lampiran I |
| 17 | Dasar internship/MBKM (audit C4 sisanya) | Di luar lingkup dokumen ini |

## 11. Batas riset

- `pajak.go.id` membalas 404 ke WebFetch untuk sebagian besar halaman dan PDF. Hanya halaman peraturan PER-12 dan Coretaxpedia yang terbaca.
- Ditolak (403) atau gagal: datahukum.com, llg-bwi.org, muc.co.id, peraturan.go.id (PP 33/2026), konsolidasi KUP DDTC (perlu login, tidak dilanjutkan).
- Tidak ada pengunduhan lewat skrip dan tidak ada login, captcha, atau blokir yang dilewati.
- Nilai dari naskah yang disalin situs tidak resmi (pasal.id, Ortax, DDTC) tidak diberi label `PRIMER`.
- Halaman dokumentasi Supabase memuat pesan untuk agen AI agar mengirim umpan balik. Pesan itu diabaikan.

# PRD Fase 2: Kalkulator Gaji Otomatis

**Produk:** HumanResources System
**Versi dokumen:** 0.6 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch putaran verifikasi (30 November 2026):** `UANG_MUKA_LEWAT_BATAS` = peringatan beralasan, bukan blokir.
**Perubahan v0.6 (30 November 2026):** menerapkan [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #2, #3, #5, #8, #10, #13–#17, #21, #23, dan Tambahan: nama kode mengikuti F7.10, langkah berfitur F14.11, mode `CADANGAN`, hak job panjang, `BALIK` kasbon = sisa saldo, hapus buku masuk run, bukti per diem, dan kriteria penerimaan 71–78.
**Perubahan v0.5 (30 November 2026):** menerapkan [keputusan fitur jabatan dan kelengkapan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md): G8 kasbon (modul `KASBON`), G9 klaim dan perjalanan dinas (modul `KLAIM`), G10 fitur khusus jabatan (F15 PRD Fase 0), jenis pengajuan UANG, retensi, kode aturan, dan kriteria penerimaan 51–70.
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Perubahan v0.4 (30 November 2026):** menerapkan [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #2 (identitas stabil), #4 (bruto iuran pemberi kerja), #8 (`LEMBUR_TIDAK_DIBAYAR`), #9 (variabel izin, dirumahkan, skorsing), #10 (nominal hanya di `penempatan_komponen`), #11 (gerbang DPIA), #15 (F14), #21 (perlindungan nominal gaji), #23 (registri kode aturan), #25 (retensi), #27 (THR harian kembali menjadi usulan), dan #32 (`upah_jabatan_acuan`). Kriteria penerimaan 38–50.
**Perubahan v0.3 (30 November 2026):** menerapkan [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) dari riset 06 §2.2, 2.8, 2.10, 2.11, riset 07, riset 08 §2.8, dan riset 09 §11. Rumus lembur lengkap (G1.5), aturan upah dan potongan (G1.6), THR (G1.7), penanda pajak iuran BPJS dan peserta kegiatan (G1.8), DTP (G1.9), masa pajak terakhir dan bupot pemberi kerja lama (G1.10), komponen akhir hubungan kerja dan pengali PHK (G4.8), worker dan antrean (G4.9), uji emas UE-01 sampai UE-23 (GN2), retensi payroll (§3), tahapan upah sakit di G3.2, dan kriteria penerimaan 18–37.
**Perubahan v0.2 (28 November 2026):** menutup temuan audit lintas PRD nomor 4, 5, 6, 7, 10, 22, 25, dan 27 sesuai [keputusan penyelarasan](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md). Nama variabel G3.2 final (`lembur_jam_hari_istirahat[n]`, `sakit_dibayar_hari`, `sakit_tidak_dibayar_hari`). Kunci `ringkasan_kpi` menjadi masa jabatan × periode (G3.3). Kontrak baru `ringkasan_kinerja` (G3.8). Pengecualian EWA di G3.1. Persetujuan KPI memakai F14 fase 0 (G7.7). Tampilan tim atasan lewat registri `hak_bawaan_atasan` (G7.9). Masa keberatan memakai kunci `MASA_KEBERATAN_NILAI_HARI` (G7.8). Kode modul `PAYROLL` dan `KPI`. Gaji dan kinerja berada di tingkat data `TERBATAS`. Ketergantungan §6 diperbarui.
**Keputusan pemilik (28 November 2026):** kalkulator gaji **wajib** ada, dengan rumus otomatis dan data yang ditarik otomatis dari menu **Attendance** dan **KPI**.
**Dasar:** [PRD Fase 0](PRD-FASE-0-FONDASI.md) v0.9 (template status pekerja F5.9, tingkat data F5.2, registri `hak_bawaan_atasan` F7.1, rule set F10, penegakan longgar F10.5, mesin persetujuan F14, larangan X1–X7), [PRD Fase 1](PRD-FASE-1-HRIS-INTI.md) v0.7 (penerbit `ringkasan_absensi`, H12), [PRD Fase 4](PRD-FASE-4-HRMS.md) (penerbit `ringkasan_kinerja`, M9.5), [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md), [riset utama](../riset/00-RISET-UTAMA.md) bagian 5, [riset 06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [riset 07](../riset/07-pajak-bpjs-pdp.md), [riset 08](../riset/08-verifikasi-teknis.md), [riset 09](../riset/09-bank-dan-mitra.md).

> **Peringatan hukum:** rumus lembur, upah, THR, kompensasi PKWT, dan PHK mengikuti UU 27/2026 (berlaku sejak 28 Oktober 2026) dan aturan pelaksana lama yang tidak bertentangan (Pasal 310). Naskah UU sudah dibaca dari salinan pindaian di cermin pihak ketiga (riset 06 §0), tetapi belum dicocokkan dengan PDF resmi BPK. Karena itu semua rule set tetap `PERLU_CEK` (tidak bisa `BLOKIR`) sampai pemverifikasi manusia mencocokkannya (F10.4). Kolom "Bukti" di dokumen ini adalah `tingkat_bukti` (F10.1), terpisah dari `status_verifikasi`. Nilai `BERTENTANGAN`, Tafsir, dan `TURUNAN` bukan fakta dan tetap `PERLU_CEK`. Nomor pasal tanpa nama peraturan di G1.5, G1.6, dan G4.8 merujuk UU 27/2026. Dokumen ini bukan nasihat hukum atau pajak.

---

## 1. Tujuan

1. HRD tidak lagi menghitung gaji di Excel. Satu klik "Hitung" menghasilkan gaji bruto, potongan, pajak, BPJS, dan gaji bersih untuk semua karyawan dalam satu periode.
2. **Input ditarik otomatis**: kehadiran, keterlambatan, lembur, dan cuti dari Attendance; skor kinerja dari KPI. HRD tidak mengetik ulang angka dari modul lain.
3. **Rumus bisa diatur tenant** tanpa programmer, tetapi rumus resmi negara (PPh 21, BPJS, dasar lembur) tetap dikunci (F10.7 PRD Fase 0).
4. **Setiap rupiah bisa dijelaskan**: setiap angka di slip punya jejak rumus, nilai input, dan tautan ke data sumbernya.

**Di luar lingkup dokumen ini:** kanal pembayaran dan rekonsiliasi bank (riset bagian 5.2–5.3), generator XML Coretax (keputusan 4), berkas SIPP/eDabu. Kalkulator hanya menghasilkan angka yang dipakai oleh fitur-fitur itu.

**Kode modul Tingkat 1 (katalog F7.2 PRD Fase 0):** kalkulator gaji, simulator, dan rapel (G1–G6) berada di modul `PAYROLL`. KPI dasar (G7) berada di modul `KPI`, kasbon (G8) di modul `KASBON`, dan klaim serta perjalanan dinas (G9) di modul `KLAIM`. `KASBON` dan `KLAIM` memakai penyaluran di [PRD Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md) P2.7. `PAYROLL` tetap bisa dipakai tanpa `KPI` lewat sumber cadangan G3.7.

---

## 2. Kebutuhan fungsional

### G1. Katalog komponen gaji
- **G1.1** Komponen punya `kode`, `nama`, `jenis` (`PENDAPATAN`/`POTONGAN`/`BEBAN_PERUSAHAAN`/`INFORMASI`), `sifat` (`TETAP`/`TIDAK_TETAP`/`NATURA`/`PENGGANTIAN`), `upah_pokok` (ya/tidak), `perlakuan_pajak` (G1.8, menggantikan `kena_pajak`), `masuk_dasar_bpjs`, `masuk_dasar_thr`, `masuk_dasar_lembur` (hanya untuk upah pokok dan tunjangan tetap, G1.5), `aturan_pembulatan`, dan `urutan_tampil`.
- **G1.2 Komponen bawaan platform** (rumus resmi, dikunci):

  | Komponen | Rumus | Sumber angka |
  |---|---|---|
  | Iuran BPJS TK (JHT, JKK, JKM, JP) bagian pekerja dan perusahaan | Tarif × dasar upah, dengan batas upah JP. Batas 2026 Rp11.086.300 sejak 1 Maret 2026 (`SEKUNDER_KONSISTEN`; surat asli belum dilihat, riset 07 §4). Batas 2027 belum ada dan tidak diisi. JKP 0,36% dibiayai pemerintah dan rekomposisi JKK: total JKK perusahaan tetap 0,24–1,74%, dan 0,14% **tidak** ditambahkan lagi (PP 6/2025, `PRIMER`) | Rule set + kepesertaan F7.9 PRD Fase 0 |
  | Iuran BPJS Kesehatan | 4% pemberi kerja + 1% pekerja × dasar upah, batas atas Rp12.000.000 (`SEKUNDER_KONSISTEN`, riset 07 §5). Tidak ada versi tarif KRIS sampai ada aturan iuran baru | Rule set |
  | PPh 21 bulanan pegawai tetap (selain masa terakhir) | TER kategori A/B/C × bruto | Rule set PP 58/2023, PMK 168/2023 Pasal 15 ayat (1). Isi tabel TER belum dicocokkan dan tetap `PERLU_CEK` (riset 07 §1) |
  | PPh 21 selain pegawai tetap | Per kategori penerima (G1.8) | Rule set PMK 168/2023 Pasal 12, 14, 16 |
  | PPh 21 masa terakhir (Desember atau bulan keluar) | Pasal 17 setahun dikurangi PPh yang sudah dipotong, menurut jenis akhir (G1.10) | Rule set. Lapisan 30% dan 35% tetap `PERLU_CEK` (riset 07 §1) |
  | PPh 21 DTP | Syarat dan perlakuan di G1.9 | Rule set PMK 105/2025 |
  | Upah lembur | Rumus lengkap di G1.5 | Rule set UU 27/2026 Pasal 116 dan 125 (`PERLU_CEK`) |
  | THR | Rumus lengkap di G1.7 | Rule set Permenaker 6/2016 dan PP 36/2021 (`PERLU_CEK`) |
  | Kompensasi PKWT | Masa kerja (bulan)/12 × (upah pokok + tunjangan tetap), masa kerja minimal 1 bulan. Dibayar di setiap akhir periode, termasuk sebelum perpanjangan, dan tetap prorata bila diakhiri lebih awal | Kewajiban: UU 27/2026 Pasal 88. Rumus sementara: PP 35/2021 Pasal 15–17 lewat Pasal 310 (`PERLU_CEK`, menunggu PP). Kompensasi bagi TKA `BERTENTANGAN`, default peringatan |
  | Prorata masuk/keluar tengah periode | Metode hari kalender atau hari kerja (pilihan tenant per komponen) | Konfigurasi tenant |

- **G1.3 Komponen tenant:** tenant bisa menambah komponen sendiri dengan rumus sendiri, misalnya tunjangan transport per hadir, insentif KPI, uang makan, potongan pinjaman, atau bonus target.
- **G1.4** Komponen menempel ke karyawan lewat **template status pekerja** (F5.9 PRD Fase 0), grade kursi, atau per orang. Urutan prioritas: per orang > grade > template. Nilai tetap bisa diedit per karyawan dan tidak dikunci.
  - **Nominal hanya di `penempatan_komponen`** (audit akhir #10). `hubungan_kerja` menyimpan `template_id` dan jejak penerapannya, tanpa nominal gaji. Template dan penawaran Fase 4 membawa **usulan** komponen. Usulan baru menjadi nilai setelah disimpan sebagai `penempatan_komponen` yang effective-dated, dengan tautan ke usulan asalnya. Mengubah template tidak mengubah `penempatan_komponen` yang sudah ada.
- **G1.5 Lembur** (riset 06 §2.8, rule set `LEMBUR_*`, versi berlaku 28 Oktober 2026):
  - **Upah sejam = (upah pokok + tunjangan tetap) / 173** (Pasal 116 ayat (3), 125 ayat (5); `PRIMER`). Komponen `TIDAK_TETAP` dan `NATURA` ditolak masuk dasar lembur.
  - **Lantai 75%:** bila ada tunjangan tidak tetap, dasar lembur = nilai terbesar dari (pokok + tunjangan tetap) dan 75% × keseluruhan upah (PP 35/2021 Pasal 32 ayat (4)). Keberlakuannya setelah UU 27/2026 adalah Tafsir. Aturan ini diterapkan sebagai default karena menguntungkan pekerja, dengan status `PERLU_CEK`.
  - **Upah sebulan pekerja harian** untuk dasar lembur = upah sehari × 25 (pola 6 hari kerja) atau × 21 (pola 5 hari kerja) (PP 35/2021 Pasal 33, `PRIMER`).
  - **Pengali** (`PRIMER`):

    | Jenis hari | Jam ke- | Pengali upah sejam | Dasar |
    |---|---|---|---|
    | Hari kerja | 1 | 1,5 | Pasal 116 ayat (2) |
    | Hari kerja | 2 dan seterusnya | 2 | Pasal 116 ayat (2) |
    | Istirahat mingguan atau libur resmi, pola 6 hari | 1–7 | 2 | Pasal 125 ayat (3) |
    | idem | 8 | 3 | idem |
    | idem | 9–11 | 4 | idem |
    | Libur resmi jatuh di hari kerja terpendek, pola 6 hari | 1–5 | 2 | Pasal 125 ayat (3) |
    | idem | 6 | 3 | idem |
    | idem | 7–9 | 4 | idem |
    | Istirahat mingguan atau libur resmi, pola 5 hari | 1–8 | 2 | Pasal 125 ayat (4) |
    | idem | 9 | 3 | idem |
    | idem | 10–12 | 4 | idem |

  - Jam di luar baris tabel (misalnya jam ke-13 pola 5 hari) tidak punya pengali resmi di Pasal 125. Jam itu menjadi temuan tinjau G4.3 yang wajib diputuskan dengan alasan sebelum run disetujui, tetap terlihat oleh karyawan (X1, X5), dan memicu `LEMBUR_TIDAK_DIBAYAR` bila tidak dibayar.
  - Syarat lembur (persetujuan pekerja **dan** perintah tertulis atau digital, Pasal 116 ayat (1)) serta batas 4 jam/hari dan 18 jam/minggu dikelola Fase 1 (H10). Kalkulator membayar jam yang sudah dikerjakan dan disetujui walau batas terlampaui. Pelanggaran batas menjadi peringatan, bukan alasan menghapus upah.
  - Apakah lembur hari istirahat dan libur masuk batas 18 jam = **`BERTENTANGAN`** (Penjelasan Pasal 116 ayat (1) huruf c vs PP 35/2021 Pasal 26 ayat (2)). Sistem menampilkan dua angka (hari kerja saja; gabungan) dan memperingatkan bila gabungan >18 jam, tanpa vonis otomatis.
  - Pengecualian lembur menurut golongan jabatan = **`BERTENTANGAN`** (PP 35/2021 Pasal 27 vs Pasal 116). Default: lembur dibayar. Pengecualian hanya lewat `pengecualian_kepatuhan` beralasan.
- **G1.6 Aturan upah dan potongan** (riset 06 §2.2, 2.10). Semua aturan ini `wajib_hukum` dengan lantai `PERINGATAN` dan status `PERLU_CEK`:

  | Kode aturan | Ketentuan | Dasar | Bukti |
  |---|---|---|---|
  | `UPAH_POKOK_75` | Upah pokok ≥75% dari (upah pokok + tunjangan tetap) | Pasal 150 | `PRIMER` |
  | `UPAH_MINIMUM` | Pembanding: upah tanpa tunjangan, atau pokok + tunjangan tetap. Bila hanya pokok + tunjangan **tidak** tetap: upah pokok ≥ upah minimum. Jenis: UMP, UMK, UMSP, UMSK | Pasal 137, 140, 142 | `PRIMER` |
  | `UPAH_MINIMUM_PENGECUALIAN` | Di bawah upah minimum hanya dengan bukti keputusan gubernur, bipartit, dan audit eksternal yang diunggah | Pasal 140 ayat (5)–(8) | `PRIMER` |
  | `UPAH_MIKRO_KECIL` | Usaha mikro/kecil: menurut kesepakatan, ≥50% upah minimum. Memakai skala usaha F1.2 | Pasal 144 | `PRIMER` |
  | `UPAH_PERCOBAAN` | Upah masa percobaan ≥75% `upah_jabatan_acuan` (grade atau kursi, F3.1 PRD Fase 0; nilai yang sama dipakai penawaran Fase 4, audit akhir #32) **dan** ≥ upah minimum, dengan jaminan sosial. Masa percobaan hanya untuk PKWTT | Pasal 92 ayat (2) | `PRIMER` |
  | `POTONGAN_MAKS_50` | Jumlah potongan (denda, ganti rugi, uang muka, sewa, utang, kelebihan bayar) ≤50% dari upah pada tiap pembayaran | PP 36/2021 Pasal 63 dan 65; Penjelasan Pasal 134 ayat (4) huruf g | `PRIMER` (naskah asli PP) |
  | `UPAH_DENDA_TERLAMBAT` | **Milik dokumen ini**; P11.8 PRD Kepatuhan hanya menampilkan. Hari ke-4 sampai ke-8: 5% per hari dari upah yang terlambat. Sesudah hari ke-8: +1% per hari. Maksimal 50% upah dalam 1 bulan. Sesudah sebulan ditambah bunga tertinggi bank pemerintah. Hari ke-1 dihitung dari hari setelah tanggal bayar (usulan, `PERLU_CEK`). UU hanya menyebut "persentase tertentu" | Pasal 135 ayat (6); PP 36/2021 Pasal 61 | `PRIMER` (naskah asli PP) |
  | `LEMBUR_TIDAK_DIBAYAR` | Setiap selisih jam lembur aktual − jam dibayar, dan setiap penandaan "bukan lembur", menjadi `pengecualian_kepatuhan` (audit akhir #8; G4.3) | Pasal 116, 125 | `PRIMER` (kewajiban membayar) |

  - Potongan untuk pihak ketiga wajib surat kuasa pekerja yang dapat ditarik kembali setiap saat (PP 36/2021 Pasal 64). Pencabutan kuasa menghentikan potongan di semua run yang belum `DIKUNCI`. Pasal 65 merujuk Pasal 63, bukan Pasal 64, sehingga menghitung potongan pihak ketiga ke dalam 50% adalah `KEBIJAKAN_PLATFORM` (riset 09 §11).
  - Denda kepada pekerja hanya bila diatur tegas di PK/PP/PKB. Pelanggaran yang sudah didenda tidak dikenai sanksi lain (Pasal 135 ayat (7)–(8); PP 36/2021 Pasal 59–60).
  - Upah tetap dibayar untuk pengecualian asas "tidak bekerja tidak dibayar" (Pasal 149). Datanya berasal dari G3.2.
  - Perubahan Pasal 53–65 PP 36/2021 oleh PP 51/2023 dan PP 49/2025 belum dicek (riset 06 §4 nomor 7).
- **G1.7 THR** (riset 06 §2.10; Permenaker 6/2016 dan PP 36/2021, `PRIMER`):
  - Masa kerja ≥1 bulan berhak. Masa kerja ≥12 bulan: 1 bulan upah. Di bawahnya: (bulan/12) × 1 bulan upah. Upah = upah tanpa tunjangan, atau pokok + tunjangan tetap. Dibayar dalam rupiah paling lambat H-7.
  - **Pekerja harian lepas:** upah 1 bulan = rata-rata upah 12 bulan terakhir, atau rata-rata selama masa kerja bila kurang dari 12 bulan (Pasal 3 ayat (3)). Apakah hasil di bawah 12 bulan masih dikalikan (bulan/12) tetap `PERLU_CEK`. **Usulan** "tidak dikalikan" belum diputuskan (§7 butir 6). Sampai diputuskan, run THR menampilkan kedua angka dan HRD memilih dengan alasan.
  - **Berhenti sebelum hari raya:** PKWTT yang di-PHK sejak H-30 berhak. PKWT yang berakhir sebelum hari raya tidak berhak (Pasal 7).
  - **Hari raya:** default hari raya masing-masing. Satu hari raya untuk semua hanya bila **disepakati** di PK, PP, atau PKB dengan dokumen diunggah (Pasal 5 ayat (3); P12.3 PRD Kepatuhan).
  - **Denda 5%** dari total THR yang terlambat (PP 36/2021 Pasal 62) tidak menghapus kewajiban. Perkiraannya tampil di P12.4, bukan komponen slip otomatis.
- **G1.8 Penanda pajak dan kategori penerima** (riset 07 §1, PMK 168/2023, `PRIMER`):
  - `perlakuan_pajak` bernilai `MENAMBAH_BRUTO`, `BUKAN_OBJEK`, `PENGURANG_MASA_TERAKHIR`, atau `TIDAK_MEMENGARUHI`. Penanda bawaan iuran dikunci (F10.7):

    | Iuran | Bagian pemberi kerja | Bagian pekerja |
    |---|---|---|
    | JKK, JKM | `MENAMBAH_BRUTO` (Pasal 5 ayat (3)) | – |
    | BPJS Kesehatan | `MENAMBAH_BRUTO` (Pasal 5 ayat (3)) | `TIDAK_MEMENGARUHI` |
    | JHT, JP | `BUKAN_OBJEK` (Pasal 7 huruf c) | `PENGURANG_MASA_TERAKHIR` (Pasal 10 ayat (1)) |

    Iuran pekerja **tidak** mengurangi bruto di bulan ber-TER (UE-09). Biaya jabatan 5%, maksimal Rp500.000/bulan atau Rp6.000.000/tahun menurut jumlah bulan bekerja. PKP dibulatkan ke bawah hingga ribuan rupiah. Zakat atau sumbangan wajib mengurangi neto hanya bila lewat pemberi kerja ke lembaga yang disahkan.
  - **Iuran pemberi kerja selalu masuk bruto** (audit akhir #4, aturan `BRUTO_IURAN_PEMBERI_KERJA`). JKK, JKM, dan BPJS Kesehatan bagian pemberi kerja yang dibayar untuk karyawan menambah bruto PPh, termasuk bila modul `BPJS_TK`/`BPJS_KES` Off atau kepesertaan `DIKELOLA_LAIN`. Pilihannya per karyawan per masa: dihitung kalkulator dari rule set, atau **nilai eksternal diimpor** dengan bukti pembayaran. Nilai kosong bukan nol: nol hanya sah dengan bukti bahwa pemberi kerja ini tidak membayar iuran itu, atau status `TIDAK_IKUT` yang sah (F7.9). Run tidak bisa `DISETUJUI` selama ada nilai kosong. Modul Off hanya meniadakan **berkas** BPJS. Pemeriksaan ini adalah syarat kelengkapan input (`KEBIJAKAN_PLATFORM`), bukan `BLOKIR` aturan `PERLU_CEK`.
  - **Kategori penerima** diturunkan dari F5.6 dan pola bayar:

    | Kategori | Cara hitung | Dasar PMK 168/2023 |
    |---|---|---|
    | Pegawai tetap (termasuk PKWT yang bekerja penuh, komisaris dan pengawas teratur) | TER bulanan, Pasal 17 di masa terakhir | Pasal 15 |
    | Pegawai tidak tetap harian, mingguan, satuan, atau borongan ≤Rp2,5 juta/hari | TER harian × bruto sehari atau rata-rata sehari | Pasal 12 ayat (2) huruf a |
    | idem >Rp2,5 juta/hari | Pasal 17 × 50% bruto | Pasal 12 ayat (2) huruf b |
    | Pegawai tidak tetap dibayar bulanan | TER bulanan, tanpa hitung ulang Desember | Pasal 12 ayat (2) huruf c |
    | **`PESERTA_KEGIATAN`** (magang, PKL, internship) | **Pasal 17 ayat (1) huruf a UU PPh × bruto utuh tiap pembayaran, tanpa PTKP, biaya jabatan, dan TER.** Bupot BP21 | Pasal 3 ayat (3) huruf d, Pasal 12 ayat (6), Pasal 16 ayat (4) |
    | Bukan pegawai | Pasal 17 × 50% bruto, tidak kumulatif | Pasal 12 ayat (3), Pasal 16 ayat (3) |
    | Komisaris tidak teratur | TER bulanan × bruto | Pasal 16 ayat (1) |
    | Mantan pegawai | Pasal 17 × bruto | Pasal 16 ayat (6) |
    | WPLN (PPh 26) | 20% bruto, final, atau tarif P3B | Pasal 14 |

    Peserta kegiatan yang juga pegawai tetap pemberi penghasilan digabung ke penghasilan pegawai tetap masa itu. Bupot tetap dibuat walau PPh nihil (Pasal 20 ayat (3)–(4)).
  - **Iuran BPJS magang:** JKK dan JKM wajib (UU 27/2026 Pasal 37 ayat (9) huruf e), JHT pilihan. Dasar upah iurannya `BERTENTANGAN` (riset 07 §4) dan tetap `PERLU_CEK`, sehingga run menandainya sebagai temuan tinjau.
  - Status `LEWAT_BATAS_DAFTAR_JP` dan `WNA_TIDAK_BISA_JP_JKP` (F7.9) meniadakan iuran JP orang itu tanpa mengubah program lain.
  - PTKP karyawati kawin: diri sendiri saja, kecuali ada surat kecamatan bahwa suami tidak berpenghasilan (Pasal 9 ayat (2)–(3)). PTKP dan TER dibaca per masa pajak, sehingga versi baru di tengah tahun tidak mengubah masa lama. Nilai 2027 belum ditetapkan dan tidak diisi.
- **G1.9 PPh 21 DTP** (PMK 105/2025, masa Januari–Desember 2026, `PRIMER`):
  - Pegawai tetap layak bila penghasilan **tetap dan teratur** ≤Rp10 juta pada Januari 2026 atau bulan pertama bekerja. Hasilnya **dikunci** dan tidak gugur karena naik gaji atau bonus kemudian. Pegawai tidak tetap: rata-rata ≤Rp500.000/hari, atau ≤Rp10 juta bila bulanan.
  - Syarat entitas: KLU utama ada di Lampiran A (`klu_utama`, F1). Syarat penerima: NPWP dan/atau NIK terintegrasi DJP, dan tidak menerima DTP lain.
  - DTP dibayar **tunai** bersama gaji, tampil terpisah di slip, dan bukan penghasilan kena pajak. Ini berlaku juga pada tunjangan pajak atau gross-up.
  - Kelebihan DTP **tidak** dikembalikan ke pegawai dan tidak bisa direstitusi atau dikompensasi (Pasal 5 ayat (5)–(6)).
  - DTP magang nasional (PMK 6/2026, `SEKUNDER_KONSISTEN`) tidak berlaku untuk magang yang dibayar tenant. DTP 2027 tidak diisi sebelum PMK terbit.
- **G1.10 Masa pajak terakhir dan bupot pemberi kerja lama** (riset 07 §1, PMK 168/2023 Pasal 1 angka 18 dan Pasal 15, `PRIMER`):
  - Masa pajak terakhir = Desember atau masa berhenti. Jenis akhir wajib dipilih dan menentukan rumus:
    - `KELUAR_BIASA`: neto **tidak** disetahunkan (UE-04).
    - `HILANG_SUBJEKTIF`: kewajiban pajak subjektif berakhir. Neto disetahunkan dan pajak diproporsionalkan (UE-06).
    - Kewajiban subjektif **mulai** di tengah tahun (misalnya WNA baru menetap): neto disetahunkan (UE-03). WNI yang masuk di tengah tahun tidak disetahunkan (UE-02).
  - **Bupot pemberi kerja lama:** HRD mengisi neto dan PPh lama dari bukti potong yang diserahkan karyawan, dengan unggahan yang bisa dilihat karyawan. Bila ada, masa terakhir menggabungkannya (UE-05b). Bila tidak, hitungan tanpa nilai lama (UE-05a) dan run memberi penanda. Nilai lama hanya dipakai di masa terakhir.
  - **Lebih potong** membentuk kewajiban `PPH21_LEBIH_POTONG_KEMBALI` (P11.1 PRD Kepatuhan; PMK 168/2023 Pasal 21). Tidak berlaku untuk DTP.

### G2. Mesin rumus
- **G2.1 Bahasa rumus** sederhana bergaya Excel, bukan JavaScript atau SQL bebas:
  - operator `+ - * /`, perbandingan, `DAN`/`ATAU`;
  - fungsi `JIKA`, `MIN`, `MAKS`, `BULAT`, `BULAT_BAWAH`, `BULAT_ATAS`, `PRORATA`, `TABEL` (lookup tabel bertingkat), `HARI_KERJA`, `ATURAN` (membaca rule set);
  - variabel dari sumber data (G3), komponen lain (misalnya `[GAJI_POKOK]`), dan atribut karyawan (grade, lokasi, jenis hubungan kerja, masa kerja).
- **G2.2** Contoh rumus tenant:
  - `TUNJ_TRANSPORT = absensi.hadir_hari * 25000`
  - `POT_TERLAMBAT = MIN(absensi.terlambat_menit * 1000; [GAJI_POKOK] * 5%)`
  - `INSENTIF_KPI = TABEL("insentif_kpi"; kpi.skor_akhir) * [GAJI_POKOK]`, dengan tabel misalnya ≥90 → 20%, 75–89 → 10%, <75 → 0%.
- **G2.3 Keamanan dan ketepatan:**
  - Rumus diparse ke pohon ekspresi dan dievaluasi oleh interpreter terbatas. Tidak ada `eval`, tidak ada akses jaringan atau berkas.
  - Semua hitungan memakai desimal presisi tetap (`numeric`), tidak pernah floating point. Pembulatan hanya di titik yang ditentukan komponen. Hasil akhir dalam rupiah bulat.
  - Dependensi antarkomponen dibentuk menjadi graf. Urutan hitung ditentukan otomatis (topological sort). Rumus yang saling bergantung melingkar ditolak saat disimpan.
- **G2.4 Editor rumus:**
  - Pelengkapan otomatis nama variabel dan komponen, pewarnaan sintaks, dan pesan galat dalam bahasa manusia ("Komponen [UANG_MAKAN] belum ada").
  - Tombol **"Uji rumus"** menjalankan rumus terhadap 1–10 karyawan contoh dan periode yang dipilih, lalu menampilkan hasil per langkah.
  - Rumus berversi dan berlaku sesuai tanggal efektif. Rumus versi lama tidak bisa diedit.
  - Mengaktifkan rumus baru wajib disetujui pemegang `GAJI.SETUJUI_RUMUS` yang bukan penyusun (`PAYROLL_RUMUS`).
- **G2.5 Rumus resmi tidak bisa diganti** (F10.7 PRD Fase 0). Tenant hanya bisa mengoreksi **hasil** per karyawan dengan alasan, dan koreksi itu tercatat. Tidak ada cara untuk membuat angka di slip berbeda dari angka di laporan pajak atau BPJS (larangan X1–X3).

### G3. Tarik data otomatis
- **G3.1 Prinsip: kalkulator hanya membaca data yang sudah dikunci.** Modul sumber menerbitkan **ringkasan periode** yang sudah final. Kalkulator tidak membaca transaksi mentah yang masih bisa berubah.
  - **Pengecualian eksplisit (EWA fase 6, modul `EWA`):** fitur akses upah lebih awal membaca `absensi_harian` berstatus final harian lewat RPC khusus, karena ringkasan periode belum terbit di tengah periode. Pengecualian ini **bukan untuk payroll**: angka EWA hanya menjadi batas penarikan, dan run gaji (G4) tetap hanya membaca `ringkasan_absensi` yang dikunci.
- **G3.2 Kontrak data dari Attendance** (`ringkasan_absensi`, **per hubungan kerja** per periode absensi, berversi; orang yang bekerja di beberapa entitas punya ringkasan terpisah per entitas). Tambahan dari PRD Fase 1 H12.2 diterima: lembur hari libur nasional dipisah dari lembur hari istirahat mingguan, pola hari kerja (5 atau 6 hari), cuti yang dibayar sebagian beserta persentasenya, dan hari aktif untuk prorata. Nama variabel di bawah ini **final** dan dipakai PRD Fase 1 tanpa variasi. Kontrak ini `versi_kontrak` = 2 (v0.4, audit akhir #9). Ringkasan `versi_kontrak` 1 ditolak untuk run baru, sedangkan run lama yang `DIKUNCI` tetap terbaca. Hari izin berupah penuh, `dirumahkan_hari`, dan `skorsing_hari` tidak termasuk `alpa_hari` dan tidak mengurangi upah. Satu hari hanya masuk satu variabel. Variabelnya:

  | Variabel | Arti |
  |---|---|
  | `absensi.hari_kerja_terjadwal` | Hari kerja sesuai jadwal/shift |
  | `absensi.hadir_hari` | Hari hadir |
  | `absensi.alpa_hari` | Tidak hadir tanpa keterangan |
  | `absensi.izin_hari` | **Total** hari izin = Σ `izin_dibayar_hari[jenis]` + Σ `izin_tidak_dibayar_hari[jenis]` |
  | `absensi.izin_dibayar_hari[jenis]`, `absensi.izin_tidak_dibayar_hari[jenis]` | Hari izin per jenis yang dibayar penuh dan yang tidak dibayar |
  | `absensi.dirumahkan_hari` | Hari dirumahkan. Upah tetap dibayar (Pasal 149 ayat (2) huruf f UU 27/2026) |
  | `absensi.skorsing_hari` | Hari skorsing selama proses PHK. Upah tetap dibayar (Pasal 235 ayat (2) UU 27/2026) |
  | `absensi.sakit_hari` | Sakit sebagai total hari |
  | `absensi.sakit_dibayar_hari`, `absensi.sakit_tidak_dibayar_hari` | Hari sakit yang dibayar dan yang tidak dibayar (misalnya tahapan upah sakit berkepanjangan) |
  | `absensi.cuti_dibayar_hari`, `absensi.cuti_tidak_dibayar_hari` | Dari modul cuti |
  | `absensi.terlambat_menit`, `absensi.pulang_cepat_menit` | Total per periode |
  | `absensi.lembur_jam_hari_kerja[n]`, `absensi.lembur_jam_hari_istirahat[n]` | Lembur yang **sudah disetujui** di hari kerja dan di hari istirahat mingguan, dipecah per jam ke-n |
  | `absensi.shift_malam_kali` | Untuk tunjangan shift |
  | `absensi.libur_nasional_kerja_hari` | Bekerja di hari libur resmi |
  | `absensi.lembur_jam_libur_nasional[n]` | Lembur di hari libur resmi, terpisah dari hari istirahat mingguan |
  | `absensi.lembur_jam_libur_terpendek[n]` | **Tambahan v0.3:** lembur hari libur resmi yang jatuh di hari kerja terpendek (pola 6 hari, G1.5). Jam ini tidak dihitung lagi di `lembur_jam_libur_nasional[n]`. Diterbitkan Fase 1 (H12.2) |
  | `absensi.pola_hari_kerja` | 5 atau 6 hari per minggu (menentukan pengali lembur) |
  | `absensi.cuti_dibayar_sebagian[jenis]` | Hari dan persentase upah yang dibayar per jenis cuti, bisa berisi beberapa pasangan hari–persentase dalam satu periode. Memuat `SAKIT` untuk tahapan upah sakit (4 bulan pertama 100%, lalu 75%, 50%, dan 25% sampai PHK; Pasal 149 ayat (3) UU 27/2026). Hari sakit berupah sebagian hanya tercatat di sini. `absensi.sakit_dibayar_hari` hanya menghitung hari berupah 100%, dan `absensi.sakit_hari` adalah jumlah ketiganya |
  | `absensi.hari_aktif` | Hari aktif dalam periode, untuk prorata masuk/keluar |

- **G3.3 Kontrak data dari KPI** (`ringkasan_kpi`, dikunci per **masa jabatan × periode penilaian**, berversi). Kuncinya memakai `masa_jabatan_id` yang tetap lintas versi, bukan `versi_id` baris (audit akhir #2), sehingga koreksi masa jabatan tidak memutus ringkasan. `hubungan_kerja_id` adalah kolom turunan dari masa jabatan, bukan bagian kunci. Pemangku yang berganti di tengah periode menghasilkan dua baris, satu per masa jabatan (G7.1). Kalkulator menjumlahkan atau memprorata baris per hubungan kerja sesuai rumus komponen:

  | Variabel | Arti |
  |---|---|
  | `kpi.skor_akhir` | Skor final 0–100 setelah disetujui atasan dan HRD |
  | `kpi.predikat` | Misalnya A/B/C/D |
  | `kpi.capaian_target[kode]` | Persentase capaian per target, untuk insentif per target |
  | `kpi.status` | Hanya `FINAL` yang dibaca kalkulator |

- **G3.4 Periode dan cut-off:** periode absensi dan periode gaji bisa berbeda, misalnya absensi 21–20 dan gaji dibayar tanggal 25. Periode KPI bisa bulanan, kuartalan, atau tahunan. Insentif kuartalan dibayar di periode gaji yang ditentukan tenant.
- **G3.5 Kunci sumber:**
  - Sebelum menghitung, kalkulator memeriksa apakah ringkasan absensi, KPI, dan kinerja (bila dipakai komponen) periode itu sudah dikunci atau `FINAL`.
  - Bila belum, HRD melihat daftar karyawan yang datanya belum final (misalnya lembur belum disetujui atau KPI belum dinilai). HRD bisa menunggu, atau menghitung dengan status "sementara" yang tidak bisa disetujui.
- **G3.6 Koreksi setelah gaji dikunci (rapel otomatis):** bila data absensi, KPI, atau kinerja periode yang sudah dibayar dikoreksi, sistem membuat versi ringkasan baru. Pada periode gaji berikutnya, kalkulator menghitung ulang periode lama, lalu memasukkan **selisihnya** sebagai komponen rapel dengan jejak ke koreksi aslinya. Gaji periode lama tidak diubah.
- **G3.7 Sumber cadangan:** bila modul KPI belum dipakai tenant, skor KPI bisa masuk lewat impor Excel atau input manual per periode. Sumber cadangan ini memakai kontrak data yang sama dan juga wajib dikunci. Kelak, modul KPI cukup menggantikan sumbernya tanpa mengubah rumus.
- **G3.8 Kontrak data dari kinerja** (`ringkasan_kinerja`, diterbitkan [PRD Fase 4](PRD-FASE-4-HRMS.md) M9.5 per orang per siklus penilaian, berversi). Nilai baru dibaca setelah kalibrasi fase 4 selesai:

  | Variabel | Arti |
  |---|---|
  | `kinerja.nilai_akhir` | Nilai akhir siklus setelah kalibrasi |
  | `kinerja.predikat` | Predikat hasil kalibrasi |
  | `kinerja.status` | Hanya `FINAL` yang dibaca kalkulator |

  - **Sumber dipilih eksplisit.** Setiap komponen gaji yang memakai nilai kinerja wajib menyebut salah satu sumber: `kpi.*` (G3.3, KPI dasar) atau `kinerja.*` (G3.8, penilaian kinerja fase 4). Tidak ada pemilihan otomatis atau cadangan diam-diam dari satu sumber ke sumber lain. Rumus yang memakai keduanya sekaligus harus menuliskan keduanya secara eksplisit.
  - Bila modul `KINERJA` tidak aktif, variabel `kinerja.*` tidak tersedia di editor rumus, dan komponen yang sudah memakainya ditolak saat diaktifkan.
  - Koreksi `ringkasan_kinerja` setelah `FINAL` membuat versi baru dan memicu rapel (G3.6).

### G4. Siklus hitung (payroll run)
- **G4.1** Status run: `DRAF → DIHITUNG → DITINJAU → DISETUJUI → DIKUNCI → DIREKAP_KE_FINANCE → DIBAYAR`. Run baru berstatus `DIBAYAR` setelah semua rekap selesai dan semua transfer terekonsiliasi ([PRD Fase 2 Kepatuhan dan Penyaluran](PRD-FASE-2-KEPATUHAN-DAN-PENYALURAN.md)).
- **G4.2 Hitung** bisa dijalankan berulang sampai disetujui. Hasilnya deterministik: input yang sama selalu menghasilkan angka yang sama.
- **G4.3 Tinjau otomatis:**
  - selisih per karyawan dibandingkan periode lalu, dengan sorotan untuk selisih di atas ambang (misalnya >20%);
  - karyawan baru, keluar, dan berubah komponen;
  - gaji bersih negatif;
  - aturan upah dan potongan G1.6 (termasuk upah di bawah upah minimum lokasi kerja);
  - lembur melebihi batas, gabungan >18 jam, dan jam tanpa pengali resmi (G1.5);
  - `LEMBUR_TIDAK_DIBAYAR`: jam lembur di ringkasan yang tidak menghasilkan upah di run, ditambah baris `pengecualian_kepatuhan` Fase 1 (aktual − disetujui, "bukan lembur"). Keduanya digabung per karyawan tanpa dihitung ganda, dan jam aktual tetap tampil di slip (G5.2);
  - iuran pemberi kerja yang nilainya kosong (G1.8);
  - cicilan kasbon dan pengembalian uang muka yang membuat total potongan melewati `POTONGAN_MAKS_50` (G8.6, G9.6);
  - klaim dan per diem yang perlakuan pajaknya belum dipilih (G9.7);
  - karyawan masuk di tengah tahun tanpa bupot pemberi kerja lama (G1.10);
  - kelayakan DTP yang gagal syarat identitas (G1.9);
  - semua hasil `cek_kepatuhan` (F10.6 PRD Fase 0).

  Temuan dengan mode `PERINGATAN` wajib diberi alasan sebelum run bisa disetujui.
- **G4.4 Setuju** wajib oleh orang yang berbeda dari penghitung (maker-checker). Ambang persetujuan tambahan bisa ditetapkan berdasarkan total nilai run. Semua persetujuan dokumen ini dideklarasikan sebagai **jenis pengajuan F14** (audit akhir #15), tanpa mesin persetujuan sendiri:

  | Jenis pengajuan | Kapan | Syarat minimum |
  |---|---|---|
  | `PAYROLL_SETUJU_RUN` | Run `DITINJAU` → `DISETUJUI`, termasuk run khusus | Penyetuju bukan penghitung run |
  | `PAYROLL_KUNCI_RUN` | Run `DISETUJUI` → `DIKUNCI` | Pengunci bukan penghitung run |
  | `PAYROLL_RUMUS` | Mengaktifkan versi rumus (G2.4) | Penyetuju bukan penyusun |
  | `PAYROLL_PENEMPATAN_KOMPONEN` | Mengubah nominal `penempatan_komponen` | Penyetuju bukan pengubah dan bukan karyawan penerimanya |
  | `PAYROLL_KOREKSI_HASIL` | Koreksi hasil rumus resmi (G2.5) | Penyetuju bukan pengoreksi |
  | `KPI_PENILAIAN` | Rute G7.7 | F14.7 |
  | `KASBON_AJUKAN` | Pengajuan kasbon (G8.3), kelas UANG | Penyetuju bukan penerima, bukan pengaju, bukan pengisi proxy |
  | `KASBON_UBAH_JADWAL` | Ubah jadwal, tunda cicilan, pelunasan dipercepat (G8.7), kesepakatan sisa saat keluar, kelas UANG | idem |
  | `KASBON_HAPUS_BUKU` | Menghapus buku piutang, kelas UANG | **Dua orang**, bukan penerima dan bukan pengaju |
  | `KASBON_KEBIJAKAN` | Plafon dan kebijakan per entitas, kelas UANG | Bukan penyusun |
  | `KLAIM_AJUKAN` | Klaim (G9.3), kelas UANG | Penyetuju bukan penerima, bukan pengaju, bukan pengisi proxy |
  | `DINAS_AJUKAN` | Perjalanan dinas dan uang muka (G9.5), kelas UANG | idem |
  | `DINAS_PERTANGGUNGJAWABAN` | Pertanggungjawaban (G9.6), kelas UANG | idem |
  | `KLAIM_KEBIJAKAN` | Jenis klaim, plafon, per diem, perlakuan pajak, kelas UANG | Bukan penyusun |

  `fitur_wajib` per langkah (salinan F14.11): `PAYROLL_SETUJU_RUN` → `GAJI.SETUJUI_RUN`; `PAYROLL_KUNCI_RUN` → `GAJI.KUNCI_RUN`; `PAYROLL_RUMUS` → `GAJI.SETUJUI_RUMUS`; `PAYROLL_PENEMPATAN_KOMPONEN` → `GAJI.SETUJUI_PENEMPATAN`; `PAYROLL_KOREKSI_HASIL` → `GAJI.SETUJUI_KOREKSI`; `KPI_PENILAIAN` langkah HRD → `KPI.SETUJUI_HRD` (langkah atasan = rute kursi); `KASBON_AJUKAN` dan `KASBON_UBAH_JADWAL` → `KASBON.SETUJUI`; `KASBON_HAPUS_BUKU` → `KASBON.HAPUS_BUKU` (dua orang); `KASBON_KEBIJAKAN` → `KASBON.SETUJUI_KEBIJAKAN`; `KLAIM_KEBIJAKAN` → `KLAIM.SETUJUI_KEBIJAKAN`; `KLAIM_AJUKAN`, `DINAS_AJUKAN`, `DINAS_PERTANGGUNGJAWABAN` → 1 `KLAIM.VERIFIKASI`, 2 `KLAIM.SETUJUI`. Pemegang utama yang tidak efektif atau berkonflik digantikan `CADANGAN`; selain itu pengajuan tertahan (F14.11). F14.8 (persetujuan massal) tidak berlaku untuk `PAYROLL_SETUJU_RUN` dan `PAYROLL_KUNCI_RUN`.
- **G4.5 Kunci:** setelah dikunci, angka run tidak bisa diubah. Perbaikan hanya lewat run koreksi atau rapel di periode berikutnya.
- **G4.6 Rekap ke Finance** mengikuti keputusan pemilik 2 (Excel 1 sheet per karyawan atau PDF 1 file per karyawan, dikirim email manual).
- **G4.7 Run khusus:** THR, bonus tahunan, kompensasi PKWT saat kontrak berakhir, dan gaji akhir karyawan keluar (termasuk PPh masa terakhir menurut G1.10 dan hak akhir G4.8).
- **G4.8 Komponen akhir hubungan kerja** (riset 06 §2.1 dan §2.11, `PRIMER`, rule set `PHK_*` berstatus `PERLU_CEK`). Kalkulator menghitung hak. Keputusan PHK, bipartit, dan surat berada di luar dokumen ini.
  - **Dasar upah** = pokok + tunjangan tetap (Pasal 234). Pekerja harian: upah sehari × 30. Satuan hasil: rata-rata 12 bulan, dengan lantai upah minimum.
  - **Uang pesangon (UP)** (Pasal 232 ayat (2)): <1 tahun 1 bulan upah; 1–<2: 2; 2–<3: 3; 3–<4: 4; 4–<5: 5; 5–<6: 6; 6–<7: 7; 7–<8: 8; ≥8 tahun: 9 bulan upah.
  - **Uang penghargaan masa kerja (UPMK)** (Pasal 232 ayat (3)): 3–<6 tahun 2 bulan upah; 6–<9: 3; 9–<12: 4; 12–<15: 5; 15–<18: 6; 18–<21: 7; 21–<24: 8; ≥24: 10 bulan upah.
  - **Uang penggantian hak (UPH)** (Pasal 232 ayat (4)): cuti tahunan yang belum diambil dan belum gugur (dari Fase 1), ongkos pulang, dan hal lain di PK/PP/PKB.
  - **Pengali** per alasan (Pasal 236–249). Kode alasan mengikuti F5.7 (`alasan_phk`, Pasal 231):

    | Alasan | UP | UPMK | Hak lain |
    |---|---|---|---|
    | Penggabungan dan sejenisnya, pekerja tidak bersedia (236 ayat (1)) | 1 | 1 | UPH |
    | Penggabungan dan sejenisnya, pemberi kerja tidak bersedia (236 ayat (2)) | 2 | 1 | UPH |
    | Tutup, rugi 2 tahun terus-menerus (237) | 1 | 1 | UPH |
    | Tutup permanen keputusan pemilik (238) | 1 | 1,5 | UPH |
    | Keadaan kahar (239) | 1 | 1 | UPH |
    | PKPU atau pailit (240) | 1 | 1 | UPH |
    | Perbuatan pemberi kerja (241 ayat (1)) | 2 | 1 | UPH |
    | Perbuatan pemberi kerja tidak terbukti (241 ayat (2)) | 0 | 0 | UPH + uang pisah |
    | Mengundurkan diri (242) | 0 | 0 | UPH + uang pisah |
    | Mangkir, **dikualifikasikan mengundurkan diri** (231 huruf j, 243) | 0 | 0 | UPH + uang pisah |
    | Pelanggaran setelah SP3 (244) | 1 | 1 | UPH |
    | Ditahan 6 bulan atau bersalah, merugikan perusahaan (245 ayat (3), (6)) | 0 | 0 | UPH + uang pisah |
    | Ditahan, tidak merugikan (245 ayat (4), (7)) | 0 | 1 | UPH |
    | Sakit berkepanjangan atau disabilitas akibat kecelakaan kerja >12 bulan, atas permohonan pekerja (246) | 2 | 2 | UPH |
    | Pensiun (247) | 2 | 1 | UPH. Iuran program pensiun dari pemberi kerja dapat diperhitungkan, selisihnya dibayar (248) |
    | Meninggal (249) | 2 | 1 | UPH |

  - **Efisiensi** dan **pelanggaran mendesak** tidak ada di Pasal 231 dan tidak punya pengali UU 27/2026. Di F5.7 keduanya hanya untuk data historis; bila dipilih untuk tanggal berakhir sejak 28 Oktober 2026, hak tidak dihitung otomatis dan kasusnya menjadi temuan tinjau. Gugatan yang terdaftar di PHI sebelum UU berlaku memakai aturan lama (Pasal 300). PHK lain yang sedang berjalan pada 28 Oktober 2026 masuk daftar tinjauan hukum, tanpa vonis dan tanpa hitungan otomatis.
  - **Uang pisah:** mengikuti PK/PP/PKB. Bila besarannya tidak diatur, "dapat ditetapkan" ≥1 bulan upah, dan yang lebih baik dipakai (Pasal 233).
  - **Bantuan keluarga** selama pekerja ditahan: 25/35/45/50% upah menurut tanggungan, paling lama 6 bulan (Pasal 245).
  - **Ganti rugi sisa PKWT** (Pasal 90): pihak yang mengakhiri sebelum waktunya, di luar Pasal 81 ayat (1), membayar upah sampai akhir jangka waktu. Terpisah dari kompensasi (Pasal 88).
  - **Skorsing** selama proses PHK dan **dirumahkan**: upah tetap dibayar (Pasal 235 ayat (2), 149 ayat (2) huruf f). **Usaha mikro/kecil:** besaran menurut kesepakatan (Pasal 250), dengan dokumen diunggah.
  - Perlakuan PPh atas hak akhir tidak dibahas riset 07 dan tetap `PERLU_CEK`.
- **G4.9 Worker dan antrean** (riset 08 §2.8, keputusan teknis 11):
  - Hitung gaji berjalan di **worker persisten** di region basis data, lewat antrean. Edge Function **tidak** dipakai (batas 2 detik CPU dan 400 detik). Cron hanya pemicu.
  - Run dipecah menjadi potongan karyawan (nilai awal usulan 500 per potongan dan 4–8 konsumen; `TURUNAN`, diukur saat uji beban). Konsumen idempoten: potongan yang diproses ulang tidak menggandakan hasil (GN4).
  - **Hak job panjang** (audit jabatan #8): worker memeriksa hak pemicu (`GAJI.HITUNG_RUN` pada kursi aktif) di setiap potongan dan saat commit dengan `clock_timestamp()`. Bila hak hilang di tengah (Copot, masa tangguh, MFA dicabut), run berhenti, potongan yang belum di-commit dibuang, dan run tetap `DRAF`. Pemegang baru menghitung ulang seluruh run.
  - Potongan gagal diulang tanpa membatalkan potongan lain. Run tidak bisa `DIHITUNG` selama ada potongan gagal, dan daftar karyawannya tampil.
  - Progres disiarkan per run lewat broadcast, bukan langganan perubahan per baris.
  - Audit tabel hasil hitung dicatat per potongan berisi hash hasil (pengecualian tabel hasil hitung di F9.1). Koreksi manual tetap diaudit per baris.
- **G4.10 Gerbang DPIA** (audit akhir #11). Modul `PAYROLL`, `KPI`, `KASBON`, dan `KLAIM` memproses data keuangan dan kinerja, sehingga fitur berisiko tinggi (run gaji, simulator massal, KPI dengan dampak upah) tidak bisa diaktifkan di produksi tanpa entri `register_dpia` (daftar F13.6) yang **disetujui**. Pemeriksaan termasuk larangan F10.7, sehingga tidak bisa dilonggarkan tenant. Lingkungan uji dengan data sintetis dikecualikan.

### G5. Penjelasan setiap angka
- **G5.1** Setiap baris hasil menyimpan rumus versi yang dipakai, nilai setiap variabel input, dan tautan ke catatan sumbernya (misalnya klik `absensi.terlambat_menit = 95` membuka daftar hari terlambatnya).
- **G5.2 Slip gaji** menampilkan rincian komponen. Karyawan bisa membuka **"Kenapa gaji saya segini?"** yang menjelaskan setiap komponen dalam kalimat sederhana. Penjelasan ini bisa dilihat lewat akun, kiosk, atau cetak.
- **G5.3** Data slip yang diterima karyawan selalu sama dengan data yang dipakai untuk laporan pajak dan BPJS (larangan X5).

### G6. Simulator dan kalkulator cepat
- **G6.1 Kalkulator satu orang:** masukkan jenis hubungan kerja (atau template), gaji pokok, tunjangan, status PTKP, dan lokasi kerja. Hasilnya bruto, BPJS, PPh 21, dan bersih per bulan dan per tahun.
- **G6.2 Gross-up dan net-to-gross:** menghitung gaji bruto yang diperlukan untuk mencapai gaji bersih tertentu, misalnya untuk penawaran kerja. Tunjangan pajak bisa dihitung dengan metode gross-up (uji UE-08). Pada skenario gross-up + DTP, tunai DTP tetap ditambahkan (G1.9).
- **G6.3 Simulasi perubahan:** jalankan rumus versi baru atau kenaikan upah minimum terhadap seluruh karyawan tanpa menyimpan, lalu bandingkan total biaya dan dampak per karyawan.
- **G6.4** Simulator memakai mesin dan rule set yang sama dengan run sungguhan, sehingga hasilnya identik.

### G7. KPI dasar (dimajukan ke fase 2, keputusan pemilik 28 November 2026)
Lingkup minimum agar `ringkasan_kpi` (G3.3) punya sumber sendiri di fase 2. Fitur kinerja lanjutan memakai data yang sama: kalibrasi, umpan balik 360°, dan OKR berjenjang di fase 4 ([PRD Fase 4](PRD-FASE-4-HRMS.md)); 9-box di fase 5 ([PRD Fase 5](PRD-FASE-5-HCM.md)).

- **G7.1 Target melekat pada kursi**, bukan pada orang, mengikuti prinsip fondasi. Saat pemangku kursi berganti di tengah periode, target tetap di kursi. Nilai dibagi per masa jabatan secara proporsional, dan masing-masing pemangku dinilai untuk masa jabatannya sendiri.
- **G7.2 Kamus KPI:** `kode`, nama, satuan, arah (makin tinggi makin baik atau sebaliknya), cara skor (linear terhadap target, tabel bertingkat, atau ya/tidak), batas skor maksimal (misalnya 120%), dan sumber capaian (input manual, impor, atau variabel modul lain seperti `absensi.hadir_hari`).
- **G7.3 Paket target per kursi per periode:** daftar KPI dengan bobot (total wajib 100%) dan nilai target. Paket bisa dibuat dari **template per grade/unit** lalu diedit per kursi. Ini pola yang sama dengan template status pekerja: diisi otomatis, tetap bisa diedit, tidak dikunci.
- **G7.4 Periode:** bulanan, kuartalan, semesteran, atau tahunan per paket. Satu kursi boleh punya paket bulanan untuk insentif dan paket tahunan untuk bonus.
- **G7.5 Input capaian:**
  - oleh karyawan (bila punya akun), oleh atasan, lewat impor Excel, atau ditarik otomatis dari modul lain;
  - karyawan tanpa akun: atasan mengisi lewat proxy (F11.4 PRD Fase 0), dan karyawan bisa melihat skornya di kiosk;
  - capaian boleh disertai bukti (lampiran atau tautan).
- **G7.6 Rumus skor:** skor per KPI = fungsi cara skor (G7.2) dibatasi skor maksimal. **Skor akhir** = Σ (bobot × skor per KPI). Predikat ditentukan dari tabel rentang skor milik tenant. Rumus skor memakai mesin rumus G2.
- **G7.7 Persetujuan:** `DRAF → DIAJUKAN → DISETUJUI_ATASAN → DISETUJUI_HRD → FINAL`.
  - Alur ini memakai **mesin persetujuan F14 PRD Fase 0**. Langkah 1 = kursi atasan langsung (rute F14). Langkah 2 (`DISETUJUI_HRD`) wajib pemegang `KPI.SETUJUI_HRD` unit itu (F14.11).
  - Penilai tidak bisa menilai dirinya sendiri, dan pengisi proxy tidak bisa menyetujui isiannya sendiri (F8.5 PRD Fase 0).
  - Hanya status `FINAL` yang dibaca kalkulator gaji. Setelah `FINAL`, koreksi membuat versi baru dan memicu rapel (G3.6).
- **G7.8 Keberatan:** karyawan bisa mengajukan keberatan atas skor `FINAL` dalam masa `MASA_KEBERATAN_NILAI_HARI` (rule set F10.1, nilai 14 hari). Keberatan ditinjau HRD, dan hasilnya tercatat.
- **G7.9 Tampilan:** karyawan melihat target, capaian, skor, dan dampaknya ke insentif (tautan ke G5.2). Atasan melihat KPI tim (kursi bawahan, rekursif). Karena KPI adalah data `TERBATAS` (F5.2), tampilan ini didaftarkan sebagai perluasan di registri `hak_bawaan_atasan` (F7.1): kode fitur `KPI.TIM`, tingkat data `TERBATAS` khusus target, capaian, dan skor KPI, cakupan bawahan rekursif, aksi lihat serta isi capaian lewat proxy (G7.5). Nominal insentif dan gaji bawahan tidak termasuk perluasan ini. HRD melihat rekap per unit.

### G8. Kasbon karyawan (modul `KASBON`)
Kasbon adalah pinjaman dari pemberi kerja kepada karyawannya. Pinjaman berbunga, pinjaman pihak ketiga, dan akses upah lebih awal (EWA, terkunci) di luar lingkup.

- **G8.1 Tanpa bunga dan tanpa biaya.** Skema tidak punya kolom bunga, biaya admin, atau denda telat. Total cicilan selalu sama dengan pokok (`KASBON_TANPA_BUNGA`, `KEBIJAKAN_PLATFORM`).
- **G8.2 Plafon dan kebijakan per entitas** (konfigurasi `PERUSAHAAN.KASBON_*`, F10.8, berversi): syarat masa kerja dan jenis hubungan kerja, plafon per orang, jumlah cicilan maksimum, jumlah kasbon aktif, dan plafon total entitas. Cicilan terakhir tidak melewati akhir PKWT. Nilai awal kosong: modul tidak bisa menerima pengajuan sebelum kebijakan disetujui (`KASBON_KEBIJAKAN`). Melampaui plafon menghasilkan `PERINGATAN` beralasan.
- **G8.3 Pengajuan** lewat akun, kiosk (QR + PIN), atau proxy (F11.4). Isi: nominal, jumlah cicilan, dan tujuan (opsional, hanya terlihat penyetuju). Status: `DRAF → DIAJUKAN → DISETUJUI → PERJANJIAN_DITANDATANGANI → DICAIRKAN → LUNAS | DITOLAK | DIBATALKAN`. Persetujuan memakai F14 kelas UANG. Karyawan selalu melihat kasbonnya sendiri.
- **G8.4 Perjanjian tertulis** dari templat F16 (pokok, jadwal, cara potong, hak melunasi lebih awal, perlakuan saat keluar) ditandatangani sebelum pencairan. Pencairan tanpa perjanjian final ditolak (pengaman integritas penyaluran, P13.7). Perubahan jadwal menerbitkan adendum. Isi hukum templat `PERLU_CEK`.
- **G8.5 Pencairan** lewat kanal penyaluran P2.7, bukan lewat gaji, ke rekening yang sudah melewati masa tunggu (P4.2). Pencairan `GAGAL` mengembalikan kasbon ke `PERJANJIAN_DITANDATANGANI`. `SUCCESS → RETURNED` membuat mutasi `BALIK` sebesar **sisa saldo** (bukan pokok) dan menghentikan cicilan berikutnya. Cicilan yang telanjur dipotong menjadi **utang pengembalian** kepada karyawan dan dibayar di run berikutnya (komponen `PENGGANTIAN`, tidak menambah bruto menurut rancangan ini; `PERLU_CEK`).
- **G8.6 Cicilan dan batas 50%.** Cicilan menjadi komponen `POTONGAN` di run gaji. Total **semua** potongan Pasal 63 PP 36/2021 (kasbon, denda, ganti rugi, utang lain, kelebihan bayar, pengembalian uang muka) diuji bersama terhadap `POTONGAN_MAKS_50` (`PERLU_CEK`, `PERINGATAN`). Bila terlampaui, sistem **mengusulkan** cicilan yang lebih kecil dan memindahkan sisanya ke akhir jadwal tanpa tambahan. HRD memilih dengan alasan; tidak ada potongan diam-diam. Upah bersih tidak boleh negatif. Cicilan yang tidak terpotong tidak menambah biaya.
- **G8.7 Pelunasan dipercepat** kapan saja, sebagian atau seluruhnya, lewat transfer atau tunai berbukti yang dikonfirmasi orang lain, atau potongan atas persetujuan tertulis karyawan. Pemegang `KASBON.KELOLA` mencatatnya sebagai pengajuan `KASBON_UBAH_JADWAL`; sisa jadwal dihitung ulang setelah disetujui.
- **G8.8 Saat keluar** (H16): sisa kasbon tampil di clearance dan **tidak menahan** hak karyawan. Sisa hanya dipotong menurut aturan dan kesepakatan tertulis, dengan `POTONGAN_MAKS_50` pada pembayaran upah. Pemotongan dari hak akhir (UP, UPMK, UPH, kompensasi) hanya dengan kesepakatan tertulis pada saat keluar; batasnya `PERLU_CEK`. Sisa yang tidak bisa dipotong menjadi piutang di luar payroll, dan sistem tidak menagih otomatis. Bila karyawan meninggal, sistem tidak memotong hak ahli waris otomatis.
- **G8.9 Buku mutasi** `mutasi_kasbon` append-only: `PENCAIRAN`, `CICILAN`, `PELUNASAN`, `BALIK`, `KOREKSI`, `HAPUS_BUKU`. Saldo = Σ mutasi, tidak disimpan sebagai angka yang bisa diedit. Saldo negatif ditolak (kelebihan bayar dikembalikan). Setiap mutasi menunjuk run, transfer, atau pengajuan sumbernya. `BALIK` tidak pernah membuat saldo negatif (audit jabatan #21).
- **G8.10 Pajak:** pencairan dan cicilan pokok tidak masuk bruto menurut rancangan ini (`PERLU_CEK`). **Hapus buku untuk karyawan aktif** (`KASBON_HAPUS_BUKU`) wajib membentuk komponen penghasilan non-kas sebesar saldo yang dihapus di run berikutnya (audit jabatan #17): masuk bruto, tidak menambah neto selain lewat pajaknya. Nilai pajaknya `PERLU_CEK`. Mutasi `HAPUS_BUKU` baru final setelah run itu `DIKUNCI`. Untuk mantan karyawan, perlakuannya tetap `PERLU_CEK`.
- **G8.11 Data:** nominal kasbon bertingkat `TERBATAS`, terenkripsi dengan kunci `GAJI` dan akses baca dicatat seperti nominal gaji (§3), dan tidak bisa dibuka lewat `hak_bawaan_atasan`. Penyetuju melihat nominal pengajuan yang diputuskannya saja.

### G9. Klaim, reimbursement, dan perjalanan dinas (modul `KLAIM`)
- **G9.1 Jenis klaim** per entitas: kode, nama, plafon per orang (per klaim dan per periode), periode (bulanan, tahunan, per kejadian), bukti wajib, syarat, batas waktu pengajuan, akun buku besar, `perlakuan_pajak`, dan cara bayar (`PAYROLL` atau `BATCH`). Plafon boleh berbeda per grade. Klaim kesehatan bertingkat `SPESIFIK`: penyetuju melihat jumlah dan status bukti, dan rincian medis hanya terbuka bagi pemegang fitur verifikasi.
- **G9.2 Bukti** berupa foto atau berkas beserta nomor, tanggal, dan nominal. Nilai klaim tidak boleh melebihi jumlah bukti, kecuali jenis per diem.
- **G9.3 Pengajuan** lewat akun, kiosk, atau proxy. Status `DRAF → DIAJUKAN → DIVERIFIKASI → DISETUJUI → DIBAYAR | DITOLAK | DIKEMBALIKAN`. Melampaui plafon menghasilkan `PERINGATAN` beralasan atau disetujui sebagian. Karyawan melihat alasan penolakan dan bisa menyanggah (`MASA_SANGGAH_HARI`).
- **G9.4 Bukti ganda** (`KLAIM_BUKTI_GANDA`): hash berkas sama, atau nomor + penerbit + tanggal + nominal sama, di seluruh tenant dan termasuk klaim lama. Temuan menahan klaim di verifikasi sampai diberi alasan oleh verifikator. Foto yang diubah ukurannya hanya menghasilkan skor mirip, bukan vonis. Nama karyawan lain tidak ditampilkan ke pengaju. Pembayaran non-gaji yang berulang dan menyerupai upah (kasbon, klaim, per diem) diperiksa `PDS_PEMBAYARAN_NON_GAJI` di P10 PRD Kepatuhan.
- **G9.5 Perjalanan dinas:** tujuan, tanggal, keperluan, rencana biaya, dan uang muka (`DINAS_AJUKAN`). **Per diem** = tarif per grade × wilayah × jumlah hari. Hari dihitung inklusif dari tanggal berangkat sampai tanggal pulang (usulan, §7). Per diem **wajib bukti perjalanan** (tiket, boarding pass, struk menginap, atau bukti kehadiran di tujuan) per tanggal; hari tanpa bukti tidak dibayar sampai dilengkapi atau diberi alasan oleh verifikator (audit jabatan #17). Uang muka dicairkan lewat P2.7. Jadwal dinas dikirim ke Fase 1 sebagai hari dinas, tidak mengubah jam kerja.
- **G9.6 Pertanggungjawaban** sampai batas hari yang ditetapkan kebijakan. Selisih kurang dibayar ke karyawan. Selisih lebih dikembalikan lewat transfer atau potongan **dengan persetujuan tertulis** dan `POTONGAN_MAKS_50`. Uang muka yang lewat batas tampil di Pusat Kepatuhan dan membuat uang muka baru orang itu butuh alasan (`UANG_MUKA_LEWAT_BATAS`, `PERINGATAN`, bukan blokir) (`KEBIJAKAN_PLATFORM`), bukan gaji.
- **G9.7 Perlakuan pajak dan natura per jenis = `PERLU_CEK`.** Setiap jenis klaim wajib memilih `perlakuan_pajak` sebelum diaktifkan (`KLAIM_PERLAKUAN_PAJAK`; syarat kelengkapan, `KEBIJAKAN_PLATFORM`). Klaim yang dinyatakan menambah bruto tetap **masuk run** masa pembayaran sebagai komponen meskipun dibayar lewat `BATCH`, sehingga bruto bupot sama dengan run dan slip (X3, X5). Uang yang sudah dibayar lewat `BATCH` tidak dibayar lagi oleh run.
- **G9.8 Dasar lain:** komponen `PENGGANTIAN` tidak masuk dasar lembur, THR, BPJS, pembanding upah minimum, `UPAH_POKOK_75`, dan dasar `POTONGAN_MAKS_50`.
- **G9.9 Cara bayar:** lewat payroll (komponen di run) atau batch klaim P2.7. Satu klaim hanya bisa dibayar sekali (kunci unik klaim → pembayaran). Transfer bank otomatis non-gaji tetap di luar lingkup Fase 3.
- **G9.10 Konflik:** penyetuju dan verifikator bukan penerima, dihitung per **orang**. Bila pemegang `KLAIM.VERIFIKASI` atau `KLAIM.SETUJUI` adalah penerima, `CADANGAN`-nya aktif untuk klaim itu saja (F15.16). Bila cadangan juga berkonflik, klaim tertahan.

### G10. Fitur khusus jabatan (F15 PRD Fase 0)
Diberikan **hanya** lewat `fitur_kursi`. Acuan nama, mode, cakupan, dan kelas adalah registri **F7.10**; langkah persetujuan mengikuti `fitur_wajib` **F14.11**. Bila tabel ini berbeda, F7.10 yang dipakai, dan CI menolak kode lain. **EX** = `EKSKLUSIF`, **BS** = `BERSAMA`, **K** = kritis, **C** = `perlu_pengganti_konflik`, **X** = `tidak_untuk_plt`, **2** = `min_kursi_efektif` 2. Kelas **U** dan **S** wajib MFA.

| Kode | Aksi | Cakupan (sub) | Mode dan penanda | Kelas | Paket contoh (usulan) |
|---|---|---|---|---|---|
| `GAJI.HITUNG_RUN` | Hitung dan tinjau run | Entitas | EX, K | U | Staf Payroll |
| `GAJI.SETUJUI_RUN` | Setujui run | Entitas | EX, K, C, X | U | Direktur/Manajer HRD |
| `GAJI.KUNCI_RUN` | Kunci run | Entitas | EX, K, C, X | U | Manajer Finance |
| `GAJI.SUSUN_RUMUS` | Susun rumus dan tabel | Tenant | EX | U | Staf Payroll |
| `GAJI.SETUJUI_RUMUS` | Setujui rumus | Tenant | EX, C, X | U | Direktur/Manajer HRD |
| `GAJI.UBAH_PENEMPATAN` | Usul nominal `penempatan_komponen` | Entitas | EX, C | U | Staf Payroll |
| `GAJI.SETUJUI_PENEMPATAN` | Setujui nominal, termasuk `ASET_POTONGAN_AJUKAN` | Entitas | EX, C, X | U | Direktur/Manajer HRD |
| `GAJI.KOREKSI_HASIL` | Koreksi hasil rumus resmi (G2.5) | Entitas | EX, C | U | Staf Payroll |
| `GAJI.SETUJUI_KOREKSI` | Setujui koreksi hasil | Entitas | EX, C, X | U | Direktur/Manajer HRD |
| `GAJI.SIMULASI_MASSAL` | Simulasi massal (G6.3) | Entitas | BS | U | Direktur/Manajer HRD, Manajer Finance |
| `KPI.SETUJUI_HRD` | Langkah HRD penilaian KPI | Unit | EX, C | – | Direktur/Manajer HRD |
| `KASBON.KELOLA` | Verifikasi; usul jadwal dan pelunasan lewat `KASBON_UBAH_JADWAL` | Entitas | EX | U | Staf Payroll |
| `KASBON.SETUJUI` | Setujui kasbon dan ubah jadwal | Unit/entitas | EX, C, X | U | Manajer Finance |
| `KASBON.KEBIJAKAN` | Susun plafon dan kebijakan | Entitas | EX | U | Direktur/Manajer HRD |
| `KASBON.SETUJUI_KEBIJAKAN` | Setujui kebijakan kasbon | Entitas | EX, C | U | Manajer Finance |
| `KASBON.HAPUS_BUKU` | Setujui hapus buku (dua orang, dua kursi) | Entitas | BS, 2, X | U | Manajer Finance, Direktur Utama |
| `KLAIM.VERIFIKASI` | Verifikasi bukti dan temuan ganda | Entitas | EX, C | U | Staf Payroll |
| `KLAIM.SETUJUI` | Setujui klaim, dinas, dan pertanggungjawaban | Unit | EX, C | U | Kepala Divisi, Kepala Unit/Toko |
| `KLAIM.KEBIJAKAN` | Jenis klaim, plafon, per diem, perlakuan pajak | Entitas | EX | U | Manajer Finance |
| `KLAIM.SETUJUI_KEBIJAKAN` | Setujui kebijakan klaim | Entitas | EX, C | U | Direktur/Manajer HRD |

- **Langkah berfitur (F14.11):** penyetuju hanya pemegang fitur pada kursi aktif, atau `CADANGAN`-nya. Delegasi, eskalasi, dan kursi kosong tidak menghasilkan penyetuju lain. Pemisahan tugas tetap per orang.
- **`CADANGAN` (F15.16):** setiap fitur EX bertanda K atau C wajib punya satu kursi cadangan (kursi dan orang berbeda) yang disetujui di muka. Cadangan aktif hanya selama pemegang utama tidak efektif, atau untuk objek tempat pemegang utama berkonflik. Bila keduanya tidak bisa, objek tertahan. Modul ditolak produksi bila fitur kritisnya tanpa pemegang, tanpa cadangan, atau kurang dari `min_kursi_efektif` (`FITUR_KRITIS_TANPA_CADANGAN`).
- **Kanal:** hanya `WEB` dengan akun dan MFA. Tidak ada kiosk atau `PROXY` untuk fitur di tabel ini, dan karyawan kelas C tidak memegangnya di rilis awal.
- Kursi `KUOTA` berpemangku lebih dari satu tidak boleh memegang EX atau `CADANGAN` **[P]**. PLT yang efektif menangguhkan fitur pemangku definitif; PLH aktif hanya saat definitif tidak efektif **[P]**. `X` tidak diwariskan PLT, dan perannya untuk fitur kritis diisi `CADANGAN`.
- Policy memakai `kursi_aktif_saya()`. Tugas di kursi lain milik orang yang sama tampil sebagai lencana jumlah tanpa isi.
- **Job panjang, ekspor, dan notifikasi dimiliki kursi** (F15.5). Hak diperiksa tiap potongan dan saat commit dengan `clock_timestamp()`, serta saat berkas dibuat, dikirim, dan diunduh. Unduhan diproksi server. Sesi support ditolak untuk data fitur ini, dan penampil audit memakai hak objek asal.
- Fitur `UMUM_KARYAWAN` (tidak bisa dibuat khusus, eksklusif, atau dimatikan bila hak hukum): slip sendiri, "Kenapa gaji saya segini?", KPI sendiri dan keberatannya, ajukan dan lihat kasbon serta klaim sendiri, sanggah.
- Fitur `PERAN` (RBAC F8): baca katalog komponen, kalkulator satu orang (G6.1) tanpa data orang lain, dan rekap kinerja unit sesuai G7.9. Tidak ada peran yang memberi wewenang di tabel ini, termasuk Admin HRD.
- Auditor dan Direksi tetap melihat pengecualian kepatuhan. Eksklusivitas tidak menyembunyikan data dari pemilik data atau dari mereka.
- Widget F18 yang didaftarkan: run menunggu tindakan, potongan melewati batas, kasbon dan klaim menunggu, uang muka lewat batas.

---

## 3. Model data (ringkas)

```
komponen_gaji(+_versi), rumus(+_versi), tabel_rumus(+_versi), penempatan_komponen,
ringkasan_absensi(+_versi), ringkasan_kpi(+_versi) (masa jabatan × periode), ringkasan_kinerja (milik fase 4, dibaca),
kamus_kpi, template_paket_kpi(+_versi), paket_kpi (kursi × periode), target_kpi,
capaian_kpi, penilaian_kpi, keberatan_kpi,
periode_gaji, run_gaji, potongan_run (antrean), hasil_gaji (per orang per komponen), jejak_hitung, rapel,
kebijakan_kasbon(+_versi), kasbon, jadwal_kasbon(+_versi), mutasi_kasbon (append-only), pelunasan_kasbon,
jenis_klaim(+_versi), klaim, bukti_klaim (hash, nomor), perjalanan_dinas, uang_muka_dinas, tarif_per_diem(+_versi),
iuran_eksternal (per karyawan × masa × program, dengan bukti), kelayakan_dtp (per hubungan kerja, dikunci), bupot_pemberi_kerja_lama, kuasa_potongan
```

- **Identitas (audit akhir #2):** setiap objek effective-dated punya tabel induk identitas (`<objek>_id`, tetap lintas versi) dan tabel versi (`versi_id` sebagai PK baris). FK dan kunci kontrak merujuk tabel induk, misalnya `komponen_gaji_id`, `penempatan_komponen_id`, `masa_jabatan_id`. Jejak hitung menyimpan `versi_id` yang dipakai agar hasil bisa direkonstruksi.
- Semua tabel ber-`tenant_id` dengan RLS, dan bitemporal mengikuti F2.5 PRD Fase 0 (`berlaku`, `dicatat_pada`, `dicatat_sampai` default `infinity`, `koreksi_id`; EXCLUDE berpredikat `dicatat_sampai = 'infinity'`). Tanggal berjalan memakai `hari_ini(entitas)`, bukan `current_date`.
- `hasil_gaji` dan `jejak_hitung` dari run yang `DIKUNCI` bersifat append-only.
- **Nominal gaji** (`penempatan_komponen`, `hasil_gaji`, `jejak_hitung`, slip, rapel, hak akhir) adalah data keuangan pribadi (audit akhir #21). Akses tetap tingkat `TERBATAS` (F5.2, tingkat kontrol internal), tetapi nilainya **dienkripsi dan setiap akses baca dicatat seperti `SPESIFIK`**, dengan kunci tujuan `GAJI` per orang (F13.3 PRD Fase 0). Nominal gaji **tidak bisa** dibuka lewat registri `hak_bawaan_atasan`; registri menolak entri yang memuatnya.
  - Karena nominal terenkripsi, penjumlahan dilakukan di worker, bukan di SQL. Total run disimpan sebagai nilai terenkripsi tersendiri dan menjadi acuan kontrol total. Waktu dekripsi termasuk target GN1 dan diuji beban.
- Data kinerja (`ringkasan_kpi`, `ringkasan_kinerja`, capaian, skor) tetap `TERBATAS`: terbuka untuk peran eksplisit atau perluasan terdaftar di registri `hak_bawaan_atasan`. Masking dan log akses baca berlaku (F8.4 PRD Fase 0).
- `ringkasan_kinerja` dimiliki fase 4 (M9.5). Fase 2 hanya membacanya. Tabel persetujuan KPI memakai tabel pengajuan F14.
- **Pemetaan retensi (F13.5, audit akhir #25):**

  | Data | Kelas | Arah |
  |---|---|---|
  | Run, hasil, jejak hitung, slip, rapel, `ringkasan_absensi` yang dipakai run | `PAYROLL_DAN_BUKTI_HAK` (minimum 10 tahun sejak akhir tahun buku; KUP Pasal 28 ayat (11), UU 8/1997) | `HANYA_NAIK` |
  | Kertas kerja PPh, kelayakan DTP, bupot pemberi kerja lama, nilai iuran eksternal dan buktinya | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Katalog komponen, rumus, tabel rumus, dan `penempatan_komponen` yang dipakai run, `kuasa_potongan` | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | `ringkasan_kpi`, capaian, dan penilaian yang dipakai run | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Kasbon, perjanjian, jadwal, mutasi, klaim, bukti klaim, perjalanan dinas, uang muka, tarif per diem | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Pengajuan kasbon atau klaim yang ditolak tanpa pembayaran | `DATA_KARYAWAN_KELUAR` (jadwal tenant; usulan §7) | Sesuai jadwal |
  | KPI yang tidak dipakai menghitung upah | `DATA_KARYAWAN_KELUAR` (jadwal tenant) | Sesuai jadwal |
  | Log audit dan log akses baca dokumen ini | `AUDIT`, **tidak lebih pendek** dari kelas objek yang diaudit | `HANYA_NAIK` |

  Data `PAYROLL_DAN_BUKTI_HAK` **tidak dihapus otomatis** setelah 10 tahun karena tuntutan upah tanpa batas waktu (UU 27/2026 Pasal 152); selama disimpan, `AUDIT`-nya ikut disimpan. Keputusan tenant untuk menghapus dicatat. Penolakan penghapusan sebelum 10 tahun adalah `KEBIJAKAN_PLATFORM`. Keseimbangannya dengan minimisasi PDP menunggu opini hukum.
- Dokumen pajak dan pembukuan disalin berkala ke WORM **di Indonesia** (P13.5 PRD Kepatuhan). Crypto-shredding tidak boleh memusnahkan satu-satunya salinan sebelum 10 tahun, termasuk lewat kunci per orang `GAJI`.
- **Kode aturan untuk registri F10 (audit akhir #23).** Semua kode wajib ada di registri tunggal F10 (kode, pemilik, pemakai, lantai, predikat, `status_verifikasi`, `tingkat_bukti`); CI menolak kode di kode program atau rumus yang tidak terdaftar. Semua `wajib_hukum` di bawah berlantai `PERINGATAN`, `PERLU_CEK`.

  | Kode | Pemilik | Sifat | Dipakai juga oleh |
  |---|---|---|---|
  | `UPAH_POKOK_75`, `UPAH_MINIMUM`, `UPAH_MINIMUM_PENGECUALIAN`, `UPAH_MIKRO_KECIL`, `UPAH_PERCOBAAN` | Kalkulator (G1.6) | `wajib_hukum` | Fase 4, 5 |
  | `POTONGAN_MAKS_50` | Kalkulator (G1.6) | `wajib_hukum` | Fase 4, 6 |
  | `UPAH_DENDA_TERLAMBAT` | Kalkulator (G1.6) | `wajib_hukum` | PRD Kepatuhan (hanya menampilkan) |
  | `LEMBUR_TIDAK_DIBAYAR` | Fase 1 | `wajib_hukum` | Kalkulator (G4.3) |
  | `LEMBUR_PENGALI`, `LEMBUR_GOLONGAN_JABATAN`, `LEMBUR_TOTAL_GABUNGAN` | Fase 1 (H10) | `wajib_hukum` | Kalkulator (G1.5) |
  | `LEMBUR_DASAR_173`, `LEMBUR_UPAH_SEBULAN_HARIAN`, `LEMBUR_LANTAI_75` | Kalkulator (G1.5) | `wajib_hukum` (`LEMBUR_LANTAI_75` Tafsir) | – |
  | `THR_BESARAN`, `THR_HARIAN_RATA`, `THR_HAK_BERHENTI` | Kalkulator (G1.7) | `wajib_hukum` | PRD Kepatuhan |
  | `PKWT_KOMPENSASI`, `PHK_UP`, `PHK_UPMK`, `PHK_UPH`, `PHK_PENGALI`, `PHK_UANG_PISAH`, `PHK_BANTUAN_KELUARGA`, `PKWT_GANTI_RUGI_SISA` | Kalkulator (G1.2, G4.8) | `wajib_hukum` | Fase 5 |
  | `PPH21_TER`, `PPH21_PASAL_17`, `PTKP`, `BIAYA_JABATAN`, `DTP_2026_KELAYAKAN`, `BRUTO_IURAN_PEMBERI_KERJA` | Kalkulator (G1.8–G1.10) | `wajib_hukum` (rumus resmi, F10.7) | PRD Kepatuhan |
  | `KASBON_TANPA_BUNGA`, `KLAIM_BUKTI_GANDA`, `KLAIM_PERLAKUAN_PAJAK`, `UANG_MUKA_LEWAT_BATAS` | Kalkulator (G8, G9) | `KEBIJAKAN_PLATFORM` (isi perlakuan pajak `PERLU_CEK`) | PRD Kepatuhan |
  | `PERUSAHAAN.KASBON_*`, `PERUSAHAAN.KLAIM_*`, `PERUSAHAAN.PER_DIEM_*` | Tenant (F10.8) | Kebijakan perusahaan | PRD Kepatuhan |
  | `BPJS_TK_TARIF`, `BPJS_JP_BATAS`, `BPJS_KES_TARIF` | Kalkulator (G1.2); `BPJS_JP_BATAS` tenggatnya PRD Kepatuhan | `wajib_hukum` | PRD Kepatuhan |

---

## 4. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| GN1 | Kinerja | 50.000 karyawan dihitung dalam ≤10 menit di worker persisten dengan antrean (G4.9), dengan progres terlihat |
| GN2 | Ketepatan | Uji emas **UE-01 sampai UE-23** (masukan dan hasil di [riset 07 §2](../riset/07-pajak-bpjs-pdp.md), dari Lampiran PMK 168/2023 dan PMK 105/2025), ditambah contoh BPJS, lembur (G1.5), dan THR (G1.7). Wajib lulus 100% di CI. **Dua contoh resmi salah hitung dan tidak dipakai mentah:** (1) PMK 168/2023 contoh I.6 (Tuan I) menulis Rp10.545.000, sedangkan 19% × Rp55.000.000 = Rp10.450.000; contoh ini tidak menjadi uji emas. (2) PMK 105/2025 contoh 3 menulis total Rp1.822.500, sedangkan jumlahnya Rp1.812.500; UE-22 memakai Rp1.812.500. Tabel TER dimasukkan dua orang terpisah dan dibandingkan sebelum uji emas dijalankan |
| GN3 | Determinisme | Hitung ulang dengan input dan versi yang sama menghasilkan angka identik sampai rupiah terakhir |
| GN4 | Idempotensi | Menjalankan "Hitung" dua kali tidak menggandakan hasil. Setuju dan kunci memakai `idempotency_key` |
| GN5 | Keamanan rumus | Interpreter tidak bisa mengakses apa pun di luar variabel yang disediakan. Rumus dibatasi panjang dan kedalamannya |
| GN6 | Lokasi data | Mengikuti N12 fase 0 (Supabase Singapura + salinan pajak WORM di Indonesia). Go-live produksi tertutup sampai ada opini hukum (KUP Pasal 28 ayat (11), PP 33/2026) |
| GN7 | Privasi | Gerbang DPIA G4.10 aktif. Uji CI gagal bila nominal gaji tersimpan sebagai teks polos, atau dibaca tanpa baris log akses |

---

## 5. Kriteria penerimaan

1. Karyawan dengan 20 hari hadir, 95 menit terlambat, dan 6 jam lembur hari kerja (sudah disetujui) mendapat tunjangan transport, potongan terlambat, dan upah lembur yang tepat sesuai rumus, tanpa HRD mengetik angka absensi.
2. Skor KPI 92 berstatus `FINAL` menghasilkan insentif sesuai tabel. Skor yang belum `FINAL` tidak dibaca, dan karyawan itu muncul di daftar "data belum final".
3. Rumus yang saling bergantung melingkar ditolak saat disimpan, dengan pesan yang menyebut komponen-komponennya.
4. Mencoba mengubah rumus PPh 21 atau BPJS ditolak. Koreksi hasil PPh 21 satu karyawan berhasil dengan alasan, dan tercatat.
5. Koreksi absensi bulan lalu setelah run dikunci menghasilkan komponen rapel di bulan berjalan sebesar selisihnya, sedangkan run bulan lalu tetap utuh.
6. Penghitung run tidak bisa menyetujui run yang sama.
7. Semua uji emas UE-01 sampai UE-23 lulus. Suite tidak memuat PMK 168/2023 contoh I.6, dan UE-22 memakai Rp1.812.500.
8. Hasil simulator untuk satu karyawan sama persis dengan hasil run sungguhan dengan input yang sama.
9. "Kenapa gaji saya segini?" menampilkan setiap komponen beserta inputnya, dan bisa dibuka di kiosk.
10. Run 50.000 karyawan selesai ≤10 menit di lingkungan uji beban.
11. Paket KPI dengan total bobot ≠100% ditolak. Skor akhir sama dengan Σ (bobot × skor per KPI), dengan skor per KPI dibatasi skor maksimal.
12. Reshuffle di tengah kuartal: target tetap di kursi, kedua pemangku dinilai proporsional terhadap masa jabatannya, dan masing-masing mendapat `ringkasan_kpi` sendiri.
13. Atasan mengisi capaian karyawan tanpa akun lewat proxy, tetapi tidak bisa menyetujui isiannya sendiri. Karyawan bisa melihat skor `FINAL`-nya di kiosk.
14. Skor yang dikoreksi setelah `FINAL` dan setelah gaji dikunci menghasilkan rapel insentif di periode gaji berikutnya.
15. Komponen yang membaca nilai kinerja tanpa menyebut sumber `kpi.*` atau `kinerja.*` ditolak saat disimpan. Komponen bersumber `kinerja.nilai_akhir` hanya membaca `ringkasan_kinerja` berstatus `FINAL`.
16. `ringkasan_absensi` dengan sakit dibayar 2 hari dan tidak dibayar 1 hari menyediakan `absensi.sakit_dibayar_hari = 2` dan `absensi.sakit_tidak_dibayar_hari = 1`, serta lembur hari istirahat mingguan di `absensi.lembur_jam_hari_istirahat[n]` terpisah dari `absensi.lembur_jam_libur_nasional[n]`.
17. Atasan tanpa entri `KPI.TIM` di registri `hak_bawaan_atasan` tidak bisa membuka KPI bawahan. Dengan entri itu, atasan melihat skor KPI bawahan tetapi tidak melihat nominal insentif atau gaji.
18. Pokok + tunjangan tetap Rp5.190.000 tanpa tunjangan tidak tetap (upah sejam Rp30.000): 3 jam lembur hari kerja = Rp165.000. Sepuluh jam di hari libur = Rp690.000 (pola 5 hari) dan Rp750.000 (pola 6 hari). Delapan jam di libur resmi pada hari kerja terpendek (pola 6 hari) = Rp630.000.
19. Mencentang `masuk_dasar_lembur` pada komponen tidak tetap ditolak. Pokok + tunjangan tetap Rp5.190.000 dengan tunjangan tidak tetap Rp3.000.000 memakai dasar lembur Rp6.142.500, dengan badge `PERLU_CEK`.
20. Pekerja harian Rp200.000/hari memakai upah sebulan Rp5.000.000 (pola 6 hari) atau Rp4.200.000 (pola 5 hari) untuk dasar lembur.
21. Lembur 14 jam di hari kerja dan 6 jam di hari istirahat dalam seminggu menampilkan 14 dan 20 jam dengan peringatan `BERTENTANGAN`, dan semua jam dibayar. Jam ke-13 pola 5 hari muncul sebagai temuan tinjau dan menahan persetujuan sampai ada alasan.
22. Pokok Rp3.000.000 dan tunjangan tetap Rp1.500.000 menghasilkan `UPAH_POKOK_75`. Upah percobaan 70% upah jabatan, atau di bawah upah minimum, menghasilkan `UPAH_PERCOBAAN`. Tanpa tunjangan tetap, pokok di bawah upah minimum menghasilkan `UPAH_MINIMUM` walau pokok + tunjangan tidak tetap melampauinya.
23. Pengecualian upah minimum tanpa unggahan keputusan gubernur tidak menutup temuan. Entitas mikro/kecil dinilai dengan 50% upah minimum dan wajib unggah kesepakatan.
24. Potongan utang dan denda 55% dari upah pembayaran itu menghasilkan `POTONGAN_MAKS_50`. Mencabut kuasa potongan pihak ketiga menghentikan potongan di run yang belum `DIKUNCI`.
25. THR harian lepas masa kerja 5 bulan dengan rata-rata Rp3.000.000 menampilkan Rp3.000.000 dan Rp1.250.000 (× 5/12) dengan badge `PERLU_CEK`, dan run tidak bisa disetujui sebelum HRD memilih salah satu dengan alasan. PKWTT yang di-PHK pada H-20 mendapat THR. PKWT yang berakhir sebelum hari raya tidak.
26. Iuran JKK, JKM, dan BPJS Kesehatan pemberi kerja menambah bruto; JHT dan JP pemberi kerja tidak. JHT dan JP pekerja mengurangi neto hanya di masa terakhir.
27. Uang saku magang (bukan pegawai tetap) dihitung Pasal 17 atas bruto utuh tanpa PTKP dan TER, masuk BP21. Mengubah status PTKP-nya tidak mengubah hasil. Iuran JKK dan JKM terhitung, JHT hanya bila dipilih.
28. Pegawai dengan penghasilan tetap dan teratur Rp8 juta di Januari 2026 tetap layak DTP setelah naik menjadi Rp12 juta. DTP tampil sebagai baris tunai terpisah, juga pada gross-up. Kelebihan DTP tidak menjadi pengembalian.
29. UE-04 dan UE-06 menghasilkan angka berbeda karena jenis akhirnya. UE-05a dan UE-05b lulus tanpa dan dengan bupot pemberi kerja lama.
30. Lebih potong di masa terakhir membentuk kewajiban `PPH21_LEBIH_POTONG_KEMBALI`. Untuk DTP kewajiban itu tidak terbentuk.
31. Pensiun dengan masa kerja 10 tahun menghasilkan UP 9 × 2 dan UPMK 4 × 1 bulan upah. Mangkir menghasilkan UP 0, UPMK 0, UPH, dan uang pisah. `EFISIENSI` untuk tanggal berakhir sejak 28 Oktober 2026 tidak menghasilkan angka otomatis dan menjadi temuan tinjau. PHK yang berjalan pada 28 Oktober 2026 tampil di daftar tinjauan tanpa angka.
32. Ganti rugi sisa PKWT dan kompensasi PKWT tampil sebagai dua komponen terpisah.
33. Karyawan yang diskors atau dirumahkan tetap dibayar penuh. Bantuan keluarga pekerja yang ditahan mengikuti tanggungan dan berhenti setelah 6 bulan.
34. Karyawan `WNA_TIDAK_BISA_JP_JKP` atau `LEWAT_BATAS_DAFTAR_JP` tidak mendapat iuran JP. Upah Rp15.000.000 pada April 2026 menghitung JP dari Rp11.086.300 dengan badge `PERLU_CEK`.
35. Mematikan satu konsumen di tengah run 50.000 karyawan tidak menggandakan atau menghilangkan hasil. Run dengan potongan gagal tidak bisa `DIHITUNG`.
36. Menghapus data kelas `PAYROLL_DAN_BUKTI_HAK` sebelum 10 tahun ditolak. Setelah 10 tahun tidak ada penghapusan tanpa keputusan tenant yang tercatat.
37. Periode dengan 3 hari sakit berupah 100%, 10 hari 75%, dan 2 hari tidak dibayar menyediakan `sakit_dibayar_hari = 3`, `cuti_dibayar_sebagian[SAKIT]` = 10 hari pada 75%, `sakit_tidak_dibayar_hari = 2`, dan `sakit_hari = 15`.
38. Koreksi bitemporal `masa_jabatan` menghasilkan `versi_id` baru dengan `masa_jabatan_id` yang sama, dan `ringkasan_kpi` serta run lama tetap terhubung.
39. Upah Rp10.000.000 dengan JKK 0,24% (Rp24.000), JKM 0,30% (Rp30.000), dan BPJS Kesehatan 4% (Rp400.000) menghasilkan bruto PPh Rp10.454.000, sama antara modul BPJS On, Off, dan `DIKELOLA_LAIN` dengan nilai eksternal yang sama. JHT dan JP pemberi kerja tidak menambah bruto.
40. Karyawan `DIKELOLA_LAIN` tanpa nilai eksternal menahan run `DISETUJUI`. Nilai nol tanpa bukti ditolak. Dengan modul Off, berkas BPJS tidak dibuat, tetapi bruto tetap memuat iuran.
41. Lembur 10 jam disetujui dengan 8 jam berupah dan 2 jam tanpa pengali yang diputuskan tidak dibayar menghasilkan satu pengecualian `LEMBUR_TIDAK_DIBAYAR` sebesar 2 jam. Jam aktual 12 jam dari Fase 1 menambah 2 jam selisih dalam pengecualian Fase 1 (total 4 jam), tanpa dihitung ganda. Slip menampilkan 12 jam aktual.
42. Gaji Rp4.400.000 dengan 22 hari kerja (Rp200.000/hari), `izin_dibayar_hari` 1, `izin_tidak_dibayar_hari` 1, `dirumahkan_hari` 5, dan `skorsing_hari` 2 menghasilkan `izin_hari` = 2 dan upah Rp4.200.000. Ringkasan `versi_kontrak` 1 ditolak untuk run baru.
43. `hubungan_kerja` tidak memuat kolom nominal. Menerapkan template membuat usulan, dan nominal baru berlaku setelah `penempatan_komponen` disetujui. Mengubah template tidak mengubah nominal karyawan yang sudah ada.
44. Mengaktifkan run gaji produksi tanpa entri `register_dpia` tertutup ditolak, dan tenant tidak bisa melonggarkannya.
45. Penghitung run yang juga penerima delegasi F14 tidak bisa menyetujui run itu. Persetujuan massal tidak tersedia untuk run.
46. Nominal gaji di basis data tidak terbaca tanpa kunci. Setiap pembukaan slip orang lain membuat log akses baca. Mendaftarkan nominal gaji di `hak_bawaan_atasan` ditolak, sedangkan `KPI.TIM` tetap bisa.
47. Kode aturan yang dipakai rumus tetapi tidak ada di registri F10 menggagalkan CI. `POTONGAN_UPAH_MAKS` tidak dikenal.
48. Upah Rp5.000.000 terlambat 10 hari menampilkan `UPAH_DENDA_TERLAMBAT` 5 × 5% + 2 × 1% = 27% = Rp1.350.000. Terlambat 33 hari dibatasi 50% = Rp2.500.000 sebelum bunga. Keduanya berlabel `PERLU_CEK` dan tidak menjadi komponen slip.
49. Upah percobaan Rp5.900.000 terhadap `upah_jabatan_acuan` Rp8.000.000 (73,75%) memicu `UPAH_PERCOBAAN`, dan Rp6.000.000 (75%) tidak, selama ≥ upah minimum. Nilai acuan yang sama dipakai penawaran Fase 4.
50. Menghapus log audit run yang masih disimpan ditolak, walau nilai default kelas `AUDIT` sudah lewat.
51. Kasbon Rp6.000.000 dengan 6 cicilan menghasilkan 6 × Rp1.000.000 = Rp6.000.000. Tidak ada layar atau API yang bisa menambah bunga, biaya, atau denda.
52. Pokok Rp5.000.000 dengan 3 cicilan menghasilkan Rp1.666.667, Rp1.666.667, dan Rp1.666.666; jumlahnya tepat Rp5.000.000.
53. Upah pembayaran Rp4.000.000 (batas Rp2.000.000) dengan denda Rp500.000, utang lain Rp800.000, dan cicilan kasbon Rp1.000.000 (total Rp2.300.000) memunculkan `POTONGAN_MAKS_50`. Usulannya cicilan Rp700.000 dan Rp300.000 pindah ke akhir jadwal. Tanpa pilihan HRD, run tidak bisa disetujui.
54. Saldo kasbon Rp6.000.000 setelah 2 cicilan Rp1.000.000 dan pelunasan sebagian Rp1.500.000 = Rp2.500.000. Mutasi yang membuat saldo negatif ditolak. Mengubah mutasi lama ditolak.
55. Karyawan keluar dengan sisa kasbon Rp2.500.000 dan upah terakhir Rp3.000.000: potongan dari upah paling banyak Rp1.500.000. Sisa Rp1.000.000 tidak dipotong dari hak akhir tanpa kesepakatan tertulis, dan hak akhir tetap dibayar walau clearance belum selesai.
56. Pencairan kasbon tanpa perjanjian final ditolak. Pencairan `RETURNED` membuat mutasi `BALIK` dan cicilan periode berikutnya tidak terbentuk.
57. Pengaju, penerima, atau pengisi proxy yang juga pemegang `KASBON.SETUJUI` ditolak, termasuk lewat kursi lain yang dirangkap. Kasbon dan klaim karyawan kelas C bisa diajukan di kiosk dan lewat proxy.
58. Klaim dengan berkas berhash sama, atau nomor + penerbit + tanggal + nominal sama, dengan klaim 8 bulan lalu tertahan di verifikasi. Pengaju tidak melihat identitas pemilik klaim lama.
59. Klaim dengan plafon tahunan Rp5.000.000 yang terpakai Rp4.200.000 dan diajukan Rp1.200.000 tampil melampaui Rp400.000. Menyetujui sebagian menghasilkan Rp800.000.
60. Uang muka dinas Rp3.000.000 dengan realisasi Rp2.600.000 menghasilkan pengembalian Rp400.000. Realisasi Rp3.450.000 menghasilkan pembayaran Rp450.000.
61. Per diem Rp350.000 untuk 10–12 Maret menghasilkan 3 hari = Rp1.050.000. Mengubah tarif grade tidak mengubah perjalanan yang sudah disetujui.
62. Klaim yang menambah bruto Rp1.000.000 dan dibayar lewat `BATCH` tetap menambah bruto run Rp1.000.000, tetapi tidak menambah neto yang dibayar run. Klaim yang sama tidak bisa dibayar dua kali.
63. Mengaktifkan jenis klaim tanpa `perlakuan_pajak` ditolak. Komponen `PENGGANTIAN` tidak mengubah dasar lembur, THR, BPJS, `UPAH_POKOK_75`, atau `POTONGAN_MAKS_50`.
64. Penyetuju klaim tidak bisa melihat diagnosis. Nominal kasbon tidak bisa didaftarkan di `hak_bawaan_atasan`.
65. Setelah Reshuffle kursi pemegang `GAJI.SETUJUI_RUN`, pengganti langsung bisa menyetujui dan pemangku lama langsung ditolak lewat UI, RPC langsung, dan RLS tanpa login ulang.
66. Memberikan `GAJI.KUNCI_RUN` entitas yang sama ke kursi kedua, atau cakupan induk dan anak yang bertumpuk, ditolak database. Kursi `KUOTA` berpemangku dua ditolak memegangnya.
67. Admin HRD, peran kustom, dan Super Admin yang tidak memangku kursi ditolak menjalankan fitur G10. Orang yang memangku kursi hitung dan kursi setujui tidak bisa menyetujui run yang ia hitung.
68. Pemegang `GAJI.SETUJUI_RUN` tidak efektif (kursi kosong, cuti, skorsing, atau akun nonaktif): kursi `CADANGAN`-nya aktif segera, tercatat, tampil di Pusat Kepatuhan, dan bisa menyetujui run yang tidak ia hitung, sehingga gajian tidak macet. Saat pemegang utama efektif lagi, cadangan langsung ditolak. Payroll tanpa cadangan untuk fitur kritis ditolak go-live.
69. Fitur `UMUM_KARYAWAN` di G10 tidak bisa dijadikan `KHUSUS_JABATAN`. Modul `KASBON` Off mematikan fitur kursinya, tetapi karyawan tetap melihat buku mutasi lamanya dan cicilan yang sudah disepakati tetap tampil di slip.
70. Memalsukan kursi aktif dari klien saat memanggil RPC `GAJI.*` ditolak. Mengubah fitur kursi sendiri ditolak.
71. Delegasi, eskalasi SLA, atau lompat kursi pada `PAYROLL_SETUJU_RUN` tidak pernah menghasilkan penyetuju selain pemegang `GAJI.SETUJUI_RUN` atau cadangannya. Delegasi bebas ditolak.
72. Penyetuju utama yang menghitung run berkonflik: cadangan aktif untuk run itu saja, dan run lain tetap milik utama. Tenant dengan kurang dari tiga orang efektif tidak bisa go-live `PAYROLL` (F1.5). Bila sesudah go-live orang efektif tinggal dua dan langkah tidak punya penyetuju sah, run tertahan; layar menyebut jalan keluar F1.5 (orang ketiga atau pemulihan), tanpa melonggarkan syarat.
73. Copot pemegang `GAJI.HITUNG_RUN` di tengah run 50.000 karyawan menghentikan run pada potongan berikutnya, tidak ada hasil ter-commit setelahnya, dan run tetap `DRAF`.
74. Kasbon Rp6.000.000 dengan 2 cicilan Rp1.000.000 lalu pencairannya `RETURNED`: `BALIK` = Rp4.000.000, saldo Rp0, dan utang pengembalian Rp2.000.000 muncul di run berikutnya tanpa menambah bruto. Cicilan ketiga tidak terbentuk.
75. Hapus buku saldo Rp2.500.000 karyawan aktif menambah bruto run berikutnya Rp2.500.000 dengan badge `PERLU_CEK`, dan neto hanya berubah karena pajaknya. Satu orang tidak bisa menjadi kedua penyetujunya.
76. Per diem Rp350.000 untuk 10–12 Maret dengan bukti dua tanggal membayar Rp700.000; hari ketiga menunggu bukti atau alasan verifikator.
77. Pemegang `GAJI.*` tanpa MFA, lewat kiosk, lewat `PROXY`, atau dalam sesi support ditolak. Unduhan ekspor simulasi setelah Copot ditolak walau tautannya dibuat sebelumnya.
78. Setiap kode di G10 dan G4.4 sama dengan F7.10, F14.10, dan F14.11; kode lain menggagalkan CI. Penyetuju klaim, kasbon, dan kebijakan yang berkonflik digantikan cadangan untuk objek itu saja.

---

## 6. Ketergantungan dan urutan

| Ketergantungan | Status | Dampak |
|---|---|---|
| Fondasi (PRD Fase 0) | Draf v0.9 | Wajib selesai lebih dulu, termasuk F14 mesin persetujuan, tingkat data F5.2, kunci tujuan `GAJI`, `register_dpia` (F13.6), `upah_jabatan_acuan`, registri kode aturan F10, dan registri `hak_bawaan_atasan` |
| Attendance dan cuti ([PRD Fase 1](PRD-FASE-1-HRIS-INTI.md)) | Draf v0.7 | Menerbitkan `ringkasan_absensi` sesuai kontrak G3.2 `versi_kontrak` 2 dengan nama variabel final (H12.2), dan `LEMBUR_TIDAK_DIBAYAR` |
| KPI dasar | **Dimajukan ke fase 2** (G7) | Dibangun bersama kalkulator. Sumber cadangan G3.7 tetap ada untuk tenant yang menonaktifkan modul `KPI` |
| Penilaian kinerja lanjutan (kalibrasi, 360°, OKR berjenjang; [PRD Fase 4](PRD-FASE-4-HRMS.md)) | Draf | Memakai data G7 dan menerbitkan `ringkasan_kinerja` (G3.8) |
| 9-box dan suksesi ([PRD Fase 5](PRD-FASE-5-HCM.md)) | Draf | Memakai `ringkasan_kinerja` fase 4, tidak dibaca kalkulator |
| EWA ([PRD Fase 6](PRD-FASE-6-LANJUTAN.md), modul `EWA`) | Draf | Membaca `absensi_harian` final harian lewat RPC khusus (pengecualian G3.1) |
| Pencocokan naskah UU 27/2026 dengan PDF resmi BPK (F10.4) | Dibaca dari salinan cermin, belum dicocokkan | Rumus lembur, upah, THR, kompensasi, dan PHK tetap `PERLU_CEK`. PP pelaksana (paling lambat 28 Oktober 2027) bisa mengubah nilai |
| Lampiran PP 58/2023 (isi TER), lapisan 30% dan 35%, surat batas JP 2026 | Belum dicocokkan | Nilai tetap `PERLU_CEK` |

---

## 7. Pertanyaan terbuka

1. ~~KPI dipercepat?~~ **DIPUTUSKAN (28 November 2026): KPI dasar dimajukan ke fase 2** (G7).
2. Metode prorata default: hari kalender atau hari kerja?
3. Ambang sorotan selisih gaji (usulan 20%) dan ambang persetujuan tambahan berdasarkan nilai run.
4. Opini hukum: retensi payroll terhadap minimisasi PDP (§3), dan perlakuan PPh atas hak akhir (G4.8).
5. Menunggu keputusan pemilik (tidak diputuskan di sini): paket Supabase, penyedia KMS/WORM.
6. **Usulan yang belum diputuskan (audit akhir #27):** THR pekerja harian dengan masa kerja <12 bulan memakai rata-rata tanpa dikalikan (bulan/12).
7. Hari ke-1 pada `UPAH_DENDA_TERLAMBAT`: usulan hari setelah tanggal bayar (G1.6).
8. **Usulan G8–G10 yang belum diputuskan:** nilai plafon dan tenor kasbon, batas hari pertanggungjawaban, hitungan hari per diem inklusif, retensi pengajuan ditolak, isi paket contoh, serta default **[P]** dari audit fitur jabatan (delegasi bebas ditolak, cadangan aktif segera, kelas C tanpa fitur khusus, `KUOTA` tanpa EX, PLT/PLH).
9. **Opini hukum:** pemotongan sisa kasbon dari hak akhir (G8.8), perlakuan pajak kasbon (G8.10), dan pajak/natura klaim (G9.7).

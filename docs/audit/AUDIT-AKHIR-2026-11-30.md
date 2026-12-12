# Audit akhir PRD — 30 November 2026

33 temuan (4 kritis, 11 tinggi, 12 sedang, 6 rendah) atas PRD v0.3/v0.4, beserta penyelesaian yang **wajib** diikuti. Bila bertentangan dengan dokumen keputusan sebelumnya, dokumen ini yang dipakai. Rujukan: "audit akhir #n". F0 = fase 0, F1 = fase 1, K2 = kalkulator, P2 = kepatuhan, F3–F6.

**Hasil pemeriksaan:** nilai hukum yang diperiksa cocok dengan riset 06–09 kecuali #21, #24, #26; angka kriteria penerimaan yang dihitung ulang benar; DDL `masa_jabatan` diuji di PGlite satu koneksi (bukan Supabase). Tidak diperiksa: naskah hukum asli, konkurensi, WORM/KMS, kinerja.

## Kritis
| # | Masalah | Penyelesaian | Berkas |
|---|---|---|---|
| 1 | Memusnahkan kunci per orang saat menghapus templat biometrik ikut merusak audit dan kinerja | Kunci per **orang × tujuan** (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`). Biometrik hanya memusnahkan kunci `BIOMETRIK`. Pagar dokumen 10 tahun berlaku juga untuk kunci per orang | F0, F1, P2, F4 |
| 2 | `masa_jabatan` tidak punya identitas stabil lintas versi | `versi_id` = PK baris; `masa_jabatan_id` tetap lintas versi. FK dan kunci kontrak memakai `masa_jabatan_id`. Pola sama di semua tabel effective-dated (`<objek>_id` + `versi_id`). Catatan: FK ke id logis tidak bisa langsung ke tabel versi; pakai tabel induk identitas (`masa_jabatan` induk, `masa_jabatan_versi`) | F0, K2, F4, F5 |
| 3 | Dua pemangku definitif lolos: campur `KUOTA`/`POSISI`, `dicatat_sampai` tanggal masa depan, nilai enum salah | Enum/CHECK untuk `jenis` dan `model`; trigger INSERT mengisi waktu dari server dan memaksa `dicatat_sampai = 'infinity'`; UPDATE hanya `infinity` → waktu server; baris definitif `POSISI` dan `KUOTA` tidak boleh hidup bersama di kursi yang sama; ganti model = tutup lalu sisip semua baris aktif dalam satu transaksi. Ketiga jalan menjadi AC | F0 |
| 4 | Modul BPJS Off/`DIKELOLA_LAIN` membuat bruto PPh kurang | Iuran pemberi kerja yang menambah bruto **selalu** dihitung untuk PPh, atau nilai eksternal wajib diimpor sebelum run bisa `DISETUJUI`. Modul Off hanya meniadakan berkas. AC baru | F0, K2, P2 |

## Tinggi
| # | Penyelesaian | Berkas |
|---|---|---|
| 5 | Setiap `DIKELOLA_LAIN` wajib pihak pengelola, nomor, dan bukti; selalu masuk `pengecualian_kepatuhan` dan dihitung di P10 | F0, P2 |
| 6 | Perubahan atribut yang mengubah predikat `wajib_hukum` (skala usaha, jenis badan, risiko K3, `pekerjaan_berbahaya`, `fungsi_sdm`, dll.) = maker-checker, bukti, hanya maju, tampil di Pusat Kepatuhan, notifikasi kontak kepatuhan | F0, F4 |
| 7 | Hapus status manual `TIDAK_WAJIB` pada `LOWONGAN_LAPOR`; pakai predikat P11.2 atau pengecualian | F4 |
| 8 | Aturan `LEMBUR_TIDAK_DIBAYAR` (`wajib_hukum`): setiap selisih aktual − dibayar dan setiap penandaan "bukan lembur" menjadi pengecualian. Jam aktual selalu disimpan | F1, K2 |
| 9 | Kontrak G3.2/H12.2 ditambah `izin_dibayar_hari[jenis]`, `izin_tidak_dibayar_hari[jenis]`, `dirumahkan_hari`, `skorsing_hari`; `izin_hari` menjadi total. Naikkan `versi_kontrak` | F1, K2 |
| 10 | Nominal gaji hanya di `penempatan_komponen` (fase 2). `hubungan_kerja` menyimpan `template_id` dan jejak, tanpa nominal. Template membawa **usulan** komponen | F0, K2, F4 |
| 11 | Satu aturan F0: fitur berisiko tinggi tanpa entri DPIA tertutup (termasuk F10.7). Berlaku juga payroll. Ubah F4, F5; tambah gerbang di K2, P2 | semua |
| 12 | Fungsi berargumen baris dilarang di RLS: `fitur_aktif_saya(kanal)`, `hari_ini_entitas_saya()` bentuk himpunan; versi berargumen hanya di RPC | F0 |
| 13 | Pemeriksaan wajib akun sama di semua RPC F4.1, pindah kursi, dan saat `wajib_akun` dinyalakan (menolak sampai semua pemangku punya akun, atau masa tenggang berjejak). AC2 diperluas | F0 |
| 14 | Penolakan keras pada aturan `PERLU_CEK` diubah menjadi `PERINGATAN` beralasan, kecuali validasi format/skema, keamanan, atau `KEBIJAKAN_PLATFORM` yang disebut eksplisit | F0, F1, P2, F3 |
| 15 | Maker-checker payroll, penyaluran, bank, dan PJAP dideklarasikan sebagai jenis pengajuan F14; syarat `approval_khusus` satu: bukan maker, bukan pengaju, bukan pemilik rekening. Hapus `persetujuan_permintaan` | P2, F3, F4, F6, K2 |

## Sedang
| # | Penyelesaian | Berkas |
|---|---|---|
| 16 | Tambah `unique (tenant_id, id)` dan FK gabungan di DDL | F0 |
| 17 | EXCLUDE kedua untuk `PLT`/`PLH` per kursi | F0 |
| 18 | Satu variabel waktu server untuk menutup dan menyisip | F0 |
| 19 | `segel_audit` memakai `tx xid8` + `epoch_kluster`; baris hasil restore disegel dalam rantai `RESTORE`; interval segel maksimum ditetapkan (usulan 60 detik) | F0 |
| 20 | `dry_run` = subtransaksi plpgsql yang dibatalkan lewat exception sambil mengembalikan payload; AC28 memeriksa kunci dan outbox | F0 |
| 21 | F5.2: "tingkat kontrol internal", bukan klasifikasi UU PDP. `SPESIFIK` memuat data spesifik UU PDP dan data yang disamakan. Nominal gaji dan rekening diperlakukan sebagai data keuangan pribadi: tetap bertingkat `TERBATAS` untuk akses, tetapi dienkripsi dan log akses baca seperti `SPESIFIK`, dan tidak bisa dibuka lewat registri atasan | F0, K2, F5 |
| 22 | Satu `register_dpia` dan `daftar_subprosesor` (F13.6); hapus `dpia_entitas`, `dpia_hcm` | F1, F5 |
| 23 | Registri kode aturan tunggal di F10 (kode, pemilik, pemakai, lantai, predikat, `status_verifikasi`, `tingkat_bukti`), dicek CI. Semua kode di PRD lain wajib ada di sana. Satukan `POTONGAN_UPAH_MAKS` → `POTONGAN_MAKS_50`; `UPAH_DENDA_TERLAMBAT` = `wajib_hukum` milik K2, P2 hanya menampilkan. Kode yang hilang ditambah: masa percobaan PKWT, magang 6 bulan, alih daya, TKA `PKWTT`, dll. `MASA_TUNGGU_REKENING_MIN` usulan 3 hari kerja (keputusan pemilik) | F0 memimpin, semua |
| 24 | `geser_libur`: tambah `HITUNG_HARI_KERJA`, `TANPA_TANGGAL`; pecah `WLKP_LAPOR` (Desember) dan `WLKP_PERISTIWA` (30 hari) | P2, F1 |
| 25 | Tabel pemetaan kelas retensi di §4 tiap PRD; `AUDIT` tidak lebih pendek dari objek yang diaudit | semua |
| 26 | Ganti "dipastikan" dan beri `tingkat_bukti` per nilai; peran `postgres` "terbukti di simulasi, belum di Supabase asli" | F0 |
| 27 | Kembalikan menjadi **usulan** di §9 dan indeks: urutan fase 6, tahap awal WhatsApp hanya notifikasi, THR harian <12 bulan, `KUASA_SEKALI_BAYAR` default | F6, K2, P2 |

## Rendah
| # | Penyelesaian | Berkas |
|---|---|---|
| 28 | Indeks README diperbarui | redaksi |
| 29 | Tutup §9 butir 10 F1 (tahapan `SAKIT` ada di G3.2) | F1 |
| 30 | `(select tenant_saya())` di P2; status PRD di F5 | P2, F5 |
| 31 | Modul `EWA` ditandai terkunci di F7.2 | F0 |
| 32 | Satu `kalender_hari_libur` global milik fase 1; `upah_jabatan_acuan` di grade/kursi, dipakai penawaran dan payroll | F0, F1, K2, P2, F4 |
| 33 | Angka denda THR/upah contoh + `PERLU_CEK`; interval segel maksimum; langkah persetujuan wali di H1.2 | P2, F0, F1 |

## Tambahan redaksi
- **#34:** jenis cuti bertingkat `SPESIFIK` (haid, keguguran, melahirkan, sakit) tidak tampil ke atasan di kalender tim (H5.11); atasan hanya melihat "tidak hadir". Penyetuju melihat jenis hanya bila perlu memutuskan. (F1)

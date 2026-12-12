# Audit PRD Fase 0 — 28 November 2026

**Objek:** `docs/prd/PRD-FASE-0-FONDASI.md` v0.1 dan `docs/riset/00-RISET-UTAMA.md` bagian 10 dan 10a.
**Metode:** dua pemeriksaan independen.
1. **Cek fakta hukum:** 18 klaim dicek ke sumber primer bila tersedia (peraturan.go.id, JDIH Kemnaker, BPK, MK).
2. **Audit desain dan teknis:** kontradiksi antarbagian, celah terhadap keputusan pemilik, lingkup, dan kebenaran teknis Postgres/Supabase.

**Hasil:** PRD v0.1 dinyatakan **REVISI**. Semua temuan di bawah sudah ditindaklanjuti di PRD v0.2, kecuali yang ditandai **TERBUKA**.

> **Koreksi 30 November 2026 (riset 06–08).** Dokumen ini dipertahankan sebagai riwayat. Yang berubah:
> - Naskah UU 27/2026 sudah terbaca (riset 06 §0). H2, H7, H8, H9, H18 kini bernilai dari naskah.
> - **H15 terbalik:** mangkir dikualifikasikan mengundurkan diri (Ps 243).
> - H8: batas 3 jam tidak berlaku untuk PKL; dasarnya Ps 108.
> - H4: kompensasi PKWT bagi TKA kembali `BERTENTANGAN`.
> - H10: PP 34/2021 Pasal 8. H20: didukung sumber sekunder; UU 1/2026 perlu dicek.
> - C1 dan bagian pajak C4 terjawab; dasar internship (C4) dan C5 terjawab. C3 sebagian.
> - **T7 belum tuntas di v0.2:** constraint `exclude` masih menolak koreksi bitemporal (riset 08, diuji). T9, T10, K3 juga diperbarui.

**Batas audit:**
- Naskah resmi **UU 27/2026 tentang Pelindungan Ketenagakerjaan** (diundangkan 28-10-2026, LN 2026/179) **belum terbaca**, karena PDF resmi tidak bisa diambil. Semua nomor pasalnya di dokumen ini berasal dari ringkasan pihak kedua dan berstatus `PERLU_CEK`.
- PP 35/2021 dicek langsung dari naskah resmi.
- Belum ada kode. Semua temuan teknis dinilai terhadap perilaku Postgres/Supabase.

---

## A. Temuan hukum

| # | Klaim di PRD v0.1 | Verdict | Fakta | Tindakan di v0.2 |
|---|---|---|---|---|
| H1 | Rujukan dasar ketenagakerjaan = UU 13/2003 | **USANG** | UU 13/2003 dicabut UU 27/2026 sejak 28-10-2026. PP 35/2021 tetap berlaku sepanjang tidak bertentangan (sekunder) | Semua aturan ketenagakerjaan diberi dasar ganda (PP 35/2021 + UU 27/2026) dan berstatus `PERLU_CEK` |
| H2 | Batas durasi PKWT | SEBAGIAN | PP 35/2021 Pasal 8: maksimal 5 tahun. UU 27/2026 (sekunder): 2 tahun + 2× perpanjangan @1 tahun = 4 tahun, pemberitahuan perpanjangan 7 hari, pencatatan 3 hari kerja | Nilai di rule set, `PERLU_CEK` |
| H3 | Masa percobaan hanya PKWTT, maksimal 3 bulan | BENAR | PP 35/2021 Pasal 12: masa percobaan di PKWT batal demi hukum, masa kerja tetap dihitung. UU 27/2026 (sekunder): upah masa percobaan minimal 75% dan tidak di bawah upah minimum | Validasi upah percobaan ditambahkan (aktif di fase payroll) |
| H4 | Kompensasi PKWT hanya untuk PKWT jangka waktu dan proyek | **KURANG** | PP 35/2021 Pasal 15–16: semua jenis PKWT (termasuk musiman, produk baru, harian) dengan masa kerja ≥1 bulan. Tidak berlaku bagi TKA | Turunan kompensasi berlaku untuk semua jenis PKWT |
| H5 | Harian lepas "berpotensi menjadi PKWTT" | KOREKSI | Harian adalah bentuk PKWT. Bila ≥21 hari selama ≥3 bulan berturut-turut, demi hukum menjadi PKWTT (PP 35/2021 Pasal 10). Wajib jaminan sosial (Pasal 11 ayat 3) | Pesan diganti "demi hukum menjadi PKWTT" |
| H6 | `PKWT_PRODUK_BARU` punya batas durasi khusus | **SALAH** | Tidak ada batas khusus di PP 35/2021. Tunduk pada batas umum PKWT | Batas khusus dihapus |
| H7 | Pemagangan | SEBAGIAN | Permenaker 6/2020: maksimal 1 tahun, uang saku, "diikutsertakan program jaminan sosial" (program tidak disebut), usia minimal 17 tahun dengan izin orang tua, tanpa perjanjian berubah menjadi pekerja. UU 27/2026 (sekunder): maksimal 6 bulan, 8 jam/hari, 40 jam/minggu | Durasi `PERLU_CEK`. Program BPJS magang `PERLU_CEK`. Tanpa perjanjian = peringatan "demi hukum menjadi pekerja" |
| H8 | PKL dan internship | SEBAGIAN | PKL diatur Permendikbud 50/2020 (K3 wajib, uang saku tidak wajib). Dasar internship/MBKM terbaru belum dicek. UU 27/2026 (sekunder): usia 15–<18 maksimal 3 jam/hari | Batas jam remaja `PERLU_CEK`. Dasar internship **TERBUKA** |
| H9 | TKA hanya PKWT | SEBAGIAN | Benar di rezim lama (PP 34/2021, PP 35/2021 Pasal 15 ayat 5). Pasal pengganti di UU 27/2026 belum terverifikasi. UU 27/2026 (sekunder): TKA dilarang di jabatan personalia/HR | Validasi TKA dengan PKWTT tetap. Validasi baru: TKA di kursi unit `wajib_akun` HRD |
| H10 | `TKA_KURANG_6_BULAN` sebagai pengecualian BPJS | SEBAGIAN | UU 24/2011 Pasal 14: wajib bila bekerja ≥6 bulan. Di bawah 6 bulan wajib asuransi kecelakaan kerja di perusahaan asuransi berbadan hukum Indonesia (PP 34/2021) | Kode wajib disertai bukti polis |
| H11 | `PBI_ATAU_SEGMEN_LAIN` sebagai alasan tidak ikut BPJS Kesehatan | **SALAH** | Pekerja penerima upah wajib didaftarkan sebagai PPU (UU 24/2011 Pasal 15). PBI yang bekerja harus dialihkan ke PPU | Kode dihapus. Diganti alur "alih segmen ke PPU" |
| H12 | `HARIAN_LEPAS_BPU` | **SALAH KONSEP** | Harian lepas adalah PKWT dan pemberi kerja wajib memenuhi jaminan sosialnya. BPU untuk pekerja mandiri. Kode ini bisa menjadi celah PDS (X2) | Kode dihapus |
| H13 | JP dan usia pensiun | BENAR, perlu nuansa | Usia pensiun JP 59 tahun untuk 2025–2027, 60 tahun mulai 2028 (PP 45/2015). Peserta yang masih bekerja boleh memilih waktu menerima manfaat | `USIA_PENSIUN` tidak otomatis berarti berhenti JP. Aturan pendaftaran peserta baru di atas usia pensiun **TERBUKA** |
| H14 | Syarat JKP | **KURANG** | PP 37/2021 jo. PP 6/2025: WNI, belum 54 tahun saat mendaftar. Usaha menengah/besar wajib JKK, JHT, **JP**, JKM, dan terdaftar JKN. Usaha mikro/kecil tanpa JP | Syarat dilengkapi |
| H15 | Mangkir | BENAR | PP 35/2021 Pasal 51: ≥5 hari kerja berturut-turut tanpa keterangan tertulis dengan bukti sah, 2× panggilan tertulis. Ini alasan PHK, bukan "dianggap mengundurkan diri" | Sudah sesuai. Uraian syarat dilengkapi |
| H16 | Kategori PPh 21 per jenis | SEBAGIAN | PMK 168/2023: kategori ditentukan **cara pembayaran**, bukan jenis kontrak. PKWT penuh waktu bulanan = pegawai tetap. Harian/satuan = pegawai tidak tetap. Freelancer = bukan pegawai (PPh 21) | Kategori menjadi turunan dari jenis + pola bayar. `PKWT_MUSIMAN` tidak lagi otomatis "tidak tetap" |
| H17 | Pidana upah di bawah minimum | PASAL PINDAH | Rezim lama: UU 13/2003 Pasal 185 jo. 88E. UU 27/2026 (sekunder): Pasal 140 ayat (5) dan Pasal 288, maksimal 4 tahun dan/atau denda kategori IV; korporasi kategori IV–VI | Dicatat di riset. Tidak mengubah fitur |
| H18 | Alih daya 6 bidang (Permenaker 7/2026) | **KONFLIK** | Permenaker 7/2026 (30-04-2026) menyebut 6 bidang. UU 27/2026 Pasal 95 ayat (3) (sekunder) hanya 4 jenis (kebersihan, makanan pekerja, pengamanan, angkutan pekerja), dengan transisi 1 tahun. Putusan MK yang benar: **168/PUU-XXI/2023** | Daftar bidang di rule set, `PERLU_CEK` |
| H19 | Tapera tidak wajib bagi swasta | BENAR | Putusan MK 96/PUU-XXII/2024 (29-09-2025). UU Tapera wajib ditata ulang dalam 2 tahun | Tidak berubah |
| H20 | Pidana pajak dan risiko pembuat software | BENAR (dari ingatan, belum dicek web) | UU KUP Pasal 39A (bukti potong tidak sesuai transaksi sebenarnya) dan Pasal 43 ayat (1) (turut serta/membantu). KUHP baru Pasal 20–21 | Dasar X3 dan bagian 11 PRD |

---

## B. Temuan desain dan teknis

### KRITIS
| # | Temuan | Tindakan di v0.2 |
|---|---|---|
| K1 | Mode `NONAKTIF`/`INFO` tidak mencatat pelanggaran sama sekali. Aturan UMK bisa dimatikan tanpa jejak | Lantai mode untuk aturan `wajib_hukum` = `PERINGATAN`. `NONAKTIF` hanya lewat predikat penerapan yang dicek sistem. Pelanggaran tanpa alasan tetap dicatat di semua mode. Perubahan mode tampil di Pusat Kepatuhan (F10.5) |
| K2 | Toggle BPJS menjadi jalan pintas PDS: modul Off atau `DIKELOLA_LAIN` tanpa satu pun pengecualian | Pencatatan kepesertaan menjadi bagian fondasi dan wajib walau modul hitung Off. `DIKELOLA_LAIN` wajib nomor KPJ/JKN. Kode alasan menjadi rule set `PERLU_CEK` (F7.9) |
| K3 | Audit append-only tidak bisa ditegakkan (`service_role`/owner bypass, `TRUNCATE`, disable trigger), dan retensi diatur tenant | REVOKE dari semua peran, owner `NOLOGIN`, hash chain, ekspor WORM, retensi minimum ditetapkan platform. PRD menyatakan jujur: operator DB terdeteksi, bukan dicegah (F9.3) |
| K4 | Log audit menyalin data spesifik sebagai plaintext | Kolom sensitif di audit hanya disimpan sebagai token/ciphertext + penanda berubah (F9.1) |
| K5 | Tidak ada transaction-time, sehingga dokumen mundur tanggal tidak terlihat (X6) | Model bitemporal (`berlaku` + `dicatat_pada`). Dokumen mencetak kedua tanggal. Toggle dan mode penegakan hanya berlaku maju. Backdate >7 hari memicu aturan berlantai `PERINGATAN` (F2.3) |

### TINGGI
| # | Temuan | Tindakan di v0.2 |
|---|---|---|
| T1 | Relabel jenis hubungan kerja dan override turunan per orang menghapus hak tanpa jejak | Setiap override turunan statutori = pengecualian kepatuhan. Jenis dasar selalu tampil. Heuristik `TENAGA_AHLI`/`MAGANG`/`INTERNSHIP` di kursi `POSISI` atau >12 bulan |
| T2 | Fase 0 menjanjikan validasi yang datanya ada di fase lain (upah, absensi) | Kolom "aktif mulai fase" di tabel jenis. AC14 diganti aturan yang datanya ada. Lingkup L23 dikoreksi |
| T3 | Akses support (impersonasi) bertentangan dengan hanya-baca dan X7 | Sesi support baca-saja ber-RLS, bertiket, kedaluwarsa, notifikasi tenant. Break-glass DB dua orang |
| T4 | Satu HRD kelas A bisa melonggarkan aturan sendirian | Izin peran Admin HRD + persetujuan orang kedua. Level bawah hanya boleh lebih ketat. Notifikasi ke kontak kepatuhan |
| T5 | Akun HRD tidak bisa dinonaktifkan saat dibobol | Penonaktifan darurat selalu boleh. Nonaktif otomatis hanya bila tidak ada kursi `berhak_akun` lagi |
| T6 | `cek_kepatuhan(konteks jsonb)` bisa dipalsukan klien, impor melewatinya | Konteks dibangun server, fungsi internal saja, impor menjalankan aturan per baris, alasan berkategori |
| T7 | Constraint `exclude` tidak valid (butuh `btree_gist`, `model` milik unit) | `btree_gist`, `model` didenormalisasi ke `masa_jabatan` dijaga trigger, seragam `daterange '[)'` |
| T8 | Kuota `KUOTA` rawan race | Kunci baris kursi (`FOR UPDATE`), cek tumpang-tindih berbasis rentang |
| T9 | Fungsi RLS per baris tidak memenuhi N2 | Tabel closure `kursi_jangkauan`, pola `(select …)` di policy, uji beban 50.000 orang di CI |
| T10 | Enkripsi bergantung pgsodium (deprecated) | Enkripsi sisi aplikasi (envelope, kunci per tenant di KMS), blind index HMAC, crypto-shred |
| T11 | Kiosk rawan brute force dan penguncian massal | PIN ≥6 digit, rate limit + backoff per orang dan per token, QR + PIN untuk aksi berefek hukum, token terikat perangkat |
| T12 | Identitas multi-tenant Supabase Auth belum dirancang | Custom access token hook + pilih tenant, login `kode_tenant + NIK`, reset lewat token sekali pakai |
| T13 | Proxy bisa dipalsukan dan dipakai menyetujui pengajuan sendiri | `atas_nama` dari sesi server, pengaju proxy tidak bisa menyetujui, konfirmasi proxy bisa disanggah |

### SEDANG dan RENDAH
| # | Temuan | Tindakan di v0.2 |
|---|---|---|
| S1 | "Tidak bisa disembunyikan" tidak bisa diuji | Hak lihat Pusat Kepatuhan melekat pada Auditor dan Direksi, tidak bisa dicabut. "Aktif" didefinisikan |
| S2 | Kebijakan perusahaan bisa membayangi aturan pemerintah | Namespace terpisah, hanya menambah cek |
| S3 | Versi aturan global bisa diedit | Versi immutable, hanya tambah |
| S4 | Fungsi `security definer` terekspos lewat PostgREST | Schema `private`, `REVOKE EXECUTE`, cek otorisasi eksplisit |
| S5 | Zona waktu WIB/WITA/WIT | Zona waktu per entitas/lokasi |
| S6 | Tanpa idempotensi | `idempotency_key` wajib pada RPC aksi jabatan |
| S7 | AC4 "langsung" ambigu | Didefinisikan sejak tanggal efektif. Kursi dibaca dari tabel, bukan JWT |
| S8 | Backup per tenant dan offboarding tidak ada | F13 ditambahkan |
| S9 | Hak subjek data PDP tidak ada | F13 ditambahkan (kerangka) |
| S10 | Tingkat toggle BPJS kacau | Pemilik tiap level ditetapkan. Paket langganan tidak mematikan pencatatan |
| S11 | Atasan rekursif melihat data spesifik | Hak bawaan atasan dibatasi ke data dasar |
| S12 | Kiosk belum menampilkan status BPJS | Ditambahkan ke F11.3 |
| R1 | Uji CI menolak tabel global | Daftar putih tabel global |
| R2 | Penentuan kelas A/B/C | Fungsi `kelas_orang(tgl)` dengan prioritas A > B > C |
| R3 | Alur `TERKUNCI` | Dibuka Admin HRD atau otomatis setelah backoff |

---

## C. Hal yang masih TERBUKA

1. **Baca naskah resmi UU 27/2026** (JDIH Kemnaker/Setneg) lalu ubah status aturan terkait dari `PERLU_CEK` menjadi `TERVERIFIKASI`. Prioritas: durasi PKWT, magang, pekerja anak, alih daya, pesangon, lembur, dan larangan TKA di HR.
2. Apakah revisi Permenaker 7/2026 (6 → 4 bidang) sudah terbit.
3. Pasal pasti PP 34/2021 (asuransi TKA <6 bulan) dan Perpres 82/2018 jo. 59/2024 (alih segmen PBI ke PPU).
4. Kategori PPh 21 peserta magang dan dasar hukum internship/MBKM terbaru.
5. Pendaftaran JP untuk pekerja baru yang sudah melewati usia pensiun.
6. Status deprecation pgsodium di dokumentasi Supabase terbaru (keputusan v0.2 sudah tidak bergantung padanya).
7. Retensi data (pertanyaan terbuka PRD nomor 1), sekarang ditetapkan platform. Angkanya butuh konfirmasi hukum.

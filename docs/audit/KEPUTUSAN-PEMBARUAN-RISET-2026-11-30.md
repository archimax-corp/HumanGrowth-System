# Keputusan pembaruan PRD dari riset 06–09 — 30 November 2026

Sumber kebenaran untuk pembaruan semua PRD. Melengkapi [KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md](KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md). Bila bertentangan, dokumen ini yang dipakai.

Riset: [06 ketenagakerjaan](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [07 pajak, BPJS, PDP](../riset/07-pajak-bpjs-pdp.md), [08 teknis](../riset/08-verifikasi-teknis.md), [09 bank dan mitra](../riset/09-bank-dan-mitra.md).

## 1. Disiplin bukti
- Naskah UU 27/2026 **sudah dibaca** dari salinan pindaian di cermin pihak ketiga (riset 06 §0), tetapi belum dicocokkan dengan PDF resmi BPK. Nomor pasal UU 27/2026 dari riset 06 boleh dicantumkan.
- Status rule set tetap `PERLU_CEK` (tidak bisa `BLOKIR`) sampai manusia mencocokkan halaman dengan PDF resmi. Setelah itu Super Admin menaikkannya ke `TERVERIFIKASI` (F10.4).
- F10.1 mendapat kolom `tingkat_bukti`: `PRIMER`, `SEKUNDER_KONSISTEN`, `SEKUNDER_TUNGGAL`, `BERTENTANGAN`, `TIDAK_DITEMUKAN`. Kolom ini terpisah dari `status_verifikasi`.
- Butir bertanda Tafsir, inferensi, `TURUNAN`, `BERTENTANGAN`, atau usulan **tidak boleh** ditulis sebagai fakta.
- Label `DIUJI` di riset 08 berasal dari PGlite, bukan Supabase asli. Angka waktunya hanya perbandingan.

## 2. Pertentangan antarriset yang diputuskan
| Topik | Keputusan |
|---|---|
| BPJS magang | UU 27/2026 Ps 37 ayat (9) huruf e: **JKK dan JKM wajib**. FAQ BPJSTK/Permenaker 5/2021 (JKM pilihan) kalah oleh UU. JHT pilihan |
| Retensi payroll | Satu kelas `PAYROLL_DAN_BUKTI_HAK` (payroll, slip, jurnal, **kejadian absen**, lembur, cuti): minimum 10 tahun sejak akhir tahun buku (KUP Ps 28 (11), UU 8/1997), `HANYA_NAIK`. Karena tuntutan upah tanpa batas waktu (UU 27/2026 Ps 152), data **tidak dihapus otomatis** setelah 10 tahun; tenant memutuskan, dicatat. Keseimbangannya dengan minimisasi PDP = opini hukum. `FOTO_ABSEN` tetap kelas terpisah, `HANYA_TURUN` |
| Mangkir | PHK yang **dikualifikasikan mengundurkan diri** (Ps 231 huruf j, 243). Mengoreksi audit H15 |
| Nasib PKWT, PHK, TKA-HR yang sedang berjalan pada 28-10-2026 | Daftar tinjauan hukum, tanpa vonis otomatis |

## 3. Keputusan teknis
1. **Bitemporal:** `digantikan_oleh` diganti `dicatat_sampai timestamptz not null default 'infinity'` dan `koreksi_id`. Isi bisnis baris tidak pernah diubah; penutupan hanya mengisi `dicatat_sampai` satu kali.
2. **EXCLUDE** di semua tabel effective-dated berpredikat `dicatat_sampai = 'infinity'`, ditambah `check (not isempty(berlaku))` dan batas bawah wajib ada. Urutan koreksi: tutup versi lama, lalu sisip. `KUOTA` mendapat EXCLUDE per orang × kursi.
3. **RLS:** pola `kolom = any(array(select jangkauan_saya()))`. Fungsi per baris dilarang. Closure tidak lagi wajib: CTE sekali per statement adalah default; closure hanya kondisi hari ini dan hanya bila uji beban menuntut.
4. **Audit:** penyegelan **batch** per tenant (`segel_audit`) menggantikan rantai sinkron per baris. Akar segel dikirim ke WORM tiap beberapa menit. Jendela risikonya disebut jujur. WORM = S3 Object Lock mode **Compliance** di akun terpisah (bukan Supabase Storage, bukan R2). `NOLOGIN` hanya pagar prosedural; peran `postgres` di hosted tetap bisa mengambil alih, jadi yang dijamin adalah deteksi.
5. **Masker NIK:** hanya 2 digit akhir (`**************04`). Prefiks tidak disimpan. Kunci blind index di KMS, per tenant, dengan batas laju.
6. **Crypto-shredding:** klaim dibatasi pada kolom terenkripsi yang kuncinya di luar cadangan. Tidak boleh memusnahkan satu-satunya salinan dokumen pajak sebelum 10 tahun.
7. **Identitas:** pemetaan `akun` ↔ banyak `auth.users`; tenant aktif per `session_id`; `tenant_saya()` memeriksa keanggotaan dan status akun tiap statement; login NIK lewat alias email sintetis; idle 30 menit dan penguncian dibangun sendiri (atau paket Team); MFA dipaksa policy `restrictive`; pemulihan MFA dua orang.
8. **Zona waktu:** `current_date` dilarang; pakai `hari_ini(entitas)`.
9. **Absensi mobile:** pemilik memilih **web saja (PWA daring)** pada 30 November 2026 (bagian 5 butir 2). Tidak ada deteksi lokasi tiruan, antrean offline, Play Integrity, atau App Attest. Klaim deteksi GPS palsu dilarang.
10. **Mesin absen:** lewat gateway lokasi dengan TLS dan kunci per lokasi. Nomor seri bukan rahasia.
11. **Payroll:** worker persisten + antrean. Bukan Edge Function.
12. **Excel Finance:** keputusan pemilik "1 karyawan = 1 sheet" dipertahankan. Workbook dipecah otomatis (batas awal usulan 250 sheet, atau per unit) karena 50.000 sheet belum terbukti bisa dibuka. Enkripsi menjadi langkah terpisah; hash kata sandi tidak disimpan. ZIP terenkripsi tetap opsi.
13. **Klik kanan:** "Shift + klik kanan bisa dimatikan per tenant" dihapus (tidak bisa di Firefox). Input, tautan, dan teks terseleksi tetap mendapat menu yang memuat Salin/Tempel. Di iOS menu dibuka lewat long-press buatan sendiri.
14. **Versi minimum:** Postgres 17.11 dan Next.js 16.4.5 menurut riset 08; dicek ulang saat kode dimulai. Cache publik untuk data tenant dilarang.
15. **Lokasi data:** NFR baru. Supabase tidak punya region Indonesia. Dokumen pajak/pembukuan disalin berkala ke penyimpanan WORM **di Indonesia**. Hosting diputuskan pemilik (bagian 5 butir 1). Go-live produksi tertutup sampai ada opini hukum (KUP Ps 28 (11), PP 33/2026 berlaku 16-01-2027). Konfirmasi region penyedia WORM `PERLU_CEK`.

## 4. Keputusan aturan
- **F5.6:** PKWT 2+1+1 semua jenis (Ps 82); pemberitahuan 7 hari; pencatatan 3 hari kerja; tertulis berbahasa Indonesia, jika tidak demi hukum PKWTT. Upah percobaan ≥75% dan ≥UM, jaminan sosial wajib (Ps 92). Alih daya 4 jenis (Ps 95) + jalur tambang/minyak dan BUMN lewat anak perusahaan (Ps 96–97). Magang 6 bulan, 8 jam/hari, 40 jam/minggu (Ps 37–38). PKL: minimal 14 tahun, bagian kurikulum, bimbingan, K3 (Ps 108); batas 3 jam hanya untuk pekerjaan ringan anak 15–<18 (Ps 107). TKA dilarang di **fungsi** personalia/SDM (Ps 62 ayat (3)): atribut kursi baru `fungsi_sdm boolean` di F3.1. `TENAGA_AHLI`: subjenis "hubungan pekerjaan tertentu" (Ps 102, 251). Internship = Permendiktisaintek 39/2025 jo. 10/2026.
- **Cuti:** nilai mengikuti riset 06 §2.9; istirahat panjang 30 hari kalender per 5 tahun dan meniadakan cuti tahunan tahun berjalan (Ps 118); cuti bersama tidak memotong cuti tahunan (Ps 118 ayat (6)).
- **Lembur:** persetujuan pekerja **dan** perintah tertulis/digital; 4 jam/hari dan 18 jam/minggu; 1,5× jam pertama, 2× berikutnya, dasar (pokok + tunjangan tetap)/173 (Ps 116); hari istirahat/libur menurut riset 06 §2.8 (Ps 125). Hubungannya dengan batas 18 jam = `BERTENTANGAN`.
- **Upah:** pokok ≥75% dari pokok + tunjangan tetap (Ps 150); potongan ≤50%; denda THR 5%.
- **PHK:** enum alasan mengikuti Ps 231; pengali mengikuti riset 06 §2.11.
- **Pajak:** magang, PKL, internship = `PESERTA_KEGIATAN` (Pasal 17 atas bruto, tanpa PTKP/TER, BP21). PER-11/PJ/2025 jo. PER-12/PJ/2026. BPMP tanpa PDF. Uji emas UE-01–UE-23; dua contoh resmi yang salah tidak dipakai.
- **BPJS:** kode baru `LEWAT_BATAS_DAFTAR_JP`, `WNA_TIDAK_BISA_JP_JKP`; batas upah JP 2026 Rp11.086.300 sejak 2026-03-01 (surat asli belum dilihat); BPJS Kesehatan tanggal 10, BPJSTK tanggal 15.
- **PDP:** PP 33/2026 berlaku 16-01-2027 (naskah belum dibaca). F13 menambah ROPA, register DPIA, register insiden (3×24 jam), kontak PPDP, daftar subprosesor, register transfer lintas negara.
- **Bank:** X7 ditambah larangan teknis: penyedia tidak menjadi pihak kontrak API, tidak memakai kredensial platform bersama, tidak menampung dana, tidak memungut biaya per transfer. Go-live fase 3 tertutup tanpa opini hukum. `SUCCESS → RETURNED` diizinkan dengan jurnal balik. Kirim ulang lintas hari dilarang; `PENDING` + inquiry.
- **Fase 6:** urutan PJAP → TTE → WhatsApp → e-KYC. **EWA tidak dibangun** sampai ada opini hukum; rancangan L6 disimpan.

## 5. Keputusan pemilik yang menunggu (jangan diputuskan penulis PRD)
1. ~~Hosting/lokasi data~~ **Diputuskan pemilik (30 November 2026):** Supabase Singapura + salinan pajak WORM di Indonesia, dengan jalur pindah ke PostgreSQL di Indonesia tetap terbuka.
2. ~~Aplikasi absen native atau PWA~~ **Diputuskan pemilik (30 November 2026): web saja.**
3. Paket Supabase (Pro atau Team) dan penyedia KMS/WORM.
4. Batas pecah workbook Excel (usulan 250 sheet).
5. Pertanyaan lama di `docs/prd/README.md`.

## 6. Cara menulis di PRD
Naikkan versi +0.1, catat "Perubahan" di metadata, rujuk "riset 06 §2.x", hapus peringatan "naskah belum dibaca" yang basi, tambah kriteria penerimaan untuk setiap aturan baru, dan jangan mengubah keputusan pemilik maupun X1–X7 selain tambahan di atas.

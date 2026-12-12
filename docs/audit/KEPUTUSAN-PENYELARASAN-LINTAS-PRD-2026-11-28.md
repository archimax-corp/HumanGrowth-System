# Keputusan penyelarasan lintas PRD — 28 November 2026

Dokumen ini adalah **sumber kebenaran tunggal** untuk menutup 30 temuan audit konsistensi lintas PRD (fase 0–6). Setiap PRD wajib mengikuti nama, kode, dan pemilik di bawah ini.

## 1. Aturan penulisan rujukan
- Kode kebutuhan per PRD: F (fase 0), H (fase 1), G (fase 2 kalkulator/KPI), P (fase 2 kepatuhan), B (fase 3), M (fase 4), C (fase 5), L (fase 6).
- Temuan dari dokumen audit **selalu** ditulis dengan awalan kata: "audit H5", "audit K1", "audit C1". Temuan riset ditulis "riset T3". Kode tanpa awalan kata selalu berarti kebutuhan PRD.
- Bagian dokumen ditulis dengan "§", misalnya "§4 Model data". "F4" selalu berarti kebutuhan F4 Lantik–Copot di fase 0.
- Judul seksi bernomor angka, bukan huruf.

## 2. Fondasi (fase 0) — tambahan wajib
| Topik | Keputusan |
|---|---|
| Mesin persetujuan | Dipindah dari fase 1 H3 ke **F14** fase 0. Semua fase hanya mendeklarasikan rute dan kondisi. Aturan kursi kosong: PLT/PLH → kursi atasan → HRD unit |
| Hak bawaan atasan | Default F8.3 = data dasar. Perluasan per fitur hanya lewat registri `hak_bawaan_atasan` di katalog fitur (F7.1). Setiap fase mendaftarkan perluasannya di sana |
| Tingkat data | F5.2 mendefinisikan tiga tingkat: `DASAR`, `TERBATAS` (gaji, kinerja, talenta, 360°, PIP), `SPESIFIK` (data pribadi spesifik UU PDP). Semua PRD merujuk tingkat ini |
| Atribut kursi | F3.1 menambah `direksi boolean` dan `pekerjaan_berbahaya boolean` |
| RPC jabatan | Tambah `mutasi()` dan `promosi()`. Semua RPC aksi jabatan menerima `dry_run boolean` (hasil dihitung lalu di-rollback) |
| Katalog modul Tingkat 1 | `INTI` (fondasi), `ABSENSI`, `CUTI`, `PAYROLL`, `KPI`, `KEPATUHAN_INSTANSI` (Coretax XML, berkas BPJS), `PENYALURAN_FILE_BANK`, `INTEGRASI_BANK`, `REKRUTMEN`, `KINERJA`, `PELATIHAN`, `HCM_TALENTA`, `HCM_PERENCANAAN`, `HCM_ANALITIK`, `HCM_SUKSESI`, `INTEGRASI_PJAP`, `INTEGRASI_EKYC`, `INTEGRASI_TTE`, `KANAL_WHATSAPP`, `EWA` |
| Kanal dan asal data | Enum kanal (F7.1) menambah `PUBLIK`. Asal data dipisah menjadi enum `asal_data`: `MANUAL`, `IMPOR`, `MESIN`, `KOREKSI`, `INTEGRASI`, `PROXY` |
| Status rule set | F10.1 menambah `KEBIJAKAN_PLATFORM` (aturan buatan platform, bukan regulasi, misalnya `BACKDATE`). Semua aturan ketenagakerjaan tetap `PERLU_CEK` sampai naskah UU 27/2026 dibaca |
| Kunci rule set bernama | `BACKDATE_HARI` = 7, `MASA_SANGGAH_HARI` = 14, `MASA_KEBERATAN_NILAI_HARI` = 14, `AMBANG_ANONIMITAS_K` = 5, `AMBANG_RESPONDEN_360` = 3, `MASA_TUNGGU_REKENING_MIN` (lantai platform) |
| Retensi | Tabel `retensi_kelas_data` per kelas (audit, pelamar, foto absen, berkas keluaran, dll.) dengan nilai dan arah yang diizinkan (`HANYA_NAIK` atau `HANYA_TURUN`). Audit = `HANYA_NAIK`. Pelamar = `HANYA_TURUN` (minimisasi data) |
| Istilah | "Rule set tenant" tidak dipakai. Gunakan `PERUSAHAAN.*` (kebijakan perusahaan, F10.8) atau "konfigurasi tenant" |

## 3. Pemilik tabel dan fitur
| Objek | Pemilik | Pemakai |
|---|---|---|
| `sesi_kalibrasi` (kolom `jenis`: `KINERJA`/`TALENTA`), `peserta_kalibrasi` | Fase 4 | Fase 5 (jenis `TALENTA`, 9-box) |
| `idp`, `kegiatan_idp` | Fase 4 | Fase 5 menambah tautan suksesi |
| `profil_kompetensi` | Fase 4 | Fase 5 |
| `sertifikat_orang` (pengingat H-90/H-30/H-7) | Fase 4 | Fase 1 merujuk |
| Laporan WLKP | Fase 1 H13.4 | Fase 2 menampilkan tenggat di kalender Pusat Kepatuhan |
| Dasbor kuota disabilitas | Fase 5 | Fase 4 merujuk. Aturan `KUOTA_DISABILITAS` = `wajib_hukum`, lantai `PERINGATAN` |
| Tabel penyaluran (`batch_bayar`, `impor_mutasi`, `baris_mutasi`, `pasangan_rekonsiliasi`, `exception_rekonsiliasi`, rekening di `orang_sensitif`) | Fase 2 kepatuhan | Fase 3 hanya menambah tabel adapter |
| Status bupot `DRAFT → DIEKSPOR → DIUNGGAH → FINAL | ERROR`, tabel `dokumen_instansi`, `kiriman`, `status_kiriman`, kanal `UNDUH_MANUAL` | Fase 2 kepatuhan | Fase 6 menambah kanal `PJAP` dan substatus kanal di `status_kiriman`. Tidak ada tabel `pengiriman_bupot` |
| Report builder | Fase 1: laporan tersimpan (filter, pilih kolom, ekspor). Fase 5: pembuat laporan swalayan penuh di atas lapisan semantik | – |
| "Bank pelamar" (`bank_pelamar`) | Fase 4 | Istilah "talent pool" hanya untuk karyawan (fase 5) |

## 4. Kontrak data
- **`ringkasan_absensi`** (G3.2) nama final: `absensi.lembur_jam_hari_kerja[n]`, `absensi.lembur_jam_hari_istirahat[n]`, `absensi.lembur_jam_libur_nasional[n]`, `absensi.cuti_dibayar_sebagian[jenis]`, `absensi.hari_aktif`, `absensi.sakit_dibayar_hari`, `absensi.sakit_tidak_dibayar_hari`. Fase 1 memakai nama ini tanpa variasi.
- **`ringkasan_kpi`** (G3.3) dikunci per **masa jabatan × periode**, dengan `hubungan_kerja_id` sebagai turunan.
- **`ringkasan_kinerja`** (G3.8, baru): `kinerja.nilai_akhir` dan `kinerja.predikat` dari fase 4 setelah kalibrasi, status `FINAL`. Setiap komponen gaji memilih **secara eksplisit** salah satu sumber (`kpi.*` atau `kinerja.*`). Tidak ada pemilihan otomatis.
- **EWA**: membaca `absensi_harian` berstatus final harian lewat RPC khusus. G3.1 mencatat pengecualian ini secara eksplisit.

## 5. Uang dan kredensial
- Kredensial pihak ketiga (bank, PJAP, PSrE, dll.) **hanya** disimpan di secret manager/KMS. Database hanya menyimpan referensi. Kata sandi Coretax atau portal instansi **tidak pernah** diminta atau disimpan. Mitra yang tidak punya mekanisme otorisasi selain kata sandi tidak boleh dipilih.
- Percepatan masa tunggu perubahan rekening hanya lewat approval khusus dua orang dengan dokumen, berlaku untuk satu transfer (B8.4), di atas lantai platform `MASA_TUNGGU_REKENING_MIN`. Fase 2 dan fase 3 sama.
- **X7:** tenant adalah pihak dalam kontrak SNAP/H2H dengan bank. Penyedia aplikasi hanya penyedia teknis dan tidak pernah memulai transaksi atas nama tenant. Platform tidak menjadi PJAP di rilis awal; PJAP adalah mitra pihak ketiga.

# PRD Fase 2: Kepatuhan dan Penyaluran Gaji

**Produk:** HumanResources System
**Versi dokumen:** 0.6 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch putaran verifikasi (30 November 2026):** Akuntan wajib akun bila memegang `JURNAL.PETA_AKUN`.
**Perubahan v0.6 (30 November 2026):** menerapkan [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #2, #3, #5, #8, #10, #13–#17, #21, #23, dan Tambahan: nama kode F7.10, langkah berfitur F14.11, `CADANGAN`, `REKON.TUTUP_EXCEPTION` dipisah, `TUNAI.*` tanpa kiosk, jalur Finance tanpa akun, `PDS_PEMBAYARAN_NON_GAJI`, jurnal `BALIK` kasbon, dan kriteria penerimaan 66–73.
**Perubahan v0.5 (30 November 2026):** menerapkan [keputusan fitur jabatan dan kelengkapan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md): batch pencairan non-gaji (P2.7), rekonsiliasi dan jurnalnya (P5.6, P6.2), tampilan Pusat Kepatuhan (P11.6), fitur khusus jabatan (P14), dan kriteria penerimaan 55–65.
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Perubahan v0.4 (30 November 2026):** menerapkan [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #1 (kunci per tujuan), #4 (iuran tetap masuk bruto), #5 (`DIKELOLA_LAIN`), #11 (gerbang DPIA), #14 (penolakan keras), #15 (F14 dan `approval_khusus`), #23 (registri kode aturan), #24 (`geser_libur`, `WLKP_PERISTIWA`), #25 (retensi), #27 (`KUASA_SEKALI_BAYAR` kembali menjadi usulan), #30 (`(select tenant_saya())`), #32 (`kalender_hari_libur`), dan #33 (contoh denda). Kriteria penerimaan 43–54.
**Perubahan v0.3 (30 November 2026):** menerapkan [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md). Workbook dipecah dan enkripsi terpisah tanpa hash kata sandi (P1.2–P1.4), nilai BI-FAST/SKN/RTGS (P2.5), `SUCCESS → RETURNED` (P3.1), kode referensi ≤14 karakter (P3.3), kuasa penerima (P3.4), cek saldo MT940 (P5.1), PER-12/PJ/2026, BPMP tanpa PDF dan NPWP 999 (P7), templat SIPP/eDabu (P8), kalender P11 lengkap, THR dan denda (P11.8, P12), retensi 10 tahun dan salinan di Indonesia (P13.1, P13.5), serta kriteria penerimaan 21–42.
**Perubahan v0.2:** diselaraskan dengan [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md) untuk audit 14, 16, 20, 22, 28, dan 30: percepatan masa tunggu rekening mengikuti approval khusus B8.4 PRD Fase 3 di atas lantai `MASA_TUNGGU_REKENING_MIN` (P4.2), laporan WLKP dimiliki fase 1 H13.4 (P12.2), nomor pasal PMK 81/2024 dari sumber sekunder dihapus (P11.1), sumber pemecahan batch adalah rekap `DISUSUN` (P2.5), kode modul `KEPATUHAN_INSTANSI` dan `PENYALURAN_FILE_BANK` dicantumkan, serta tingkat data `SPESIFIK`/`TERBATAS` dipakai untuk rekening dan gaji.
**Dasar:**
- [PRD Fase 0](PRD-FASE-0-FONDASI.md) v0.9: kepesertaan BPJS F7.9, RBAC dan masking F8, audit F9, rule set dan penegakan F10, Pusat Kepatuhan F10.9, larangan X1–X7 (bagian 10), poin syarat layanan (bagian 11).
- [PRD Fase 2: Kalkulator Gaji](PRD-FASE-2-KALKULATOR-GAJI.md): siklus run G4, run khusus G4.7, penjelasan angka G5. Dokumen ini **hanya memakai** hasil run berstatus `DIKUNCI` dan tidak menghitung ulang angka.
- [Keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md), [riset 06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [riset 07](../riset/07-pajak-bpjs-pdp.md), [riset 08](../riset/08-verifikasi-teknis.md), [riset 09](../riset/09-bank-dan-mitra.md).
- [Riset utama](../riset/00-RISET-UTAMA.md) bagian 5, 6, dan 10 (keputusan pemilik 2 dan 4); [05-bank-payroll-dan-payroll-manual.md](../riset/05-bank-payroll-dan-payroll-manual.md); [04-regulasi-pemerintah.md](../riset/04-regulasi-pemerintah.md); [audit Fase 0](../audit/AUDIT-PRD-FASE-0-2026-11-28.md).

> **Peringatan hukum:** semua tanggal tenggat, tarif, batas, denda, dan format berkas instansi disimpan di rule set (F10) dan **tidak** di kode. Nilai yang belum dicek ke sumber primer berstatus `PERLU_CEK`, termasuk skema XML Coretax dan format berkas SIPP/eDabu. Aturan `PERLU_CEK` tidak bisa disetel `BLOKIR` (F10.5). Naskah UU 27/2026 sudah dibaca dari salinan cermin (riset 06 §0) tetapi belum dicocokkan dengan PDF resmi BPK, sehingga aturannya tetap `PERLU_CEK` sampai pemverifikasi manusia menaikkannya (F10.4). Kolom "Bukti" adalah `tingkat_bukti` (F10.1), terpisah dari status verifikasi. Nilai `BERTENTANGAN` tetap `PERLU_CEK`. Dokumen ini bukan nasihat hukum atau pajak. Tanggung jawab kepatuhan tetap pada tenant (bagian 11 PRD Fase 0).

---

## 1. Tujuan

1. **Gaji tersalurkan tanpa integrasi bank.** Dari run `DIKUNCI`, HR menyusun rekap untuk Finance, Finance mentransfer manual, lalu status setiap karyawan tercatat `DIBAYAR` atau `GAGAL` dengan bukti (keputusan pemilik 2).
2. **Setiap rupiah yang keluar bisa direkonsiliasi.** Setiap transfer punya status, bukti, dan pasangan baris mutasi bank. Selisih masuk antrean exception, dan jurnal akuntansi terbentuk otomatis.
3. **Keluaran ke instansi siap unggah dan memakai rumus resmi.** XML bukti potong Coretax (keputusan pemilik 4) dan berkas BPJS (SIPP dan eDabu) dibangun dari angka run yang sama dengan slip (larangan X1, X3, X5).
4. **Pusat Kepatuhan penuh.** Kalender tenggat, status kewajiban per entitas, data yang belum lengkap, risiko PDS, dan daftar pengecualian tampil di satu tempat dan tidak bisa disembunyikan (F10.9).
5. **THR tepat waktu.** Run THR punya kalender tenggat per hari raya dan peringatan denda keterlambatan.

**Di luar lingkup dokumen ini:**
- Rumus hitung gaji, PPh 21, BPJS, lembur, dan THR. Semua angka berasal dari kalkulator (G1–G6).
- Integrasi bank otomatis (`BANK_API`, `AGGREGATOR`, `EWALLET`), account inquiry, dan SNAP/H2H. Semua itu fase 3. Dokumen ini hanya menyiapkan antarmuka kanal agar fase 3 tinggal menambah implementasi.
- Pengiriman bupot lewat PJAP. Itu fase 6. Dokumen ini hanya menyiapkan antarmuka "kanal kirim" (P9).
- Pengisian portal instansi secara otomatis (robot/scraping). Aplikasi tidak pernah login ke portal instansi atas nama tenant (larangan X7).
- Laporan WLKP. Laporan dimiliki PRD Fase 1 (H13.4). Fase ini hanya menampilkan tenggatnya di kalender Pusat Kepatuhan (P11.1, P12.2).

**Modul (katalog Tingkat 1, F7.2):**
- `KEPATUHAN_INSTANSI`: generator XML bukti potong Coretax (P7), berkas BPJS (P8), dan kanal kirim `UNDUH_MANUAL` (P9).
- `PENYALURAN_FILE_BANK`: kanal `BANK_FILE` beserta template file bank (P2.4).
- Rekap ke Finance, kanal `MANUAL_TRANSFER` dan `CASH`, rekonsiliasi, dan jurnal (P1–P6 di luar `BANK_FILE`) adalah alur default penyaluran dalam modul `PAYROLL`.
- Pusat Kepatuhan (P11) melanjutkan F10.9 fondasi dan tidak bisa disembunyikan.

---

## 2. Persona

| Persona | Kelas | Akun | Kebutuhan utama di dokumen ini |
|---|---|---|---|
| Pemegang fitur penyusun (P14; usulan Staf Payroll) | A | Wajib + MFA | Menyusun rekap dan batch, mengekspor berkas Finance, XML Coretax, dan berkas BPJS, mencatat status unggah dan bupot, masing-masing lewat fitur kursinya. Admin HRD tanpa fitur itu tidak bisa |
| Pemegang fitur penyetuju (P14) | A | Wajib + MFA | Menyetujui batch, perubahan rekening, dan `APPROVAL_KHUSUS` |
| Finance | B | **Opsional** | Tanpa akun: menerima rekap lewat email dan mentransfer manual (alur bawaan pemilik). Dengan akun + MFA dan kursi pemegang `SALUR.TERIMA_REKAP`: mencatat `DIBAYAR`/`GAGAL`. Tidak bisa mengubah angka payroll |
| Pemegang `TUNAI.SIAPKAN`, `TUNAI.BAYAR`, `TUNAI.VERIFIKASI` | A atau B | Wajib + MFA | Tiga orang berbeda pada satu batch `CASH` (P3.4) |
| Karyawan | B atau C | Opsional | Melihat status pembayaran dan bupot sendiri lewat akun, kiosk, atau slip. Mengajukan perubahan rekening |
| Auditor / Direksi | B | Ya | Membaca Pusat Kepatuhan. Hak ini melekat dan tidak bisa dicabut (F10.9) |
| Akuntan | B | Opsional; **wajib akun + MFA** bila kursinya memegang `JURNAL.PETA_AKUN` (F15.2) | Mengekspor jurnal ke sistem akuntansi tenant |

---

## 3. Kebutuhan fungsional

### P1. Rekap ke Finance (alur default, keputusan pemilik 2)
- **P1.1 Prasyarat.** Rekap hanya bisa dibuat dari run berstatus `DIKUNCI` (G4.5). Satu rekap mencakup satu entitas dan satu run. Run khusus (THR, bonus, gaji akhir; G4.7) menghasilkan rekap sendiri.
- **P1.2 Format Excel.** Rekap berisi seluruh karyawan dalam satu workbook, atau beberapa workbook bila dipecah:
  - sheet pertama **Ringkasan**: daftar karyawan, neto per orang, total neto, total per bank tujuan, total per kanal, jumlah karyawan, dan **kontrol total** (jumlah baris dan jumlah neto yang harus cocok dengan run);
  - **1 karyawan = 1 sheet** (keputusan pemilik, dipertahankan). Nama sheet = NIK karyawan di depan + nama, panjang ≤31 karakter termasuk sufiks cadangan. Karakter `* ? : \ / [ ]` disaring, dan bentrok diperiksa tanpa membedakan huruf besar-kecil lalu diberi sufiks;
  - isi sheet karyawan: identitas, rekening tujuan (tersamar sesuai kebijakan tenant), rincian pendapatan, potongan (PPh 21, BPJS, pinjaman), dan neto. Angkanya sama persis dengan slip (G5.3);
  - **Workbook dipecah otomatis** bila jumlah sheet melampaui `BATAS_SHEET_PER_WORKBOOK` (usulan 250, keputusan pemilik yang menunggu) atau per unit. Menulis 50.000 sheet terbukti bisa, tetapi membukanya di Excel belum terbukti (riset 08 §2.8). Setiap pecahan punya Ringkasan bagian, ditambah satu **Ringkasan gabungan**; kontrol total gabungan = total run. Semua pecahan dibungkus satu ZIP dan satu versi rekap.
- **P1.3 Format PDF.** **1 karyawan = 1 file PDF** bernama `<periode>_<NIK karyawan>_<nama>.pdf`, ditambah `RINGKASAN.pdf` atau `RINGKASAN.xlsx` berisi isi yang sama dengan sheet Ringkasan. Semua berkas dibungkus satu ZIP. PDF disusun bertahap dan ZIP memakai ZIP64 bila besar.
- **P1.4 Enkripsi berkas (UU PDP; F10.7 tidak bisa dilonggarkan).**
  - Enkripsi adalah **langkah terpisah setelah berkas selesai ditulis**, karena pustaka penulis streaming dilaporkan tidak menyediakan kata sandi berkas (riset 08 §2.8 butir 8.13, `SEKUNDER`). Berkas polos hanya ada di memori atau penyimpanan sementara terenkripsi milik worker dan dihapus setelah langkah itu. Kegagalan enkripsi menggagalkan ekspor.
  - Excel memakai enkripsi berkas (*password to open*) AES-256, bukan proteksi sheet. PDF dienkripsi AES-256 dengan kata sandi. ZIP dienkripsi AES-256. Untuk Excel, ZIP AES-256 yang membungkus berkas xlsx tetap menjadi opsi pengganti enkripsi berkas. Kemampuan membuka ZIP AES-256 dan workbook besar di komputer Finance diuji sebelum rilis (`BELUM TERJAWAB` di riset 08).
  - Kata sandi dibangkitkan sistem (minimal 16 karakter acak) dan ditampilkan **sekali** kepada pengekspor. Aplikasi **tidak menyimpan** kata sandi maupun hash-nya. Bila hilang, HR mengekspor ulang (versi rekap baru).
  - Layar ekspor menampilkan pengingat bahwa kata sandi wajib dikirim lewat kanal berbeda dari email (misalnya telepon atau pesan pribadi). Aplikasi tidak mengirim kata sandi.
  - Ekspor tanpa enkripsi tidak tersedia.
- **P1.5 Pengiriman manual.** HR mengirim berkas ke Finance lewat email di luar aplikasi. Aplikasi mencatat: pengekspor, waktu, entitas, periode, run, jumlah karyawan, total neto, format, dan **hash SHA-256 berkas** (setiap pecahan dan ZIP) (F9.2). Ekspor ulang membuat versi rekap baru dengan hash baru, dan versi lama ditandai `DIGANTIKAN`.
- **P1.6 Status rekap:** `DISUSUN → DIEKSPOR → DIKIRIM_KE_FINANCE → SEBAGIAN_DIBAYAR → SELESAI`. Status `DIKIRIM_KE_FINANCE` diisi HR sebagai konfirmasi bahwa email sudah dikirim.
- **P1.7 Status per karyawan:** `MENUNGGU → DIBAYAR | GAGAL`.
  - `DIBAYAR` wajib disertai bukti transfer (unggahan) dan nomor referensi bank, atau tanda terima untuk tunai (P3.4).
  - `GAGAL` wajib disertai kode alasan (rekening salah, rekening tutup, nama tidak cocok, ditolak bank, lainnya + teks).
- **P1.8 Siapa yang mencatat konfirmasi.**
  - Pencatat hanya pemegang `SALUR.TERIMA_REKAP` entitas itu pada kursi aktif, atau `CADANGAN`-nya. Satu kursi per entitas.
  - Opsi a: kursinya kursi Finance (berakun + MFA), dan Finance mencatat sendiri.
  - Opsi b **(Finance tanpa akun)**: kursinya **kursi HRD terdaftar**. HR mencatat berdasarkan konfirmasi Finance, dan bukti dari Finance **wajib** diunggah.
  - Pencatat konfirmasi tidak boleh orang yang sama dengan penyusun atau pengekspor rekap (F8.5). Sistem menolaknya di server.
  - Konfirmasi bisa massal dengan mengunggah daftar status (CSV dari Finance) yang divalidasi per baris dan bersifat all-or-nothing per berkas (pola F5.4).
- **P1.9 Penanganan `GAGAL`.** Baris `GAGAL` kembali ke HR. HR memperbaiki data (misalnya rekening lewat P4), lalu membuat **rekap susulan** yang hanya berisi baris gagal. Angka gaji tidak berubah. Rekap asal tetap utuh.
- **P1.10 Penutupan.** Rekap `SELESAI` bila semua baris `DIBAYAR`, atau `GAGAL` yang sudah dialihkan ke rekap susulan. Run kalkulator berstatus `DIBAYAR` (G4.1) bila semua rekap dan batch run itu selesai **dan** terekonsiliasi (P5).
- **P1.11 Finance tidak bisa mengubah angka payroll.** Pemegang `SALUR.TERIMA_REKAP` hanya bisa membaca rekap dan mencatat status. Perubahan angka hanya lewat run koreksi atau rapel (G3.6, G4.5).

### P2. Kanal bayar tanpa integrasi bank
- **P2.1 Kanal per karyawan, effective-dated, bisa dipecah (split).** Setiap karyawan punya satu atau beberapa instruksi bayar: kanal, tujuan (rekening atau tunai), dan porsi (persentase atau nominal tetap, sisanya ke tujuan utama). Instruksi menyimpan `berlaku` dan `dicatat_pada` (F2.5).
- **P2.2 Kanal yang tersedia di fase 2:**

  | Kanal | Kapan dipakai | Ketersediaan |
  |---|---|---|
  | `MANUAL_TRANSFER` | Finance mentransfer lewat internet banking sendiri | Alur default, selalu ada |
  | `CASH` | Pekerja tanpa rekening, lapangan, harian | Alur default, selalu ada |
  | `BANK_FILE` | Tenant ingin berkas unggah massal sesuai format banknya | Modul `PENYALURAN_FILE_BANK` (entitlement Tingkat 1, F7.2) |
  | `BANK_API`, `AGGREGATOR`, `EWALLET` | Integrasi otomatis | Fase 3. Hanya nilai enum yang dicadangkan |

- **P2.3 Bank bebas (custom).** Tenant menambah bank sendiri: nama, kode bank/BI (`PERLU_CEK` terhadap daftar resmi BI), dan rekening sumber per entitas. Tidak ada daftar bank yang dikunci.
- **P2.4 Template file bank sebagai plugin (`BANK_FILE`).**
  - Template adalah definisi deklaratif berversi: jenis berkas (CSV, TXT lebar tetap, XLSX), urutan kolom, pemisah, format tanggal dan nominal, baris header dan trailer, aturan checksum atau kontrol total, serta batas baris per berkas.
  - Template bisa disusun tenant lewat editor tanpa kode, atau dipilih dari pustaka template contoh. Template contoh berstatus `PERLU_CEK` sampai dicocokkan dengan dokumen resmi bank (riset 05 bagian "Tidak dicek").
  - Template versi lama tidak bisa diedit. Template baru wajib diuji dengan berkas contoh dan disetujui pemegang `SALUR.SETUJUI_TEMPLATE` yang bukan penyusun.
  - Berkas yang dihasilkan disimpan terenkripsi, hash dicatat, dan setiap unduhan diaudit. Nomor rekening di layar tersamar (F8.4).
  - Impor laporan hasil dari bank (CSV per transfer) memakai pemeta kolom di template yang sama, lalu mengisi status transfer (P3.1).
- **P2.5 Pemecahan batch.** Rekap berstatus `DISUSUN` dari run `DIKUNCI` dipecah otomatis menjadi batch per **kanal × rekening sumber × bank tujuan** (untuk `BANK_FILE`, juga dipecah sesuai batas baris template). Metode transfer (inhouse, BI-FAST, SKN, RTGS) hanya dicatat sebagai **saran**, karena transfer dilakukan Finance di luar aplikasi. Saran memakai rule set metode transfer yang sama dengan B4.5 PRD Fase 3, semua `PERLU_CEK`. Batas efektif = nilai terkecil dari batas BI, batas bank, dan kontrak. Nilai awal (riset 09 §2):

  | Metode | Batas nilai BI | Biaya maksimal ke nasabah | Waktu | Bukti |
  |---|---|---|---|---|
  | BI-FAST individual (ICT) | Maksimal Rp250 juta per transaksi | Rp2.500 | 24/7; jam bank tetap dicek | `PRIMER` |
  | BI-FAST bulk (BCT) | Maksimal Rp250 juta per transaksi, **minimal 20 transaksi** per instruksi | Rp2.100 per transaksi | 24/7; hanya peserta yang siap | `PRIMER` |
  | SKNBI | Maksimal Rp1 miliar per DKE | Rp2.900 | 06.30–16.45, setelmen terjadwal; cut-off bank lebih awal | `PRIMER` |
  | SKNBI pembayaran reguler (satu ke banyak) | Rp1 miliar per rincian | Rp5.000 per rincian | idem | `PRIMER`. Bukan default bulk karena lebih mahal dari BCT |
  | RTGS | Rp100 juta ke atas. Tepat Rp100 juta = `BERTENTANGAN` ("di atas" vs "atau lebih") | Rp30.000 | Transaksi nasabah 06.30–16.30 WIB | `PRIMER` |

  - BI-FAST tidak disarankan ke bank tujuan non-peserta atau BPR tanpa kerja sama. Kepesertaan bank tujuan disimpan di `bank_tenant`.
  - Nilai tepat Rp100 juta tidak disarankan RTGS secara otomatis dan diberi penanda `PERLU_CEK`. Jam layanan disimpan per **tanggal** (akhir tahun bisa berbeda), bukan hanya per hari kerja. Minimum Rp10.000 BCT dan jumlah baris maksimumnya `TIDAK_DITEMUKAN` di sumber BI dan diambil dari profil bank.
- **P2.6 Karyawan tanpa instruksi bayar** yang sah muncul di daftar "belum bisa dibayar" sebelum rekap disusun. HR bisa melanjutkan dengan alasan (mode `PERINGATAN`, F10.6), dan barisnya masuk rekap sebagai `MENUNGGU` tanpa kanal.
- **P2.7 Batch pencairan non-gaji** (G8, G9 PRD Kalkulator). Selain run, sumber batch boleh berupa pengajuan `DISETUJUI` dari modul `KASBON` dan `KLAIM` (`sumber_batch`: `RUN`, `KASBON`, `UANG_MUKA_DINAS`, `KLAIM`). Aturannya:
  - satu batch hanya satu jenis sumber dan satu entitas, terpisah dari batch gaji. Nominal diambil dari pengajuan dan tidak bisa diedit di batch;
  - kasbon wajib berstatus `PERJANJIAN_DITANDATANGANI`. Klaim ber-cara bayar `PAYROLL` tidak bisa masuk batch;
  - satu pengajuan hanya bisa punya satu transfer yang aktif (kunci unik). Baris gagal hanya diulang lewat batch baru (P3.2);
  - kanal: `MANUAL_TRANSFER`, `CASH`, dan `BANK_FILE`. Kanal otomatis (`BANK_API`, `AGGREGATOR`, `EWALLET`) **tidak** tersedia untuk sumber non-gaji;
  - maker-checker memakai `PENYALURAN_BATCH`. Penyetuju batch bukan pembuat batch, bukan penerima di batch itu, dan bukan penyetuju pengajuan di batch itu;
  - P1.4 (enkripsi), P1.5, P3.1–P3.5, dan P4 (rekening, masa tunggu, `APPROVAL_KHUSUS`) berlaku sama. Rekap non-gaji memakai sheet per karyawan dan kontrol total terhadap jumlah pengajuan;
  - hasilnya dikembalikan ke modul sumber: `SUCCESS` → `DICAIRKAN`/`DIBAYAR`, `FAILED` → siap dicairkan ulang, `RETURNED` → mutasi `BALIK` sebesar sisa saldo (G8.5).

### P3. Batch, status transfer, dan maker-checker
- **P3.1 Status per transfer:** `DRAFT → APPROVED → SENT → PENDING → SUCCESS | FAILED | RETURNED | CANCELLED`.
  - `SENT` berarti berkas atau instruksi sudah diserahkan ke Finance atau bank. `PENDING` berarti menunggu bukti.
  - Pemetaan ke status rekap P1.7: `SUCCESS` = `DIBAYAR`; `FAILED`, `RETURNED` = `GAGAL`; `CANCELLED` = baris dikeluarkan dari batch dengan alasan. Baris rekap yang sudah `DIBAYAR` berubah menjadi `GAGAL` bila transfernya `RETURNED`.
  - Transisi **`SUCCESS → RETURNED` diizinkan** (misalnya `SUCCEEDED → REVERSED` pada agregator, riset 09). Transisi ini wajib bukti mutasi pengembalian, otomatis membuat **jurnal balik** pembayaran (P6.2), membuka exception (P5.3), dan menaruh baris di rekap susulan (P1.9). Run yang belum `DIBAYAR` tertahan oleh exception (P5.5). Run yang sudah `DIBAYAR` diberi penanda `ADA_PENGEMBALIAN` sampai exception ditutup.
  - Transisi mundur lain (misalnya `SUCCESS → PENDING`) ditolak. Status akhir lain tidak bisa diubah kecuali lewat mode koreksi beralasan (F9, X4). Setiap perpindahan tercatat di audit.
- **P3.2 Maker-checker.** Pembuat batch tidak boleh menyetujui batch yang sama (F8.5). Tenant bisa menetapkan ambang nilai batch yang memerlukan penyetuju tambahan. Retry hanya untuk `FAILED` atau `RETURNED`, dalam **batch baru** yang disetujui ulang. Tidak ada retry otomatis untuk `PENDING`. Kirim ulang lintas hari dengan kunci yang sama dilarang: transfer tanpa kepastian tetap `PENDING` dan diperiksa statusnya lewat mutasi atau konfirmasi bank (riset 09).
- **P3.2a Jenis pengajuan F14** (audit akhir #15). Semua maker-checker dokumen ini memakai mesin F14; tidak ada alur sendiri:

  | Jenis pengajuan | Untuk | Syarat minimum |
  |---|---|---|
  | `PENYALURAN_BATCH` | `DRAFT → APPROVED` (P3.2), termasuk batch non-gaji (P2.7) | Penyetuju bukan pembuat batch. Untuk non-gaji juga bukan penerima dan bukan penyetuju pengajuan di batch itu. Pengajuan sumbernya (`KASBON_AJUKAN`, `KLAIM_AJUKAN`, `DINAS_*`) milik PRD Kalkulator |
  | `PENYALURAN_TEMPLATE_BANK` | Template file bank (P2.4) | Penyetuju bukan penyusun |
  | `REKENING_UBAH` | Perubahan rekening (P4.2) | Penyetuju bukan pengaju dan bukan pemilik rekening |
  | `APPROVAL_KHUSUS` | Percepatan masa tunggu (P4.2); sama dengan B8.4 Fase 3 | **Dua orang** pemegang `SALUR.APPROVAL_KHUSUS`. Masing-masing **bukan maker, bukan pengaju, dan bukan pemilik rekening** |
  | `KOREKSI_STATUS_TRANSFER` | Koreksi status akhir (P3.1) | Penyetuju bukan pencatat status |
  | `TUTUP_EXCEPTION` | Pencocokan manual dan penutupan exception (P5.4) | Bukan pencatat status transfer |
  | `TUTUP_KEWAJIBAN` | Bukti `SELESAI` (P11.2) | Penyetuju bukan pengisi bukti |

  `fitur_wajib` per langkah (salinan F14.11): `PENYALURAN_BATCH` → `SALUR.SETUJUI_BATCH`; `PENYALURAN_TEMPLATE_BANK` → `SALUR.SETUJUI_TEMPLATE`; `REKENING_UBAH` → `SALUR.SETUJUI_REKENING`; `APPROVAL_KHUSUS` → `SALUR.APPROVAL_KHUSUS` (dua orang); `KOREKSI_STATUS_TRANSFER` → `SALUR.SETUJUI_KOREKSI_STATUS`; `TUTUP_EXCEPTION` → `REKON.TUTUP_EXCEPTION`; `TUTUP_KEWAJIBAN` → `KEPATUHAN.TUTUP`. Delegasi, eskalasi, dan kursi kosong hanya menuju pemegang lain yang sah atau `CADANGAN`; selain itu pengajuan tertahan dan Pusat Kepatuhan diberi tahu. Pemegang utama yang berkonflik (pembuat, pengaju, pemilik rekening, penerima) digantikan cadangan untuk objek itu saja. F14.8 tidak berlaku untuk `APPROVAL_KHUSUS`. Pemisahan peran `CASH` (P3.4) diperiksa per batch dan bukan pengganti F14. Tabel `approval_khusus` dan `permintaan_ubah_rekening` menyimpan `pengajuan_id` F14.
- **P3.3 Idempotensi.** Setiap transfer punya `kode_referensi` **≤14 karakter alfanumerik**, unik per tenant, yang dicetak di berkas bank, keterangan transfer, dan rekap (batas aman keterangan; riset 09 §6). Kode tidak memuat NIK, nama, atau rekening. Jaminan anti-ganda berada di aplikasi, bukan di kunci pihak luar yang umurnya pendek. Persetujuan, ekspor, dan pencatatan status memakai `idempotency_key` (pola F4.8), sehingga klik ganda tidak menggandakan transfer.
- **P3.4 Kanal `CASH`.**
  - **Daftar gaji per amplop** dicetak dari sistem: nama, NIK karyawan, periode, bruto, potongan, neto, kolom tanda tangan atau cap jempol, tanggal, juru bayar, dan saksi. Setiap amplop punya kode QR unik.
  - **Pemisahan peran:** penyiap amplop, juru bayar, dan verifikator wajib tiga orang berbeda pada satu batch. Server menolak bila orang yang sama memegang dua peran.
  - **Bukti terima** per amplop, salah satu dari: tanda tangan di tablet dengan foto dan geotag, cap jempol di daftar cetak yang difoto, atau identifikasi karyawan di kiosk (QR + PIN, F11.2). Foto dan geotag termasuk data pribadi dan disimpan terenkripsi.
  - Amplop yang tidak diambil sampai batas yang ditentukan tenant berstatus `UNCLAIMED`, wajib berita acara penyimpanan, dan tetap tercatat sebagai gaji belum tersalurkan (P6). Pengambilan susulan wajib bukti terima yang sama.
  - Verifikator mencocokkan jumlah amplop dan total uang dengan daftar sebelum batch ditutup.
  - **Pembayaran lewat kuasa pihak ketiga** wajib unggahan surat kuasa. Kuasa harus memuat **batas waktu atau periode** (PP 36/2021 Pasal 53 ayat (4) dan penjelasannya; riset 09, `PRIMER`, `PERLU_CEK`). Kuasa tanpa periode memunculkan `PERINGATAN` beralasan dan masuk Pusat Kepatuhan (audit akhir #14, sama dengan B8.4). Bila periode tercatat, pembayaran di luar periode ditolak karena kewenangannya berakhir (keamanan, P13.7). Syarat "satu kuasa untuk satu kali bayar" tidak ditemukan di PP 36/2021 Pasal 53–57 (riset 06 §2.10), sehingga **bukan** kewajiban hukum. `KUASA_SEKALI_BAYAR` sebagai `KEBIJAKAN_PLATFORM`, termasuk default-nya, masih **usulan** (§9 butir 12); sampai diputuskan, kebijakan ini tidak aktif.
- **P3.5 Kanal `MANUAL_TRANSFER`.** Setiap transfer wajib bukti transfer dan nomor referensi bank. Bukti boleh diunggah per orang atau satu bukti massal (misalnya laporan hasil bulk) yang dipetakan ke banyak transfer.

### P4. Perubahan rekening
- **P4.1** Rekening karyawan disimpan di `orang_sensitif` dengan tingkat akses `TERBATAS` dan perlakuan `SPESIFIK` (F5.2): terenkripsi, tersamar, setiap pembukaan dicatat (F8.4), dan tidak bisa dibuka lewat registri `hak_bawaan_atasan`.
- **P4.2** Perubahan rekening (diajukan karyawan, proxy, atau HRD) wajib:
  - disetujui pemegang `SALUR.SETUJUI_REKENING` (atau cadangannya) yang bukan pengaju dan bukan pemilik rekening;
  - disertai bukti kepemilikan (foto buku tabungan atau surat bank). Karena account inquiry baru ada di fase 3, nama pemilik rekening dicocokkan manual oleh penyetuju terhadap bukti, dan ketidakcocokan nama dengan nama karyawan memicu peringatan wajib beralasan;
  - melewati **masa tunggu** sebelum dipakai untuk pembayaran. Nilainya diatur di kebijakan perusahaan (`PERUSAHAAN.*`, F10.8; usulan 3 hari kerja) dan tidak boleh lebih pendek dari lantai platform `MASA_TUNGGU_REKENING_MIN` (F10). Perubahan yang disetujui di dalam masa tunggu sebelum tanggal bayar tidak masuk run berjalan.
  - Percepatan masa tunggu hanya lewat **approval khusus** yang sama dengan B8.4 PRD Fase 3: dokumen pendukung wajib diunggah, disetujui dua pemegang `SALUR.APPROVAL_KHUSUS` yang **bukan maker, bukan pengaju, dan bukan pemilik rekening** (jenis pengajuan `APPROVAL_KHUSUS`), berlaku untuk satu transfer saja, dan tampil di Pusat Kepatuhan. Admin HRD tidak bisa mempercepat sendiri dengan alasan.
- **P4.3** Karyawan menerima notifikasi setiap perubahan rekening lewat kanal miliknya (akun, kiosk, atau slip berikutnya), supaya pengalihan gaji diam-diam terdeteksi.
- **P4.4** Rekening yang sama dipakai oleh lebih dari satu karyawan memicu peringatan dan masuk Pusat Kepatuhan (indikasi karyawan fiktif).

### P5. Rekonsiliasi dan antrean exception
- **P5.1 Impor mutasi** rekening sumber dalam format CSV (pemeta kolom per bank, berversi) atau MT940. Impor mencatat hash berkas dan menolak berkas yang sama diimpor dua kali. Aturan MT940 (riset 09 §6, `SEKUNDER_KONSISTEN`):
  - parser adalah **plugin berversi per bank**, karena bank memakai format SWIFT atau format sendiri. Isi tag 61/86 versi bank Indonesia dan kolom CSV `TIDAK_DITEMUKAN`, jadi pemeta tetap `PERLU_CEK`;
  - tag 20, 25, 28C, 60F, dan 62F wajib. Tag 86 tanpa 61 berlaku untuk seluruh pesan;
  - **cek saldo:** saldo awal 60F + jumlah mutasi = saldo akhir 62F; saldo awal 60F = 62F pernyataan sebelumnya pada rekening yang sama; nomor 28C berurutan. Ketidaksamaan menandai impor `SALDO_TIDAK_SAMBUNG`, masuk antrean exception, dan menahan pencocokan otomatis sampai ditangani;
  - nomor rekening tag 25 harus sama dengan rekening sumber batch.
- **P5.2 Pencocokan otomatis** per transfer berdasarkan kode referensi, nominal, tanggal, dan nama penerima, lalu per total batch dan per biaya admin. Pencocokan memberi skor keyakinan. Skor di bawah ambang masuk antrean untuk dicocokkan manual.
- **P5.3 Antrean exception** berisi: transfer tanpa pasangan mutasi, mutasi tanpa pasangan transfer, selisih nominal, transfer ganda, `RETURNED`, dan `UNCLAIMED` yang melewati batas. Setiap exception punya pemilik, status (`TERBUKA → DITANGANI → DITUTUP`), dan alasan penutupan.
- **P5.4** Pencocokan manual dan penutupan exception oleh orang yang berbeda dari pencatat status transfer.
- **P5.5** Run dinyatakan `DIBAYAR` hanya setelah semua batch terekonsiliasi atau semua exception ditutup dengan alasan.
- **P5.6** Batch non-gaji (P2.7) direkonsiliasi dengan mutasi yang sama. Pengembalian sisa uang muka dan pelunasan kasbon dari karyawan dicocokkan sebagai mutasi **masuk** ke pengajuan atau kasbonnya. Selisihnya masuk exception dan tidak menahan status run gaji.

### P6. Jurnal akuntansi otomatis
- **P6.1** Tenant memetakan akun buku besar per entitas dan per komponen gaji (beban gaji, utang gaji, utang PPh 21/26, utang BPJS per program, kas/bank per rekening sumber, kas lapangan, biaya admin bank, piutang karyawan, utang pengembalian karyawan, uang muka dinas, utang klaim, beban klaim per jenis).
- **P6.2 Jurnal yang terbentuk:**
  - **Akrual** saat run `DIKUNCI`: Dr Beban Gaji dan Beban BPJS perusahaan / Cr Utang Gaji, Utang PPh 21, Utang BPJS.
  - **Pembayaran** saat transfer `SUCCESS` terekonsiliasi: Dr Utang Gaji / Cr Bank, ditambah biaya admin.
  - **`SUCCESS → RETURNED`:** jurnal balik Dr Bank / Cr Utang Gaji. Biaya admin yang tidak kembali tetap tercatat.
  - **Kelebihan DTP** dan **lebih potong PPh** dicatat terpisah sesuai G1.9 dan G1.10.
  - **Kewajiban pesangon dan istirahat panjang:** kandidat akun saja, menunggu PP dan keputusan akuntansi tenant (riset 06 §3). Tidak ada jurnal otomatis.
  - **Transfer gagal atau `UNCLAIMED`:** tetap di Utang Gaji (gaji belum tersalurkan).
  - **Kasbon:** pencairan Dr Piutang Karyawan / Cr Bank atau Kas; cicilan saat run `DIKUNCI` Dr Utang Gaji / Cr Piutang Karyawan; pelunasan Dr Bank atau Kas / Cr Piutang Karyawan; `RETURNED` setelah ada cicilan: Dr Bank sebesar pokok / Cr Piutang Karyawan sebesar sisa saldo / Cr Utang Pengembalian Karyawan sebesar cicilan yang telanjur dipotong; saat dibayar lewat run berikutnya Dr Utang Pengembalian / Cr Utang Gaji.
  - **Klaim lewat batch:** saat `DISETUJUI` Dr Beban sesuai jenis / Cr Utang Klaim; saat `SUCCESS` Dr Utang Klaim / Cr Bank atau Kas. Klaim lewat payroll mengikuti jurnal run dan tidak dijurnal dua kali.
  - **Uang muka dinas:** pencairan Dr Uang Muka Dinas / Cr Bank atau Kas; pertanggungjawaban Dr Beban / Cr Uang Muka Dinas; kurang bayar Cr Utang Klaim; pengembalian Dr Bank atau Kas / Cr Uang Muka Dinas.
  - **Hapus buku kasbon:** Dr akun yang dipetakan tenant / Cr Piutang Karyawan, bersama komponen penghasilan non-kas di run untuk karyawan aktif (G8.10; `PERLU_CEK` akuntansi dan pajak).
  - **Tunai:** Cr Kas Lapangan saat bukti terima diunggah.
  - **Setoran PPh dan iuran BPJS:** dicatat saat HR mengisi bukti setor (P11.3).
- **P6.3** Jurnal bersifat append-only. Koreksi memakai jurnal balik. Ekspor dalam CSV/XLSX dengan pemeta kolom per sistem akuntansi tenant. Integrasi langsung ke perangkat lunak akuntansi berada di luar lingkup fase 2.

### P7. Coretax: generator XML bukti potong (keputusan pemilik 4)
- **P7.1 Jenis bukti potong** yang dihasilkan dari run `DIKUNCI` (**PER-11/PJ/2025 jo. PER-12/PJ/2026**, berlaku 1 Oktober 2026; riset 07 §3, `PRIMER` halaman, belum dicocokkan kata demi kata):
  - **BPMP**: bukti bulanan pegawai tetap selain masa terakhir. Tidak disebut di Pasal 6 PER-12 (formulir resmi: BPA1, BPA2, BP21, BP26), **tidak dicetak, dan tidak ada unduhan PDF**. Pegawai menerima notifikasi di akun wajib pajak;
  - **BPA1**: bukti potong masa pajak terakhir/tahunan pegawai tetap (Desember atau bulan keluar);
  - **BP21**: bukti potong PPh 21 selain pegawai tetap (pegawai tidak tetap, bukan pegawai, `PESERTA_KEGIATAN` termasuk magang, PKL, dan internship). Dibuat per transaksi atau per masa, dan diberikan setiap kali dibuat;
  - **BP26**: bukti potong PPh 26 untuk wajib pajak luar negeri.

  Pemetaan karyawan ke jenis bupot mengikuti kategori PPh 21 yang diturunkan dari jenis hubungan kerja dan pola bayar (F5.6, audit H16). BPA2 (ASN dan sejenis) di luar lingkup. Peserta magang dipetakan ke BP21 (riset 07 §1). Kunci unik bupot: BPA1 = orang × kode objek × tahun atau bagian tahun; BP21/BP26 = orang × kode objek × masa. **Penandatangan** ditunjuk per entitas lewat kursi penandatangan bupot dan dicatat periodenya (PER-12 Pasal 6 ayat (2a)–(2b)).
- **P7.2 Skema berversi.** Setiap jenis bupot punya **definisi skema** (struktur elemen, tipe, kolom wajib, kode referensi) yang diambil dari template dan converter resmi DJP, disimpan sebagai data berversi dengan `berlaku_mulai` per masa pajak dan `sumber_url`. Generator memilih versi skema berdasarkan masa pajak, bukan tanggal ekspor. Nama elemen dan struktur XML **tidak ditulis di PRD ini**; seluruhnya `PERLU_CEK` terhadap template resmi DJP (riset 07 §3: BPMP v3, `SEKUNDER_KONSISTEN`; nama elemen dari kode pihak ketiga tidak dipakai sebelum berkas resmi dibuka). Skema baru hanya bisa ditambah Super Admin dan versi lama immutable (pola F10.4).
- **P7.3 Validasi sebelum ekspor.** Ekspor ditolak per baris bila tidak lulus, dengan laporan galat per karyawan:
  - kolom wajib skema terisi;
  - NIK 16 digit numerik, dan kode wilayah awal NIK valid terhadap master wilayah (F10.2);
  - NPWP sesuai format yang berlaku (NPWP 16 digit atau NIK sebagai NPWP untuk orang pribadi penduduk, `PERLU_CEK`), serta penanda NPWP sementara atau belum terdaftar. **NPWP sementara `9990000000999000`** (riset 07 §3, `SEKUNDER_KONSISTEN`): BPA1 **tidak bisa diekspor** dengan NPWP ini; BPMP dan BP21 diizinkan dengan peringatan bahwa bupot tidak masuk akun penerima. Karyawan dengan NIK tidak valid diberi peringatan sejak Oktober agar diaktivasi sebelum masa terakhir. Validasi ini melekat pada versi skema (P7.2) sebagai kelayakan format berkas, bukan aturan `BLOKIR` F10.5;
  - **kecocokan NIK–NPWP** dari data karyawan. Aplikasi hanya membandingkan data internal (misalnya NIK berbeda dari NPWP 16 digit milik orang yang sama). Verifikasi ke Dukcapil atau DJP berada di luar lingkup (fase 6);
  - NPWP **dan** NITKU pemotong per entitas atau lokasi (PER-11 Pasal 5 ayat (2), `SEKUNDER_TUNGGAL`). Panjang dan aturan NITKU `TIDAK_DITEMUKAN`, tetap `PERLU_CEK`. Penerima luar negeri memakai TIN atau identitas pajak lain;
  - kode objek pajak, fasilitas (misalnya DTP), dan status PTKP yang konsisten dengan hasil run;
  - total PPh di XML sama dengan total PPh di run dan di slip (larangan X1, X3).
- **P7.4 Nilai dari run, tidak bisa diedit.** Angka di XML diambil dari `hasil_gaji` run `DIKUNCI`. Tidak ada editor nilai bupot. Koreksi hanya lewat koreksi hasil di kalkulator dengan alasan (G2.5) yang menghasilkan run koreksi, lalu bupot pembetulan (X3, F10.7).
- **P7.5 Pemecahan batch otomatis** bila jumlah bupot atau ukuran berkas melampaui batas unggah Coretax. Batasnya disimpan di rule set (`PERLU_CEK`). Batas resmi unggah bupot PPh 21 `TIDAK_DITEMUKAN` (riset 07 §3), sehingga nilai awalnya `KEBIJAKAN_PLATFORM`, bukan aturan DJP. Setiap berkas batch punya nomor urut, jumlah baris, total PPh, dan hash.
- **P7.6 Status per bupot:** `DRAFT → DIEKSPOR → DIUNGGAH → FINAL | ERROR`.
  - `DIUNGGAH` dicatat HR setelah mengunggah XML ke Coretax secara manual.
  - `FINAL` wajib disertai nomor bupot dari Coretax. Untuk **BPMP**, PDF tidak diwajibkan; yang disimpan adalah bukti status dari Coretax (bisa diimpor massal dari ekspor daftar bupot Coretax bila formatnya tersedia, `PERLU_CEK`).
  - `ERROR` wajib pesan galat dari Coretax. Bupot `ERROR` bisa diperbaiki datanya (misalnya NPWP), lalu diekspor ulang sebagai versi baru. Versi lama tetap tersimpan.
  - Bupot pembetulan dan pembatalan merujuk ke nomor bupot asal. Pembetulan hanya selama DJP belum memeriksa secara terbuka (PER-11/PER-12, `SEKUNDER_KONSISTEN`). Setelah itu bupot diberi penanda `TIDAK_BISA_DIBETULKAN` dan pembetulan memunculkan `PERINGATAN` beralasan (audit akhir #14; aturan `PERLU_CEK`). Penanda ini tidak mengubah enum status.
- **P7.7 Bupot untuk karyawan.** Karyawan bisa mengunduh **BPA1 dan BP21** `FINAL` dari unggahan HR atau mengambilnya di Coretax, lewat akun, kiosk, atau cetak HR (X5). Untuk **BPMP** aplikasi hanya menampilkan rincian slip dan status, tanpa tombol unduh PDF. BPA1 diserahkan paling lama **1 bulan setelah masa pajak terakhir berakhir** (PER-12 Pasal 7 ayat (2), `PPH21_BPA1_SERAH`). BP21/BP26 diberikan setiap kali dibuat.

### P8. Berkas BPJS
- **P8.1 Sumber angka.** Upah lapor, program, dan iuran diambil dari run `DIKUNCI` dan dari pencatatan kepesertaan (F7.9). Bila modul hitung BPJS suatu entitas Off (F7.9), **hanya berkas** yang tidak dibuat, dan Pusat Kepatuhan menampilkan "iuran dikelola di luar aplikasi". Iuran pemberi kerja yang menambah bruto PPh tetap masuk run atau diimpor (G1.8 Kalkulator, audit akhir #4), sehingga bruto di bupot sama dengan bruto run.
- **P8.2 Berkas siap unggah SIPP (BPJS Ketenagakerjaan):** daftar tenaga kerja dan upah per program (JHT, JKK, JKM, JP, JKP) untuk penambahan peserta, perubahan upah, dan pengurangan peserta (berhenti), per entitas dan per periode. Generator **mengisi templat unduhan tenant** (bukan membuat berkas baru), memisahkan **TK mendaftar** dan **TK lanjutan** (sudah punya KPJ), dan **mempertahankan nama berkas** templat (riset 07 §4, `SEKUNDER_KONSISTEN`; kolom `TIDAK_DITEMUKAN`). Peserta magang memuat JKK dan JKM (UU 27/2026 Pasal 37), JHT bila dipilih; dasar upah iurannya `BERTENTANGAN`.
- **P8.3 Berkas siap unggah eDabu (BPJS Kesehatan):** penambahan peserta beserta anggota keluarga, perubahan upah, dan penonaktifan, per entitas dan per periode. Anggota keluarga tambahan mengikuti rule set tarif (`PERLU_CEK`, riset 07 §5). Batas berkas 2 MB (`SEKUNDER_TUNGGAL`) dan format kolom lama tetap `PERLU_CEK`.
- **P8.4 Format berkas sebagai template berversi**, dengan pola yang sama dengan template bank (P2.4). Templat diunduh tenant dari portal dan diunggah sebagai versi. Versi yang dipakai tercatat di berkas keluaran, dan statusnya `PERLU_CEK` sampai dicocokkan. Aplikasi tidak login ke portal instansi.
- **P8.5 Larangan X2 ditegakkan di desain:**
  - Tidak ada kolom "upah lapor" yang bisa diedit terpisah dari dasar upah hasil run. Upah lapor = dasar upah BPJS dari kalkulator (dengan batas upah dari rule set).
  - Tidak ada filter yang mengeluarkan karyawan berstatus `IKUT` dari berkas. Satu-satunya cara seorang karyawan tidak masuk berkas adalah status kepesertaan `DIKELOLA_LAIN` (dengan pengelola, nomor, dan bukti) atau `TIDAK_IKUT` yang sah, dan keduanya selalu tercatat sebagai pengecualian (F7.9).
  - Koreksi upah lapor hanya lewat koreksi hasil di kalkulator yang beralasan (G2.5), sehingga slip, jurnal, dan berkas tetap sama.
- **P8.6 Status berkas:** `DISUSUN → DIEKSPOR → DIUNGGAH → DITERIMA | DITOLAK`, dengan unggahan bukti (tangkapan layar atau berkas balasan portal) dan pesan galat.
- **P8.7 Rekonsiliasi peserta vs payroll.** HR bisa mengimpor data peserta atau rincian tagihan yang diunduh dari portal (format `PERLU_CEK`). Sistem membandingkan per karyawan per program: kepesertaan, nomor KPJ/JKN, upah terdaftar di BPJS, dan iuran tagihan terhadap run.

### P9. Antarmuka kanal kirim
- **P9.1** Ekspor ke instansi dipisah dari mesin hitung: `sumber (run DIKUNCI) → penyusun dokumen (XML/berkas, skema berversi) → kanal kirim`.
- **P9.2** Kanal kirim fase 2 hanya `UNDUH_MANUAL`. Kontrak antarmuka kanal: `kirim(dokumen) → id_kiriman`, `cek_status(id_kiriman) → status + pesan`, `ambil_bukti(id_kiriman)`. Status yang dikembalikan kanal dipetakan ke status bupot (P7.6) dan berkas BPJS (P8.6).
- **P9.3** Kanal `PJAP` (fase 6) dan kemungkinan kanal resmi BPJS kelak cukup menambah implementasi kontrak ini, tanpa mengubah penyusun dokumen, status, atau audit. Kanal yang sama dipakai pola kanal bayar (P2.2) agar `BANK_API` fase 3 mengikuti kontrak serupa.

### P10. Deteksi risiko PDS
- **P10.1** Pemeriksaan berjalan setiap kali run dikunci, berkas BPJS disusun, dan data portal diimpor (P8.7). Hasilnya masuk Pusat Kepatuhan per entitas dengan kategori:
  - **Upah kurang:** upah terdaftar di BPJS (dari impor portal) lebih kecil dari dasar upah hasil run;
  - **Peserta kurang:** karyawan dengan hubungan kerja aktif di payroll yang tidak ada di data peserta portal, atau tanpa nomor KPJ/JKN setelah masa pendaftaran;
  - **Program kurang:** program wajib menurut skala usaha entitas (F1.2, F7.9; misalnya JP untuk usaha menengah/besar) yang tidak diikuti. Alasan sah `LEWAT_BATAS_DAFTAR_JP` dan `WNA_TIDAK_BISA_JP_JKP` yang lolos predikat F7.9 bukan temuan;
  - **Tunggakan:** iuran JKK menunggak ≥3 bulan = risiko tinggi, karena bila terjadi PHK pengusaha wajib membayar lebih dulu manfaat tunai JKP (PP 6/2025 Pasal 39 ayat (3), `PRIMER`);
  - **Dikelola pihak lain:** **setiap** `DIKELOLA_LAIN` wajib pihak pengelola, nomor kepesertaan, dan bukti (audit akhir #5). Semuanya masuk `pengecualian_kepatuhan` dan dihitung di ringkasan P10, termasuk yang lengkap. Yang tidak lengkap menjadi temuan;
  - **Pembayaran non-gaji** (`PDS_PEMBAYARAN_NON_GAJI`): pembayaran di luar run (P2.7) yang menyerupai upah, yaitu klaim atau per diem berulang bernominal sama tiap periode, kasbon yang berulang dihapus buku, atau per diem tanpa bukti perjalanan. Deteksi menampilkan, tidak menyimpulkan, dan tidak mengubah berkas;
  - **Status tanpa dasar:** `TIDAK_IKUT` dengan alasan `LAINNYA` yang berulang.
- **P10.2** Aturan deteksi ini bertanda `wajib_hukum` dengan lantai `PERINGATAN` (F10.5). Temuan tidak bisa ditutup tanpa alasan, dan temuan yang masih benar pada hari ini tetap tampil sebagai pengecualian aktif.
- **P10.3** Aplikasi **hanya mendeteksi dan menampilkan**. Tidak ada tombol "sesuaikan berkas dengan data portal" yang menurunkan upah atau mengurangi peserta (X2). Tindakan yang ditawarkan hanya: memperbaiki kepesertaan, menyusun berkas perubahan upah ke atas, atau mencatat alasan.

### P11. Pusat Kepatuhan (penuh)
Melanjutkan kerangka F10.9. Hak lihat Auditor dan Direksi tetap melekat.

- **P11.1 Kalender tenggat** per entitas. Setiap tenggat adalah aturan di rule set (`kode_aturan`, nilai, dasar hukum, `tingkat_bukti`, `status_verifikasi`). **Pergeseran hari libur adalah atribut per kode** (`geser_libur`: `HARI_KERJA_BERIKUT`, `TIDAK_DIGESER`, `HITUNG_HARI_KERJA` untuk tenggat yang dihitung dalam hari kerja, dan `TANPA_TANGGAL` untuk kewajiban tanpa tenggat pasti), bukan aturan global. Kalender memakai `kalender_hari_libur` global milik Fase 1 (audit akhir #32), yang memuat libur nasional **dan cuti bersama**. Semua baris berstatus `PERLU_CEK` sampai manusia memverifikasi. Nomor pasal tanpa nama peraturan merujuk UU 27/2026.

  | Kode aturan | Kewajiban | Nilai awal | `geser_libur` | Dasar | Bukti |
  |---|---|---|---|---|---|
  | `PPH21_SETOR` | Setor PPh 21/26 masa | Tanggal 15 bulan berikutnya | `HARI_KERJA_BERIKUT` | PMK 81/2024 Pasal 94 ayat (2), 100 | `SEKUNDER_KONSISTEN`; geser `SEKUNDER_TUNGGAL` |
  | `PPH21_LAPOR` | Lapor SPT Masa PPh 21/26 | 20 hari setelah masa pajak berakhir | `HARI_KERJA_BERIKUT` (termasuk cuti bersama) | PMK 81/2024 Pasal 171, 173 ayat (1) | `SEKUNDER_KONSISTEN` |
  | `PPH21_BPA1_SERAH` | Serahkan BPA1 | 1 bulan setelah masa pajak terakhir berakhir | `TIDAK_DIGESER` | PER-12/PJ/2026 Pasal 7 ayat (2) | `PRIMER` (halaman) |
  | `PPH21_LEBIH_POTONG_KEMBALI` | Kembalikan lebih potong bersama bupot. Tidak untuk DTP | Akhir bulan berikutnya setelah masa pajak terakhir | `TIDAK_DIGESER` | PMK 168/2023 Pasal 21 ayat (1)–(2) | `PRIMER` |
  | `PPH21_DTP_2026_AKHIR` | SPT Masa dan pembetulan DTP Januari–Desember 2026 | 31 Januari 2027 (Minggu). Target internal 29 Januari 2027 | `TIDAK_DIGESER` | PMK 105/2025 Pasal 6 ayat (4)–(6) | `PRIMER` |
  | `BPJS_TK_SETOR` | Bayar iuran BPJS TK | Tanggal 15 bulan berikutnya | `HARI_KERJA_BERIKUT` | PP 44/2015, PP 45/2015; FAQ BPJSTK | `PRIMER` (panduan) |
  | `BPJS_KES_SETOR` | Bayar iuran BPJS Kesehatan | Tanggal 10 setiap bulan | `TIDAK_DIGESER` (aturan geser belum ditemukan) | Perpres 82/2018 Pasal 39 ayat (1) | `SEKUNDER_KONSISTEN` |
  | `BPJS_DAFTAR_BARU` | Daftarkan karyawan baru | JP ≤30 hari sejak mulai bekerja. JKK, JKM, JKN belum ditemukan | `TIDAK_DIGESER` | PP 45/2015 Pasal 4 ayat (2) | `SEKUNDER_TUNGGAL`; lainnya `TIDAK_DITEMUKAN` |
  | `BPJS_JP_BATAS` | Terapkan batas upah JP baru | Setiap tahun setelah penetapan (2026: Rp11.086.300 sejak 1 Maret; 2027 belum ada) | `TIDAK_DIGESER` | PP 45/2015 dan surat BPJSTK | `SEKUNDER_KONSISTEN` |
  | `THR_BAYAR` | Bayar THR | H-7 sebelum hari raya karyawan | `TIDAK_DIGESER` | Permenaker 6/2016 Pasal 5 | `PRIMER` |
  | `UMK_BERLAKU` | Terapkan upah minimum baru (UMP, UMK, UMSP, UMSK) | 1 Januari. Penetapan UMP ≤21 November, UMK ≤25 November, sektoral +5 hari | `TIDAK_DIGESER` | UU 27/2026 Pasal 137–142; surat Menaker (tidak terbaca) | Norma `PRIMER`; tanggal `SEKUNDER_KONSISTEN`; alfa PP 49/2025 vs UU `BERTENTANGAN` |
  | `WLKP_LAPOR` | Lapor WLKP berkala (laporan H13.4 PRD Fase 1) | Setiap Desember | `TIDAK_DIGESER` | UU 7/1981; Permenaker 18/2017 Pasal 5 jo. 4/2019 | `PRIMER` |
  | `WLKP_PERISTIWA` | Lapor WLKP karena peristiwa (misalnya pendirian, pemindahan, penghentian) | 30 hari setelah atau sebelum peristiwa, menurut jenisnya | `TIDAK_DIGESER` | Permenaker 18/2017 Pasal 5 jo. 4/2019 Pasal 5A | `PRIMER`; daftar peristiwa `PERLU_CEK` |
  | `PKWT_PENCATATAN` | Catatkan PKWT | 3 hari kerja sejak ditandatangani. Telat **tidak** otomatis menjadi PKWTT (Tafsir) | `HITUNG_HARI_KERJA` | UU 27/2026 Pasal 87 ayat (3) | `PRIMER` |
  | `PKWT_PERPANJANGAN_H7` | Beri tahu perpanjangan tertulis | Paling lambat 7 hari sebelum berakhir | `TIDAK_DIGESER` | Pasal 82 ayat (3) | `PRIMER` |
  | `LOWONGAN_LAPOR` | Lapor lowongan dan lowongan terisi | Per peristiwa; tenggat belum ditemukan | `TANPA_TANGGAL` | Pasal 46 ayat (2) | `PRIMER` (kewajiban) |
  | `PP_PEMBARUAN` | Perbarui peraturan perusahaan (≥10 pekerja, tanpa PKB) | Sebelum 2 tahun berakhir | `TIDAK_DIGESER` | Pasal 175–184 | `PRIMER` |
  | `MCU_TAHUNAN` | Pemeriksaan kesehatan pekerja (≥100 pekerja atau risiko tinggi; penerapan ambang dicek) | ≥1 kali per tahun | `TIDAK_DIGESER` | Pasal 130–131, 307 | `PRIMER` |
  | `ALIH_DAYA_TRANSISI` | Sesuaikan alih daya | 28 Oktober 2027. Permenaker 7/2026 menyebut 2 tahun sejak 30 April 2026 | `TIDAK_DIGESER` | Pasal 306, 310 | `BERTENTANGAN`; daftar dan tenggat UU dipakai |
  | `DANA_CADANGAN_PESANGON` | Dana cadangan pesangon (kecuali mikro/kecil) | Tanpa tanggal sampai PP terbit | `TANPA_TANGGAL` | Pasal 253 | `PRIMER` (kewajiban), rincian menunggu PP |
  | `PDP_PP33_BERLAKU` | Kesiapan PP 33/2026 | 16 Januari 2027 | `TIDAK_DIGESER` | PP 33/2026 (naskah belum dibaca) | `SEKUNDER_KONSISTEN` |

  `geser_libur = TIDAK_DIGESER` adalah pilihan konservatif bila aturan geser tidak ditemukan; tanggal mundur atau maju tidak ditebak.

  Job kalender berjalan tiap jam dalam UTC dan memilih entitas yang jatuh tempo menurut `hari_ini(entitas)`; `current_date` dilarang. Pengingat dikirim H-7, H-3, dan H-1 ke pemilik kewajiban (dapat diatur tenant). Kewajiban yang tenggatnya lewat tanpa bukti menjadi merah dan tetap tampil sampai bukti dicatat.
- **P11.2 Status kewajiban per entitas per masa:** `BELUM_JATUH_TEMPO → SIAP → SELESAI | TERLAMBAT | TIDAK_BERLAKU`.
  - `SELESAI` wajib bukti: nomor NTPN atau bukti setor untuk PPh, bukti bayar untuk iuran BPJS, bukti lapor untuk SPT Masa, `WLKP_LAPOR`, dan `WLKP_PERISTIWA`.
  - `TIDAK_BERLAKU` hanya lewat predikat penerapan yang dicek sistem (F10.5), misalnya entitas tanpa wajib pajak luar negeri tidak punya kewajiban BP26.
  - Status dihitung otomatis dari data aplikasi (misalnya bupot `FINAL` semua, berkas BPJS `DITERIMA`), lalu dikonfirmasi dengan bukti.
- **P11.3 Bukti setor dan lapor** diunggah dan dikaitkan ke run, bupot, atau berkas BPJS. Data bukti juga dipakai jurnal (P6.2).
- **P11.4 Data belum lengkap**, per entitas dan per karyawan, dengan tautan langsung ke layar perbaikannya:
  - NIK KTP kosong atau tidak 16 digit;
  - NPWP kosong, sementara, atau tidak cocok dengan NIK;
  - nomor KPJ atau JKN kosong untuk status `IKUT` atau `DIKELOLA_LAIN`;
  - `klu_utama` entitas kosong (syarat DTP), kursi penandatangan bupot belum ditunjuk, NIK tidak valid untuk BPA1;
  - dokumen kelembagaan: struktur dan skala upah, PP/PKB, dan LKS Bipartit (≥10 pekerja) belum diunggah;
  - akun Coretax dan NITKU pemotong per entitas belum dicatat (aplikasi hanya mencatat bahwa akun ada dan siapa penanggung jawabnya; kredensial Coretax **tidak pernah** disimpan);
  - instruksi bayar atau rekening kosong;
  - status PTKP belum diisi per 1 Januari;
  - hari raya THR karyawan belum diisi (P12.3).
- **P11.5 Daftar pengecualian:** semua baris `pengecualian_kepatuhan` dari semua modul, dengan filter aturan, entitas, unit, aktor, kategori alasan, dan status aktif atau riwayat. Contoh tampilan: "12 karyawan di bawah UMK, dilonggarkan oleh <nama>, alasan <…>". Daftar ini tidak bisa dihapus atau disembunyikan (X4).
- **P11.6 Temuan risiko:** PDS (P10), rekening dipakai bersama (P4.4), exception rekonsiliasi berumur di atas ambang (P5.3), bupot `ERROR` yang belum ditangani, uang muka dinas lewat batas (`UANG_MUKA_LEWAT_BATAS`), potongan melewati `POTONGAN_MAKS_50` karena kasbon, klaim berbukti ganda yang disetujui, dan kursi kosong pemegang fitur kritis (P14). Nominal per orang tidak ditampilkan kepada pembaca tanpa hak.
- **P11.7 Ringkasan eksekutif** per entitas: jumlah kewajiban tepat waktu dan terlambat dalam 12 bulan, jumlah pengecualian aktif per aturan, dan jumlah temuan PDS terbuka. Ekspor ringkasan dan detail diaudit (F9.2).
- **P11.8 Perkiraan denda keterlambatan** (informatif, semua `PERLU_CEK`, tidak membentuk komponen slip otomatis). `UPAH_DENDA_TERLAMBAT` adalah `wajib_hukum` **milik kalkulator** (G1.6); dokumen ini hanya menampilkannya:

  | Kode | Pemilik | Perkiraan | Contoh | Dasar | Bukti |
  |---|---|---|---|---|---|
  | `UPAH_DENDA_TERLAMBAT` | Kalkulator | Rumus G1.6 | Upah Rp5.000.000 terlambat 10 hari: 5 × 5% + 2 × 1% = 27% = Rp1.350.000 | PP 36/2021 Pasal 61 | `PRIMER` (naskah asli PP, perubahannya belum dicek) |
  | `THR_DENDA_PERSEN` | Dokumen ini | 5% dari total THR yang terlambat | THR Rp5.000.000 terlambat: Rp250.000; kewajiban Rp5.000.000 tetap | PP 36/2021 Pasal 62 | `PRIMER` (naskah asli PP) |
  | `BPJS_TK_DENDA` | Dokumen ini | 2% per bulan, maksimal 12 bulan, ditanggung pemberi kerja | Iuran Rp10.000.000 terlambat 3 bulan: Rp600.000 | FAQ BPJSTK | `PRIMER` (panduan) |
  | `PPH21_DENDA_LAPOR` | Dokumen ini | Rp100.000 per masa | 2 masa: Rp200.000 | UU KUP Pasal 7 ayat (1) | `SEKUNDER_TUNGGAL` |

  Setiap angka tampil dengan rincian hitungan dan badge `PERLU_CEK`.

### P12. THR dan pelaporan tahunan
- **P12.1 Run THR** memakai run khusus kalkulator (G4.7). Dokumen ini menambahkan penjadwalan, rekap, penyaluran, dan kepatuhannya. Rekap dan kanal bayar THR mengikuti P1–P6, dan PPh atas THR masuk bupot masa yang sama (P7).
- **P12.2 WLKP:** laporan WLKP dimiliki PRD Fase 1 (H13.4). Fase 2 hanya menampilkan tenggat `WLKP_LAPOR` dan `WLKP_PERISTIWA` di kalender Pusat Kepatuhan (P11.1) dan status kewajibannya (P11.2), dengan tautan ke laporan fase 1. Isian portal tetap dilakukan HR.
- **P12.3 Kalender hari raya.**
  - Master global berversi berisi tanggal hari raya keagamaan per tahun (dari keputusan bersama pemerintah tentang hari libur nasional, `PERLU_CEK` setiap tahun). Datanya memakai `kalender_hari_libur` global milik Fase 1 (baris `LIBUR_RESMI` yang merupakan hari raya keagamaan; dikenali dari `kode_hari_raya`, H4.1); dokumen ini tidak punya master hari raya sendiri.
  - Setiap karyawan punya field **hari raya THR** (misalnya Idulfitri, Natal, Nyepi, Waisak, Imlek). Field ini dipisah dari data agama di `orang_sensitif`, berisi nilai minimal yang diperlukan untuk menentukan tenggat, dan dimasking sesuai F8.4. Tenant boleh menetapkan **satu hari raya** untuk semua karyawan hanya bila **disepakati** dan tertulis di PK, PP, atau PKB (Permenaker 6/2016 Pasal 5 ayat (3), `PRIMER`). Dokumen dasarnya diunggah beserta nomor dan masa berlakunya. Menetapkan satu hari raya tanpa dokumen memunculkan `PERINGATAN` beralasan (`THR_HARI_RAYA_SERAGAM`, `PERLU_CEK`) dan masuk `pengecualian_kepatuhan`; tenggat hari raya masing-masing tetap ditampilkan berdampingan.
  - Tenggat THR per karyawan = tanggal hari raya dikurangi nilai `THR_BAYAR` (H-7).
- **P12.3a Penerima THR** mengikuti G1.7: harian lepas memakai rata-rata, PKWTT yang di-PHK sejak H-30 masuk daftar bayar, dan PKWT yang berakhir sebelum hari raya tidak. Daftar penerima yang keluar ditampilkan sebelum run THR.
- **P12.4 Peringatan keterlambatan dan denda.**
  - Bila THR seorang karyawan belum `DIBAYAR` pada tenggat, Pusat Kepatuhan menampilkan pelanggaran dengan perkiraan denda dari rule set `THR_DENDA_PERSEN` (5% dari total THR yang terlambat, PP 36/2021 Pasal 62; `PERLU_CEK`).
  - Perkiraan denda hanya **peringatan informatif**. Aplikasi tidak membuat komponen denda otomatis di slip. Bila tenant memutuskan membayar denda, pembayaran dicatat sebagai komponen tenant dengan jejak ke pelanggaran asalnya.
  - Denda tidak menghapus kewajiban membayar THR. Status pelanggaran tetap terbuka sampai THR `DIBAYAR`.
  - Aturan `THR_BAYAR` bertanda `wajib_hukum` dengan lantai `PERINGATAN`.

### P13. Keamanan ekspor dan berkas
- **P13.1** Semua berkas keluaran (rekap, file bank, XML, berkas BPJS, jurnal) disimpan terenkripsi di storage per tenant (F13.4), dengan hash SHA-256. Masa simpan mengikuti F13.5: kelas `BERKAS_INSTANSI` dan `PAYROLL_DAN_BUKTI_HAK` **minimum 10 tahun** sejak akhir tahun buku (KUP Pasal 28 ayat (11), UU 8/1997; `SEKUNDER_KONSISTEN`), arah `HANYA_NAIK`. Payroll tidak dihapus otomatis setelah 10 tahun karena tuntutan upah tanpa batas waktu (UU 27/2026 Pasal 152).
- **P13.2** Setiap pembuatan dan unduhan berkas dicatat: aktor, waktu, IP, jenis, jumlah baris, total nominal, dan hash (F9.2). Unduhan ulang berkas yang sama memakai hash yang sama.
- **P13.3** Hak ekspor berkas berisi rekening atau gaji (keduanya `TERBATAS` dengan perlakuan `SPESIFIK`, F5.2) hanya diperoleh lewat fitur kursi P14 yang memuat ekspor itu, bukan lewat peran, dan tidak termasuk hak bawaan atasan (F8.3).
- **P13.4** Kredensial internet banking, token bank, dan kredensial portal instansi (Coretax, SIPP, eDabu) tidak pernah diminta, disimpan, atau diketik oleh aplikasi.
- **P13.5 Salinan di Indonesia.** Dokumen pajak dan pembukuan (bupot, XML, SPT, berkas BPJS, jurnal, slip, kertas kerja PPh) disalin berkala ke penyimpanan WORM **di Indonesia** per tenant, dengan hash yang dicocokkan setelah salin. Kegagalan salin memicu alarm. Konfirmasi region penyedia WORM `PERLU_CEK`. Hosting diputuskan pemilik 30 November 2026 (Supabase Singapura, N12 fase 0); penyedia WORM masih menunggu keputusan pemilik; go-live produksi tertutup sampai keputusan itu dan opini hukum ada. Crypto-shredding tidak boleh memusnahkan satu-satunya salinan sebelum 10 tahun. Pagar ini berlaku juga untuk **kunci per orang × tujuan** (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`; audit akhir #1): memusnahkan `BIOMETRIK` tidak menyentuh bupot, jurnal, bukti bayar, atau audit, dan kunci `GAJI`/`AUDIT`/`SENSITIF` yang membungkus dokumen pajak <10 tahun tidak bisa dimusnahkan. Foto bukti terima dan geotag memakai kunci `SENSITIF`.
- **P13.6** Penyedia aplikasi tidak menjadi pihak kontrak API bank, tidak memakai kredensial platform bersama, tidak menampung dana, dan tidak memungut biaya per transfer (tambahan X7). Antarmuka kanal P2.2 dan P9 tidak menyediakan jalur untuk itu.
- **P13.7 Sifat penolakan (audit akhir #14).** Aturan hukum `PERLU_CEK` tidak pernah menolak keras, hanya `PERINGATAN` beralasan. Penolakan keras di dokumen ini hanya tiga macam dan setiap pesannya menyebut macamnya:

  | Macam | Contoh |
  |---|---|
  | Validasi format atau skema | NIK/NPWP, NPWP 999 untuk BPA1, template bank, hash impor ganda, tag MT940 |
  | Keamanan dan integritas | Maker-checker, pemisahan `CASH`, bukti `DIBAYAR`, kuasa yang periodenya berakhir, transisi status mundur, masa tunggu rekening, isolasi tenant, enkripsi |
  | `KEBIJAKAN_PLATFORM` | Retensi minimum, `MASA_TUNGGU_REKENING_MIN`, `KUASA_SEKALI_BAYAR` bila diaktifkan, gerbang DPIA, gerbang go-live P13.5 |
- **P13.8 Gerbang DPIA (audit akhir #11).** Modul `KEPATUHAN_INSTANSI`, `PENYALURAN_FILE_BANK`, dan alur penyaluran `PAYROLL` tidak bisa diaktifkan di produksi tanpa entri `register_dpia` (daftar F13.6) yang **disetujui**. Pemeriksaan termasuk F10.7 dan tidak bisa dilonggarkan tenant.

### P14. Fitur khusus jabatan (F15 PRD Fase 0)
Diberikan **hanya** lewat `fitur_kursi`. Acuan nama, mode, cakupan, dan kelas adalah registri **F7.10**; langkah persetujuan mengikuti `fitur_wajib` **F14.11**. Bila tabel ini berbeda, F7.10 yang dipakai, dan CI menolak kode lain. **EX** = `EKSKLUSIF`, **BS** = `BERSAMA`, **K** = kritis, **C** = `perlu_pengganti_konflik`, **X** = `tidak_untuk_plt`, **2** = `min_kursi_efektif` 2. Kelas **U** dan **S** wajib MFA.

| Kode | Aksi | Cakupan (sub) | Mode dan penanda | Kelas | Paket contoh (usulan) |
|---|---|---|---|---|---|
| `SALUR.SUSUN_REKAP` | Susun dan ekspor rekap (P1) | Entitas | EX, K | U | Staf Payroll |
| `SALUR.TERIMA_REKAP` | Catat `DIBAYAR`/`GAGAL` (P1.8) | Entitas | EX, K, C | U | Manajer Finance, atau kursi HRD terdaftar |
| `SALUR.SUSUN_BATCH` | Susun batch gaji dan non-gaji | Entitas (`REKENING_SUMBER`) | EX, K | U | Staf Payroll |
| `SALUR.SETUJUI_BATCH` | Setujui batch | Entitas (`JENJANG`) | EX, K, C, X | U | Manajer Finance |
| `SALUR.TEMPLATE_BANK` | Susun template file bank | Tenant | EX | U | Staf Payroll |
| `SALUR.SETUJUI_TEMPLATE` | Setujui template | Tenant | EX, C | U | Manajer Finance |
| `SALUR.APPROVAL_KHUSUS` | Dua penyetuju `APPROVAL_KHUSUS` | Entitas | BS, 2, X | U | Manajer Finance, Direktur/Manajer HRD |
| `SALUR.SETUJUI_REKENING` | Setujui `REKENING_UBAH` | Entitas | EX, C | U | Direktur/Manajer HRD |
| `SALUR.SETUJUI_KOREKSI_STATUS` | Setujui koreksi status transfer | Entitas | EX, C | U | Direktur/Manajer HRD |
| `REKON.COCOKKAN` | Cocokkan manual | Entitas (`REKENING_SUMBER`) | EX | U | Staf Payroll |
| `REKON.TUTUP_EXCEPTION` | Tutup exception; bukan pencatat status dan bukan pencocok | Entitas | EX, C | U | Manajer Finance |
| `TUNAI.SIAPKAN` | Siapkan amplop (P3.4) | Unit | EX, C | U | Staf Payroll |
| `TUNAI.BAYAR` | Bayarkan amplop | Unit | EX, C | U | Kepala Unit/Toko |
| `TUNAI.VERIFIKASI` | Verifikasi amplop dan uang | Unit | EX, C | U | Supervisor |
| `JURNAL.PETA_AKUN` | Peta akun dan ekspor jurnal | Entitas | EX | U | Manajer Finance |
| `INSTANSI.BUPOT` | Ekspor XML dan catat status bupot | Entitas | EX, K | U | Staf Payroll |
| `INSTANSI.TANDA_TANGAN_BUPOT` | Penandatangan bupot (P7.1) | Entitas | EX, K, X | U | Direktur/Manajer HRD |
| `INSTANSI.BPJS` | Berkas SIPP/eDabu dan impor portal | Entitas | EX, K | U | Staf Payroll |
| `KEPATUHAN.TUTUP` | Setujui `TUTUP_KEWAJIBAN` | Entitas | EX, C | – | Direktur/Manajer HRD |

- **Langkah berfitur (F14.11):** penyetuju hanya pemegang fitur pada kursi aktif, atau `CADANGAN`-nya. Delegasi, eskalasi, dan kursi kosong tidak menghasilkan penyetuju lain. Pemisahan tugas tetap per orang.
- **`CADANGAN` (F15.16):** setiap fitur EX bertanda K atau C wajib punya satu kursi cadangan (kursi dan orang berbeda) yang disetujui di muka. Cadangan aktif hanya selama pemegang utama tidak efektif, atau untuk objek tempat pemegang utama berkonflik. Bila keduanya tidak bisa, objek tertahan. Modul ditolak produksi bila fitur kritisnya tanpa pemegang, tanpa cadangan, atau kurang dari `min_kursi_efektif` (`FITUR_KRITIS_TANPA_CADANGAN`).
- **Kanal:** hanya `WEB` dengan akun dan MFA. Tidak ada kiosk atau `PROXY` untuk fitur di tabel ini, dan karyawan kelas C tidak memegangnya di rilis awal.
- Kursi `KUOTA` berpemangku lebih dari satu tidak boleh memegang EX atau `CADANGAN` **[P]**. PLT yang efektif menangguhkan fitur pemangku definitif; PLH aktif hanya saat definitif tidak efektif **[P]**. `X` tidak diwariskan PLT, dan perannya untuk fitur kritis diisi `CADANGAN`.
- Policy memakai `kursi_aktif_saya()`. Tugas di kursi lain milik orang yang sama tampil sebagai lencana jumlah tanpa isi.
- **Job panjang, ekspor, dan notifikasi dimiliki kursi** (F15.5). Hak diperiksa tiap potongan dan saat commit dengan `clock_timestamp()`, serta saat berkas dibuat, dikirim, dan diunduh. Unduhan diproksi server. Sesi support ditolak untuk data fitur ini, dan penampil audit memakai hak objek asal.
- **Subcakupan:** `SALUR.SUSUN_BATCH` dan `REKON.COCOKKAN` per `REKENING_SUMBER`, `SALUR.SETUJUI_BATCH` per `JENJANG`; `'*'` bertumpuk dengan semua nilai. Subcakupan hanya satu dimensi: rekening sumber bagi penyetuju berjenjang diperiksa RPC dan **tidak dijamin database**.
- Pemisahan tugas dihitung per orang dan mengalahkan fitur kursi: pemegang dua fitur tidak bisa memakainya pada rekap, batch, atau transfer yang sama. Tiga peran tunai wajib tiga orang.
- Penunjukan penandatangan bupot di Coretax (P7.1) tetap dilakukan tenant; mengganti pemangku kursi memunculkan tugas memperbaruinya di portal.
- `UMUM_KARYAWAN`: lihat status pembayaran, bupot, dan rekening sendiri, serta ajukan perubahan rekening. Hak lihat Pusat Kepatuhan milik Auditor dan Direksi melekat (F10.9) dan bukan fitur khusus, tidak bisa dieksklusifkan atau dicabut.
- Bukti terima karyawan di kiosk (P3.4) adalah tindakan penerima, bukan fitur khusus.

---

## 4. Model data (ringkas)

```
penyaluran:  bank_tenant, rekening_sumber, instruksi_bayar(+_versi), permintaan_ubah_rekening,
             approval_khusus, template_file_bank(+_versi), rekap_finance(+_versi), baris_rekap,
             batch_bayar, transfer, bukti_bayar, amplop_tunai, bukti_terima_tunai,
             berita_acara_unclaimed, kuasa_penerima (periode berlaku);
             batch_bayar.sumber_batch dan transfer.sumber_id (RUN / KASBON / UANG_MUKA_DINAS / KLAIM)
rekonsiliasi: impor_mutasi, baris_mutasi, pasangan_rekonsiliasi, exception_rekonsiliasi
akuntansi:   peta_akun, jurnal, baris_jurnal
instansi:    skema_dokumen_instansi(+_versi; global), dokumen_instansi (bupot / berkas BPJS),
             baris_dokumen_instansi, batch_ekspor, kiriman (kanal kirim), status_kiriman,
             impor_data_portal
kepatuhan:   kewajiban (entitas × kode_aturan × masa), bukti_kewajiban, temuan_risiko,
             hari_raya_thr (per hubungan_kerja; merujuk kalender_hari_libur milik Fase 1),
             dasar_hari_raya_seragam (dokumen PK/PP/PKB), kursi_penandatangan_bupot, salinan_worm
```

- Rekening karyawan tidak punya tabel sendiri. Rekening disimpan di `orang_sensitif` (P4.1) dan dipakai juga oleh fase 3. Tabel penyaluran dan rekonsiliasi di atas dimiliki dokumen ini; PRD Fase 3 hanya menambah tabel khusus adapter.
- Semua tabel tenant ber-`tenant_id` dengan RLS `tenant_id = (select tenant_saya())` (dievaluasi sekali per statement, audit akhir #30) dan masuk uji isolasi N1. Tabel global (`skema_dokumen_instansi`, `kalender_hari_libur` milik Fase 1) masuk daftar putih baca-saja (audit R1).
- Tabel effective-dated (`instruksi_bayar`, `hari_raya_thr`) memakai `berlaku daterange '[)'` + `dicatat_pada` + `dicatat_sampai` (default `infinity`) + `koreksi_id`, dengan EXCLUDE berpredikat `dicatat_sampai = 'infinity'` (F2.5).
- `transfer`, `bukti_bayar`, `bukti_terima_tunai`, `jurnal`, `status_kiriman`, dan riwayat status dokumen bersifat **append-only**: perubahan status ditulis sebagai baris baru. Koreksi memakai mode koreksi (F9) atau jurnal balik.
- NIK, NPWP, foto bukti terima, dan geotag bertingkat data `SPESIFIK`; nomor rekening `TERBATAS` dengan perlakuan `SPESIFIK` (F5.2). Semuanya terenkripsi sisi aplikasi dengan envelope per tenant, dicari lewat blind index HMAC, dan dimasking (model data PRD Fase 0, audit T10).
- `baris_rekap` dan `transfer` non-gaji menyimpan id pengajuan sumber, bukan `hasil_gaji_id`; tepat satu sumber terisi (CHECK). Tabel `kasbon`, `klaim`, dan `uang_muka_dinas` milik PRD Kalkulator.
- `baris_rekap`, `transfer`, dan `baris_dokumen_instansi` bersumber run menyimpan `hasil_gaji_id` dan versi run, sehingga setiap angka keluaran bisa ditelusuri ke jejak hitung (G5.1).
- **Pemetaan retensi (F13.5, audit akhir #25):**

  | Data | Kelas | Arah |
  |---|---|---|
  | Bupot, XML, SPT, berkas BPJS, `kiriman`, `status_kiriman`, data impor portal | `BERKAS_INSTANSI` (10 tahun sejak akhir tahun buku, salinan di Indonesia) | `HANYA_NAIK` |
  | Rekap dan berkas keluaran penyaluran (gaji, kasbon, uang muka, klaim), batch, transfer, bukti bayar, amplop, bukti terima tunai, kuasa, instruksi bayar, `approval_khusus`, `permintaan_ubah_rekening` | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Jurnal, peta akun, impor mutasi, pasangan dan exception rekonsiliasi | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Kewajiban, bukti kewajiban, temuan risiko, `hari_raya_thr` dan dasarnya | `PAYROLL_DAN_BUKTI_HAK` | `HANYA_NAIK` |
  | Template bank dan skema dokumen yang dipakai keluaran | Mengikuti keluaran yang memakainya | `HANYA_NAIK` |
  | Log audit dan log akses baca dokumen ini | `AUDIT`, tidak lebih pendek dari objek yang diaudit | `HANYA_NAIK` |

- **Kode aturan untuk registri F10 (audit akhir #23).** Milik dokumen ini: semua kode P11.1 kecuali yang disebut di baris berikut, `THR_DENDA_PERSEN`, `BPJS_TK_DENDA`, `PPH21_DENDA_LAPOR`, `THR_HARI_RAYA_SERAGAM`, `PDS_UPAH_KURANG`, `PDS_PESERTA_KURANG`, `PDS_PROGRAM_KURANG`, `PDS_TUNGGAKAN`, `PDS_DIKELOLA_LAIN`, `PDS_STATUS_TANPA_DASAR`, `BATAS_SHEET_PER_WORKBOOK`, `KUASA_SEKALI_BAYAR`. Dipakai dari pemilik lain: `UANG_MUKA_LEWAT_BATAS`, `KLAIM_BUKTI_GANDA`, `POTONGAN_MAKS_50`, `UPAH_DENDA_TERLAMBAT`, `THR_BESARAN`, `BRUTO_IURAN_PEMBERI_KERJA` (kalkulator); `WLKP_LAPOR`, `WLKP_PERISTIWA` (Fase 1); `PKWT_PENCATATAN`, `PKWT_PERPANJANGAN_H7`, `ALIH_DAYA_TRANSISI` (Fase 0); `LOWONGAN_LAPOR` (Fase 4); metode transfer B4.5 (Fase 3); `MASA_TUNGGU_REKENING_MIN` (Fase 0, usulan 3 hari kerja, keputusan pemilik). Kode yang tidak terdaftar di registri menggagalkan CI.
- Kontrak antarmuka kanal kirim dan kanal bayar didefinisikan sebagai tipe di schema `private`. Implementasi kanal hanya dipanggil dari RPC yang memeriksa `boleh(aksi, objek)`.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| PN1 | Kinerja ekspor | Rekap 50.000 karyawan (workbook terpecah sesuai P1.2 + Ringkasan gabungan) atau ZIP 50.000 PDF selesai ≤15 menit termasuk enkripsi, di worker persisten (bukan Edge Function), dengan progres terlihat. Pembukaan setiap pecahan di Excel Finance diuji sebelum rilis |
| PN2 | Kinerja XML | 50.000 bupot tervalidasi dan diekspor ≤5 menit, termasuk pemecahan batch |
| PN3 | Ketepatan | Total neto rekap, total file bank, total transfer, dan total jurnal pembayaran sama dengan total run sampai rupiah terakhir. Total PPh di XML = total PPh run = total PPh di slip. Diuji otomatis di CI untuk setiap jenis keluaran |
| PN4 | Determinisme | Ekspor ulang dari run dan versi skema yang sama menghasilkan isi identik (hash isi sebelum enkripsi sama) |
| PN5 | Idempotensi | Persetujuan batch, pencatatan status, dan impor mutasi yang diulang tidak menggandakan apa pun |
| PN6 | Keamanan berkas | 100% berkas keluaran berisi gaji atau rekening terenkripsi AES-256. Uji CI gagal bila ada jalur ekspor tanpa enkripsi, atau bila basis data menyimpan kata sandi atau hash kata sandi berkas |
| PN7 | Rekonsiliasi | ≥95% transfer `MANUAL_TRANSFER` dengan kode referensi di keterangan transfer cocok otomatis pada data uji |
| PN8 | Ketersediaan tenggat | Job kalender tenggat berjalan tiap jam (P11.1), gagal memicu alarm, dan pengingat terkirim paling lambat pukul 08.00 waktu entitas (F1.4) |
| PN9 | Keteruraian | Setiap galat validasi XML dan berkas BPJS menyebut karyawan, kolom, nilai, dan langkah perbaikan dalam bahasa manusia (N10) |
| PN10 | Retensi dan salinan | Salinan WORM di Indonesia dicocokkan hash-nya setelah setiap penyalinan; selisih memicu alarm (P13.5) |

---

## 6. Kriteria penerimaan

1. Rekap hanya bisa dibuat dari run `DIKUNCI`. Ekspor Excel menghasilkan sheet Ringkasan plus satu sheet per karyawan, nama sheet unik ≤31 karakter, dan kontrol total sama dengan total run. Di atas batas sheet, workbook terpecah dengan Ringkasan gabungan yang totalnya tetap sama.
2. Ekspor PDF menghasilkan ZIP terenkripsi berisi satu PDF terenkripsi per karyawan bernama `<periode>_<NIK karyawan>_<nama>.pdf` dan berkas RINGKASAN. Berkas tidak bisa dibuka tanpa kata sandi, kata sandi hanya ditampilkan sekali, tidak ada kata sandi maupun hash-nya yang tersimpan, dan log ekspor memuat hash berkas.
3. Pengguna yang menyusun atau mengekspor rekap tidak bisa mencatat konfirmasi pembayaran rekap itu. HR yang mencatat `DIBAYAR` tanpa unggahan bukti ditolak. Finance dengan akun bisa mencatat status, tetapi tidak bisa mengubah nominal apa pun.
4. Baris `GAGAL` bisa dimasukkan ke rekap susulan tanpa mengubah angka gaji, rekap asal tetap utuh, dan run baru berstatus `DIBAYAR` setelah semua baris tertangani dan terekonsiliasi.
5. Pembuat batch tidak bisa menyetujui batch yang sama. Mengirim persetujuan dua kali dengan `idempotency_key` yang sama menghasilkan satu persetujuan. Transfer `FAILED` hanya bisa diulang lewat batch baru yang disetujui ulang.
6. Batch `CASH` yang penyiap, juru bayar, atau verifikatornya orang yang sama ditolak. Amplop tanpa bukti terima tidak bisa `SUCCESS`. Amplop yang melewati batas menjadi `UNCLAIMED` dengan berita acara dan tetap tercatat sebagai Utang Gaji di jurnal.
7. Perubahan rekening tanpa persetujuan orang kedua tidak berlaku. Rekening yang disetujui di dalam masa tunggu tidak dipakai di run berjalan, kecuali dipercepat lewat approval khusus dua orang dengan dokumen yang berlaku untuk satu transfer. Masa tunggu tenant yang lebih pendek dari `MASA_TUNGGU_REKENING_MIN` ditolak. Karyawan menerima notifikasi perubahan.
8. Template file bank buatan tenant menghasilkan berkas sesuai definisi kolom, checksum, dan kontrol total. Template versi lama tidak bisa diedit, dan setiap unduhan berkas tercatat di audit.
9. Impor mutasi CSV atau MT940 mencocokkan transfer otomatis berdasarkan kode referensi dan nominal. Selisih nominal, mutasi tanpa pasangan, dan transfer ganda masuk antrean exception. Mengimpor berkas mutasi yang sama dua kali ditolak.
10. Run `DIKUNCI` menghasilkan jurnal akrual yang seimbang. Transfer `SUCCESS` terekonsiliasi menghasilkan jurnal pembayaran. Koreksi menghasilkan jurnal balik, dan jurnal lama tidak berubah.
11. Ekspor XML BPMP menolak karyawan dengan NIK 15 digit atau NIK yang tidak cocok dengan NPWP 16 digit miliknya, dengan laporan galat per baris. Total PPh di XML sama dengan total di run dan slip. Tidak ada layar yang bisa mengubah nilai bupot.
12. Masa pajak dengan skema versi lama tetap diekspor memakai versi lama walau versi baru sudah ditambahkan. Bupot dalam jumlah di atas batas unggah dipecah menjadi beberapa berkas berurutan dengan total per berkas.
13. Bupot berpindah `DRAFT → DIEKSPOR → DIUNGGAH → FINAL` hanya dengan nomor bupot, dan ke `ERROR` hanya dengan pesan galat. Bupot `ERROR` yang diperbaiki diekspor sebagai versi baru, dan versi lama tetap terbaca.
14. Berkas SIPP dan eDabu memuat semua karyawan berstatus `IKUT` dengan upah lapor sama dengan dasar upah run. Tidak ada cara (UI maupun API) untuk menurunkan upah lapor atau mengeluarkan karyawan `IKUT` dari berkas.
15. Impor data peserta portal dengan upah terdaftar lebih kecil dari dasar upah run, satu karyawan aktif yang tidak terdaftar, dan entitas usaha besar tanpa JP menghasilkan tiga temuan PDS di Pusat Kepatuhan. Temuan tidak bisa ditutup tanpa alasan.
16. Kalender tenggat menampilkan `PPH21_SETOR` tanggal 15 dan `PPH21_LAPOR` tanggal 20 bulan berikutnya dengan badge `PERLU_CEK`. Bila tanggal itu hari libur atau cuti bersama, tenggat bergeser sesuai `geser_libur` kode itu. Mengganti nilai rule set dengan versi baru mengubah kalender tanpa rilis kode.
17. Kewajiban yang lewat tenggat tanpa bukti berstatus `TERLAMBAT` dan tetap tampil sampai bukti dicatat. `TIDAK_BERLAKU` tidak bisa dipilih manual bila predikat penerapan menyatakan kewajiban berlaku.
18. Data belum lengkap menampilkan karyawan tanpa NPWP, tanpa KPJ untuk status `IKUT`, dan entitas tanpa akun Coretax tercatat, masing-masing dengan tautan perbaikan. Aplikasi tidak menyediakan isian kredensial Coretax.
19. Karyawan yang THR-nya belum `DIBAYAR` pada H-7 hari raya miliknya muncul sebagai pelanggaran dengan perkiraan denda dari rule set. Tidak ada komponen denda yang terbentuk otomatis di slip.
20. Pengguna tenant A tidak bisa membaca rekap, transfer, mutasi, bupot, berkas BPJS, atau temuan milik tenant B lewat UI, API, maupun storage (N1).
21. Dua karyawan dengan nama dan NIK yang menghasilkan nama sheet sama setelah disaring (termasuk beda huruf besar-kecil) tetap mendapat nama unik ≤31 karakter. Nama yang memuat `/ * ? : \ [ ]` tidak menggagalkan ekspor.
22. Kegagalan pada langkah enkripsi menggagalkan ekspor dan tidak meninggalkan berkas polos yang bisa diunduh. Kata sandi yang hilang hanya bisa diatasi dengan ekspor ulang, dan versi rekap lama `DIGANTIKAN`.
23. Saran metode: Rp200 juta ke bank peserta = BI-FAST; 25 transaksi ke bank peserta yang siap = BI-FAST bulk, sedangkan 19 transaksi tidak; Rp600 juta = SKN atau RTGS; Rp1,2 miliar = RTGS; tujuan BPR atau non-peserta tidak disarankan BI-FAST. Tepat Rp100 juta menampilkan `PERLU_CEK`. Mengganti rule set mengubah saran tanpa mengubah kode.
24. `SUCCESS → RETURNED` dengan bukti berhasil: jurnal balik terbentuk, exception terbuka, baris rekap menjadi `GAGAL`, dan run diberi penanda `ADA_PENGEMBALIAN`. `SUCCESS → PENDING` ditolak.
25. Kode referensi yang dibangkitkan ≤14 karakter alfanumerik, unik per tenant, dan tidak memuat NIK atau rekening. Transfer tanpa kepastian yang melewati tengah malam tetap `PENDING` dan tidak bisa dikirim ulang dengan kunci lama.
26. Pembayaran lewat kuasa tanpa periode memunculkan peringatan wajib beralasan. Di luar periode yang tercatat, pembayaran ditolak. `KUASA_SEKALI_BAYAR` tidak aktif secara default. Bila diaktifkan, pemakaian kedua ditolak dengan label `KEBIJAKAN_PLATFORM`, bukan kewajiban hukum.
27. MT940 dengan 60F + mutasi ≠ 62F, saldo awal yang tidak sama dengan 62F sebelumnya, atau 28C melompat ditandai `SALDO_TIDAK_SAMBUNG` dan menahan pencocokan otomatis. Rekening tag 25 yang berbeda dari rekening sumber ditolak.
28. Bupot magang keluar sebagai BP21. BPMP bisa `FINAL` tanpa PDF dengan bukti status Coretax, dan karyawan tidak melihat tombol unduh PDF BPMP.
29. Ekspor BPA1 untuk karyawan ber-NPWP `9990000000999000` ditolak dengan pesan langkah perbaikan. BPMP dan BP21 untuk karyawan yang sama diekspor dengan peringatan. Sejak Oktober karyawan itu tampil di data belum lengkap.
30. Pembetulan bupot dengan penanda `TIDAK_BISA_DIBETULKAN` memunculkan peringatan wajib beralasan dan tercatat di pengecualian. BP21 kedua untuk orang, kode objek, dan masa yang sama tidak dibuat bila tenant memakai mode per masa.
31. Karyawan yang keluar 15 September menampilkan `PPH21_BPA1_SERAH` 31 Oktober dan, bila lebih potong, `PPH21_LEBIH_POTONG_KEMBALI` 31 Oktober.
32. `PPH21_DTP_2026_AKHIR` tampil 31 Januari 2027 tanpa digeser, dengan target internal 29 Januari 2027.
33. `BPJS_KES_SETOR` tampil tanggal 10 dan `BPJS_TK_SETOR` tanggal 15. Bila 15 jatuh di hari libur, hanya BPJS TK yang bergeser.
34. Kalender menampilkan semua kode P11.1 per entitas dengan `tingkat_bukti`. `DANA_CADANGAN_PESANGON` tampil tanpa tanggal, dan `ALIH_DAYA_TRANSISI` menampilkan `BERTENTANGAN`. PKWT yang ditandatangani Jumat memunculkan `PKWT_PENCATATAN` tiga hari kerja kemudian, dan pesannya tidak menyebut "menjadi PKWTT".
35. Entitas di Jayapura dan Jakarta pada 30 November 16.30 UTC dinilai dengan tanggal lokal masing-masing. Linter CI menolak `current_date` di SQL bisnis.
36. Satu hari raya untuk semua karyawan tanpa unggahan PK/PP/PKB memunculkan peringatan wajib beralasan dan masuk pengecualian. Dengan dokumen, tenggat semua karyawan mengikuti hari raya itu tanpa pengecualian.
37. Karyawan PKWTT yang di-PHK pada H-20 ada di daftar THR. Karyawan PKWT yang berakhir sebelum hari raya tidak ada.
38. Upah Rp5.000.000 terlambat 10 hari menampilkan perkiraan Rp1.350.000 (27%) dari kalkulator dengan rincian per hari dan badge `PERLU_CEK`, tanpa komponen di slip. THR Rp5.000.000 terlambat menampilkan Rp250.000.
39. Berkas SIPP memisahkan TK mendaftar dan TK lanjutan serta mempertahankan nama berkas templat. Karyawan `WNA_TIDAK_BISA_JP_JKP` tidak menghasilkan temuan "program kurang". Tunggakan JKK 3 bulan menghasilkan temuan risiko tinggi.
40. Menghapus bupot, XML, atau jurnal sebelum 10 tahun ditolak dengan label `KEBIJAKAN_PLATFORM`, dan tenant tidak bisa menurunkan masa simpan. Salinan WORM di Indonesia tanpa hash yang cocok memicu alarm.
41. Penghapusan kunci data tenant (crypto-shredding) ditolak bila ada dokumen pajak <10 tahun tanpa salinan lain yang terbaca.
42. Tidak ada pengaturan di aplikasi untuk memakai kredensial bank milik platform atau menampung dana tenant.
43. Memusnahkan kunci `BIOMETRIK` seseorang tidak mengubah keterbacaan bupot, jurnal, bukti bayar, atau auditnya. Memusnahkan kunci `GAJI` orang dengan bupot berumur 3 tahun tanpa salinan lain ditolak.
44. Entitas dengan modul BPJS Off tidak menghasilkan berkas, tetapi bruto BPMP/BPA1 tetap memuat JKK, JKM, dan BPJS Kesehatan pemberi kerja (contoh Rp10.000.000 + Rp454.000 = Rp10.454.000).
45. `DIKELOLA_LAIN` yang lengkap (pengelola, nomor, bukti) masuk `pengecualian_kepatuhan` dan jumlah P10. Yang tidak lengkap juga menjadi temuan `PDS_DIKELOLA_LAIN`.
46. Mengaktifkan modul `KEPATUHAN_INSTANSI` atau `PENYALURAN_FILE_BANK` di produksi tanpa entri `register_dpia` tertutup ditolak.
47. Setiap penolakan menyebut macamnya (format/skema, keamanan, `KEBIJAKAN_PLATFORM`). Uji CI memastikan tidak ada aturan `PERLU_CEK` yang menolak keras.
48. `APPROVAL_KHUSUS` yang salah satu penyetujunya maker, pengaju, atau pemilik rekening ditolak, termasuk lewat delegasi atau eskalasi F14. Dua persetujuan oleh orang yang sama dihitung satu.
49. `PKWT_PENCATATAN` untuk perjanjian yang ditandatangani Jumat tanpa libur jatuh pada Rabu. `LOWONGAN_LAPOR` dan `DANA_CADANGAN_PESANGON` tampil tanpa tanggal (`TANPA_TANGGAL`) dan tidak pernah `TERLAMBAT`.
50. Peristiwa perusahaan tertanggal 1 Maret 2027 memunculkan `WLKP_PERISTIWA` 31 Maret 2027 (30 hari setelahnya), terpisah dari `WLKP_LAPOR` Desember.
51. Log audit untuk bupot berumur 11 tahun yang masih disimpan tidak terhapus, dan kelas retensi setiap tabel §4 bisa ditanyakan dari katalog.
52. `KUASA_SEKALI_BAYAR` tidak aktif sampai diputuskan pemilik, dan kuasa berperiode dipakai beberapa kali dalam periodenya tanpa penolakan.
53. Uji CI menolak policy tabel tenant yang memanggil `tenant_saya()` tanpa `(select …)`.
54. Mengubah tanggal hari raya di `kalender_hari_libur` Fase 1 mengubah tenggat THR dan pergeseran tenggat tanpa master kedua.
55. Batch kasbon 3 orang (Rp6.000.000, Rp2.500.000, Rp1.500.000) bertotal Rp10.000.000, sama dengan total pengajuan. Nominal batch tidak bisa diedit, dan kasbon tanpa perjanjian final ditolak masuk batch.
56. Batch yang mencampur gaji dan klaim ditolak. Kanal `BANK_API`, `AGGREGATOR`, dan `EWALLET` tidak bisa dipilih untuk sumber non-gaji.
57. Penyetuju batch klaim yang juga penerima, pembuat batch, atau penyetuju klaim di batch itu ditolak, termasuk lewat kursi lain yang dirangkap.
58. Satu klaim di dua batch aktif ditolak database. Transfer `FAILED` hanya diulang di batch baru.
59. Pencairan kasbon Rp6.000.000 `SUCCESS` menjurnal Dr Piutang Karyawan / Cr Bank Rp6.000.000. Dua cicilan Rp1.000.000 menyisakan piutang Rp4.000.000. `RETURNED` sesudahnya menjurnal Dr Bank Rp6.000.000 / Cr Piutang Karyawan Rp4.000.000 / Cr Utang Pengembalian Karyawan Rp2.000.000, saldo kasbon Rp0.
60. Uang muka Rp3.000.000 dengan realisasi Rp2.600.000 dan pengembalian Rp400.000 menjurnal seimbang dan menyisakan saldo Uang Muka Dinas Rp0. Realisasi Rp3.450.000 menjurnal Utang Klaim Rp450.000.
61. Pengembalian Rp400.000 di mutasi masuk dicocokkan ke uang muka dinasnya. Selisih Rp50.000 membuka exception tanpa menahan status run gaji.
62. Klaim lewat payroll tidak menghasilkan jurnal Utang Klaim, dan klaim lewat batch tidak menambah utang gaji.
63. Reshuffle kursi `SALUR.SETUJUI_BATCH` memindahkan hak pada tanggal efektif. Kursi kedua dengan fitur dan entitas yang sama ditolak. Kursi kosong = hanya `CADANGAN`-nya yang bisa menyetujui, tercatat di Pusat Kepatuhan, dan berhenti saat pemegang utama efektif lagi.
64. Pemegang `SALUR.SUSUN_REKAP` yang juga memangku `SALUR.TERIMA_REKAP` tidak bisa mencatat `DIBAYAR` rekap yang ia susun. Auditor dan Direksi tetap melihat Pusat Kepatuhan, dan hak itu tidak bisa dieksklusifkan.
65. Mengganti pemangku `INSTANSI.TANDA_TANGAN_BUPOT` memunculkan tugas memperbarui penunjukan di Coretax. PLT tidak mewarisinya; `CADANGAN` menggantikannya bila ditunjuk juga di Coretax.
66. Finance tanpa akun: rekap tetap jalan lewat email, dan kursi HRD terdaftar pemegang `SALUR.TERIMA_REKAP` mencatat `DIBAYAR` dengan bukti. Pembuat rekap yang memangku kursi itu ditolak, dan cadangannya aktif untuk rekap itu saja.
67. Penutup exception yang juga pencatat status atau pencocoknya ditolak. `REKON.COCOKKAN` saja tidak bisa menutup exception.
68. Batch senilai apa pun tidak disetujui lewat delegasi atau eskalasi ke orang tanpa `SALUR.SETUJUI_BATCH`. Dua kursi `JENJANG` berbeda boleh memegangnya; `'*'` bersama `JENJANG` 1 ditolak database.
69. `TUNAI.*` lewat kiosk, `PROXY`, tanpa MFA, atau oleh kelas C ditolak. Tiga orang berbeda tetap diwajibkan.
70. Pemegang `SALUR.SUSUN_REKAP` yang di-Copot di tengah ekspor 50.000 karyawan menghentikan job pada potongan berikutnya dan berkasnya tidak bisa diunduh. Unduhan lama oleh pemangku lama ditolak lewat proksi server, dan pengganti bisa mengunduhnya.
71. Sesi support tidak bisa membuka rekap, batch, rekening, atau bupot. Penampil audit tanpa hak objek asal hanya melihat metadata.
72. Klaim Rp1.000.000 dengan nominal sama di 6 periode berturut-turut, dan per diem tanpa bukti perjalanan, menghasilkan `PDS_PEMBAYARAN_NON_GAJI`. Temuan tidak bisa ditutup tanpa alasan.
73. `PENYALURAN_FILE_BANK` ditolak go-live bila `SALUR.SETUJUI_BATCH` tanpa cadangan atau `SALUR.APPROVAL_KHUSUS` kurang dari dua kursi efektif. Kode fitur dan jenis pengajuan di P14 dan P3.2a sama dengan F7.10 dan F14.10–F14.11.

---

## 7. Ketergantungan

| Ketergantungan | Status | Dampak |
|---|---|---|
| Fondasi (PRD Fase 0) | Draf v0.9 | RLS, audit, rule set, `cek_kepatuhan`, kepesertaan BPJS, dan masking wajib ada lebih dulu |
| Kalkulator gaji (PRD Fase 2) | Draf v0.6 | Run `DIKUNCI`, `hasil_gaji`, dan jejak hitung adalah satu-satunya sumber angka. Status run G4.1 diperluas (lihat pertanyaan terbuka 1) |
| Template dan converter XML resmi DJP | Halaman ditemukan, berkas belum dibuka (riset 07 §3) | Skema P7.2 tidak bisa dibuat tanpa dokumen resmi. Versi skema berganti per masa pajak |
| Templat unggah SIPP dan eDabu | Belum dicek | Format P8.4 `PERLU_CEK`. Perlu akun uji tenant untuk mengunduh templat |
| Format file bank dan mutasi (BCA, Mandiri, BRI, BNI, CIMB, dll.) | Kolom belum ditemukan (riset 09 §6) | Pustaka template contoh `PERLU_CEK`. Tenant tetap bisa menyusun template sendiri |
| `kalender_hari_libur` global (Fase 1) | Data global, diperbarui tahunan | Tenggat P11.1 dan THR P12.3 |
| Modul integrasi bank ([PRD Fase 3](PRD-FASE-3-INTEGRASI-BANK.md)) | Draf v0.6 | Memakai enum kanal dan kontrak antarmuka P2.2 dan P9.2 |
| PJAP Coretax (fase 6) | Ditunda | Implementasi kanal kirim baru di P9.3 |
| Pencocokan naskah UU 27/2026 dengan PDF resmi BPK (F10.4) | Dibaca dari salinan cermin, belum dicocokkan | Aturan THR, upah, PKWT, dan kewajiban kelembagaan tetap `PERLU_CEK` |
| Naskah PP 33/2026 dan bunyi PER-11/PER-12 | Belum dicocokkan (riset 07 §10) | Nilai terkait tetap `PERLU_CEK` |
| Opini hukum lokasi data (hosting sudah diputuskan: N12 fase 0) | Menunggu opini hukum | Go-live produksi tertutup (P13.5) |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Berkas gaji bocor lewat email | Enkripsi AES-256 wajib tanpa opsi mati, kata sandi sekali tampil dan dikirim lewat kanal berbeda, rekening tersamar, log ekspor dengan hash (P1.4, P13) |
| Dana kembali setelah dinyatakan sukses | `SUCCESS → RETURNED` dengan jurnal balik dan exception (P3.1) |
| Pengalihan gaji lewat perubahan rekening palsu | Maker-checker, bukti kepemilikan, masa tunggu, notifikasi ke karyawan, deteksi rekening dipakai bersama (P4) |
| Status `DIBAYAR` dicatat tanpa uang benar-benar keluar | Bukti wajib, pencatat ≠ penyusun, rekonsiliasi mutasi sebelum run `DIBAYAR` (P1.8, P5.5) |
| Skema XML Coretax berubah mendadak | Skema berversi per masa pajak sebagai data, bukan kode. Versi baru bisa ditambah Super Admin tanpa rilis (P7.2) |
| Format SIPP/eDabu atau file bank berubah | Template deklaratif berversi dengan uji berkas contoh (P2.4, P8.4) |
| Tenant meminta "sesuaikan upah lapor BPJS" (PDS) | Tidak ada fitur itu (X2). Upah lapor terikat ke run. Penolakan berdasar bagian 10 dan 11 PRD Fase 0 |
| Tenggat salah karena aturan berubah atau tafsiran sekunder | Semua tenggat di rule set `PERLU_CEK` dengan sumber, badge di UI, verifikasi oleh Super Admin dengan pemverifikasi tercatat (F10.4) |
| Penyimpanan data agama untuk THR melanggar prinsip minimisasi | Field hari raya THR terpisah, berisi nilai minimal, dimasking, dan bisa ditetapkan seragam oleh tenant (P12.3) |
| Rekap Excel 50.000 sheet tidak bisa dibuka | Pemecahan workbook otomatis dengan Ringkasan gabungan (P1.2), uji buka PN1 |
| Dokumen pajak hilang atau hanya ada di luar Indonesia | Retensi 10 tahun dan salinan WORM di Indonesia (P13.1, P13.5) |
| Antrean exception menumpuk dan diabaikan | Exception berumur di atas ambang tampil di Pusat Kepatuhan dan menahan status run `DIBAYAR` (P5.5, P11.6) |

---

## 9. Pertanyaan terbuka

1. **Status run kalkulator.** G4.1 berakhir `DIREKAP_KE_FINANCE → DIBAYAR`. Usulan dokumen ini: run `DIBAYAR` hanya setelah semua rekap selesai **dan** terekonsiliasi (P1.10, P5.5). Perlu disetujui dan diselaraskan di PRD Kalkulator.
2. ~~`BANK_FILE` di fase 2~~ **Diselaraskan (28 November 2026):** `BANK_FILE` adalah modul tersendiri `PENYALURAN_FILE_BANK` di katalog Tingkat 1, terpisah dari `INTEGRASI_BANK` fase 3.
3. **Masa tunggu perubahan rekening:** usulan nilai kebijakan perusahaan 3 hari kerja. Lantai platform `MASA_TUNGGU_REKENING_MIN` diusulkan 3 hari kerja (audit akhir #23), menunggu keputusan pemilik.
4. ~~Tenggat BPJS~~ **Terjawab (riset 07):** BPJS Ketenagakerjaan tanggal 15 bulan berikutnya, BPJS Kesehatan tanggal 10. Status tetap `PERLU_CEK` sampai naskah dicocokkan.
5. **Kecocokan NIK–NPWP.** Cukup perbandingan data internal di fase 2, atau perlu verifikasi lewat mitra (fase 6)?
6. **Batas unggah XML Coretax** untuk bupot PPh 21 tidak ditemukan (riset 07 §3). Ditutup dengan uji unggah di akun tenant.
7. **Bukti `SELESAI` kewajiban:** apakah NTPN wajib, atau cukup unggahan bukti setor?
8. ~~Hari raya THR seragam per tenant~~ **Terjawab (riset 06 §2.10):** boleh bila disepakati dan tertulis di PK, PP, atau PKB, dengan dokumen diunggah (P12.3).
9. **Batas waktu `UNCLAIMED`** untuk amplop tunai dan perlakuan uang yang tidak diambil dalam jangka panjang.
10. **Menunggu keputusan pemilik (tidak diputuskan di sini):** paket Supabase dan penyedia KMS/WORM, serta batas sheet per workbook (usulan 250).
11. **Opini hukum:** retensi payroll terhadap minimisasi PDP, dan lokasi dokumen pajak (KUP Pasal 28 ayat (11)).
12. **Usulan yang belum diputuskan (audit akhir #27):** `KUASA_SEKALI_BAYAR` (satu kuasa untuk satu kali bayar) dan apakah default-nya aktif.
13. **Usulan P14 yang belum diputuskan:** isi paket contoh dan default **[P]** audit fitur jabatan (kelas C tanpa fitur khusus, cadangan aktif segera, delegasi bebas ditolak, pencatat `DIBAYAR` = kursi HRD bila Finance tanpa akun), serta syarat bukan pembuat dan bukan penyetuju pengajuan pada batch non-gaji (P2.7).
14. Kanal `BANK_FILE` untuk batch non-gaji (P2.7) adalah usulan; transfer bank otomatis non-gaji tetap di luar lingkup Fase 3.

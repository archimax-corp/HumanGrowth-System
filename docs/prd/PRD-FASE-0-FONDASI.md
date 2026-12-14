# PRD Fase 0: Fondasi

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.14 (draf, hasil implementasi mode mandiri dan impor Archimax)
**Tanggal:** 30 November 2026
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Dasar:** [00-RISET-UTAMA.md](../riset/00-RISET-UTAMA.md) beserta keputusan pemilik di bagian 10 dan 10a, serta riset [06 ketenagakerjaan](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [07 pajak, BPJS, PDP](../riset/07-pajak-bpjs-pdp.md), dan [08 teknis](../riset/08-verifikasi-teknis.md).
**Audit:** [AUDIT-PRD-FASE-0-2026-11-28.md](../audit/AUDIT-PRD-FASE-0-2026-11-28.md) dan [AUDIT-LINTAS-PRD-2026-11-28.md](../audit/AUDIT-LINTAS-PRD-2026-11-28.md). Kode temuan dirujuk di teks dengan awalan kata "audit".
**Perubahan v0.15 (keputusan pemilik 14 Desember 2026):** MFA **opsional** untuk semua akun, termasuk Super Admin dan kelas A. Ini mengalahkan setiap kata "wajib MFA" di dokumen ini (F6.2, F15.5, F15.15, N5). Akun yang sudah memasang MFA tetap ditolak di RLS dan RPC sebelum kodenya benar. Risiko yang diterima: kata sandi yang bocor cukup untuk masuk, dan kendali dua orang bisa ditembus HRD lewat reset kata sandi penyetuju tanpa MFA.
**Perubahan v0.14 (permintaan pemilik 12 Desember 2026):** aplikasi bisa dipakai di satu komputer tanpa layanan luar (**mode mandiri**: `pasang`, `jalan`, `cadangkan`, `pulihkan`, `reset-admin`). Cadangan harian diuji dengan benar-benar menyalakannya; basis data kunci hanya menyimpan salinan terakhir supaya kunci yang dimusnahkan ikut hilang. Struktur (unit, kursi) dan hak kursi diatur dari layar; kursi yang ditutup pada tanggal bukanya dianggap batal. Wizard memberi HRD hak `IMPOR.JALANKAN` dan Direktur hak `KEPATUHAN.SETUJUI_ATRIBUT`. **Impor cadangan karyawan Archimax (JSON)**: satu transaksi untuk unit, kursi berkuota, garis atasan, orang, hubungan kerja, dan data sensitif; pratinjau menjalankan transaksi yang sama lalu membatalkannya; pencocokan orang lewat data asal, NIK, lalu nama; orang yang sudah ada hanya dilengkapi bagian kosongnya; baris asli disimpan utuh terenkripsi sebagai `DATA_ASAL`. Data diri bertambah 15 kolom, dan foto karyawan disimpan di basis data sendiri dengan akses RLS. Pengunduhan foto hanya boleh ke penyimpanan publik Supabase (cegah SSRF). Kontrak yang mulai sebelum 28 Oktober 2026 belum punya aturan durasi di katalog; pratinjau hanya memberi catatan bila lebih dari 5 tahun.

**Perubahan v0.13 (keputusan pemilik 1 Desember 2026 dan hasil implementasi F6):** repo menjadi **open source**, dan Super Admin bawaan bernama `Admin` dengan kata sandi awal yang dicetak saat pemasangan. Karena diketahui umum, sandi itu wajib diganti pada masuk pertama, MFA wajib, dan di luar pengembangan lokal hanya berlaku 1 jam. Login bawaan (skema `auth_lokal`, scrypt, TOTP, sesi bertoken, token aktivasi 72 jam) menggantikan ketergantungan pada Supabase Auth, supaya bisa dipasang sendiri; SSO/OAuth tetap terbuka. Penguncian per akun (5 salah, jeda 1–15 menit) memakai `kunci_sampai` dan tidak mengubah status akun. Akun ber-MFA tidak punya sesi basis data di `aal1`, dan peran kursi hanya berlaku di `aal2`. Pemulihan MFA disetujui Admin HRD lain atau pemangku kursi `direksi`. Setiap form memakai POST; form tanpa POST yang dikirim sebelum JavaScript siap terbukti menaruh kata sandi di URL.

**Perubahan v0.12 (hasil implementasi F5.4):** impor karyawan memakai fitur `IMPOR.JALANKAN` (cakupan entitas diperiksa per baris), `DATA_SENSITIF` bila kolom sensitif diisi, kunci `BATAS_IMPOR_PER_JAM` (usulan 20 kali per akun per jam, maksimal 10.000 baris), dan menolak berkas yang sama dua kali. Impor fase 0 hanya **menambah** orang baru; baris berubah dan pembatalan 24 jam tetap H2.3 dan H2.6. Kursi `wajib_akun` ditolak per baris karena orang impor belum berakun (AC2). Alasan pengecualian memakai kategori per aturan dan teks minimal 20 karakter (F10.5). Temuan kinerja: fungsi SQL ber-`SET` atau `SECURITY DEFINER` direncanakan ulang pada setiap panggilan, jadi fungsi yang dipanggil per baris wajib plpgsql.

**Perubahan v0.11 (hasil implementasi F5 dan §4):** (1) "Terapkan ulang template" tidak pernah mengubah field periode kontrak (durasi, tanggal selesai, perpanjangan), karena itu akan menggeser akhir kontrak karyawan lama; (2) peran eksplisit untuk membuka data `SPESIFIK` bernama `DATA_SENSITIF`, melekat pada kursi dan tidak ikut otomatis dengan `ADMIN_HRD`; (3) kunci `BATAS_BUKA_SENSITIF_PER_JAM` (usulan 60 per akun) masuk F10.11; (4) sampai H16/F14 ada, status `BERHENTI` hanya menerima `RESIGN`, `KONTRAK_BERAKHIR`, `PENSIUN`, dan `MENINGGAL`, serta wajib dicopot lebih dulu; (5) ganti jenis dasar memakai usulan yang disetujui pemegang `KEPATUHAN.SETUJUI_ATRIBUT` dengan nomor bukti sebagai teks sampai unggah dokumen (F16) ada.

**Perubahan v0.10 (hasil implementasi, diukur di PostgreSQL 17.12):** pola RLS himpunan diganti dari `= any(array(select f()))` menjadi `kolom in (select f())` tanpa rujukan kolom baris, karena bentuk array dicari linear dan tidak selesai dalam 60 detik pada 50.000 orang (§4, F8.3). Di dalam fungsi, CTE jangkauan dimaterialkan karena perkiraan selektivitas `daterange` buruk. Kunci baris `kursi` di trigger kuota memakai `FOR NO KEY UPDATE`; `FOR UPDATE` terbukti saling mengunci mati dengan `KEY SHARE` milik FK.

**Perubahan v0.9:** menerapkan "Putaran verifikasi kedua: K1, T1–T4" di [AUDIT-FITUR-JABATAN-2026-11-30.md](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md): modul uang butuh tiga orang efektif (F1.5, F15.16), hak hukum tidak bisa dipersempit dan `mode_wajib` (F7.1, F15.3), pengusul diperiksa ulang dan usulan kedaluwarsa (F15.11), `JABATAN_UBAH_KRITIS` dan `JABATAN.SETUJUI_KRITIS` (F4.10, F7.10, F14.10–F14.11), PLT efektif (F15.8), §4, dan AC95–AC101.
**Perubahan v0.8:** menerapkan "Putaran verifikasi B1–B10" dan "Sisa sebagian" di [AUDIT-FITUR-JABATAN-2026-11-30.md](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md): hibah awal wizard dan cadangan pengusul/penyetuju (F1.5, F15.11), satu entitas untuk unit anak (F2.1), gerbang go-live menilai pemegang dan larangan orang yang sama (F15.16), registri nilai subcakupan (F15.3), konflik per objek dari server dan `BERSAMA` ber-`CADANGAN`, kelas `PENGATUR` (F7.1, F7.10), penanda katalog tidak bisa diturunkan, `hak_umum_saya()`, §4, dan AC85–AC94.
**Perubahan v0.7:** menerapkan [AUDIT-FITUR-JABATAN-2026-11-30.md](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1–5, #6 (F9.1), #7–16, #18–20, #22–24, dan Tambahan, yang mengalahkan dokumen lain. Wizard penyiapan (F1.5), registri kode fitur tunggal dengan nama lama → baru (F7.10), `fitur_wajib` per langkah (F14.11), mode `CADANGAN`, subcakupan, pemegang efektif, trigger cakupan dan pohon unit (F15, §4), daftar putih penangguhan (F19.5), dan AC71–AC84. Usulan bertanda **[P]** dipakai sebagai default sampai pemilik memutuskan (§9 butir 15).
**Perubahan v0.6:** menerapkan [KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md). Tambah F15 Fitur khusus jabatan (golongan fitur F7.1, Tingkat 4 F7.5, kursi aktif F6.1a dan F8.2–F8.3, Berita Acara F4.4, DDL `fitur_kursi` di §4), F16 Dokumen dan surat, F17 Pusat notifikasi, F18 Beranda per jabatan, F19 Admin SaaS, lima modul baru (F7.2), pendaftaran kode aturan, jenis pengajuan, kelas retensi, dan DPIA untuk F15–F19, H15–H18, G8–G9, dan M20–M22, serta AC55–AC70.
**Perubahan v0.5:** menerapkan [AUDIT-AKHIR-2026-11-30.md](../audit/AUDIT-AKHIR-2026-11-30.md) #1–6, #10–14, #16–21, #23, #25, #26, dan #31–33, yang dipakai bila bertentangan dengan dokumen keputusan lain. Kunci per orang × tujuan (§4, F13.3); tabel induk identitas dan tabel versi, enum, trigger waktu server, FK gabungan, EXCLUDE PLT/PLH dan model tidak campur (F2.5, §4); iuran BPJS tetap masuk bruto PPh walau modul Off dan syarat `DIKELOLA_LAIN` (F7.9); maker-checker atribut penentu predikat (F10.10); nominal gaji hanya di fase 2 (F5.9); gerbang DPIA tunggal (F10.7); fungsi himpunan RLS (F7.6, F1.4); wajib akun di semua RPC (F4.5); batas penolakan keras (F10.5); segel `xid8` + epoch (F9.3); `dry_run` subtransaksi (F4.1); tingkat kontrol internal (F5.2); registri kode aturan (F10.11); pemetaan retensi (§4); AC45–AC54.
**Perubahan v0.4:** mengikuti [KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md). Aturan UU 27/2026 memakai nomor pasal (F5.6, F5.7, F7.9); atribut entitas dan kursi baru (F1.2, F3.1); status PTKP (F5.10); bitemporal dengan `dicatat_sampai` dan predikat EXCLUDE yang benar (F2.5, §4); identitas, sesi, dan MFA (F6); pola RLS himpunan (F8.3, §4); masker NIK dua digit (F8.4); penyegelan audit batch dan WORM Compliance (F9.3); `tingkat_bukti` (F10.1); menu konteks (F12.4); batas klaim crypto-shredding, register PDP, dan kelas retensi baru (F13); NFR lokasi data, versi minimum, dan tambalan (N12–N14); AC17 dipecah dan AC29–AC44 ditambah; tambahan teknis X7.
**Perubahan v0.3:** mengikuti [KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md). Tambah F14 Mesin persetujuan (dipindah dari fase 1 H3), registri `hak_bawaan_atasan` (F7.1, F8.3), tiga tingkat data (F5.2), atribut kursi `direksi` dan `pekerjaan_berbahaya` (F3.1), RPC `mutasi()`/`promosi()` dan `dry_run` (F4.1, §4), katalog modul Tingkat 1 (F7.2), kanal `PUBLIK` dan enum `asal_data` (F7.1), status `KEBIJAKAN_PLATFORM` dan kunci rule set bernama (F10.1), tabel `retensi_kelas_data` (F9.3, N7, F13), serta kriteria penerimaan 26–28.

**Konvensi kode.** Kode kebutuhan per PRD: F (fase 0), H (fase 1), G (fase 2 kalkulator/KPI), P (fase 2 kepatuhan), B (fase 3), M (fase 4), C (fase 5), L (fase 6). Kode tanpa awalan kata selalu berarti kebutuhan PRD, misalnya F4 adalah kebutuhan Lantik–Copot. Temuan audit selalu ditulis dengan awalan "audit" (misalnya "audit K1"), dan temuan riset dengan awalan "riset" (misalnya "riset T3"). Bagian dokumen ditulis dengan "§", misalnya "§4 Model data".

> **Peringatan hukum:** UU 13/2003 telah dicabut oleh UU 27/2026 tentang Pelindungan Ketenagakerjaan (berlaku sejak 28-10-2026, Ps 311 dan 313). Naskahnya **sudah dibaca** dari salinan pindaian di cermin pihak ketiga (riset 06 §0), tetapi **belum dicocokkan dengan PDF resmi BPK**. Aturan pelaksananya tidak ditemukan terbit per 30-11-2026. Karena itu semua aturan ketenagakerjaan di PRD ini tetap `PERLU_CEK` (tidak bisa `BLOKIR`) sampai manusia mencocokkan halaman yang dirujuk dan Super Admin menaikkan statusnya (F10.4). Aturan pelaksana lama tetap berlaku sepanjang tidak bertentangan (Ps 310). Singkatan "Ps" di dokumen ini berarti pasal UU 27/2026. Butir bertanda **Tafsir** atau `BERTENTANGAN` bukan fakta hukum.

---

## 1. Tujuan fase 0

Membangun lapisan yang dipakai semua modul berikutnya, yaitu cuti, absensi, payroll, rekrutmen, kinerja, dan HCM:

1. Multi-tenant yang aman (isolasi data antar-perusahaan klien).
2. Struktur organisasi: entitas/PT, unit, **kursi jabatan**, dan **masa jabatan** (Lantik–Copot) dengan effective dating.
3. Data **orang** dan **hubungan kerja**.
4. **Akun opsional**: anggota Divisi HRD wajib punya akun, karyawan lain fleksibel.
5. **Entitlement dan toggle fitur 3 tingkat**, plus syarat akun per fitur.
6. RBAC, audit trail, dan pelindungan data pribadi.
7. **Rule set statutori berversi.** Di fase ini baru kerangka dan data awalnya. Mesin hitung dibangun di fase 2.
8. **Cangkang antarmuka**: Material 3, palet hijau–biru, Motion, menu konteks aplikasi, kiosk dasar, dan proxy.
9. **Mesin persetujuan berbasis kursi** (F14) yang dipakai semua fase.
10. **Fitur khusus jabatan** (F15): setiap kursi punya fitur yang melekat hanya pada kursi itu, plus dokumen, notifikasi, beranda, dan admin SaaS (F16–F19).

**Di luar lingkup fase 0:** hitung payroll, pengajuan cuti/absensi lengkap, Coretax, **hitung iuran dan berkas BPJS** (pencatatan kepesertaan BPJS termasuk fondasi, F7.9), rekrutmen, kinerja, HCM, integrasi bank, WhatsApp.

Validasi kepatuhan yang butuh data modul lain (upah, absensi) didefinisikan di fase 0 tetapi baru **aktif mulai fase modul tersebut** (kolom "Aktif mulai" di F5.6; audit T2).

---

## 2. Persona dan kelas akses

| Persona | Kelas | Akun | Kebutuhan utama di fase 0 |
|---|---|---|---|
| Super Admin Platform | (operator SaaS) | Wajib + MFA | Membuat tenant, mengaktifkan modul, memantau kesehatan sistem. **Tidak bisa** membaca data karyawan tenant tanpa izin tenant. Akses support hanya lewat sesi support (F8.6): baca saja, bertiket, berjangka waktu, diaudit, dan diberitahukan ke tenant. Tidak ada impersonasi (audit T3) |
| Admin HRD (tenant) | A | **Wajib** + MFA | Mengatur struktur, kursi, lantik/copot, data karyawan, akun, toggle fitur |
| Staf HRD | A | **Wajib** | Mengelola data karyawan sesuai cakupan unit/entitas |
| Manajer/atasan | B | Ya | Melihat tim (kursi bawahan), mengajukan proxy |
| Staf kantor | B | Opsional | Melihat profil sendiri |
| Frontline/harian | C | Tidak | Kiosk: identifikasi dengan PIN/QR, melihat data dasar diri sendiri |
| Finance | B | Opsional; **wajib** bila kursinya memegang fitur khusus (F15.2) | (Fase 2) menerima rekap di luar aplikasi; mencatat konfirmasi pembayaran hanya bila memegang fitur `SALUR.TERIMA_REKAP` |

---

## 3. Kebutuhan fungsional

### F1. Tenant dan entitas
- **F1.1** Super Admin membuat tenant dengan isian: nama, kode unik (dibuat otomatis: tahun, bulan, nomor urut 4 angka per bulan, misalnya 2026120001), warna brand (opsional, palet tetap hijau–biru bila kosong), zona waktu default `Asia/Jakarta`, paket modul, dan **kontak kepatuhan** (penerima notifikasi perubahan mode penegakan).
- **F1.2** Admin HRD mengelola **perusahaan/entitas (PT)** dalam tenant: nama, NPWP badan, alamat, wilayah UMK (kode kabupaten/kota), **zona waktu** (`Asia/Jakarta`/`Asia/Makassar`/`Asia/Jayapura`), dan logo. Lokasi kerja boleh punya zona waktu sendiri (aturannya di F1.4). Atribut lain yang dipakai aturan:
  - **Skala usaha** (mikro/kecil/menengah/besar). Dipakai syarat JKP (F7.9), upah usaha mikro/kecil (Ps 144), hak akhir usaha mikro/kecil (Ps 250), dan dana cadangan pesangon (Ps 253).
  - **Jenis badan** (`SWASTA`, `BUMN`, `BUMD`). Dipakai kuota disabilitas (Ps 105: perusahaan ≥1%; pemerintah, BUMN, dan BUMD ≥2%) dan jalur alih daya BUMN (Ps 97).
  - **Risiko K3 tinggi** (ya/tidak). Dipakai kewajiban SMK3 dan pemeriksaan kesehatan (Ps 130–131: ≥100 pekerja atau risiko tinggi).
  - **KLU utama** beserta tanggal acuannya, dan **NITKU** per entitas dan per lokasi kerja. Dipakai fase 2 kepatuhan (riset 07 §9).
  - Skala usaha, jenis badan, dan risiko K3 menentukan predikat aturan `wajib_hukum`, jadi perubahannya mengikuti F10.10.
- **F1.4** Semua evaluasi "hari ini" dan "tanggal efektif" memakai zona waktu entitas/lokasi, bukan zona server (audit S5).
  - `current_date` dan `SET TIME ZONE` per sesi **dilarang** di SQL bisnis, RLS, dan view. Di RPC dipakai `hari_ini(entitas_id)` = `timezone(tz_entitas, now())::date`. Di RLS dan view dipakai bentuk himpunan `hari_ini_entitas_saya()` yang mengembalikan pasangan `(entitas_id, tanggal)`, karena fungsi berargumen baris dilarang di policy (F8.3). Linter CI menolak `current_date` (riset 08 §2.10).
  - **Zona yang menang:** tanggal efektif jabatan, kontrak, toggle, dan mode penegakan memakai zona **entitas**. Jadwal dan kejadian di tempat kerja (absen, shift) memakai zona **lokasi kerja** bila diisi, selain itu zona entitas.
  - Satu pengguna bisa melihat entitas dengan zona berbeda. Karena itu "hari ini" dihitung per entitas, sekali per statement, bukan per sesi.
- **F1.3** Setiap baris data bisnis memiliki `tenant_id`. RLS menolak akses lintas tenant di semua tabel.
- **F1.5 Wizard penyiapan tenant** sekali pakai, kedaluwarsa 14 hari **[P]**:
  - Super Admin mengirim dua undangan ke **dua orang berbeda** yang disebut di kontrak. Keduanya membuat akun dan MFA. Sistem membuat kursi awal HRD dan kursi `direksi`, dan masing-masing dilantik oleh yang lain. Dua undangan ke orang yang sama ditolak. Sesudah keduanya efektif dan ber-MFA, wizard menulis **hibah awal tetap** sekali saja: masing-masing menyetujui hibah kursi milik yang lain. Isi awal **[P]**: kursi HRD = `FITUR_KURSI.USUL`, `JABATAN.LANTIK`, `DATA.VERIFIKASI_PERUBAHAN`; kursi `direksi` = `FITUR_KURSI.SETUJUI`, `KEPATUHAN.SETUJUI_MODE`, `GAJI.SETUJUI_RUN`; cadangan silang hanya untuk usul (kursi `direksi`). **Pemegang Lantik tidak pernah diberi peran penyetuju hibah**; wizard menolak susunan seperti itu. Kursi `direksi` juga memegang `JABATAN.SETUJUI_KRITIS`. Fitur lain dan cadangan yang belum ada lewat usul–setujui biasa setelah orang ketiga efektif.
  - **Modul uang butuh sedikitnya tiga orang efektif** (`PAYROLL`, `PENYALURAN_FILE_BANK`, `INTEGRASI_BANK`, `KASBON`, `KLAIM`, dan `KEPATUHAN_INSTANSI` yang mengirim), dengan fitur kritis dan cadangannya lengkap (F15.15–F15.16). Dua orang hanya cukup untuk modul non-uang. Nilainya `min_orang_efektif` di `katalog_modul`, dan `modul_tenant.produksi` ditolak database selama syarat belum terpenuhi.
  - Admin HRD efektif kurang dari dua memunculkan peringatan. **Pemulihan:** kontak kepatuhan dan pemangku kursi `direksi`, dua orang, tercatat. Penyedia tidak memasukkan data (X7).
  - **Batas jujur:** tenant yang hanya punya dua orang **tidak bisa** go-live modul uang; payroll berjalan di luar aplikasi sampai ada orang ketiga yang efektif. Sesudah go-live, bila orang efektif turun di bawah tiga, modul tidak dimatikan mendadak, tetapi langkah yang tidak punya penyetuju sah tertahan dan tampil di Pusat Kepatuhan beserta tenggat upahnya. Jalan keluarnya: melantik orang ketiga, atau pemulihan oleh kontak kepatuhan dan pemangku `direksi` bila keduanya dua orang berbeda yang efektif. Pada tenant dua orang, perubahan fitur kursi mereka sendiri juga tertahan karena pengusul dan pemangku tidak boleh menyetujui.

### F2. Struktur organisasi (effective-dated)
- **F2.1** Unit organisasi berupa pohon (direksi, divisi, departemen, cabang, proyek, pabrik) dan terikat pada satu entitas. Unit anak wajib satu entitas dengan induknya pada setiap tanggal; database menolak pelanggaran dari kedua arah.
- **F2.2** Unit punya atribut:
  - `wajib_akun` (true untuk Divisi HRD);
  - `model_staffing` (`POSISI` = satu kursi satu orang, atau `KUOTA` = kursi berkuota untuk unit massal);
  - lokasi kerja;
  - cost center.
- **F2.3** Perubahan struktur (pindah induk, ganti nama, tutup) **bertanggal efektif**, boleh mundur maupun maju. Isi bisnis riwayat tidak pernah diubah (F2.5). Koreksi memakai mode koreksi yang tercatat di audit. Perpindahan induk yang membentuk **siklus** ditolak. Pemeriksaannya per rentang tanggal, dan perpindahan dikunci per tenant (§4).
- **F2.5 Bitemporal (audit K5).** Setiap objek effective-dated punya **tabel induk identitas** (`<objek>`, kunci `<objek>_id` yang tetap lintas versi) dan **tabel versi** (`<objek>_versi`, kunci baris `versi_id`). FK, kontrak antarfase, dan ekspor memakai `<objek>_id`, tidak pernah `versi_id`, karena FK ke id logis tidak bisa langsung menunjuk tabel versi. Tabel versi menyimpan dua sumbu waktu:
  - `berlaku` (`daterange '[)'`): kapan data berlaku secara bisnis;
  - `dicatat_pada` dan `dicatat_sampai` (`timestamptz`): rentang waktu sistem mempercayai baris itu. Keduanya **selalu diisi trigger dari server**; nilai dari klien diabaikan. `dicatat_sampai` bernilai `'infinity'` untuk versi yang masih dipercaya.
  - **Isi bisnis baris tidak pernah diubah.** Satu-satunya perubahan yang diizinkan adalah menutup versi **satu kali** (`infinity` → waktu server). Trigger menolak perubahan lain, `DELETE`, dan `TRUNCATE`.
  - **Urutan koreksi:** tutup versi lama lebih dulu, lalu sisipkan versi baru. Satu aksi memakai **satu nilai waktu server** untuk menutup dan menyisip, sehingga tidak ada celah atau tumpang tindih di sumbu catat. Satu versi boleh digantikan lebih dari satu baris, atau dibatalkan tanpa pengganti. `koreksi_id` mencatat aksi yang menyisip versi, dan `koreksi_tutup_id` mencatat aksi yang menutupnya. Keduanya diisi id aksi yang sama untuk baris yang ditutup dan semua penggantinya (riset 08 §2.2).
  - Pertanyaan "seperti diketahui pada waktu Y" dijawab dengan `dicatat_pada <= Y and dicatat_sampai > Y`.
  - Rentang kosong dan rentang tanpa batas bawah ditolak. Lantik lalu Copot pada tanggal berlaku yang sama adalah **pembatalan** (versi ditutup tanpa pengganti), bukan masa jabatan nol hari.
  - Setiap dokumen yang dicetak (Berita Acara, kontrak, surat) memuat **tanggal berlaku dan tanggal dibuat**.
  - Aksi dengan **tanggal efektif** lebih dari 7 hari ke belakang dari `dicatat_pada` memicu aturan `BACKDATE` (status `KEBIJAKAN_PLATFORM`, lantai `PERINGATAN`, wajib beralasan, tercatat di Pusat Kepatuhan). Batas 7 hari disimpan di kunci rule set `BACKDATE_HARI` (F10.1). Yang dibandingkan adalah tanggal efektif aksi, bukan `lower(berlaku)` versi pengganti, supaya Copot hari ini atas masa jabatan lama tidak ikut terpicu.
  - Toggle fitur dan mode penegakan **hanya boleh berlaku maju**, tidak bisa mundur.
- **F2.4** Bagan organisasi interaktif. Pengguna bisa zoom, pan, membuka/menutup cabang, mencari, dan **menyeret kursi untuk memindah induk**. Pemindahan selalu meminta konfirmasi dan tanggal efektif.

### F3. Kursi jabatan
- **F3.1** Kursi memiliki kode permanen, nama, unit, `kursi_atasan_id`, tingkat/grade, `berhak_akun`, `dianggarkan`, kuota (untuk unit `KUOTA`), tanggal buka, dan tanggal tutup. Kursi juga memiliki tiga penanda:
  - `direksi boolean`: kursi anggota Direksi. Penanda ini dipakai hak lihat Pusat Kepatuhan (F10.9) dan fase lain yang butuh kursi pimpinan puncak;
  - `pekerjaan_berbahaya boolean`: kursi dengan pekerjaan berbahaya atau berisiko K3. Penanda ini dipakai aturan pekerja anak dan remaja (F5.6) dan modul lain yang membatasi penempatan.
  - `fungsi_sdm boolean`: kursi yang berfungsi mengelola urusan personalia atau SDM. Larangan TKA di Ps 62 ayat (3) mencakup **fungsi**, bukan hanya nama jabatan atau unit. Kursi di unit HRD otomatis bernilai true, dan HRD bisa menyalakannya di kursi lain. Mematikannya di unit HRD wajib beralasan dan mengikuti F10.10.
  - Perubahan `pekerjaan_berbahaya` dan `fungsi_sdm` menentukan predikat `wajib_hukum`, jadi mengikuti F10.10.
  - Tabel `grade` (+`_versi`) dan kursi menyimpan **`upah_jabatan_acuan`** (kursi mengalahkan grade; bertanggal berlaku). Nilai ini pembanding tunggal `UPAH_PERCOBAAN` untuk penawaran (fase 4) dan payroll (fase 2). Perlakuannya sama dengan nominal gaji (F5.2).
- **F3.2** Kursi **tidak pernah dihapus**, hanya ditutup.
- **F3.3** Atasan langsung karyawan **diturunkan otomatis** dari kursi, tidak diisi manual.
- **F3.4** Kursi di unit `wajib_akun` otomatis bertanda `berhak_akun = true` dan `wajib_akun = true`. Menyalakan `wajib_akun` pada unit atau kursi, dan memindah kursi ke unit `wajib_akun`, mengikuti pemeriksaan F4.5.

### F4. Lantik–Copot (masa jabatan)
- **F4.1** Aksi yang tersedia: **Lantik**, **Copot**, **Reshuffle** (copot + lantik dalam satu transaksi, pengganti wajib diisi), **Mutasi**, **Promosi**, dan **Tunjuk PLT/PLH**. Setiap aksi punya RPC sendiri: `lantik()`, `copot()`, `reshuffle()`, `mutasi()`, `promosi()`, dan `tunjuk_plt()` (§4 Model data).
  - **Mode simulasi:** semua RPC aksi jabatan menerima parameter `dry_run boolean`. Dengan `dry_run = true`, RPC menjalankan seluruh validasi dan perhitungan (constraint, kuota, `cek_kepatuhan`, dampak ke jangkauan atasan dan pengajuan yang berpindah di F14) di dalam **subtransaksi plpgsql**. Subtransaksi itu dibatalkan lewat exception khusus yang membawa payload hasil, lalu payload dikembalikan ke pemanggil. Tidak ada masa jabatan, Berita Acara, baris audit bisnis, baris outbox/notifikasi, atau `idempotency_key` yang tersimpan, dan kunci yang diambil di dalamnya dilepas.
- **F4.2** Untuk kursi `POSISI`: maksimal **satu pemangku definitif** pada rentang waktu yang sama, dijaga constraint database. Untuk kursi `KUOTA`: jumlah pemangku yang tumpang-tindih pada **setiap titik waktu** ≤ kuota. Orang yang sama juga tidak bisa dilantik dua kali ke kursi `KUOTA` yang sama pada rentang bertumpuk (constraint EXCLUDE per orang × kursi, §4). Pemangku definitif `POSISI` dan `KUOTA` tidak boleh hidup bersama di kursi yang sama pada rentang bertumpuk. Ganti model = menutup lalu menyisip ulang semua baris aktif dalam satu transaksi. Maksimal **satu PLT atau PLH** per kursi pada rentang yang sama. Pengecekan mengunci baris kursi (`SELECT … FOR UPDATE`) supaya dua Lantik bersamaan tidak melampaui kuota. Menurunkan kuota di bawah jumlah pemangku berjalan ditolak (audit T8).
- **F4.8** Setiap RPC aksi jabatan wajib membawa `idempotency_key` (unik per tenant). Klik ganda atau retry tidak menghasilkan dua masa jabatan atau dua Berita Acara (audit S6).
- **F4.9** Konfirmasi Berita Acara lewat proxy atau dicatat HRD diberi tanda `dikonfirmasi_via`. Karyawan bisa menyanggahnya lewat kiosk atau akun dalam 14 hari, sesuai kunci rule set `MASA_SANGGAH_HARI` (F10.1; audit T13).
- **F4.3** Satu orang boleh memangku banyak kursi (rangkap).
- **F4.4** Setiap aksi wajib memuat tanggal efektif, nomor SK (opsional), dan catatan. Setiap aksi **menerbitkan Berita Acara Serah Terima** berisi potret ringkas data kursi dan **daftar fitur khusus yang diserahterimakan** (fitur, aksi, cakupan, mode, dan yang `tidak_untuk_plt`; F15.12), lalu meminta konfirmasi pihak lama dan pihak baru. Bila pihak tidak punya akun, konfirmasi dilakukan lewat kiosk atau dicatat HRD.
- **F4.5 Wajib akun di semua jalur** (`KEBIJAKAN_PLATFORM`, aturan `WAJIB_AKUN`). Orang tanpa akun aktif **ditolak** menjadi pemangku kursi `wajib_akun` lewat `lantik()`, `reshuffle()`, `mutasi()`, `promosi()`, dan `tunjuk_plt()`. Pesan galat menyebut langkah perbaikannya, yaitu "Buat akun dulu".
  - Memindah kursi berpemangku ke unit `wajib_akun`, atau menyalakan `wajib_akun` pada unit/kursi, **ditolak** sampai semua pemangkunya punya akun aktif. Alternatifnya masa tenggang dengan tanggal akhir, alasan, dan jejak di Pusat Kepatuhan. Setelah masa tenggang lewat, kursi tampil sebagai pelanggaran.
  - Impor massal dan koreksi bitemporal memakai pemeriksaan yang sama.
- **F4.6** Wewenang melantik = fitur khusus `JABATAN.LANTIK` pada kursi aktif, dengan cakupan entitas/unit (F15). Satu orang tidak boleh melantik dirinya sendiri. Pengusul dan penyetuju hibah fitur suatu kursi tidak bisa dilantik ke kursi itu selama 30 hari **[P]**. Pelantikan seperti itu otomatis menjadi `JABATAN_UBAH_KRITIS` dan hanya bisa disetujui pemegang `JABATAN.SETUJUI_KRITIS` lain yang bukan pelaku hibah itu (F15.11).
- **F4.7** Riwayat jabatan per orang dan per kursi bisa dilihat dan diekspor.
- **F4.10 Kursi kritis.** Lantik, Copot, Reshuffle, Mutasi, Promosi, PLT, dan PLH pada kursi berfitur kelas `UANG` atau `PENGATUR` tidak langsung berlaku. Aksi itu menjadi pengajuan **`JABATAN_UBAH_KRITIS`** yang disetujui orang kedua pemegang `JABATAN.SETUJUI_KRITIS` (kursi `direksi`, ber-`CADANGAN`), bukan pengusul dan bukan orang yang dilantik atau dicopot. Usulannya kedaluwarsa 14 hari, dan wewenang pengusul diperiksa ulang saat disetujui. **Copot darurat** tetap bisa sepihak: hanya mengakhiri, tidak menempatkan, berlaku seketika di zona kursi, beralasan minimal 20 karakter, dan tercatat.

### F5. Orang dan hubungan kerja
- **F5.1** Data `orang`: nama, NIK karyawan internal (unik per tenant), jenis kelamin, tanggal lahir, kontak, foto.
- **F5.2 Tingkat data = tingkat kontrol internal, bukan klasifikasi UU PDP.** Semua data orang digolongkan ke salah satu dari tiga tingkat. Semua PRD merujuk tingkat ini.

  | Tingkat | Isi | Akses |
  |---|---|---|
  | `DASAR` | Nama, kursi, unit, status kepegawaian, kontak kerja | Hak bawaan atasan (F8.3) dan peran dengan cakupan |
  | `TERBATAS` | Gaji dan rekening (dengan perlakuan khusus di bawah), kinerja, talenta, 360°, PIP | Hanya peran eksplisit, atau perluasan hak bawaan atasan yang terdaftar di registri `hak_bawaan_atasan` (F7.1) |
  | `SPESIFIK` | Data pribadi spesifik menurut UU PDP **dan data yang disamakan**: NIK KTP, NPWP, status PTKP, agama, kesehatan, disabilitas, biometrik, genetika, catatan kejahatan, data anak | Paling ketat. Disimpan di `orang_sensitif`, terenkripsi, dimasking (F8.4), dan setiap pembukaan dicatat |

  **Nominal gaji dan rekening** diperlakukan sebagai data keuangan pribadi: aksesnya bertingkat `TERBATAS` (peran eksplisit), tetapi dienkripsi, dimasking, dan log akses bacanya seperti `SPESIFIK`, ikut DPIA dan alur insiden (F13.6), dan **tidak bisa** dibuka lewat registri `hak_bawaan_atasan`. Rekening tetap disimpan di `orang_sensitif`.
- **F5.3** `hubungan_kerja` mencatat perusahaan/entitas, jenis hubungan kerja (F5.6), status kepegawaian (F5.7), pola kerja (F5.8), mulai, selesai, dan alasan selesai. Bentuknya effective-dated.
- **F5.6 Dropdown jenis hubungan kerja.** Jenis dasar (`jenis_dasar`) dikunci platform karena aturan hukum menempel padanya. Tenant boleh menambah **label sendiri** (misalnya "Kontrak Proyek Tol"), asal label itu dipetakan ke satu jenis dasar sehingga aturan tetap berlaku.

  Semua batas angka di tabel ini disimpan di rule set (F10), bukan di kode. Dasar hukum: UU 27/2026 (naskah dibaca, riset 06 §2; `PERLU_CEK` sampai dicocokkan dengan PDF resmi) dan PP 35/2021 sepanjang tidak bertentangan (Ps 310).

  | Kode jenis dasar | Label | Kelompok | Validasi utama (`cek_kepatuhan`, lantai `PERINGATAN`) | Aktif mulai |
  |---|---|---|---|---|
  | `PKWTT` | Karyawan Tetap (PKWTT) | Pegawai | Masa percobaan hanya di jenis ini, maksimal 3 bulan, tertulis, dan dihitung masa kerja (Ps 92 ayat (1), (4)–(6)). Upah masa percobaan ≥75% upah jabatan itu **dan** tidak di bawah upah minimum; jaminan sosial wajib (Ps 92 ayat (2)). PKWTT lisan wajib surat pengangkatan (Ps 93) | Fase 0 (durasi, dokumen); fase payroll (upah) |
  | `PKWT_WAKTU` | Kontrak berdasarkan jangka waktu | Pegawai | Maksimal 2 tahun, diperpanjang paling banyak 2 kali, masing-masing maksimal 1 tahun (**2+1+1**, Ps 82 ayat (2); aturan `PKWT_DURASI`). Aturan umum PKWT di bawah tabel. Masa percobaan batal demi hukum (Ps 86) | Fase 0 |
  | `PKWT_PROYEK` | Kontrak berdasarkan selesainya pekerjaan | Pegawai | Wajib uraian dan target selesai pekerjaan. Batas **2+1+1 juga berlaku** (Ps 82 ayat (2)). Aturan umum PKWT | Fase 0 |
  | `PKWT_MUSIMAN` | Kontrak pekerjaan musiman | Pegawai | Wajib periode musim atau kondisi tertentu (Ps 87 ayat (1); PP 35/2021 Pasal 7). Batas 2+1+1 dan aturan umum PKWT | Fase 0 |
  | `PKWT_PRODUK_BARU` | Kontrak kegiatan atau produk baru | Pegawai | Batas 2+1+1 dan aturan umum PKWT. **Tidak ada batas khusus** (audit H6) | Fase 0 |
  | `HARIAN_LEPAS` | Pekerja harian lepas (bentuk PKWT) | Pegawai | Kurang dari 21 hari per bulan. Bila ≥21 hari selama ≥3 bulan berturut-turut: **demi hukum menjadi PKWTT** (PP 35/2021 Pasal 10; **Tafsir:** tidak bertentangan dengan UU). Wajib perjanjian tertulis dan jaminan sosial (Pasal 11). Batas 2+1+1 dan pencatatan ikut berlaku (**Tafsir**, karena harian adalah PKWT) | Fase 0 (durasi, dokumen); fase absensi (21 hari) |
  | `BORONGAN` | Pekerja borongan / satuan hasil | Pegawai | Upah per satuan hasil. Rata-rata upah dibandingkan dengan upah minimum | Fase payroll |
  | `ALIH_DAYA` | Pekerja alih daya (dari vendor) | Non-pegawai tenant | Wajib vendor (PT berizin) dan kontrak vendor. Bidang umum **4 jenis**: kebersihan, makanan bagi pekerja, tenaga pengaman, angkutan bagi pekerja (Ps 95). Jalur khusus: pertambangan/perminyakan (Ps 96) dan BUMN (Ps 97), keduanya lewat **anak perusahaan PT** dengan bukti. Dipakai di proses produksi: demi hukum hubungan kerja beralih ke tenant (Ps 98 ayat (1)). Pergantian vendor dengan objek pekerjaan sama: masa kerja **kumulatif** untuk 2+1+1 (Ps 99 ayat (3)–(4)), sehingga riwayat vendor per orang disimpan. Perjanjian lama tetap berlaku sampai berakhir; penyesuaian sampai 28-10-2027 (Ps 306). Daftar 6 bidang dan transisi 2 tahun di Permenaker 7/2026 sebagian `BERTENTANGAN` dengan UU; yang dipakai daftar UU | Fase 0 |
  | `MAGANG` | Pemagangan (perjanjian pemagangan) | Bukan hubungan kerja | Peserta = pencari kerja, bukan pekerja perusahaan itu (Ps 36). Penyelenggara: lembaga pelatihan kerja **pemerintah atau swasta**, atau program pemerintah; lembaga pelatihan perusahaan sendiri tidak disebut. Wajib nama penyelenggara, kerja sama, dan nomor persetujuan (Ps 36 ayat (5)–(6), 37). Maksimal **6 bulan, 8 jam/hari, 40 jam/minggu** (Ps 38). Uang saku, bukan upah. **JKK dan JKM wajib** (Ps 37 ayat (9) huruf e). Sertifikat atau surat keterangan wajib. Tanpa perjanjian: peserta **menjadi pekerja** (Ps 37 ayat (10)). Batas usia dan kuota peserta dari Permenaker 6/2020 `PERLU_CEK` | Fase 0 (dokumen, durasi); fase absensi (jam) |
  | `INTERNSHIP` | Internship / magang mahasiswa | Bukan hubungan kerja | Wajib surat perguruan tinggi, pembimbing, dan status program. Durasi ditetapkan perguruan tinggi. Dasar: Permendiktisaintek 39/2025 Pasal 16–18 jo. 10/2026. Tanpa dasar program yang sah, berisiko dianggap pemagangan atau hubungan kerja | Fase 0 |
  | `PKL` | Praktik Kerja Lapangan (siswa SMK) | Bukan hubungan kerja | Wajib surat dari sekolah dan bagian dari kurikulum yang disahkan, usia minimal **14 tahun**, petunjuk dan bimbingan, pengawasan, serta K3 (Ps 108). **Tidak ada batas 3 jam** untuk PKL: batas itu hanya untuk pekerjaan ringan anak 15–<18 tahun (Ps 107). Wajib persetujuan wali yang terverifikasi untuk usia di bawah 18 tahun (F13.3). Permendikbud 50/2020: pencabutannya tidak ditemukan (`PERLU_CEK`) | Fase 0 |
  | `TENAGA_AHLI` | Tenaga ahli / konsultan / freelance | Bukan hubungan kerja (perdata) | Kontrak jasa. Subjenis: `JASA_PERDATA` atau `HUBUNGAN_PEKERJAAN_TERTENTU` (kemitraan, termasuk platform digital, atau perjanjian lain; Ps 102). Subjenis kedua wajib memuat penghasilan layak, K3, jaminan sosial, dan **kesepakatan besaran pembayaran saat pengakhiran** (Ps 251). Aturan lanjutannya belum terbit (Ps 103). Heuristik peringatan bila memangku kursi `POSISI` atau berlangsung >12 bulan (indikasi hubungan kerja terselubung) | Fase 0 |
  | `DIREKSI_KOMISARIS` | Anggota Direksi / Dewan Komisaris | Organ perseroan | Wajib dasar pengangkatan (akta/RUPS) | Fase 0 |

  Aturan lintas jenis:
  - **Aturan umum PKWT** (semua jenis PKWT; nilai `PERLU_CEK`):
    - **Tertulis, berbahasa Indonesia dan huruf latin** (Ps 83). Tidak tertulis: demi hukum menjadi PKWTT (Ps 85; aturan `PKWT_TANPA_TULISAN`).
    - **Dasar pekerjaan** wajib dipilih: sekali selesai/sementara, penyelesaian paling lama 2 tahun, musiman, produk/kegiatan baru atau percobaan, atau pekerjaan tidak tetap (Ps 87 ayat (1)). Dipakai untuk pekerjaan tetap: demi hukum PKWTT (Ps 87 ayat (2) dan (5)).
    - **Pencatatan** paling lambat 3 hari kerja sejak ditandatangani (Ps 87 ayat (3); aturan `PKWT_PENCATATAN`). Pesan aturan ini **tidak boleh** menyebut "menjadi PKWTT", karena Ps 87 ayat (5) tidak merujuk ayat (3) (**Tafsir**).
    - **Pemberitahuan perpanjangan** tertulis paling lambat 7 hari sebelum berakhir (Ps 82 ayat (3)).
    - Isi minimal perjanjian mengikuti Ps 77. Aplikasi tidak menyediakan status "dokumen asli ditahan", karena menahan ijazah sebagai jaminan dilarang (Ps 78–79).
    - **Migrasi:** PKWT yang ditandatangani sebelum 28-10-2026 tidak diatur Bab Peralihan (Ps 300–306). Data itu masuk **daftar tinjauan hukum** di Pusat Kepatuhan, **tanpa vonis otomatis**. Hal yang sama berlaku untuk PHK dan TKA di fungsi SDM yang sedang berjalan pada tanggal itu.
  - **Kategori PPh 21 bukan atribut jenis.** Kategori diturunkan dari jenis + **pola pembayaran** (bulanan penuh waktu, harian, satuan hasil, honorarium) sesuai PMK 168/2023 (audit H16). Contoh: PKWT musiman yang dibayar bulanan penuh waktu = pegawai tetap. Komisaris yang tidak merangkap pegawai tetap = kategori tersendiri. `MAGANG`, `PKL`, dan `INTERNSHIP` = `PESERTA_KEGIATAN` (tarif Pasal 17 atas bruto, tanpa PTKP dan tanpa TER, BP21; PMK 168/2023 Pasal 3 ayat (3) huruf d). Peserta yang juga pegawai tetap di pemberi yang sama digabung ke penghasilan pegawai tetapnya.
  - **Kompensasi PKWT** menjadi turunan untuk **semua jenis PKWT** (termasuk musiman, produk baru, dan harian; Ps 88, audit H4). Rumus sementara memakai PP 35/2021 Pasal 15–17: masa kerja ≥1 bulan, (bulan/12) × (pokok + tunjangan tetap), dibayar saat berakhir dan tiap akhir perpanjangan. **Kompensasi bagi TKA `BERTENTANGAN`:** PP 35/2021 Pasal 15 ayat (5) mengecualikan TKA, sedangkan Ps 88 tidak. Default: peringatan, `PERLU_CEK`. Pengakhiran sebelum waktunya di luar Ps 81 ayat (1) menimbulkan ganti rugi upah sisa kontrak (Ps 90), terpisah dari kompensasi.
  - **TKA** adalah atribut orang, bukan jenis. Peringatan muncul bila: TKA dengan `PKWTT` (Ps 62 ayat (5): hanya jabatan dan waktu tertentu; aturan `TKA_PKWTT`); TKA memangku kursi `fungsi_sdm = true` (Ps 62 ayat (3), berbasis **fungsi**, bukan hanya unit HRD; aturan `TKA_FUNGSI_SDM`); TKA tanpa RPTKA yang disahkan **dan** pengesahan penggunaan TKA (Ps 62 ayat (1); registernya di fase 4).
  - **Pekerja anak dan remaja:** mempekerjakan orang di bawah 18 tahun dilarang (Ps 106), kecuali pekerjaan ringan usia 15–<18 tahun (izin dan perjanjian orang tua/wali, ≤3 jam/hari, siang hari 06.00–18.00, K3; Ps 107), bagian kurikulum (Ps 108), dan bakat/minat (≤3 jam/hari dan 12 jam/minggu; Ps 109). Usia di bawah 18 tahun memicu pemilihan salah satu dasar ini. Kursi `pekerjaan_berbahaya` selalu memunculkan peringatan.
  - **Perubahan jenis** (misalnya PKWT diangkat menjadi PKWTT) dicatat sebagai versi baru `hubungan_kerja`, bukan menimpa versi lama. Riwayat masa kerja tetap dihitung.
  - **Turunan otomatis per jenis** diisi lewat template status pekerja (F5.9): kategori PPh 21, program BPJS default (F7.9), hak cuti, istirahat panjang (Ps 118), hak THR, dan hak pesangon atau kompensasi. Nilai boleh diubah per orang. Perubahan yang membuat hak **di bawah batas minimum hukum** membuat baris `pengecualian_kepatuhan` (audit T1). Perubahan yang setara atau lebih baik dari minimum tidak dianggap pengecualian.
  - **Label tenant** hanya nama tampilan. Jenis dasar selalu tampil di samping label: di profil, ke karyawan, dan di semua laporan.
- **F5.9 Template status pekerja** (keputusan pemilik, 28 November 2026).
  - **Tujuan:** memilih jenis hubungan kerja (misalnya `PKWT_WAKTU`) langsung mengisi otomatis paket data kerjanya di bagian **"Umum – Status Pekerja"**. **Data diri tidak pernah disentuh template.**
  - **Isi paket** (contoh untuk PKWT; daftar lengkap per jenis di katalog template):

    | Kelompok | Field yang diisi otomatis |
    |---|---|
    | Kontrak | Dasar pekerjaan PKWT, durasi default (misalnya 12 bulan), tanggal selesai (dihitung dari tanggal mulai), jumlah perpanjangan yang tersisa, masa percobaan (kosong untuk PKWT), wajib perjanjian tertulis |
    | Pola kerja | Pola kerja (F5.8), jam kerja per minggu, hari kerja, shift default |
    | Pembayaran | Pola bayar (bulanan/harian/satuan hasil), kategori PPh 21 turunannya, **usulan** komponen upah (pokok + tunjangan tetap/tidak tetap). Usulan baru berlaku setelah menjadi `penempatan_komponen` di kalkulator gaji ([PRD Fase 2](PRD-FASE-2-KALKULATOR-GAJI.md) G1.4). `hubungan_kerja` **tidak menyimpan nominal gaji** |
    | Jaminan sosial | Program BPJS TK dan Kesehatan default, status `IKUT` |
    | Hak | Hak cuti tahunan, istirahat panjang (30 hari kalender per 5 tahun berturut-turut, meniadakan cuti tahunan tahun itu; Ps 118), hak THR, kompensasi PKWT atau pesangon, UPMK/UPH |
    | Dokumen | Daftar dokumen wajib (perjanjian kerja tertulis berbahasa Indonesia, bukti pencatatan PKWT, surat kampus/sekolah, perjanjian pemagangan dan nomor persetujuan penyelenggara, bukti jalur alih daya, RPTKA dan pengesahan TKA) |
    | Pengingat | Akhir kontrak H-30, batas pemberitahuan perpanjangan (7 hari sebelum berakhir), batas pencatatan PKWT (3 hari kerja), akhir masa percobaan |

  - **Sumber nilai:**
    - Platform menyediakan **template bawaan** per jenis dasar. Angka statutori di dalamnya diambil dari rule set (F10), bukan diketik di template.
    - Tenant bisa membuat **template sendiri**, lebih dari satu per jenis (misalnya "PKWT Pabrik 6 bulan", "PKWT Kantor 12 bulan"). Template berversi, dan versi lama tidak bisa diedit.
  - **Tidak dikunci:** setiap field hasil template bisa diedit per karyawan.
    - Field yang diubah manual ditandai ikon "diubah dari template", dan per field ada tombol **"Kembalikan ke template"**.
    - Field yang hasil editnya di bawah minimum hukum memunculkan peringatan dan mengikuti aturan F10.5 (wajib beralasan, tercatat).
  - **Salinan, bukan tautan:** nilai template **disalin** ke `hubungan_kerja` saat diterapkan. Mengubah template di kemudian hari **tidak** mengubah karyawan yang sudah ada.
    - Untuk menerapkan versi template baru ke karyawan lama, HRD memakai aksi **"Terapkan ulang template"**: pratinjau selisih per field per karyawan, field manual dilewati secara default, lalu diterapkan sebagai versi `hubungan_kerja` baru dengan tanggal berlaku.
  - **Ganti jenis** (misalnya PKWT diangkat menjadi PKWTT): sistem menawarkan template jenis baru. Field yang belum diubah manual diganti otomatis. Field manual ditanyakan satu per satu.
  - **Jejak:** `hubungan_kerja` menyimpan `template_id`, `template_versi`, dan daftar field non-nominal yang diubah manual. Audit mencatat penerapan template dan setiap edit.
  - **Impor massal** (F5.4) boleh menyebut kode template per baris. Kolom yang diisi di berkas mengalahkan nilai template dan ditandai manual.
- **F5.7 Dropdown status kepegawaian** (siklus hidup, effective-dated):
  `CALON` (tawaran diterima, belum bergabung) → `MASA_PERCOBAAN` → `AKTIF` → (`CUTI_DI_LUAR_TANGGUNGAN` | `SKORSING` | `DIRUMAHKAN` | `PROSES_PHK`) → `BERHENTI`.
  `BERHENTI` wajib disertai alasan: `RESIGN`, `KONTRAK_BERAKHIR`, `PHK`, `PENSIUN`, `MENINGGAL`, `MANGKIR`, `SAKIT_BERKEPANJANGAN`, atau `LAINNYA` (dengan teks). Alasan berhenti menentukan kalkulator hak akhir di fase terminasi. Pengalinya mengikuti riset 06 §2.11 (Ps 232–249) dan disimpan di rule set (F10.2).
  - **`PHK` wajib `alasan_phk`** menurut Ps 231: `PENGGABUNGAN_PEKERJA_TIDAK_BERSEDIA`, `PENGGABUNGAN_PEMBERI_KERJA_TIDAK_BERSEDIA`, `TUTUP_RUGI`, `TUTUP_KEPUTUSAN_PEMILIK`, `KAHAR`, `PKPU`, `PAILIT`, `PERBUATAN_PEMBERI_KERJA`, `PERBUATAN_TIDAK_TERBUKTI`, `PELANGGARAN_SETELAH_SP3`, `DITAHAN_PIHAK_BERWAJIB` (dengan penanda merugikan perusahaan atau tidak). `RESIGN`, `MANGKIR`, `SAKIT_BERKEPANJANGAN`, `PENSIUN`, dan `MENINGGAL` juga alasan Ps 231 dan tetap menjadi kode tingkat pertama.
  - `EFISIENSI` dan `PELANGGARAN_MENDESAK` hanya untuk data historis, dengan label **"tidak ada di UU 27/2026"**. Memilihnya untuk tanggal berakhir sejak 28-10-2026 memunculkan peringatan wajib beralasan (aturan `EFISIENSI_BUKAN_ALASAN_PHK` dan `PHK_PELANGGARAN_MENDESAK`). PHK yang sudah berjalan pada tanggal itu masuk daftar tinjauan hukum (F5.6).
  - **`MANGKIR`** = PHK yang **dikualifikasikan mengundurkan diri** (Ps 231 huruf j, 243): ≥5 hari kerja berturut-turut tanpa keterangan tertulis dengan bukti, setelah 2 kali panggilan patut dan tertulis. Haknya UPH + uang pisah. Ini mengoreksi audit H15. Sistem tidak pernah mengubah status ini otomatis.
  - **`PELANGGARAN_SETELAH_SP3`** wajib SP1, SP2, dan SP3 berturut-turut, masing-masing maksimal 6 bulan kecuali ditetapkan lain (Ps 231 huruf k).
  - **`PROSES_PHK`** mencatat bipartit (≤30 hari kerja) lalu perselisihan ke PHI. PHK tanpa kesepakatan atau putusan inkracht batal demi hukum (Ps 228). Bipartit tidak diperlukan untuk resign, PKWT berakhir, pensiun, dan meninggal (Ps 229). Daftar larangan PHK (Ps 230) ditampilkan sebagai peringatan.
  - **`SKORSING` dan `DIRUMAHKAN` tetap dibayar.** Selama proses PHK, upah dan hak biasa tetap dibayar (Ps 235 ayat (2)). Tidak ada opsi yang mengosongkan upah otomatis karena status ini.
- **F5.8 Dropdown pola kerja:** `PENUH_WAKTU`, `PARUH_WAKTU`, `SHIFT`, `REMOTE`, `HYBRID`. Paruh waktu adalah pola kerja, bukan jenis hubungan kerja. Pola ini bisa dipadukan dengan PKWT maupun PKWTT.
- **F5.10 Status PTKP.** Keadaan PTKP dibaca per awal tahun; pendatang yang baru menetap memakai awal bulan (PMK 168/2023 Pasal 9 ayat (4)–(5)). Karyawati kawin default `TK/0`, kecuali ada surat kecamatan bahwa suami tidak berpenghasilan (Pasal 9 ayat (2)–(3); aturan `PTKP_KARYAWATI_KAWIN`, `PERLU_CEK`). Pengecualian tanpa bukti terverifikasi tersimpan dengan `PERINGATAN` beralasan, tetapi tidak dianggap sah sebagai dasar; nilai turunan tetap `TK/0` sampai suratnya diverifikasi (H1). Status PTKP adalah data `SPESIFIK`.
- **F5.4** Impor massal dari Excel memakai template terkunci dan validator per baris:
  - format NIK KTP 16 digit, NPWP, tanggal;
  - duplikat;
  - referensi unit/kursi.

  Cek duplikat NIK KTP bisa dipakai untuk menebak NIK (riset 08 §2.6). Karena itu lajunya dibatasi per pengguna dan per tenant, dan setiap cek dicatat di `log_akses_baca`.

  Laporan galat diberikan per baris. Impor bersifat **all-or-nothing per batch**, dan ada mode pratinjau sebelum impor.
- **F5.5** Pencarian global (Ctrl+K) mencakup orang, kursi, unit, dan menu.

### F6. Akun opsional
- **F6.1** Akun terpisah dari `orang`. Satu orang punya maksimal satu akun per tenant. Satu akun dipetakan ke **satu atau lebih** `auth.users` lewat tabel `akun_identitas`, karena identitas SAML SSO tidak bisa ditautkan ke identitas kata sandi (riset 08 §2.5).
- **F6.2** Cara login:
  - email + kata sandi;
  - **NIK karyawan + kata sandi** (tanpa email). Supabase Auth mewajibkan email atau telepon, jadi dipakai **alias email sintetis** di domain milik platform. Pemetaannya di server. Reset dan ganti email oleh pengguna dimatikan untuk alias ini;
  - OAuth Google/Microsoft dan SAML SSO (opsional per tenant). Keduanya jalur terpisah dan diputuskan terpisah (§9 butir 2).

  MFA wajib untuk kelas A dan Super Admin. Penegakannya bukan hanya di layar: policy RLS **`as restrictive`** dan RPC menolak sesi dengan claim `aal` di bawah `aal2`. Pemulihan MFA (perangkat hilang) membutuhkan **dua orang** dan diaudit. Passkey masih eksperimental dan tidak menjadi syarat fase 0.
- **F6.1a Identitas multi-tenant (audit T12).**
  - `auth.users` Supabase bersifat global. Tenant aktif dipilih saat login dan disisipkan ke JWT lewat **custom access token hook** sebagai claim `tenant_id`. Pilihan itu disimpan di tabel `sesi_tenant` berkunci **`session_id`**, bukan per pengguna, supaya dua perangkat tidak saling menimpa. Orang dengan akun di dua tenant memilih tenant, lalu memperoleh token baru.
  - `tenant_saya()` mencocokkan claim dengan **keanggotaan dan status akun di tabel pada setiap statement**. Token lama tetap sah sampai `exp`, jadi claim saja tidak cukup untuk F6.5 dan F6.6.
  - Hook hanya satu lookup berindeks dan selesai di bawah 2 detik (batas Supabase). Kegagalan hook berarti kegagalan login semua tenant. Hook memakai grant ke `supabase_auth_admin`, bukan `security definer`.
  - Login tanpa email memakai format `kode_tenant` + NIK karyawan.
  - **Kursi aktif** (F15.6) disimpan di `sesi_tenant.kursi_aktif_id` per `session_id`, hanya bisa ditulis lewat RPC `pilih_kursi_aktif()`, dan divalidasi terhadap masa jabatan pada **setiap statement**. Nilai dari klien tidak pernah dipercaya.
  - Kursi dan jangkauan **tidak** disimpan di JWT. Keduanya selalu dibaca dari tabel, sehingga perubahan jabatan berlaku tanpa menunggu token diperbarui (audit S7).
- **F6.3** HRD bisa membuat akun satu per satu atau massal. Aktivasi dan reset kata sandi memakai **token sekali pakai** yang diserahkan langsung ke karyawan (cetak tertutup, kiosk, atau email/SMS milik karyawan). HRD tidak pernah melihat kata sandi karyawan. Setiap reset diaudit.
- **F6.4** Status akun: `AKTIF`, `NONAKTIF`, `TERKUNCI`. Akun tidak dihapus, sehingga jejak audit tetap tersambung. `TERKUNCI` (karena salah login berulang) dibuka otomatis setelah masa backoff atau oleh Admin HRD. Akun HRD juga bisa terkunci (audit R3).
  - Penguncian tidak tersedia langsung di Supabase Auth: hook verifikasi kata sandi hanya ada di paket Team/Enterprise. Pilihannya paket Team, atau login lewat endpoint server sendiri dengan endpoint bawaan terbukti tertutup (spike S5; §9 butir 9).
  - Login lewat server wajib meneruskan IP klien, karena batas laju Supabase dihitung per IP dan kantor di balik satu NAT akan mentok.
  - **Sesi menganggur 30 menit (N5)** dibangun sendiri: `aktivitas_terakhir` per `session_id`, diperiksa server dan RLS. Timeout bawaan Supabase berlaku per proyek dan baru diperiksa saat refresh.
- **F6.5** Kursi `wajib_akun` tanpa akun aktif selalu memunculkan peringatan di Pusat Kepatuhan.
  - **Penonaktifan darurat** (misalnya akun dibobol) selalu boleh, termasuk untuk akun HRD. Wajib beralasan dan diaudit (audit T5).
  - Layar penonaktifan darurat menampilkan **fitur kritis yang terdampak** dan cadangan yang akan aktif (F15.16). `TERKUNCI` hanya menolak login baru; sesi yang sah tetap berjalan.
  - Saat dicopot atau berhenti, akun otomatis dinonaktifkan **hanya bila** orang itu tidak lagi memangku kursi `berhak_akun` mana pun.
- **F6.7** Kelas akses orang dihitung oleh fungsi `kelas_orang(orang_id, tgl)` dari kursi yang dipangku. Prioritas A > B > C. Orang yang rangkap kursi HRD dan non-HRD masuk kelas A (audit R2). Kelas menentukan syarat keamanan (MFA) orang itu di kursi mana pun; hak fiturnya tetap hanya dari kursi aktif (F15.6).
- **F6.6** Saat hubungan kerja berakhir, akses diputus otomatis pada tanggal efektif (zona entitas, F1.4). Pemutusan berlaku pada statement berikutnya lewat `tenant_saya()`, tidak menunggu token kedaluwarsa.

### F7. Entitlement, toggle fitur, dan syarat akun
- **F7.1 Katalog fitur.** Katalog bersifat global (dikelola platform). Setiap fitur memiliki `kode`, `modul`, `syarat_akun` (`WAJIB`/`OPSIONAL`/`TANPA_AKUN`), dan kanal yang didukung (`WEB`, `MOBILE`, `KIOSK`, `PROXY`, `CETAK`, `WHATSAPP`, `PUBLIK`). Kanal `PUBLIK` dipakai halaman tanpa login, misalnya portal karier.
  - **Golongan fitur** (`golongan`, wajib diisi):
    - `UMUM_KARYAWAN`: hak setiap karyawan, misalnya profil sendiri, slip, saldo cuti, status BPJS, sanggah, pengaduan, permintaan data pribadi, dan baca peraturan. Fitur bertanda `hak_hukum` **tidak bisa** dijadikan khusus, eksklusif, atau dimatikan (X5). Di database, `hak_hukum` hanya sah pada golongan ini.
    - `PERAN`: lewat RBAC (F8).
    - `KHUSUS_JABATAN`: hanya lewat `fitur_kursi` (F15). Tidak bisa didapat dari peran, kelas, delegasi, atau penugasan langsung ke orang.
  - **Atribut registri lain:** aksi berkode, jenis cakupan, jenis subcakupan (`REKENING_SUMBER`, `JENJANG`, `JENIS_INTEGRASI`, `JENIS_DOKUMEN`, `SIKLUS`, `LOKASI`), mode, `kritis`, `tidak_untuk_plt`, `wajib_mfa`, `wajib_dpia`, `min_kursi_efektif`, `perlu_pengganti_konflik`, kelas (`BIASA`/`UANG`/`SPESIFIK`/`PENGATUR`), kanal, tahap penangguhan maksimum, dan pemilik.
  - **Dijaga database:** kanal `PROXY`, `KIOSK`, `WHATSAPP`, dan `PUBLIK` ditolak untuk `KHUSUS_JABATAN`, dan `syarat_akun`-nya selalu `WAJIB`. Fitur khusus berkelas `UANG`, `SPESIFIK`, atau `PENGATUR` (pengatur hak, Lantik, persetujuan kepatuhan, PHK, SP) wajib MFA. Selama ada hibah, katalog menolak penurunan kelas, MFA, DPIA, `kritis`, `perlu_pengganti_konflik`, dan `tidak_untuk_plt`, serta perubahan `min_kursi_efektif` dan jenis subcakupan. `tidak_untuk_plt` milik katalog, bukan per hibah, dan berlaku untuk semua mode. Fitur tidak bisa dijadikan `hak_hukum` selama masih ada toggle Off. Untuk `hak_hukum`, katalog menolak pengurangan kanal, pengetatan `syarat_akun`, dan pindah modul. Katalog juga memuat **`mode_wajib`** (`EKSKLUSIF` atau `BERSAMA`) yang dipaksa trigger; `BERSAMA` hanya untuk fitur yang didaftar demikian di F7.10. `golongan` tidak bisa diubah, `hak_hukum` tidak bisa dicabut, katalog tidak bisa dihapus, dan toggle Off untuk `hak_hukum` ditolak.
  - **Daftar `hak_hukum`** (semua `UMUM_KARYAWAN`): `PROFIL.SENDIRI`, `PERJANJIAN.SENDIRI`, `SLIP.SENDIRI`, `BUPOT.SENDIRI`, `REKENING.SENDIRI`, `CUTI.SENDIRI`, `ABSENSI.SENDIRI`, `BPJS.SENDIRI`, `KASBON.SENDIRI`, `KINERJA.SENDIRI`, `SERIKAT.SENDIRI` (lama `SERIKAT_KEANGGOTAAN_SENDIRI`), `SANGGAH.AJUKAN` (lama `SANGGAH`), `KELUAR.RESIGN_AJUKAN`, `DISIPLIN.JAWAB`, `PENGADUAN.BUAT`, `DATA_PRIBADI.AJUKAN_HAK`, `PERATURAN.BACA`, dan `NOTIFIKASI.BACA_WAJIB`. Fitur `UMUM_KARYAWAN` lain (misalnya mengajukan kasbon atau klaim, aset sendiri) bisa mengikuti modulnya. Membaca data lama dan kanal wajib fitur ini melewati Tingkat 1–3: modul yang dimatikan tidak menutup data yang sudah ada. Bentuknya `hak_umum_saya(kanal)` (§4), yang tidak membutuhkan kursi aktif.
  - **Asal data** dipisah dari kanal. Setiap baris yang dibuat atau diubah mencatat enum `asal_data`: `MANUAL`, `IMPOR`, `MESIN`, `KOREKSI`, `INTEGRASI`, atau `PROXY`. Kanal menjawab "lewat antarmuka mana", sedangkan `asal_data` menjawab "dari mana data itu berasal".
  - **Registri `hak_bawaan_atasan`.** Katalog fitur memuat registri perluasan hak bawaan atasan per fitur: kode fitur, tingkat data yang dibuka (F5.2), cakupan (bawahan langsung atau rekursif), dan aksi (lihat atau ajukan). Default hak bawaan atasan adalah data `DASAR` (F8.3). Setiap fase yang memberi atasan akses lebih luas, misalnya kalender cuti tim atau KPI tim, wajib mendaftarkan perluasannya di registri ini. Akses atasan yang tidak terdaftar ditolak server.
- **F7.2 Tingkat 1 (tenant × modul):** diatur Super Admin sesuai paket langganan. Katalog modul Tingkat 1:

  | Kode modul | Cakupan |
  |---|---|
  | `INTI` | Fondasi (fase 0), termasuk F15–F18; alur PKWT, keluar, disiplin, serta pengaduan dan pengawas (H15–H18). Selalu aktif; H18 tidak bisa dimatikan |
  | `ABSENSI` | Absensi dan jadwal kerja |
  | `CUTI` | Cuti |
  | `PAYROLL` | Kalkulator gaji |
  | `KPI` | KPI |
  | `KEPATUHAN_INSTANSI` | Keluaran ke instansi (Coretax XML, berkas BPJS) |
  | `PENYALURAN_FILE_BANK` | Penyaluran gaji lewat berkas bank |
  | `INTEGRASI_BANK` | Integrasi bank langsung |
  | `REKRUTMEN` | Rekrutmen |
  | `KINERJA` | Manajemen kinerja |
  | `PELATIHAN` | Pelatihan |
  | `HCM_TALENTA` | Manajemen talenta |
  | `HCM_PERENCANAAN` | Perencanaan tenaga kerja |
  | `HCM_ANALITIK` | Analitik SDM |
  | `HCM_SUKSESI` | Suksesi |
  | `INTEGRASI_PJAP` | Integrasi PJAP |
  | `INTEGRASI_EKYC` | Integrasi eKYC |
  | `INTEGRASI_TTE` | Integrasi tanda tangan elektronik |
  | `KANAL_WHATSAPP` | Kanal WhatsApp |
  | `EWA` | Earned wage access. **Terkunci:** tidak bisa diaktifkan Super Admin sampai ada opini hukum (keputusan 30-11-2026) |
  | `KASBON` | Pinjaman/kasbon karyawan (G8) |
  | `KLAIM` | Klaim, reimbursement, dan perjalanan dinas (G9) |
  | `ASET` | Aset kerja (M20) |
  | `KOMUNIKASI` | Pengumuman (M21). Bagian peraturan perusahaan masuk `INTI` (H18) |
  | `HUBUNGAN_INDUSTRIAL` | Serikat, LKS Bipartit, perundingan, perselisihan (M22) |

  Modul `BPJS_KES` dan `BPJS_TK` (F7.9) tetap berlaku sebagai modul hitung dan berkas BPJS.
- **F7.3 Tingkat 2 (entitas/unit × fitur):** diatur Admin HRD dan diwariskan ke unit anak. Unit anak hanya boleh mempersempit.
- **F7.4 Tingkat 3 (kelas karyawan × fitur × kanal):** diatur Admin HRD.
- **F7.5 Resolusi akses.** Fitur aktif bagi seseorang di kanal tertentu bila **semua syarat** terpenuhi:
  - aktif di Tingkat 1;
  - aktif di Tingkat 2 untuk unit tempat orang itu ditempatkan;
  - aktif di Tingkat 3 untuk kelas dan kanalnya;
  - syarat akun terpenuhi;
  - **Tingkat 4**, hanya untuk golongan `KHUSUS_JABATAN`: ada `fitur_kursi` aktif pada **kursi aktif** orang itu (F15). Untuk golongan ini Tingkat 4 menggantikan Tingkat 3. Tingkat 2 diperiksa **per unit cakupan**, bukan unit kursi.

  Tingkat 4 tidak pernah membuka yang ditutup Tingkat 1–2, masking (F8.4), gerbang DPIA, F10.7, atau X1–X7.

  Fitur `WAJIB` untuk kelas C hanya tersedia lewat kanal `PROXY`, dan hanya bila diaktifkan.
- **F7.6** Satu sumber aturan dipakai **baik oleh RLS/RPC maupun UI**. RPC memakai `fitur_aktif(orang_id, kode_fitur, kanal)`. RLS memakai bentuk himpunan `fitur_aktif_saya(kanal)` yang mengembalikan kode fitur pengguna saat ini, sekali per statement; versi berargumen dilarang di policy. Untuk `KHUSUS_JABATAN`, himpunannya membawa cakupan data. Satu-satunya sumbernya `fitur_khusus_saya(kanal)`, yang memeriksa kanal, syarat akun, MFA, DPIA, tahap penangguhan, Tingkat 1, Tingkat 2, dan pemegang efektif. Policy memakai bentuk unit `unit_fitur_saya(kode, aksi, kanal)` dengan argumen konstan (§4). `kursi_saya()` dilarang di policy; pakai `kursi_aktif_saya()`. Keduanya diterapkan di RLS, RPC, menu, klik kanan, pencarian, notifikasi, dan ekspor. CI menguji kedua bentuk memberi jawaban sama.
- **F7.7** Halaman "Peta Fitur" menampilkan matriks fitur × kelas × kanal per unit, lengkap dengan alasan bila fitur tidak aktif.
- **F7.8** Setiap perubahan toggle diberi tanggal efektif dan masuk audit.
- **F7.10 Registri kode fitur tunggal.** Satu wewenang = satu kode bergaya `MODUL.AKSI`. Pemilik adalah fase yang lebih awal, dan nama di tabel ini mengalahkan PRD lain. Semua baris bergolongan `KHUSUS_JABATAN`, berkanal `WEB` (kecuali ditulis `+M` = `MOBILE` web), dan berakun wajib. Aksi bawaan `JALANKAN` dan `LIHAT`; nama kode sudah memuat wewenangnya. **EX** = `EKSKLUSIF`, **BS** = `BERSAMA`, **K** = kritis (wajib `CADANGAN`), **C** = `perlu_pengganti_konflik` (wajib `CADANGAN`), **X** = `tidak_untuk_plt`, **2** = `min_kursi_efektif` 2. **M** = `wajib_mfa` di luar kelas U/S. Kelas U = `UANG`, S = `SPESIFIK`, A = `PENGATUR`; ketiganya wajib MFA. Kolom mode adalah `mode_wajib` katalog. Mode, cakupan, dan penanda adalah usulan yang ditinjau pemilik.

  | Kode final | Nama lama yang diganti | Pemilik | Cakupan (sub) | Mode dan penanda | Kelas |
  |---|---|---|---|---|---|
  | `JABATAN.LANTIK` | – | Fase 0 | Entitas/unit | EX, K, C | A |
  | `JABATAN.SETUJUI_KRITIS` | (baru; `JABATAN_UBAH_KRITIS`) | Fase 0 | Tenant/entitas | EX, K, C | A |
  | `FITUR_KURSI.USUL` | – | Fase 0 | Tenant/entitas | EX, K, C | A |
  | `FITUR_KURSI.SETUJUI` | – | Fase 0 | Tenant/entitas | EX, K, C | A |
  | `PAKET_FITUR.SETUJUI` | – | Fase 0 | Tenant | EX, C | A |
  | `PERAN.SETUJUI_LANGSUNG` | – | Fase 0 | Tenant | EX, C | A |
  | `KEPATUHAN.SETUJUI_MODE` | – | Fase 0 | Tenant | EX, C | A |
  | `KEPATUHAN.SETUJUI_ATRIBUT` | – | Fase 0 | Entitas | EX, C | A |
  | `DOKUMEN.TERBITKAN` | – | Fase 0 | Entitas (`JENIS_DOKUMEN`) | EX, C | – |
  | `KONTRAK.PROSES_PKWT` | `PKWT_PENCATATAN_INPUT` | Fase 1 | Entitas | EX, K | – |
  | `KONTRAK.SETUJUI_PKWT` | `KONTRAK.SETUJU_PKWT` | Fase 1 | Entitas | EX, K, C, X | – |
  | `KELUAR.PROSES` | – | Fase 1 | Entitas | EX, K | – |
  | `KELUAR.SETUJUI` | `KELUAR.SETUJU` | Fase 1 | Entitas | EX, K, C | – |
  | `KELUAR.SETUJUI_PHK` | `KELUAR.SETUJU_PHK` | Fase 1 | Entitas | BS, 2, K, X (kursi kedua = `direksi`) | A |
  | `KELUAR.BACA_EXIT_INTERVIEW` | `KELUAR.EXIT_INTERVIEW` | Fase 1 | Entitas | EX, X | – |
  | `DISIPLIN.PERIKSA` | – | Fase 1 | Entitas | EX, K, C | – |
  | `DISIPLIN.TERBITKAN` | – | Fase 1 | Entitas | EX, K, C, X | A |
  | `PENGADUAN.TANGANI` | – | Fase 1 | Entitas | BS, 2, K, X | S |
  | `PENGAWAS.SUSUN_PAKET` | – | Fase 1 | Entitas | EX, K | – |
  | `PENGAWAS.SETUJUI_PAKET` | `PENGAWAS.SETUJU_PAKET` | Fase 1 | Entitas | EX, K, C, X | – |
  | `PERATURAN.KELOLA` | – | Fase 1 | Entitas | EX, K | – |
  | `PERATURAN.SETUJUI` | (baru; rute `PP_PKB_TERBIT`, `LKS_PP_PENGESAHAN`) | Fase 1 | Entitas | EX, C | – |
  | `ABSENSI.TINJAU_PERIODE` | – | Fase 1 | Entitas | EX, K | – |
  | `ABSENSI.KUNCI_PERIODE` | – | Fase 1 | Entitas | EX, K, C, X | U |
  | `ABSENSI.KOREKSI_HRD` | – | Fase 1 | Entitas | EX, C | – |
  | `ABSENSI.VERIFIKASI_FALLBACK` | – | Fase 1 | Unit (`LOKASI`) | EX, +M | – |
  | `ABSENSI.TINJAU_RISIKO` | – | Fase 1 | Unit (`LOKASI`) | EX | – |
  | `ROSTER.TERBITKAN` | – | Fase 1 | Unit | EX, K, +M | – |
  | `TUKAR_SHIFT.SETUJUI` | `TUKAR_SHIFT_SETUJU` | Fase 1 | Unit | EX, C, +M | – |
  | `LEMBUR.PERINTAH` | – | Fase 1 | Unit | EX, K, C, +M | – |
  | `CUTI.KEBIJAKAN` | – | Fase 1 | Entitas | EX, X | – |
  | `DATA.VERIFIKASI_PERUBAHAN` | – | Fase 1 | Entitas | EX, C | S |
  | `IMPOR.JALANKAN` | – | Fase 1 | Entitas | EX | S |
  | `WLKP.CATAT_LAPOR` | – | Fase 1 | Entitas | EX, K | – |
  | `LAPORAN.EKSPOR_SPESIFIK` | – | Fase 1 | Entitas | EX, X | S |
  | `GAJI.HITUNG_RUN` | – | Kalkulator | Entitas | EX, K | U |
  | `GAJI.SETUJUI_RUN` | – | Kalkulator | Entitas | EX, K, C, X | U |
  | `GAJI.KUNCI_RUN` | – | Kalkulator | Entitas | EX, K, C, X | U |
  | `GAJI.SUSUN_RUMUS` | – | Kalkulator | Tenant | EX | U |
  | `GAJI.SETUJUI_RUMUS` | – | Kalkulator | Tenant | EX, C, X | U |
  | `GAJI.UBAH_PENEMPATAN` | – | Kalkulator | Entitas | EX, C | U |
  | `GAJI.SETUJUI_PENEMPATAN` | – | Kalkulator | Entitas | EX, C, X | U |
  | `GAJI.KOREKSI_HASIL` | – | Kalkulator | Entitas | EX, C | U |
  | `GAJI.SETUJUI_KOREKSI` | (baru; `PAYROLL_KOREKSI_HASIL`) | Kalkulator | Entitas | EX, C, X | U |
  | `GAJI.SIMULASI_MASSAL` | – | Kalkulator | Entitas | BS | U |
  | `KPI.SETUJUI_HRD` | – | Kalkulator | Unit | EX, C | – |
  | `KASBON.KELOLA` | – | Kalkulator | Entitas | EX | U |
  | `KASBON.SETUJUI` | – | Kalkulator | Unit/entitas | EX, C, X | U |
  | `KASBON.KEBIJAKAN` | – | Kalkulator | Entitas | EX | U |
  | `KASBON.SETUJUI_KEBIJAKAN` | (baru; `KASBON_KEBIJAKAN`) | Kalkulator | Entitas | EX, C | U |
  | `KASBON.HAPUS_BUKU` | – | Kalkulator | Entitas | BS, 2, X | U |
  | `KLAIM.VERIFIKASI` | – | Kalkulator | Entitas | EX, C | U |
  | `KLAIM.SETUJUI` | – | Kalkulator | Unit | EX, C | U |
  | `KLAIM.KEBIJAKAN` | – | Kalkulator | Entitas | EX | U |
  | `KLAIM.SETUJUI_KEBIJAKAN` | (baru; `KLAIM_KEBIJAKAN`) | Kalkulator | Entitas | EX, C | U |
  | `SALUR.SUSUN_REKAP` | – | Kepatuhan | Entitas | EX, K | U |
  | `SALUR.TERIMA_REKAP` | – | Kepatuhan | Entitas | EX, K, C | U |
  | `SALUR.SUSUN_BATCH` | `BANK_BATCH_BUAT` | Kepatuhan; dipakai Fase 3 | Entitas (`REKENING_SUMBER`) | EX, K | U |
  | `SALUR.SETUJUI_BATCH` | `BANK_BATCH_SETUJU` | Kepatuhan; dipakai Fase 3 | Entitas (`JENJANG`) | EX, K, C, X | U |
  | `SALUR.TEMPLATE_BANK` | – | Kepatuhan | Tenant | EX | U |
  | `SALUR.SETUJUI_TEMPLATE` | (baru; `PENYALURAN_TEMPLATE_BANK`) | Kepatuhan | Tenant | EX, C | U |
  | `SALUR.APPROVAL_KHUSUS` | `BANK_APPROVAL_KHUSUS` | Kepatuhan; dipakai Fase 3 | Entitas | BS, 2, X | U |
  | `SALUR.SETUJUI_REKENING` | `BANK_REKENING_TINJAU` | Kepatuhan; dipakai Fase 3 | Entitas | EX, C | U |
  | `SALUR.SETUJUI_KOREKSI_STATUS` | (baru; `KOREKSI_STATUS_TRANSFER`) | Kepatuhan | Entitas | EX, C | U |
  | `REKON.COCOKKAN` | `BANK_EXCEPTION_TANGANI` | Kepatuhan; dipakai Fase 3 | Entitas (`REKENING_SUMBER`) | EX | U |
  | `REKON.TUTUP_EXCEPTION` | (dipisah dari `REKON.COCOKKAN`) | Kepatuhan | Entitas | EX, C | U |
  | `TUNAI.SIAPKAN`, `TUNAI.BAYAR`, `TUNAI.VERIFIKASI` | `TUNAI.PENYIAP`, `TUNAI.JURU_BAYAR`, `TUNAI.VERIFIKATOR` | Kepatuhan | Unit | EX, C | U |
  | `JURNAL.PETA_AKUN` | – | Kepatuhan | Entitas | EX | U |
  | `INSTANSI.BUPOT` | `PJAP_KIRIM_SUSUN` | Kepatuhan; dipakai Fase 6 | Entitas | EX, K | U |
  | `INSTANSI.SETUJUI_KIRIM_BUPOT` | `PJAP_KIRIM_SETUJU` | Fase 6 | Entitas | EX, K, C | U |
  | `INSTANSI.TANDA_TANGAN_BUPOT` | – | Kepatuhan | Entitas | EX, K, X | U |
  | `INSTANSI.BPJS` | – | Kepatuhan | Entitas | EX, K | U |
  | `KEPATUHAN.TUTUP` | – | Kepatuhan | Entitas | EX, C | – |
  | `BANK.LIMIT_USUL` | `BANK_LIMIT_USUL` | Fase 3 | Entitas (`REKENING_SUMBER`) | EX | U |
  | `BANK.LIMIT_SETUJUI` | `BANK_LIMIT_SETUJU` | Fase 3 | Entitas | BS, 2, X | U |
  | `BANK.GO_LIVE_SETUJUI` | `BANK_GO_LIVE_SETUJU` | Fase 3 | Entitas | BS, 2, X | U |
  | `INTEGRASI.KREDENSIAL` | `BANK_KREDENSIAL`, `INTEGRASI_KREDENSIAL` | Fase 3; dipakai Fase 6 | Entitas (`JENIS_INTEGRASI`) | EX, K | U |
  | `INTEGRASI.KONFIGURASI` | `INTEGRASI_KONFIGURASI` | Fase 6 | Entitas (`JENIS_INTEGRASI`) | EX | – |
  | `INTEGRASI.AKTIVASI_SETUJUI` | `INTEGRASI_AKTIVASI_SETUJU` | Fase 6 | Entitas (`JENIS_INTEGRASI`) | EX, C, X, M | – |
  | `REKRUT.TERBITKAN_LOWONGAN` | `REKRUT_LOWONGAN_TERBIT` | Fase 4 | Entitas | EX | – |
  | `REKRUT.KIRIM_PENAWARAN` | `REKRUT_PENAWARAN_KIRIM` | Fase 4 | Entitas | EX | U |
  | `TKA.KELOLA_REGISTER` | `TKA_REGISTER_KELOLA` | Fase 4 | Entitas | EX, K | – |
  | `SERTIFIKAT.VERIFIKASI` | `SERTIFIKAT_VERIFIKASI` | Fase 4 | Unit | EX, K, C | – |
  | `IKATAN_DINAS.KELOLA` | `IKATAN_DINAS_KELOLA` | Fase 4 | Entitas | EX | U |
  | `PELATIHAN.ATUR_ANGGARAN` | `ANGGARAN_PELATIHAN_KELOLA` | Fase 4 | Entitas | EX | U |
  | `KINERJA.FASILITASI_KALIBRASI` | `KALIBRASI_FASILITASI` | Fase 4 | Entitas (`SIKLUS`) | BS | – |
  | `KINERJA.SAHKAN_KALIBRASI` | `KALIBRASI_SAHKAN` | Fase 4 | Entitas (`SIKLUS`) | EX, K, C, X | – |
  | `KINERJA.BUKA_RESPONDEN_360` | `RESPONDEN_360_BUKA` | Fase 4 | Entitas | BS, 2, X | S |
  | `ASET.SERAH_TERIMA` | `ASET_SERAH_TERIMA` | Fase 4 | Unit (`LOKASI`) | EX, C | – |
  | `ASET.KELOLA_STOK` | `ASET_STOK_KELOLA` | Fase 4 | Entitas | EX | – |
  | `ASET.SETUJUI_HAPUS` | (baru; `ASET_HAPUS`) | Fase 4 | Entitas | EX, C | – |
  | `PENGUMUMAN.TERBITKAN` | `PENGUMUMAN_TERBIT` | Fase 4 | Entitas/unit | EX | – |
  | `PENGUMUMAN.SETUJUI_LUAS` | (baru; `PENGUMUMAN_TERBIT_LUAS`) | Fase 4 | Entitas | EX, C | – |
  | `LKS.KELOLA` | `LKS_KELOLA` | Fase 4 | Entitas | EX | – |
  | `PERUNDINGAN.KELOLA` | `PERUNDINGAN_KELOLA` | Fase 4 | Entitas | EX | – |
  | `PERSELISIHAN.KELOLA` | `PERSELISIHAN_KELOLA` | Fase 4 | Entitas | EX, K, C | – |
  | `PERSELISIHAN.SETUJUI_TUTUP` | (baru; `PERSELISIHAN_TUTUP`) | Fase 4 | Entitas | EX, C | – |
  | `SERIKAT.KELOLA_KEANGGOTAAN` | `SERIKAT_KEANGGOTAAN_KELOLA` | Fase 4 | Entitas | EX, X | S |
  | `TALENTA.KELOLA` | `TALENTA_KELOLA` | Fase 5 | Entitas/unit | EX | – |
  | `TALENTA.FASILITASI_KALIBRASI` | `KALIBRASI_TALENTA_FASILITASI` | Fase 5 | Entitas (`SIKLUS`) | BS | – |
  | `TALENTA.SAHKAN_KALIBRASI` | `KALIBRASI_TALENTA_SAHKAN` | Fase 5 | Entitas (`SIKLUS`) | EX, K, C, X | – |
  | `TALENTA.LIHAT_RISIKO` | `TALENTA_RISIKO_LIHAT` | Fase 5 | Unit | BS, X | S |
  | `TALENTA.KELOLA_MODEL_RISIKO` | `FLIGHT_RISK_MODEL_KELOLA` | Fase 5 | Entitas | EX, X | S |
  | `RENCANA.SUSUN` | `RENCANA_TK_SUSUN` | Fase 5 | Entitas | EX | – |
  | `RENCANA.LIHAT_BIAYA` | `RENCANA_TK_RINCI_BIAYA` | Fase 5 | Entitas | BS, X | U |
  | `HCM.LIHAT_KUOTA_DISABILITAS` | `HCM_KUOTA_DISABILITAS` | Fase 5 | Entitas | BS | S |
  | `HCM.LIHAT_ANALITIK_RINCI` | `HCM_ANALITIK_RINCI` | Fase 5 | Unit | BS, X | S |
  | `SUKSESI.TANDAI_KURSI_KRITIS` | `KURSI_KRITIS_TANDAI` | Fase 5 | Unit | EX | – |
  | `SUKSESI.KELOLA` | `SUKSESI_KELOLA` | Fase 5 | Unit | EX, K | – |
  | `LAPORAN.JADWALKAN` | `LAPORAN_SWALAYAN_TERBIT` | Fase 5 | Entitas/unit | BS | – |
  | `EKYC.MINTA` | `EKYC_MINTA` | Fase 6 | Entitas/unit | EX | S |
  | `TTE.KIRIM` | `TTE_KIRIM` | Fase 6 | Entitas (`JENIS_DOKUMEN`) | EX | – |
  | `TTE.TANDA_TANGAN_ENTITAS` | `TTE_TANDA_TANGAN_ENTITAS` | Fase 6 | Entitas (`JENIS_DOKUMEN`) | EX, K, X, M | – |
  | `WHATSAPP.KELOLA` | `WA_KELOLA` | Fase 6 | Entitas/unit | EX | – |

  **Kelompok terpisah: registri `hak_bawaan_atasan`** (F7.1; bukan `KHUSUS_JABATAN`, tidak masuk `fitur_kursi`, berlaku dari jangkauan kursi aktif):

  | Kode | Pemilik | Tingkat data | Cakupan | Aksi |
  |---|---|---|---|---|
  | `CUTI.KALENDER_TIM` | Fase 1 (H5.11) | Menurut H5.11, tanpa jenis cuti `SPESIFIK` | Bawahan | Lihat |
  | `KPI.TIM` | Kalkulator (G7.9) | `TERBATAS`, tanpa nominal | Bawahan rekursif | Lihat |

  Fitur `K` atau `C` yang tetap bermode `BS` memakai syarat `min_kursi_efektif` dan **boleh** punya `CADANGAN`, yang menyala bila pemegang efektif tanpa konflik kurang dari jumlah itu. Subcakupan hanya satu dimensi; batas lain (misalnya rekening sumber untuk penyetuju berjenjang) diperiksa RPC. CI menolak kode fitur di PRD atau kode program yang tidak ada di tabel ini, di kelompok `hak_bawaan_atasan`, atau di daftar `UMUM_KARYAWAN` F7.1.
- **F7.9 Toggle BPJS Kesehatan dan BPJS Ketenagakerjaan.** Kerangka toggle dibangun di fase 0. Perhitungan iuran dan berkas SIPP/eDabu menyusul di fase payroll.
  - **Prinsip:** toggle Off berarti "aplikasi tidak menghitung atau mengelola", **bukan** "perusahaan bebas kewajiban". Kepesertaan BPJS tetap wajib menurut UU 24/2011. Off selalu transparan dan tercatat, sehingga tidak termasuk larangan X2 (bagian 10).
  - **Dua lapis yang dipisah (audit K2, audit S10):**
    - **Pencatatan kepesertaan** (fondasi, selalu aktif, bukan modul berbayar, tidak bisa dimatikan): status per karyawan per program, nomor KPJ dan nomor JKN, tanggal daftar.
    - **Modul hitung dan berkas** `BPJS_KES` dan `BPJS_TK` (Tingkat 1 oleh Super Admin sesuai paket; Tingkat 2 per entitas oleh Admin HRD): hitung iuran di payroll dan berkas SIPP/eDabu. **Off hanya meniadakan berkas dan pelaporan lewat aplikasi.** Iuran pemberi kerja yang menambah bruto PPh (JKK, JKM, BPJS Kesehatan) **selalu** dihitung untuk PPh, termasuk untuk modul Off dan status `DIKELOLA_LAIN`. Alternatifnya nilai eksternal per orang diimpor sebelum run bisa `DISETUJUI` (aturan `BRUTO_IURAN_PEMBERI_KERJA`). Pencatatan kepesertaan tetap wajib diisi.
  - **Program BPJS TK per entitas:** JHT, JKK, JKM, JP, dan JKP.
    - JKK dan JKM tidak bisa dimatikan di tingkat entitas (`KEBIJAKAN_PLATFORM`).
    - **JP:** usia pensiun mengikuti rule set PP 45/2015 (59 tahun untuk 2025–2027, 60 tahun mulai 2028 sebagai turunan rumus). Peserta baru didaftarkan paling lambat 1 bulan sebelum usia pensiun. Peserta yang mencapai usia pensiun tetapi masih bekerja boleh memilih waktu menerima manfaat, atau menundanya **maksimal 3 tahun** dengan tetap mengiur, jadi `USIA_PENSIUN` tidak otomatis menghentikan JP (audit H13; riset 07 §4).
    - **TKA:** WNA tidak bisa didaftarkan JP dan JKP. Kedua program default nonaktif untuk TKA dengan kode `WNA_TIDAK_BISA_JP_JKP`.
    - **JKP:** syarat peserta WNI dan belum 54 tahun saat mendaftar. Usaha menengah/besar wajib JKK, JHT, **JP**, JKM, dan terdaftar JKN. Usaha mikro/kecil tanpa JP (PP 37/2021 jo. PP 6/2025 Pasal 4; audit H14). Skala usaha diambil dari F1.2.
  - **Status per karyawan per program (effective-dated):**
    - `IKUT`: wajib nomor KPJ (TK) atau nomor JKN (Kesehatan) setelah masa pendaftaran.
    - `DIKELOLA_LAIN`: didaftarkan lewat sistem atau entitas lain. **Wajib pihak pengelola, nomor KPJ/JKN, dan bukti.** Setiap baris `DIKELOLA_LAIN` masuk `pengecualian_kepatuhan` (aturan `BPJS_DIKELOLA_LAIN`) dan dihitung di deteksi PDS fase 2 (P10), walau datanya lengkap.
    - `TIDAK_IKUT`: wajib kode alasan dari rule set `ALASAN_TIDAK_IKUT_BPJS` (`PERLU_CEK`, audit K2). Versi awal:
      - `USIA_PENSIUN` (hanya JP, dengan pilihan waktu manfaat dan batas 3 tahun di atas);
      - `LEWAT_BATAS_DAFTAR_JP` (hanya JP: peserta baru yang didaftarkan kurang dari 1 bulan sebelum usia pensiun);
      - `WNA_TIDAK_BISA_JP_JKP` (hanya JP dan JKP, hanya untuk TKA);
      - `TKA_KURANG_6_BULAN`: wajib unggah **bukti polis asuransi kecelakaan kerja** dari perusahaan asuransi berbadan hukum Indonesia (UU 24/2011 Pasal 14, PP 34/2021 **Pasal 8**; audit H10);
      - `TIDAK_MEMENUHI_SYARAT_JKP` (hanya JKP);
      - `LAINNYA` (alasan berkategori dan teks minimal 20 karakter).
    - Setiap `TIDAK_IKUT` dicatat di `pengecualian_kepatuhan`, termasuk yang berkode sah, agar Pusat Kepatuhan selalu menampilkan jumlah karyawan yang tidak ikut per program.
  - **Kode yang dihapus karena salah secara hukum:**
    - `PBI_ATAU_SEGMEN_LAIN`: pekerja penerima upah wajib didaftarkan sebagai PPU; peserta PBI yang bekerja dialihkan ke PPU (UU 24/2011 Pasal 15; audit H11). Aplikasi menyediakan penanda "perlu alih segmen ke PPU".
    - `HARIAN_LEPAS_BPU`: harian lepas adalah PKWT dan jaminan sosialnya wajib dipenuhi pemberi kerja (PP 35/2021 Pasal 11; audit H12).
    - `MAGANG_PROGRAM_TERBATAS`: diganti default program per jenis:
      - `MAGANG`: **JKK dan JKM wajib** `IKUT` (Ps 37 ayat (9) huruf e). JHT pilihan. FAQ BPJSTK dan Permenaker 5/2021 yang menyebut JKM pilihan kalah oleh undang-undang.
      - `PKL` dan `INTERNSHIP`: JKK `IKUT` menurut panduan BPJSTK untuk siswa praktik; JKM disarankan. Keduanya di luar Ps 36–38, jadi `PERLU_CEK`.
      - Dasar upah iuran peserta magang `BERTENTANGAN` antarsumber dan tetap `PERLU_CEK`.
  - **Karyawan bisa melihat status kepesertaannya sendiri** per program, lengkap dengan nomor KPJ/JKN, lewat akun, kiosk (F11.3), atau slip. Status ini tidak bisa disembunyikan dari karyawan (larangan X5).
  - **Default tenant baru:** kedua modul hitung On, semua program On, dan setiap karyawan baru `IKUT`.

### F8. RBAC dan cakupan data
- **F8.1** Peran bawaan: Admin HRD, Staf HRD, Atasan, Karyawan, Finance, Auditor (baca saja). Tenant bisa membuat peran kustom.
- **F8.2** Peran diberikan **dengan cakupan**: seluruh tenant, entitas tertentu, unit tertentu (beserta turunannya), atau grade tertentu. **Penugasan default ke kursi** dan berlaku hanya saat kursi itu aktif. Penugasan langsung ke orang hanya sementara: bertanggal selesai, beralasan, maksimal `PERAN_LANGSUNG_MAKS_HARI` (usulan 90), disetujui orang kedua, dan tampil di Pusat Kepatuhan (F15.7).
- **F8.3** Atasan otomatis melihat orang di **kursi bawahan** (rekursif) tanpa perlu diberi peran. Hak bawaan ini secara default **hanya untuk data `DASAR`** (F5.2: nama, kursi, unit, status kepegawaian). Perluasan per fitur hanya lewat registri `hak_bawaan_atasan` di katalog fitur (F7.1). Data `SPESIFIK`, nominal gaji, rekening, dan `upah_jabatan_acuan` (F5.2) tidak pernah masuk registri dan hanya bisa dibuka lewat peran yang diberikan eksplisit. PLT/PLH mendapat hak bawaan yang sama selama masa tugasnya (audit S11).
  - Jangkauan dihitung dari **kursi aktif** (F15.6), tidak digabung lintas kursi, oleh fungsi himpunan `jangkauan_saya()` berisi CTE rekursif yang dievaluasi **sekali per statement**. Policy RLS memakai `kursi_id in (select jangkauan_saya())`. Fungsi yang menerima kolom dari baris dilarang di policy (audit T9; riset 08 §2.3). Bentuk yang diizinkan: `jangkauan_saya()`, `fitur_aktif_saya(kanal)`, `fitur_khusus_saya(kanal)`, `unit_fitur_saya(konstan)`, `unit_sub_saya(konstan)`, `objek_saya()`, `hak_umum_saya(kanal)`, `kursi_aktif_saya()`, `hari_ini_entitas_saya()`, dan skalar tanpa argumen baris.
  - Pengguna yang boleh melihat seluruh tenant (misalnya peran dengan cakupan tenant) memakai jalur cek tanpa daftar kursi, karena daftar di atas ±10.000 butir menjadi mahal.
  - Tabel closure `kursi_jangkauan` **opsional**. Closure hanya dibuat bila uji beban N11 menuntutnya, dan hanya berisi kondisi **hari ini** per tenant. Riwayat dan masa depan dihitung saat diminta.
- **F8.4** Masking: data spesifik ditampilkan tersamar secara default. Untuk NIK KTP dan NPWP orang pribadi yang memakai NIK, hanya **2 digit akhir** yang tampil (`**************04`). Prefiks tidak disimpan, karena prefiks + tanggal lahir + jenis kelamin menyisakan paling banyak 100 kemungkinan NIK (riset 08 §2.6). Tombol "Tampilkan" hanya ada bagi yang berhak, dan setiap pembukaan **dicatat sebagai akses baca**.
- **F8.5** Pemisahan tugas: pengguna tidak bisa menyetujui, melantik, atau mengubah data sensitif **dirinya sendiri**. Pengguna yang mengajukan sesuatu lewat proxy **tidak bisa menjadi penyetujunya** (audit T13). Pemisahan tugas dihitung per **orang**, bukan per kursi: rangkap kursi tidak bisa menjadi pembuat sekaligus penyetuju (F15.6).
- **F8.6 Sesi support (audit T3).**
  - Sesi support **tidak punya kursi aktif**, sehingga data dan aksi fitur khusus ditolak di RLS dan RPC (F15.6).
  - Dibuka hanya dengan tiket dan izin Admin HRD tenant, berjangka waktu (maksimal 24 jam), dan **hanya baca** lewat policy RLS khusus.
  - Admin HRD tenant menerima notifikasi saat sesi dibuka dan ditutup. Semua akses tercatat di audit tenant.
  - Akses langsung ke database (`service_role`, dasbor Supabase) hanya lewat prosedur **break-glass**: dua orang, alasan tertulis, dan dicatat ke log di luar database produksi.

### F9. Audit trail
- **F9.1** Semua tulis (insert/update/delete) di tabel bisnis tercatat: tabel, id, sebelum, sesudah, aktor (`orang_id` + kursi yang dipakai), `atas_nama` (proxy), kanal, IP, dan waktu.
  - **Pengecualian tabel hasil hitung** (misalnya hasil run gaji): audit dicatat per potongan run (siapa, kapan, versi rumus, jumlah baris, hash hasil), bukan satu baris audit per komponen. Koreksi manual tetap diaudit per baris.
  - Payload audit yang memuat data orang dienkripsi dengan kunci `AUDIT` per orang (§4) **sebelum** dihitung hash-nya, supaya hash tetap sah setelah kunci dihapus (F13.3).
  - **Kolom sensitif** (isi `orang_sensitif` dan sejenisnya) tidak pernah disalin sebagai plaintext ke audit. Audit hanya menyimpan ciphertext/token beserta penanda "berubah". Membuka nilai sensitif dari penampil audit juga tercatat di `log_akses_baca` (audit K4).
  - **Pengecualian pengaduan anonim** (H18): baris auditnya **tidak memuat** IP, perangkat, sesi, atau `orang_id`. Log infrastruktur kanal itu (proxy, CDN, basis data) diminimalkan dan berumur pendek. Keterbatasannya disebut jujur kepada pelapor: penyedia jaringan dan pengelola perangkat di luar aplikasi mungkin tetap punya jejak. Catatan pelindungan pelapor hanya di tabel pengaduan, tidak pernah di `pengecualian_kepatuhan`.
- **F9.2** Akses baca ke data spesifik tercatat (F8.4). Ekspor tercatat lengkap dengan hash berkas.
- **F9.3** Audit bersifat append-only (audit K3; riset 08 §2.4):
  - `REVOKE UPDATE, DELETE, TRUNCATE` dari semua peran aplikasi, termasuk `authenticated` dan `service_role`. Pemilik tabel **dan skema** audit adalah peran `NOLOGIN` terpisah. Trigger audit dipasang `ENABLE ALWAYS`.
  - **Pagar, bukan jaminan:** pengambilalihan pemilik `NOLOGIN` oleh peran seperti `postgres` **terbukti di simulasi PGlite, belum di Supabase asli** (spike S3). Penyetelan `session_replication_role` oleh `postgres` didokumentasikan Supabase. Karena itu `NOLOGIN` hanya pagar prosedural, dan yang dijamin adalah **deteksi**. Perubahan `pg_auth_members`, DDL di skema audit, dan `session_replication_role` dipantau dan memicu alarm.
  - **Penyegelan batch per tenant.** Baris audit ditulis tanpa rantai sinkron dan memuat `tx xid8` (`pg_current_xact_id()`) serta `epoch_kluster`. Job penyegel berjalan tiap beberapa detik, menghitung hash daun dan hash batch, lalu menulis satu baris `segel_audit` yang menunjuk akar batch sebelumnya. Hanya baris dari transaksi yang sudah selesai (`tx < pg_snapshot_xmin(pg_current_snapshot())` **pada `epoch_kluster` yang sama**) yang disegel. `epoch_kluster` dinaikkan setiap restore atau pindah kluster, karena `xid8` kluster lama tidak sebanding dengan kluster baru. Baris hasil restore disegel di rantai `RESTORE` (F13.2). Celah nomor urut itu normal. Verifikasi berjalan harian oleh job di luar database, dan kegagalan memicu alarm.
  - **Interval segel maksimum:** usulan **60 detik** (kunci `SEGEL_AUDIT_MAKS_DETIK`). Baris yang lebih lama belum tersegel memicu alarm.
  - Akar segel dikirim ke penyimpanan **WORM** tiap beberapa menit, dan isi audit diekspor berkala. WORM = S3 Object Lock mode **Compliance** di akun terpisah, dengan versioning. Supabase Storage (tanpa Object Lock) dan Cloudflare R2 (aturan kuncinya bisa dihapus admin) tidak memenuhi. Uji dahulu dengan retensi 1 hari, karena retensi Compliance tidak bisa dipendekkan. Penyedia dan region: §9 butir 10.
  - **Jendela risiko:** perubahan oleh operator database sebelum baris disegel dan akarnya keluar ke WORM tidak terdeteksi. Panjang jendela = interval segel (maksimum di atas) + interval kirim WORM, dan nilainya ditampilkan di laporan audit.
  - Retensi minimum ditetapkan **platform** di tabel `retensi_kelas_data`, bukan oleh tenant. Kelas `AUDIT` berarah `HANYA_NAIK`: tenant hanya boleh memperpanjang (F13.5).
  - **Batas jujur:** operator database dengan hak tinggi tetap secara teknis bisa mengubah data. Mekanisme di atas **mendeteksi** perubahan seperti itu (segel tidak cocok, akar di WORM berbeda, ekor rantai hilang), bukan mencegahnya.
- **F9.4** Penampil audit bisa difilter per orang, kursi, tabel, aktor, dan rentang tanggal, lalu diekspor. Melihat nilai sebelum/sesudah memakai hak objek asalnya; hak membuka penampil audit saja tidak cukup.

### F10. Rule set statutori berversi (kerangka)
- **F10.1** Tabel aturan global: `kode_aturan`, `versi`, `berlaku_mulai`, `berlaku_sampai`, `nilai` (JSON terskema), `dasar_hukum`, `sumber_url`, `status_verifikasi` (`TERVERIFIKASI`/`PERLU_CEK`/`KEBIJAKAN_PLATFORM`), dan `tingkat_bukti`.
  - `tingkat_bukti` = `PRIMER`, `SEKUNDER_KONSISTEN`, `SEKUNDER_TUNGGAL`, `BERTENTANGAN`, atau `TIDAK_DITEMUKAN`. Kolom ini menilai sumbernya dan **terpisah** dari `status_verifikasi`: aturan `PRIMER` tetap `PERLU_CEK` sampai manusia mencocokkannya. Aturan `BERTENTANGAN` dan `TIDAK_DITEMUKAN` tidak bisa dinaikkan ke `TERVERIFIKASI` sebelum tingkat buktinya diperbarui. Tafsir dicatat di kolom catatan, bukan sebagai nilai.
  - `KEBIJAKAN_PLATFORM` dipakai untuk aturan buatan platform yang bukan regulasi, misalnya `BACKDATE`. Semua aturan ketenagakerjaan tetap `PERLU_CEK` sampai naskah UU 27/2026 dicocokkan dengan PDF resmi. Aturan UU 27/2026 memakai `berlaku_mulai = 2026-10-28`; versi lama (PP 35/2021) ditutup pada tanggal itu, bukan dihapus.
  - **Kunci rule set bernama** (status `KEBIJAKAN_PLATFORM`). Semua fase merujuk kunci ini, bukan angka:

    | Kunci | Nilai awal | Dipakai di |
    |---|---|---|
    | `BACKDATE_HARI` | 7 | F2.5 |
    | `MASA_SANGGAH_HARI` | 14 | F4.9 |
    | `MASA_KEBERATAN_NILAI_HARI` | 14 | Keberatan nilai kinerja (fase 4) |
    | `AMBANG_ANONIMITAS_K` | 5 | Laporan dan survei agregat (fase 4–5) |
    | `AMBANG_RESPONDEN_360` | 3 | Penilaian 360° (fase 4) |
    | `MASA_TUNGGU_REKENING_MIN` | Usulan 3 hari kerja (keputusan pemilik, §9) | Masa tunggu perubahan rekening (fase 2 kepatuhan, fase 3) |
    | `SEGEL_AUDIT_MAKS_DETIK` | Usulan 60 | F9.3 |
- **F10.2** Data awal: PTKP, tabel TER A/B/C, tarif BPJS TK/Kesehatan beserta batas upah, master wilayah (provinsi dan kabupaten/kota), UMP/UMK 2026 serta **UMSP/UMSK**, dan tabel hak akhir (UP, UPMK, pengali per alasan; riset 06 §2.11). Nilai yang bertentangan antarsumber **wajib** berstatus `PERLU_CEK`, dan UI menampilkan badge peringatan. Nilai awal dari riset 07 §4–5 (semua `PERLU_CEK`, tingkat bukti per nilai):
  - Batas upah JP: **Rp11.086.300** sejak 2026-03-01 (`SEKUNDER_KONSISTEN`; nomor surat `SEKUNDER_TUNGGAL`, surat asli belum dilihat). Versi sebelumnya Rp10.547.400 (`SEKUNDER_KONSISTEN`). Nilai 2027 `TIDAK_DITEMUKAN`.
  - JKP 0,36% (0,22% pemerintah pusat + 0,14% rekomposisi JKK), batas upah Rp5.000.000 (`PRIMER`, naskah PP 6/2025). Total JKK yang dibayar perusahaan **tetap** 0,24–1,74% (`PRIMER`, panduan BPJSTK); 0,14% tidak ditambahkan lagi.
  - BPJS Kesehatan 5% (4% + 1%), batas upah Rp12.000.000, tanpa versi tarif KRIS, tenggat **tanggal 10** (semua `SEKUNDER_KONSISTEN`). Tenggat BPJSTK **tanggal 15** (`PRIMER`, panduan).
  - PTKP dan DTP 2027 belum ditetapkan (`SEKUNDER_KONSISTEN` untuk "belum terbit").
  - Hari libur dan cuti bersama dibaca dari satu `kalender_hari_libur` global milik fase 1 (H4). Fase 0 dan fase lain tidak punya salinan.
- **F10.3** Fungsi `aturan_berlaku(kode, tanggal)` mengembalikan versi yang berlaku. Tidak ada angka regulasi yang di-hardcode di kode aplikasi.
- **F10.4** Hanya Super Admin yang bisa menambah versi aturan pemerintah. Versi yang sudah ada **immutable**: tidak bisa diedit, hanya bisa digantikan versi baru. Status `PERLU_CEK` → `TERVERIFIKASI` dicatat dengan pemverifikasi dan sumber (audit S3). Tenant hanya bisa membaca nilainya, tetapi bisa mengatur **mode penegakan** (F10.5) dan menambah kebijakan perusahaan sendiri.
- **F10.5 Penegakan longgar** (keputusan pemilik, 28 November 2026; riset bagian 10 butir 5):
  - Mode per aturan: `BLOKIR`, `PERINGATAN` (default), `INFO`, `NONAKTIF`.
  - **Lantai mode (audit K1):** aturan bertanda `wajib_hukum` tidak bisa diturunkan di bawah `PERINGATAN`. Hanya aturan anjuran dan kebijakan perusahaan yang bisa disetel `INFO`.
  - **`NONAKTIF` hanya berdasarkan penerapan,** bukan pilihan bebas. Setiap aturan punya predikat penerapan yang dicek sistem. Contoh: aturan TKA nonaktif otomatis bila entitas tidak punya TKA, lalu aktif kembali otomatis begitu ada TKA.
  - **Pelanggaran tidak pernah hilang:** di semua mode, pelanggaran tetap dievaluasi. Pelanggaran yang lolos tanpa alasan (misalnya dari data lama atau impor) dicatat sebagai "pelanggaran tanpa alasan" di Pusat Kepatuhan.
  - Mode diatur per tenant. Entitas/unit hanya boleh membuatnya **lebih ketat** (misalnya `PERINGATAN` → `BLOKIR`), tidak sebaliknya (audit T4).
  - **Perubahan mode** adalah izin peran Admin HRD (bukan semua kelas A), wajib beralasan, **disetujui orang kedua** (maker-checker), hanya berlaku maju (F2.5), masuk audit, ditampilkan di Pusat Kepatuhan, dan diberitahukan ke kontak kepatuhan tenant (F1.1).
  - Aturan `PERLU_CEK` tidak bisa disetel `BLOKIR`.
  - **Batas penolakan keras:** aturan `PERLU_CEK` paling tinggi menghasilkan `PERINGATAN` beralasan. Penolakan keras hanya untuk (a) validasi format/skema dan keutuhan data (field wajib, enum, constraint), (b) keamanan (RLS, MFA, pemisahan tugas, append-only), atau (c) `KEBIJAKAN_PLATFORM` yang disebut eksplisit, misalnya `WAJIB_AKUN`, gerbang DPIA, arah retensi, dan toggle hanya maju.
- **F10.6** Fungsi `cek_kepatuhan(kode_aturan, objek)` mengembalikan `{lulus, mode, pesan, dasar_hukum}`. Fungsi ini dipakai oleh semua modul (payroll, cuti, absensi, kontrak, rekrutmen) supaya penegakan seragam.
  - **Konteks dibangun server** dari objek yang sedang ditulis, bukan dikirim klien. Fungsi ini internal (schema `private`): hanya dipanggil dari dalam RPC atau trigger, tidak bisa dipanggil langsung lewat API (audit T6).
  - **Semua jalur tulis** memanggilnya, termasuk impor massal (per baris) dan sesi proxy. Alasan untuk satu batch impor boleh diisi sekali, tetapi dicatat per objek.
  - Bila `mode = BLOKIR` dan tidak lulus, RPC menolak aksi.
  - Bila `mode = PERINGATAN`, RPC menolak aksi tanpa alasan. Alasan wajib berupa **kategori** (dari daftar per aturan) ditambah teks minimal 20 karakter. Bila alasan diisi, RPC menerima aksi dan mencatat satu baris di `pengecualian_kepatuhan` (aturan, versi, objek, aktor, kursi, kategori, alasan, `dicatat_pada`).
- **F10.7 Tidak bisa dilonggarkan:**
  - Rumus resmi pada keluaran ke instansi (XML Coretax, berkas BPJS). Nilai boleh dikoreksi manual dengan alasan, tetapi rumus tidak bisa diganti.
  - Perlindungan UU PDP (enkripsi, masking, log akses baca).
  - Isolasi tenant.
  - **Gerbang DPIA** (`GERBANG_DPIA`, `KEBIJAKAN_PLATFORM`): fitur berisiko tinggi **tertutup** di produksi selama tidak ada entri `register_dpia` (F13.6) yang disetujui. Berlaku sama untuk semua fase, termasuk **payroll**. Daftar tunggalnya di F13.6. DPIA yang dicabut menutup fiturnya kembali. Fase lain tidak punya tabel atau aturan DPIA sendiri.
- **F10.8 Kebijakan perusahaan:** tenant bisa menambah aturan sendiri, misalnya lembur maksimal 3 jam per hari. Kebijakan perusahaan memakai **namespace terpisah** (`PERUSAHAAN.*`) dan hanya **menambah** pengecekan. Kebijakan perusahaan tidak pernah menggantikan atau melewati evaluasi aturan pemerintah (audit S2).
- **F10.9 Pusat Kepatuhan** (kerangka di fase 0; audit S1):
  - Menampilkan per aturan dan per entitas: pengecualian **aktif** (objeknya masih melanggar pada hari ini), riwayat pengecualian, pelanggaran tanpa alasan, riwayat perubahan mode, dan kursi `wajib_akun` tanpa akun, dan **daftar tinjauan hukum** (F5.6: PKWT, PHK, dan TKA di fungsi SDM yang sudah berjalan sebelum 28-10-2026).
  - Hak lihat Pusat Kepatuhan **melekat** pada peran Auditor dan peran Direksi (kursi dengan `direksi = true`, F3.1). Hak ini tidak bisa dicabut lewat peran kustom.
  - Bisa diekspor, dan setiap ekspor diaudit.

- **F10.10 Perubahan atribut penentu predikat.** Perubahan atribut yang mengubah predikat aturan `wajib_hukum` (skala usaha, jenis badan, risiko K3, `pekerjaan_berbahaya`, `fungsi_sdm`, jenis dasar hubungan kerja, tanda `wajib_hukum` pada sertifikasi, dan atribut lain yang disebut kolom Predikat di F10.11) mengikuti satu jalur: maker-checker, bukti terunggah, **hanya berlaku maju**, tampil di Pusat Kepatuhan beserta daftar aturan yang menjadi nonaktif, dan notifikasi ke kontak kepatuhan. Kesalahan input awal dikoreksi lewat jalur yang sama dengan alasan "koreksi"; pelanggaran yang sudah tercatat tidak terhapus.
- **F10.11 Registri kode aturan tunggal.** Semua kode aturan di semua PRD wajib ada di tabel ini, dan **CI gagal** bila kode program, rumus, atau rule set memakai kode yang tidak terdaftar. Seed database disusun dari tabel ini. Nama dan pemilik di registri mengalahkan PRD lain. Pemilik: Fase 0, Fase 1, Kalkulator (PRD Fase 2 Kalkulator Gaji), Kepatuhan (PRD Fase 2 Kepatuhan dan Penyaluran), Fase 3–6.
  - Kecuali ditulis lain: `status_verifikasi` = `PERLU_CEK`; **WH** = `wajib_hukum` berlantai `PERINGATAN`; **AN** = anjuran, boleh `INFO`; **KP** = `KEBIJAKAN_PLATFORM`; **NL** = nilai/rumus yang dibaca mesin, bukan cek (tanpa mode). Predikat "semua" = selalu berlaku. Bukti: P = `PRIMER`, SK = `SEKUNDER_KONSISTEN`, ST = `SEKUNDER_TUNGGAL`, B = `BERTENTANGAN`, TD = `TIDAK_DITEMUKAN`, – = bukan regulasi.

  | Kode | Pemilik | Pemakai | Sifat dan lantai | Predikat | Bukti |
  |---|---|---|---|---|---|
  | **Kontrak dan jenis hubungan kerja** | | | | | |
  | `PKWT_DURASI` | Fase 0 | Fase 4, Fase 5 | WH | Semua PKWT | P; penerapan ke harian Tafsir |
  | `PKWT_TANPA_TULISAN` | Fase 0 | Fase 4 | WH | Semua PKWT | P |
  | `PKWT_DASAR_PEKERJAAN` | Fase 0 | Fase 4 | WH | Semua PKWT | P |
  | `PKWT_PENCATATAN` | Fase 0 | Kepatuhan, Fase 4 | WH | Semua PKWT | P; akibat telat Tafsir |
  | `PKWT_PERPANJANGAN_H7` | Fase 0 | Kepatuhan, Fase 4 | WH | PKWT yang diperpanjang | P |
  | `PKWT_PERCOBAAN` | Fase 0 | Fase 4 | WH | PKWT bermasa percobaan | P |
  | `PKWTT_PERCOBAAN_DURASI` | Fase 0 | Fase 4 | WH | PKWTT bermasa percobaan | P |
  | `PKWTT_SURAT_PENGANGKATAN` | Fase 0 | Fase 4 | WH | PKWTT lisan | P |
  | `PKWT_KOMPENSASI` | Kalkulator | Fase 0, Fase 5 | WH, NL | PKWT masa kerja ≥1 bulan | P (PP 35/2021) |
  | `PKWT_KOMPENSASI_TKA` | Fase 0 | Kalkulator | WH | PKWT orang TKA | B |
  | `PKWT_GANTI_RUGI_SISA` | Kalkulator | Fase 0, Fase 5 | WH, NL | PKWT diakhiri lebih awal | P |
  | `HARIAN_LEPAS_21_HARI` | Fase 1 | Fase 0 | WH | `HARIAN_LEPAS` | P; keberlakuan Tafsir |
  | `MAGANG_DURASI_6_BULAN` | Fase 0 | Fase 4 | WH | `MAGANG` | P |
  | `MAGANG_PENYELENGGARA` | Fase 0 | Fase 4 | WH | `MAGANG` | P |
  | `MAGANG_TANPA_PERJANJIAN` | Fase 4 | Fase 0 | WH | `MAGANG` | P |
  | `INTERNSHIP_SYARAT` | Fase 0 | Fase 4 | WH | `INTERNSHIP` | P |
  | `PKL_SYARAT` | Fase 0 | Fase 1, Fase 4 | WH | `PKL` di bawah 18 tahun | P |
  | `ALIH_DAYA_BIDANG` | Fase 0 | – | WH | `ALIH_DAYA` | P; Permenaker 7/2026 B |
  | `ALIH_DAYA_PRODUKSI` | Fase 0 | – | WH | `ALIH_DAYA` | P |
  | `ALIH_DAYA_KUMULATIF` | Fase 0 | – | WH | `ALIH_DAYA` ganti vendor | P |
  | `ALIH_DAYA_TRANSISI` | Fase 0 | Kepatuhan | WH | Entitas beralih daya | B |
  | `TENAGA_AHLI_TERSELUBUNG` | Fase 0 | – | AN | `TENAGA_AHLI` | – |
  | `KEMITRAAN_ISI_PERJANJIAN` | Fase 0 | – | WH | `HUBUNGAN_PEKERJAAN_TERTENTU` | P |
  | `PEKERJA_ANAK` | Fase 0 | Fase 1, Fase 4 | WH | Usia <18 tahun | P |
  | `TKA_PKWTT` | Fase 0 | Fase 4, Fase 5 | WH | Orang TKA | P |
  | `TKA_FUNGSI_SDM` | Fase 0 | Fase 4, Fase 5 | WH | TKA di kursi `fungsi_sdm` | P |
  | `TKA_TANPA_IZIN` | Fase 4 | Fase 0, Fase 5 | WH | Orang TKA | P |
  | `HAK_DI_BAWAH_MINIMUM` | Fase 0 | Semua | WH | Override hasil template | Mengikuti aturan haknya |
  | `BACKDATE` | Fase 0 | Semua | KP, `PERINGATAN` | Semua aksi berefek tanggal | – |
  | `WAJIB_AKUN` | Fase 0 | Fase 4 | KP, menolak | Kursi `wajib_akun` | – |
  | **Pengakhiran** | | | | | |
  | `MANGKIR_5_HARI` | Fase 1 | Fase 0 | AN untuk pengingat; WH untuk status tanpa 2 panggilan | Semua pegawai | P |
  | `EFISIENSI_BUKAN_ALASAN_PHK` | Fase 0 | Fase 5 | WH | PHK sejak 28-10-2026 | P |
  | `PHK_PELANGGARAN_MENDESAK` | Fase 0 | – | WH | PHK sejak 28-10-2026 | P |
  | `PHK_LARANGAN` | Fase 0 | Fase 4 | WH | PHK | P |
  | `PIP_LARANGAN_PHK` | Fase 4 | – | WH | PIP | P |
  | `PHK_SP_BERTAHAP` | Fase 0 | Fase 4 | WH | PHK pelanggaran | P |
  | `PHK_PROSEDUR_BIPARTIT` | Fase 0 | – | WH | PHK selain Ps 229 | P |
  | `SKORSING_DIBAYAR` | Fase 0 | Kalkulator | WH | `SKORSING` proses PHK, `DIRUMAHKAN` | P |
  | `PHK_UP`, `PHK_UPMK`, `PHK_UPH`, `PHK_PENGALI`, `PHK_UANG_PISAH`, `PHK_BANTUAN_KELUARGA` | Kalkulator | Fase 0, Fase 5 | WH, NL | Menurut alasan berhenti | P |
  | `RESIGN_IKATAN_DINAS` | Fase 4 | Fase 1 | WH | Resign berikatan dinas | P (Ps 231 huruf i angka 2); nilai, masa, dan penagihan ikatan TD |
  | **BPJS** | | | | | |
  | `BPJS_DIKELOLA_LAIN` | Fase 0 | Kalkulator, Kepatuhan | WH | Status `DIKELOLA_LAIN` | – |
  | `BPJS_TIDAK_IKUT` | Fase 0 | Kepatuhan | WH | Status `TIDAK_IKUT` | P |
  | `ALASAN_TIDAK_IKUT_BPJS` | Fase 0 | Kepatuhan, Fase 4 | NL | Semua | Per kode alasan (F7.9) |
  | `BPJS_MAGANG_JKK_JKM` | Fase 0 | Kalkulator, Kepatuhan | WH | `MAGANG` | P |
  | `BPJS_PKL_INTERNSHIP_JKK` | Fase 0 | Kalkulator | WH | `PKL`, `INTERNSHIP` | P (panduan) |
  | `BPJS_WNA_JP_JKP` | Fase 0 | Kepatuhan, Fase 4 | WH | Orang TKA | P (panduan) |
  | `BPJS_LEWAT_BATAS_JP` | Fase 0 | Kepatuhan, Fase 4 | WH | Peserta baru JP | P (panduan) |
  | `BPJS_JP_LANJUT_3_TAHUN` | Fase 0 | Kalkulator | WH | Bekerja setelah usia pensiun JP | SK |
  | `BPJS_TK_TARIF`, `BPJS_KES_TARIF` | Kalkulator | Kepatuhan | NL | Semua | P (panduan); Kesehatan SK |
  | `BPJS_JP_BATAS` | Kalkulator | Fase 0, Kepatuhan | NL dan tenggat | Peserta JP | SK |
  | `BPJS_TK_SETOR` | Kepatuhan | – | WH | Semua | P (panduan) |
  | `BPJS_KES_SETOR` | Kepatuhan | – | WH | Semua | SK |
  | `BPJS_DAFTAR_BARU` | Kepatuhan | – | WH | Karyawan baru | ST; JKK/JKM/JKN TD |
  | `BPJS_TK_DENDA` | Kepatuhan | – | NL | Terlambat setor | P (panduan) |
  | `PDS_UPAH_KURANG`, `PDS_PESERTA_KURANG`, `PDS_PROGRAM_KURANG`, `PDS_TUNGGAKAN`, `PDS_DIKELOLA_LAIN`, `PDS_STATUS_TANPA_DASAR` | Kepatuhan | – | WH | Semua | Deteksi; dasar tunggakan P |
  | **Upah, lembur, THR, pajak** | | | | | |
  | `UPAH_POKOK_75`, `UPAH_MINIMUM`, `UPAH_MINIMUM_PENGECUALIAN` | Kalkulator | Fase 4, Fase 5 | WH | Pegawai berupah | P |
  | `UPAH_MIKRO_KECIL` | Kalkulator | Fase 4 | WH | Skala mikro/kecil | P |
  | `UPAH_PERCOBAAN` | Kalkulator | Fase 0, Fase 4 | WH | PKWTT masa percobaan | P |
  | `POTONGAN_MAKS_50` | Kalkulator | Fase 4, Fase 6 | WH | Potongan upah | P (naskah asli PP). Nama lama POTONGAN_UPAH_MAKS dihapus |
  | `UPAH_DENDA_TERLAMBAT` | Kalkulator | Kepatuhan (menampilkan) | WH | Upah terlambat | P (naskah asli PP); penggabungan angka belum pasti |
  | `LEMBUR_PERSETUJUAN_PEKERJA`, `LEMBUR_PERINTAH`, `LEMBUR_BATAS_HARIAN`, `LEMBUR_BATAS_MINGGUAN` | Fase 1 | Kalkulator | WH | Lembur | P |
  | `LEMBUR_TIDAK_DIBAYAR` | Fase 1 | Kalkulator | WH | Selisih jam aktual − dibayar, atau "bukan lembur" | P |
  | `LEMBUR_PENGALI` | Fase 1 | Kalkulator | WH, NL | Lembur | P |
  | `LEMBUR_TOTAL_GABUNGAN`, `LEMBUR_GOLONGAN_JABATAN` | Fase 1 | Kalkulator | WH | Lembur | B |
  | `LEMBUR_MAKANAN` | Fase 1 | – | WH | Lembur ≥4 jam | P |
  | `LEMBUR_DASAR_173`, `LEMBUR_UPAH_SEBULAN_HARIAN` | Kalkulator | Fase 1 | WH, NL | Lembur | P |
  | `LEMBUR_LANTAI_75` | Kalkulator | – | WH, NL | Lembur | Tafsir |
  | `THR_BESARAN`, `THR_HAK_BERHENTI` | Kalkulator | Kepatuhan | WH, NL | Semua pegawai | P |
  | `THR_HARIAN_RATA` | Kalkulator | Kepatuhan | WH, NL | Harian lepas | P; <12 bulan terbuka |
  | `THR_BAYAR` | Kepatuhan | Kalkulator | WH | Semua pegawai | P |
  | `THR_HARI_RAYA_SERAGAM` | Kepatuhan | Kalkulator | WH | Satu hari raya untuk semua | P |
  | `THR_DENDA_PERSEN` | Kepatuhan | Kalkulator | NL | THR terlambat | P (naskah asli PP) |
  | `PPH21_TER`, `PPH21_PASAL_17`, `PTKP`, `BIAYA_JABATAN`, `DTP_2026_KELAYAKAN` | Kalkulator | Kepatuhan | NL, rumus resmi (F10.7) | Penerima penghasilan | P; isi tabel TER dan lapisan 30%/35% belum dicocokkan |
  | `BRUTO_IURAN_PEMBERI_KERJA` | Kalkulator | Fase 0, Kepatuhan | WH, rumus resmi | Semua, termasuk modul Off | P |
  | `PTKP_BATAS_TANGGUNGAN`, `PTKP_KARYAWATI_KAWIN` | Fase 1 | Fase 0, Kalkulator | WH | Penerima penghasilan | P |
  | `PPH21_SETOR`, `PPH21_LAPOR` | Kepatuhan | – | WH | Pemotong | SK; geser setor ST |
  | `PPH21_BPA1_SERAH`, `PPH21_LEBIH_POTONG_KEMBALI` | Kepatuhan | Kalkulator | WH | Masa pajak terakhir | P |
  | `PPH21_DTP_2026_AKHIR` | Kepatuhan | Kalkulator | WH | Penerima DTP 2026 | P |
  | `PPH21_DENDA_LAPOR` | Kepatuhan | – | NL | Terlambat lapor | ST |
  | `UMK_BERLAKU` | Kepatuhan | Kalkulator | WH | Semua | Surat SK; pasal P |
  | **Waktu kerja, istirahat, cuti** | | | | | |
  | `JAM_KERJA_MINGGUAN`, `ISTIRAHAT_HARIAN`, `ISTIRAHAT_MINGGUAN` | Fase 1 | – | WH | Pegawai | P |
  | `JAM_MAGANG` | Fase 1 | – | WH | `MAGANG` | P |
  | `JAM_REMAJA`, `TEMPAT_KERJA_ANAK` | Fase 1 | Fase 4 | WH | Pekerja ringan usia 15–<18; varian `BAKAT_MINAT` | P |
  | `SHIFT_MALAM_PEREMPUAN`, `SHIFT_PEREMPUAN_BAWAH_18`, `SHIFT_HAMIL` | Fase 1 | – | WH | Perempuan menurut aturan | P |
  | `LIBUR_RESMI_LEMBUR` | Fase 1 | Kalkulator | WH | Kerja di libur resmi | P |
  | `CUTI_BERSAMA_POTONG_TAHUNAN` | Fase 1 | Kalkulator | WH | Cuti bersama | P |
  | `CUTI_TAHUNAN`, `CUTI_HAID`, `CUTI_MELAHIRKAN`, `CUTI_KEGUGURAN`, `CUTI_PENDAMPINGAN_SUAMI`, `IZIN_ALASAN_PENTING`, `SAKIT`, `ISTIRAHAT_PANJANG` | Fase 1 | Kalkulator | WH | Menurut H5.2 | P |
  | `IBADAH_KEAGAMAAN`, `KEWAJIBAN_NEGARA`, `TUGAS_SERIKAT`, `TUGAS_BELAJAR`, `MOGOK_SAH` | Fase 1 | Kalkulator | WH | Menurut H5.2 | P; lama hari TD |
  | `ISTIRAHAT_PANJANG_MASA_LAMA` | Fase 1 | – | WH | Masa kerja sebelum 28-10-2026 | TD |
  | `CUTI_HANGUS_DASAR` | Fase 1 | – | WH | Cuti hangus | P |
  | **Kelembagaan, rekrutmen, kinerja** | | | | | |
  | `WLKP_LAPOR`, `WLKP_PERISTIWA` | Fase 1 | Kepatuhan | WH | Semua entitas | P |
  | `LOWONGAN_LAPOR` | Fase 4 | Kepatuhan | WH | Ada lowongan | P; tenggat TD |
  | `PP_PEMBARUAN` | Kepatuhan | Fase 1 | WH | ≥10 pekerja tanpa PKB | P |
  | `MCU_TAHUNAN` | Kepatuhan | – | WH | ≥100 pekerja atau risiko K3 tinggi | P; ambang dicek |
  | `DANA_CADANGAN_PESANGON` | Kepatuhan | Fase 5 | WH | Bukan mikro/kecil | P; rincian menunggu PP |
  | `KUOTA_DISABILITAS` | Fase 5 | Fase 4 | WH | Jenis badan (F1.2) | P |
  | `IKLAN_DISKRIMINATIF`, `IKLAN_TKA`, `IKLAN_PEKERJA_ANAK` | Fase 4 | – | WH | Lowongan | Dasar per butir di M2 |
  | `REKRUT_KURSI_TIDAK_DIANGGARKAN` | Fase 4 | – | AN, boleh `BLOKIR` | Kursi tidak dianggarkan | – |
  | `PERJANJIAN_ISI_MINIMAL` | Fase 4 | Fase 0 | WH | Perjanjian kerja | P |
  | `DOKUMEN_ASLI_DITAHAN` | Fase 4 | Fase 0 | WH | Templat dan onboarding | P |
  | `SERTIFIKASI_WAJIB_KURSI` | Fase 4 | Fase 0 | WH atau AN menurut tanda sertifikasi | Kursi bersyarat sertifikat | Per sertifikasi |
  | `HCM_FITUR_TERLARANG` | Fase 5 | – | KP | Model risiko | – |
  | **Platform, PDP, uang, integrasi** | | | | | |
  | `GERBANG_DPIA` | Fase 0 | Semua | KP, menolak | Fitur berisiko tinggi | SK (PP 33/2026) |
  | `BIOMETRIK_PERSETUJUAN`, `BIOMETRIK_ALTERNATIF` | Fase 1 | Fase 6 | KP, menolak | Absen biometrik | SK |
  | `PDP_PP33_BERLAKU` | Kepatuhan | Fase 0 | WH | Semua | SK |
  | `BACKDATE_HARI`, `MASA_SANGGAH_HARI`, `MASA_KEBERATAN_NILAI_HARI`, `AMBANG_ANONIMITAS_K`, `AMBANG_RESPONDEN_360`, `SEGEL_AUDIT_MAKS_DETIK`, `BATAS_BUKA_SENSITIF_PER_JAM`, `BATAS_IMPOR_PER_JAM` | Fase 0 | Semua | KP, NL | Semua | – |
  | `MASA_TUNGGU_REKENING_MIN` | Fase 0 | Kepatuhan, Fase 3 | KP, lantai platform; usulan 3 hari kerja | Ubah rekening | – |
  | `BATAS_SHEET_PER_WORKBOOK` | Kepatuhan | – | KP, NL; usulan 250 | Ekspor Finance | – |
  | `KUASA_SEKALI_BAYAR` | Kepatuhan | Fase 3 | KP, NL; usulan | Transfer atas kuasa | – |
  | `METODE_TRANSFER_INHOUSE`, `METODE_TRANSFER_BIFAST`, `METODE_TRANSFER_BIFAST_BULK`, `METODE_TRANSFER_SKN`, `METODE_TRANSFER_RTGS` | Fase 3 | Kepatuhan | NL | Batch transfer | Per nilai di B4.5 |
  | `EWALLET_BATAS` | Fase 3 | – | NL | Fitur `EWALLET` | Per nilai di B12.3 |
  | `GERBANG_BANK_OPINI`, `GERBANG_EWALLET_OPINI`, `GERBANG_ADAPTER_TERVERIFIKASI` | Fase 3 | – | KP, menolak | B10, B11, B12 | – |
  | `GERBANG_MITRA` | Fase 6 | – | KP, menolak | Mitra integrasi | – |
  | `TTE_JENIS_DOKUMEN`, `METERAI_JENIS_DOKUMEN` | Fase 6 | Fase 4 | NL | Dokumen ditandatangani | Per nilai di L4 |
  | `EWA_BATAS` | Fase 6 | Kalkulator | KP, NL; terkunci bersama modul `EWA` | Modul `EWA` | – |
  | **Fitur jabatan dan kelengkapan (v0.6)** | | | | | |
  | `FITUR_KURSI_EKSKLUSIF`, `FITUR_HAK_HUKUM` | Fase 0 | Semua | KP, menolak | Fitur `KHUSUS_JABATAN`; fitur `hak_hukum` | – |
  | `FITUR_KURSI_KOSONG` | Fase 0 | Semua | KP, `PERINGATAN` | Fitur `kritis` di kursi kosong | – |
  | `PERAN_LANGSUNG_MAKS_HARI` | Fase 0 | Semua | KP, NL; usulan 90 | Peran langsung ke orang | – |
  | `DOKUMEN_BAHASA_INDONESIA` | Fase 0 | Fase 1, Fase 4 | WH | Perjanjian kerja | P |
  | `NOTIFIKASI_WAJIB` | Fase 0 | Semua | KP, menolak dimatikan | Jenis wajib (F17.4) | – |
  | `KUOTA_LANGGANAN` | Fase 0 | Semua | KP, `PERINGATAN`, tidak pernah memblokir absen | Kuota terlampaui | – |
  | `PENANGGUHAN_BERTAHAP` | Fase 0 | Semua | KP, NL | Langganan menunggak | – |
  | `PKWT_LEWAT_MASIH_BEKERJA` | Fase 1 | Fase 0 | WH | PKWT lewat tanggal akhir | Tafsir |
  | `RESIGN_PEMBERITAHUAN_30` | Fase 1 | Kalkulator | WH | Resign | P |
  | `PHK_TANPA_PENETAPAN` | Fase 1 | Fase 5 | WH | PHK tanpa kesepakatan/putusan | P |
  | `PHK_PENCEGAHAN` | Fase 1 | Fase 5 | WH | PHK | P |
  | `CLEARANCE_TIDAK_MENAHAN_HAK` | Fase 1 | Kalkulator, Fase 4 | KP, menolak | Clearance belum selesai | – |
  | `SP_MASA_BERLAKU` | Fase 1 | Fase 4 | WH, NL | SP1–SP3 | P |
  | `DISIPLIN_HAK_JAWAB` | Fase 1 | – | KP, menolak terbit tanpa langkah hak jawab | Usulan SP | – |
  | `PENGADUAN_INTERNAL` | Fase 1 | – | WH | Semua pemberi kerja | P |
  | `PELAPOR_DILINDUNGI` | Fase 1 | – | KP; pemeriksaan buta dengan jeda 1 hari kerja **[P]**, bukan peringatan ke pemutus | Semua usulan SP, PHK, mutasi merugikan, tidak diperpanjang | – |
  | `PENGADUAN_KONFLIK` | Fase 1 | – | KP, menolak | Penangan = terlapor atau atasannya | – |
  | `PENGAWAS_AKSES_DATA` | Fase 1 | – | WH | Permintaan pengawas | P |
  | `PP_WAJIB`, `PP_PENDAPAT_PEKERJA`, `PP_PEMBAGIAN` | Fase 1 | Fase 4, Kepatuhan | WH | ≥10 pekerja tanpa PKB | P |
  | `PKB_PEMBAGIAN` | Fase 1 | Fase 4 | WH | Ada PKB | P (Ps 198 ayat (2)–(3)) |
  | `KASBON_TANPA_BUNGA` | Kalkulator | Kepatuhan | KP, menolak | Kasbon | – |
  | `UANG_MUKA_LEWAT_BATAS` | Kalkulator | Kepatuhan | KP, `PERINGATAN`: uang muka baru butuh alasan, tidak diblokir | Uang muka belum dipertanggungjawabkan | – |
  | `KLAIM_BUKTI_GANDA` | Kalkulator | – | KP, `PERINGATAN` | Klaim | – |
  | `KLAIM_PERLAKUAN_PAJAK` | Kalkulator | Kepatuhan | KP, menolak aktivasi jenis tanpa isian | Per jenis klaim | Isi TD |
  | `PENGUMUMAN_WAJIB_BACA` | Fase 4 | – | AN | Pengumuman bertanda wajib baca | – |
  | `ASET_POTONGAN_TANPA_DASAR` | Fase 4 | Kalkulator | WH | Usulan potongan aset | P (naskah asli PP). Potongan otomatis tidak pernah dibuat |
  | `ASET_BELUM_KEMBALI` | Fase 4 | Fase 1 | AN, `PERINGATAN`; tidak menahan hak | Keluar dengan aset terbuka | – |
  | `LKS_BIPARTIT_WAJIB` | Fase 4 | Kepatuhan | WH | ≥10 pekerja dan bukan mikro/kecil (Ps 171 ayat (2)) | P; pengecualian Tafsir |
  | `PDS_PEMBAYARAN_NON_GAJI` | Kepatuhan | Kalkulator | WH | Pembayaran di luar run | Deteksi |
  | `FITUR_KRITIS_TANPA_CADANGAN` | Fase 0 | Semua | KP, menolak go-live modul | Fitur K atau C | – |
  | `ADMIN_HRD_KURANG` | Fase 0 | – | KP, `PERINGATAN` | Admin HRD efektif <2 | – |
  | `SERIKAT_TIDAK_DINILAI` | Fase 4 | Fase 5 | KP, menolak | Keanggotaan serikat | – |
  | `PERSELISIHAN_TENGGAT` | Fase 4 | Fase 1 | WH, NL | Perselisihan | Bipartit P; mediasi/PHI TD |

  `PERUSAHAAN.*` (F10.8) tidak masuk registri platform, tetapi wajib menyebut pemilik tenant dan tidak boleh memakai kode di atas. Kode alasan, status, jenis kejadian, komponen, jenis pengajuan F14, dan modul bukan kode aturan.

### F11. Kiosk dan proxy (dasar)
- **F11.1 Mode kiosk** adalah perangkat yang didaftarkan HRD ke satu lokasi atau unit dengan token perangkat. Saat aktif, perangkat itu tidak bisa membuka halaman admin.
  - Token perangkat terikat ke perangkat (disimpan non-ekspor bila platform mendukung), bisa dicabut dan dirotasi, dan bisa dibatasi ke jaringan/IP lokasi (audit T11).
- **F11.2** Karyawan diidentifikasi di kiosk dengan **NIK karyawan + PIN** atau **QR kartu**.
  - PIN minimal 6 digit dan di-hash.
  - Salah PIN dibatasi **per orang dan per token perangkat** dengan jeda yang terus memanjang (backoff), bukan kunci permanen, supaya penyerang tidak bisa sengaja mengunci semua karyawan. Setelah ambang tertentu, Admin HRD menerima peringatan dan bisa membuka kunci.
  - QR saja cukup untuk melihat data. Absen masuk/pulang cukup QR + foto atau PIN (PRD Fase 1). Aksi berefek hukum (konfirmasi Berita Acara, pengajuan cuti/lembur, sanggahan) wajib QR + PIN.
  - Sesi ditutup otomatis setelah 30 detik tanpa aktivitas.
- **F11.3** Di fase 0, kiosk menampilkan profil dasar diri sendiri dan kursinya, **status kepesertaan BPJS per program beserta nomor KPJ/JKN** (F7.9; audit S12), konfirmasi Berita Acara (F4.4), dan sanggahan konfirmasi proxy (F4.9). Fitur absen dan cuti di kiosk masuk fase 1, memakai kerangka yang sama.
- **F11.4 Proxy:** pengguna yang berhak (atasan via kursi, atau HRD) bisa bertindak atas nama karyawan untuk fitur yang toggle `PROXY`-nya aktif.
  - Sesi proxy dibuka oleh server setelah memeriksa jangkauan kursi. `atas_nama` diambil dari sesi itu, **tidak pernah** dari parameter klien (audit T13).
  - Banner "Bertindak atas nama: <nama>" selalu tampil, dan audit mencatat `atas_nama`.

### F12. Cangkang antarmuka
- **F12.1** Design system Material 3 dengan token palet hijau–biru dominan putih (riset bagian 10a). Mode terang adalah default. Mode gelap disiapkan.
- **F12.2** Layout:
  - navigation rail (desktop) / bottom navigation (mobile);
  - top app bar dengan gradasi brand, **nama jabatan**, dan **pengalih kursi aktif** (F15.6);
  - **tab kerja** (beberapa halaman terbuka sebagai tab di dalam aplikasi);
  - pencarian global.
- **F12.3** Motion (`motion/react`):
  - transisi halaman;
  - shared layout (kartu → detail);
  - state layer dan ripple;
  - efek scroll (header menyusut, `whileInView`);
  - gesture: swipe antartab di mobile, pull-to-refresh, drag di bagan organisasi, long-press membuka menu konteks.
- **F12.4 Menu konteks aplikasi:**
  - Event `contextmenu` browser dicegah di seluruh aplikasi dan diganti menu Radix ContextMenu bergaya Material. Menu konteks **bukan kontrol keamanan**.
  - Input, tautan, dan teks terseleksi tetap mendapat menu yang memuat **Salin/Tempel** (dan buka tautan untuk tautan).
  - Komponen mendaftarkan aksi ke **registri aksi** sesuai jenis objek (tombol, tab, baris orang, kursi, area kosong, input teks).
  - Item disaring dengan `fitur_aktif()`, fitur khusus kursi aktif (F15), dan izin.
  - Shift + klik kanan membuka menu browser. Perilaku ini selalu tersedia: Firefox membukanya tanpa mengirim event, sehingga tidak bisa dimatikan.
  - Menu juga bisa dibuka dengan Shift+F10, tombol Menu, dan long-press. iOS Safari tidak mengirim `contextmenu`, jadi long-press di iOS memakai pengatur buatan sendiri dan diuji di iPhone nyata.
- **F12.5** Tidak ada aksi yang **hanya** tersedia lewat gesture atau klik kanan. Setiap aksi juga punya tombol atau menu yang terlihat.

### F13. Siklus hidup data tenant dan hak subjek data (kerangka; audit S8, audit S9)
- **F13.1 Offboarding tenant.**
  - Ekspor offboarding adalah **hak tenant** (dua orang: kontak kepatuhan dan pemangku `direksi`), bukan fitur kursi, sehingga tidak bisa dikunci oleh kursi kosong.
  - Tenant yang berhenti berlangganan bisa mengekspor seluruh datanya (format terbuka: CSV/JSON + dokumen) sebelum layanan berakhir.
  - Jadwal penghapusan mengikuti DPA (bagian 11 butir 7), dengan pengecualian data yang wajib disimpan menurut retensi minimum.
  - Penghapusan memakai **crypto-shredding** kunci tenant (§4 Model data). **Batas klaim:** yang menjadi tidak terbaca hanya **kolom terenkripsi yang kuncinya di luar cadangan basis data**. Kolom plaintext (nama, tanggal lahir, kontak), audit non-sensitif, blind index, dan ekspor lokal tetap harus dihapus atau habis masa simpannya di cadangan, PITR, dan WORM. Penghapusan kunci KMS baru final setelah masa tunggu 7–30 hari.
  - Dokumen pajak dan pembukuan: crypto-shredding **tidak boleh memusnahkan satu-satunya salinan** sebelum 10 tahun sejak akhir tahun buku. Salinannya disimpan di WORM di Indonesia (N12) dan diserahkan ke tenant sebelum kunci dihapus.
- **F13.2 Pemulihan per tenant.** Point-in-time recovery Supabase berlaku untuk seluruh proyek. Karena itu disiapkan prosedur **restore logis per tenant** dari ekspor harian, dan prosedur ini diuji tiap kuartal (riset 08 §2.10).
  - Runbook: pulihkan ke proyek sementara → ekspor satu tenant → gabungkan. Kunci blind index dan pemetaan `akun_identitas` diperiksa konsistensinya.
  - Restore mencatat peristiwa `RESTORE` dan membuka rantai segel baru yang menunjuk akar lama. Riwayat audit tidak ditulis ulang.
  - Setelah restore, **daftar penghapusan** (F13.3) wajib diputar ulang sebelum tenant dibuka kembali.
- **F13.3 Hak subjek data (UU PDP).**
  - Kerangka permintaan subjek data: akses, koreksi, penarikan persetujuan, pembatasan, penghapusan, dan **portabilitas** (hanya bila dasarnya persetujuan atau perjanjian dan pemrosesannya otomatis), dengan tenggat dan status. Tenggat default akses, koreksi, penarikan, dan pembatasan: **72 jam kalender** (PP 33/2026, sekunder, `PERLU_CEK`).
  - Dasar pemrosesan payroll adalah perjanjian dan kewajiban hukum. Persetujuan tidak dipakai sebagai dasar tunggal.
  - Penghapusan data pribadi yang tidak lagi wajib disimpan dilakukan dengan menghapus kunci per orang untuk tujuan yang relevan, atau pseudonimisasi. Blind index orang itu ikut dihapus. Audit tetap utuh, tetapi payload orang itu tidak lagi bisa dibaca bila kunci `AUDIT`-nya yang dimusnahkan (F9.1).
  - **Kunci per orang × tujuan** (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`). Memusnahkan satu tujuan tidak menyentuh tujuan lain: penarikan biometrik hanya memusnahkan kunci `BIOMETRIK`. Pagar dokumen 10 tahun (F13.1) berlaku juga untuk kunci per orang: kunci `GAJI` dan `AUDIT` tidak bisa dimusnahkan selama menutup satu-satunya salinan dokumen yang masih wajib simpan (`KEBIJAKAN_PLATFORM`).
  - Kunci itu disimpan di penyimpanan terpisah yang **tidak ikut cadangan dan PITR**. Tanpa itu penghapusan baru boleh dinyatakan selesai setelah masa simpan cadangan dan ekspor habis. Setiap penghapusan masuk `daftar_penghapusan` beserta tujuannya.
  - Data anak (peserta PKL di bawah 18 tahun dan tanggungan karyawan di bawah 18 tahun) wajib persetujuan wali yang **diverifikasi** (identitas wali, cara verifikasi, dokumen pendukung). Sebelum diverifikasi, data boleh tersimpan dengan `PERINGATAN` beralasan, tetapi persetujuannya tidak dianggap sah sebagai dasar.
- **F13.4** Storage (foto, logo, Berita Acara, dokumen) dipisah per tenant (bucket privat, jalur `tenant_id/...`) dan masuk uji isolasi N1. Signed URL berumur pendek dan setiap penerbitannya dicatat, karena URL yang telanjur terbit tidak batal saat akun dinonaktifkan. **Cadangan Supabase tidak memuat objek Storage**, jadi objek dicadangkan terpisah, berversi, dan metadatanya direkonsiliasi berkala.
- **F13.5 Retensi per kelas data.** Tabel global `retensi_kelas_data` menyimpan per kelas data: kode kelas, nilai retensi default, dan arah perubahan yang diizinkan bagi tenant.
  - `HANYA_NAIK`: tenant hanya boleh memperpanjang. Contoh: `AUDIT` (F9.3, N7), `PAYROLL_DAN_BUKTI_HAK`, `BERKAS_INSTANSI`.
  - `HANYA_TURUN`: tenant hanya boleh memperpendek, sebagai minimisasi data. Contoh: `PELAMAR` (fase 4), `FOTO_ABSEN` (fase 1, usulan 90 hari).
  - Kelas awal (angka dari riset 07 §7; selain yang berdasar hukum adalah kebijakan platform yang menunggu konfirmasi hukum):

    | Kelas | Isi | Nilai default | Arah | Dasar |
    |---|---|---|---|---|
    | `PAYROLL_DAN_BUKTI_HAK` | Payroll, slip, jurnal, **kejadian absen**, lembur, cuti | Minimum 10 tahun sejak akhir tahun buku | `HANYA_NAIK` | KUP Pasal 28 ayat (11), UU 8/1997; tuntutan upah tanpa batas waktu (Ps 152) |
    | `BERKAS_INSTANSI` | Bukti potong, XML, SPT, berkas BPJS | 10 tahun sejak akhir tahun buku, salinan di Indonesia (N12) | `HANYA_NAIK` | KUP Pasal 28 ayat (11); untuk berkas BPJS kebijakan platform |
    | `AUDIT` | Log audit dan log akses baca | 10 tahun, dan **tidak lebih pendek** dari kelas objek yang diaudit | `HANYA_NAIK` | `KEBIJAKAN_PLATFORM`, menyamai dokumen yang diaudit |
    | `DATA_KARYAWAN_KELUAR` | Data non-keuangan karyawan keluar | Jadwal retensi tertulis per tenant | Sesuai jadwal | UU 8/1997 Pasal 11 ayat (2)–(4) |
    | `PELAMAR` | Data pelamar | Nilai awal di fase 4 | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `FOTO_ABSEN` | Foto bukti absen | Usulan 90 hari | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `BIOMETRIK` | Templat biometrik | Ditetapkan di DPIA fase 1 | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `PESAN_KANAL` | Pesan, sesi, tautan, dan PIN kanal pesan (fase 6) | Ditetapkan di DPIA fase 6 (`PERLU_CEK`) | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `RENCANA_TANPA_DATA_PRIBADI` | Rencana, skenario, dan laporan tanpa data pribadi (fase 5) | Jadwal retensi tertulis per tenant | Sesuai jadwal | `KEBIJAKAN_PLATFORM` |
    | `PENGADUAN` | Pengaduan internal dan tindak lanjutnya (H18) | Usulan 10 tahun (`PERLU_CEK`); tidak bisa dihapus selama masa simpan | `HANYA_NAIK` | `KEBIJAKAN_PLATFORM` |
    | `NOTIFIKASI` | Notifikasi dan status baca (F17); bukti penyampaian jenis wajib mengikuti objeknya | `PERLU_CEK` | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `KEANGGOTAAN_SERIKAT` | Keanggotaan serikat (M22, `SPESIFIK`) | `PERLU_CEK` | `HANYA_TURUN` | `KEBIJAKAN_PLATFORM` |
    | `TAGIHAN_LANGGANAN` | Faktur dan status bayar SaaS (F19) | 10 tahun sejak akhir tahun buku (pembukuan penyedia) | `HANYA_NAIK` | KUP Pasal 28 ayat (11) |

  - **Tidak dihapus otomatis:** data `PAYROLL_DAN_BUKTI_HAK` yang lewat 10 tahun tetap disimpan karena Ps 152. Tenant yang memutuskan penghapusannya, dan keputusan itu dicatat. Keseimbangannya dengan minimisasi UU PDP butuh opini hukum (§9).
  - Foto absen pendek hanya aman karena **kejadian absen** (waktu, lokasi, hasil verifikasi) disimpan panjang di `PAYROLL_DAN_BUKTI_HAK`.
  - Setiap fase yang membuat data baru wajib memetakan datanya ke satu kelas di tabel ini. Perubahan nilai oleh tenant dicatat di audit dan hanya berlaku maju.
  - Penghapusan saat masa retensi habis mengikuti F13.3 (hapus kunci atau pseudonimisasi).
- **F13.6 Register pelindungan data (PP 33/2026, berlaku 16-01-2027; naskah belum dibaca, `SEKUNDER_KONSISTEN`, `PERLU_CEK`).** Per tenant dan untuk platform:
  - **ROPA** (catatan kegiatan pemrosesan): tujuan, dasar, kategori data dan subjek, penerima, aliran data, retensi. Fitur yang memproses data pribadi wajib punya entri sebelum diaktifkan.
  - **Register DPIA** (`register_dpia`, satu untuk semua fase). **Daftar tunggal fitur wajib DPIA**; tanpa entri yang **disetujui** fitur tertutup (`GERBANG_DPIA`, F10.7). Entri dibuat per fitur per entitas dan ditinjau bila risikonya berubah:

    | Fitur | Fase |
    |---|---|
    | Payroll dan simulator massal; KPI berdampak upah (G4.10) | 2 |
    | Penyaluran gaji dan berkas instansi (P13.8) | 2 |
    | Integrasi bank (B15.8) | 3 |
    | Absen wajah dan sidik jari (H9.2) | 1 |
    | Pemantauan lokasi dan skor risiko absensi (H9.2) | 1 |
    | Rekrutmen (M3.9) | 4 |
    | Penilaian kinerja (M3.9) | 4 |
    | 360° (M3.9) | 4 |
    | Matriks talenta/9-box (C12.2) | 5 |
    | Flight risk, semua mode (C5.9) | 5 |
    | Analitik berskala besar (C12.2) | 5 |
    | WhatsApp, e-KYC, dan modul integrasi pihak ketiga lain (L7.1) | 6 |
    | Kasbon, klaim, dan perjalanan dinas (G8–G9) | 2 |
    | Proses disiplin (H17); pengaduan internal (H18) | 1 |
    | Keanggotaan serikat dan perselisihan (M22) | 4 |

    Pengaduan internal adalah kewajiban hukum. DPIA-nya menjadi syarat go-live tenant, bukan alasan menutup saluran itu: `GERBANG_DPIA` tidak menghalangi **pengajuan** pengaduan.

  - **Register insiden**: jam **3×24** sejak diketahui untuk pemberitahuan tertulis ke subjek dan Lembaga PDP. Platform sebagai prosesor memberi tahu tenant pada kesempatan pertama. Alamat lapor Lembaga adalah parameter karena lembaganya belum terbentuk.
  - **Kontak PPDP** per tenant dan platform.
  - **Daftar subprosesor** (hosting, KMS, WORM, kanal pesan, PSrE). Subprosesor baru butuh persetujuan tertulis tenant lebih dulu.
  - **Register transfer lintas negara**: tujuan, mekanisme, penilaian risiko, pemberitahuan ke subjek. Akses dari luar negeri juga dicatat sebagai transfer.

### F14. Mesin persetujuan berbasis kursi
Mesin persetujuan adalah bagian fondasi dan dipakai semua fase (cuti, absensi, lembur, payroll, kinerja, HCM). Fase lain **hanya mendeklarasikan** rute dan kondisi per jenis pengajuan. Fase lain tidak membuat mesin persetujuan sendiri.

- **F14.1 Rute berbasis kursi.** Alur persetujuan dirumuskan sebagai **rantai kursi**, bukan nama orang, misalnya "kursi atasan langsung → kursi atasan tingkat 2 → HRD unit". Penyetuju diturunkan dari `kursi_atasan_id` (F3.3) pada saat langkah itu dievaluasi.
- **F14.2 Deklarasi rute.** Tenant mengatur aturan rute per jenis pengajuan, dengan kondisi (misalnya cuti lebih dari 5 hari butuh tingkat 2, lembur di hari libur butuh kepala unit) dan pilihan paralel atau berurutan. Setiap fase mendaftarkan jenis pengajuannya beserta rute default ke mesin ini.
- **F14.3 Pengajuan melekat ke kursi.** Bila pemangku kursi penyetuju berganti (reshuffle, mutasi, promosi, PLT), pengajuan yang belum diputus **pindah otomatis** ke pemangku baru sejak tanggal efektif. Persetujuan yang sudah diberikan tetap sah dan mencatat orang serta kursi saat itu.
- **F14.4 Kursi kosong.** Bila kursi penyetuju kosong, rute naik ke PLT/PLH. Bila tidak ada PLT/PLH, rute naik ke kursi atasan berikutnya. Bila sampai puncak tanpa pemangku, rute jatuh ke HRD unit. Pengecualian kelas UANG ada di F14.10.
- **F14.5 Delegasi** berjangka waktu (misalnya saat penyetuju cuti), dengan cakupan jenis pengajuan. Delegasi tercatat dan tidak bisa diberikan ke diri sendiri atau ke pengaju.
- **F14.6 Eskalasi SLA.** Setiap langkah punya batas waktu (default 2 hari kerja, diatur tenant). Lewat batas, sistem mengingatkan, lalu menaikkan pengajuan ke kursi di atasnya. Tidak ada persetujuan otomatis tanpa manusia.
- **F14.7 Pemisahan tugas (F8.5).** Pengaju tidak bisa menyetujui pengajuannya sendiri. Pengguna yang mengisi pengajuan lewat proxy tidak bisa menyetujui pengajuan yang ia buat atas nama orang lain. Orang yang rangkap kursi pengaju dan penyetuju dilompati ke kursi berikutnya.
- **F14.8 Persetujuan massal** di daftar tugas (pilih banyak, lalu setujui) tersedia untuk penyetuju, dengan ringkasan dampak sebelum dikonfirmasi.
- **F14.9 Jejak.** Setiap pengajuan menyimpan `diajukan_oleh`, `atas_nama`, kanal, `asal_data`, `idempotency_key`, dan jejak setiap langkah. Tabel langkah persetujuan bersifat append-only.
- **F14.10 Registri jenis pengajuan.** Satu nama per pengajuan. Fase lain mendeklarasikan rute dan syaratnya, dan CI menolak jenis yang tidak terdaftar. Syarat minimum penyetuju berlaku juga untuk penyetuju hasil delegasi, eskalasi, kursi kosong, dan kursi yang dilompati.
  - **Kelas UANG:** bila tidak ada penyetuju yang memenuhi syarat minimum, pengajuan **tertahan** dan Pusat Kepatuhan diberi tahu. F14.4 (jatuh ke HRD unit), F14.6 (naik karena SLA), dan F14.7 (lompat kursi) tidak boleh menghasilkan penyetuju yang melanggar syarat. Persetujuan massal F14.8 tidak berlaku untuk baris bertanda †.

  | Jenis pengajuan | Pemilik | Kelas | Syarat minimum penyetuju |
  |---|---|---|---|
  | `MODE_PENEGAKAN_UBAH` (F10.5), `ATRIBUT_PREDIKAT_UBAH` (F10.10, juga dari M19.5) | Fase 0 | Biasa | Bukan pengaju |
  | `CUTI_IZIN` (H5.7), `LEMBUR` (H10.1), `KOREKSI_ABSENSI` (H11.1), `TUKAR_SHIFT` (H6.5), `UBAH_DATA_KARYAWAN` (H1.6, tanpa rekening) | Fase 1 | Biasa | F14.7 |
  | `KUNCI_PERIODE_ABSENSI` (H12.4) | Fase 1 | UANG | Bukan peninjau |
  | `PAYROLL_SETUJU_RUN` †, `PAYROLL_KUNCI_RUN` † (G4.4) | Kalkulator | UANG | Bukan penghitung run |
  | `PAYROLL_RUMUS` (G2.4) | Kalkulator | UANG | Bukan penyusun |
  | `PAYROLL_PENEMPATAN_KOMPONEN` | Kalkulator | UANG | Bukan pengubah dan bukan penerima |
  | `PAYROLL_KOREKSI_HASIL` (G2.5) | Kalkulator | UANG | Bukan pengoreksi |
  | `KPI_PENILAIAN` (G7.7) | Kalkulator | Biasa | F14.7 |
  | `PENYALURAN_BATCH` (P3.2; kanal bank otomatis menambah syarat B7.2 dan B14.5) | Kepatuhan; Fase 3 menambah syarat | UANG | Bukan pembuat batch; non-gaji juga bukan penerima dan bukan penyetuju pengajuan di batch itu; kanal bank juga bukan penyusun run dan bukan pemegang `INTEGRASI.KREDENSIAL` |
  | `PENYALURAN_TEMPLATE_BANK` (P2.4) | Kepatuhan | UANG | Bukan penyusun |
  | `REKENING_UBAH` (P4.2, B3.4, H1.6) | Kepatuhan | UANG | Bukan pengaju dan bukan pemilik rekening |
  | `APPROVAL_KHUSUS` † (P4.2, B8.4) | Kepatuhan; dipakai Fase 3 | UANG | Dua orang; masing-masing bukan maker, bukan pengaju, bukan pemilik rekening |
  | `KOREKSI_STATUS_TRANSFER` (P3.1), `TUTUP_EXCEPTION` (P5.4) | Kepatuhan | UANG | Bukan pencatat status |
  | `TUTUP_KEWAJIBAN` (P11.2) | Kepatuhan | Biasa | Bukan pengisi bukti |
  | `LIMIT_BANK_NAIK` †, `GO_LIVE_BANK` † (B7.5) | Fase 3 | UANG | Dua orang, bukan pengaju |
  | `PERMINTAAN_TENAGA_KERJA` (M1.4), `PENAWARAN_KERJA` (M6.4), `PENILAIAN_PENGESAHAN` (M9.4), `KALIBRASI_PENGESAHAN` (M12.4, C2), `PIP_USULAN` (M13.1), `PELATIHAN_PENDAFTARAN` (M15.3) | Fase 4; kalibrasi talenta dipakai Fase 5 | Biasa | Bukan pengaju; kalibrasi bukan fasilitator |
  | `FLIGHT_RISK_AKTIVASI` (C5.1), `RENCANA_PENERAPAN` (C6.7) | Fase 5 | Biasa | Bukan pengaju |
  | `KIRIM_BUPOT_PJAP` (L2.5) | Fase 6 | UANG | Bukan penyusun batch dan bukan pengaju |
  | `FITUR_KURSI_UBAH` (F15.11) | Fase 0 | Biasa | Bukan pengusul dan bukan pemangku kini atau terjadwal kursi yang diubah |
  | `JABATAN_UBAH_KRITIS` (F4.10) | Fase 0 | Biasa; tertahan bila tanpa penyetuju sah | Bukan pengusul, bukan orang yang dilantik/dicopot; untuk larangan 30 hari juga bukan pelaku hibah |
  | `PERAN_LANGSUNG` (F8.2) | Fase 0 | Biasa | Bukan pengusul dan bukan penerima |
  | `DOKUMEN_TERBIT`, `DOKUMEN_BATAL` (F16) | Fase 0 | Biasa | Bukan penyusun; hanya untuk jenis yang disetel butuh persetujuan |
  | `PAKET_FITUR_UBAH` (F15.10) | Fase 0 | Biasa | Bukan pengusul |
  | `PKWT_KEPUTUSAN` (H15), `KELUAR_KARYAWAN` (H16) | Fase 1 | Biasa | Bukan pengusul dan bukan karyawan yang bersangkutan |
  | `PHK_PENGESAHAN` (H16.4) | Fase 1 | Biasa | Dua orang, bukan pengusul |
  | `DISIPLIN_SP` (H17.4) | Fase 1 | Biasa | Bukan pelapor, pemeriksa, atau terperiksa |
  | `PENGADUAN_TUTUP` (H18) | Fase 1 | Biasa | Bukan terlapor, bukan atasan terlapor, dan **bukan penangan** |
  | `PAKET_DATA_PENGAWAS` (H18.2) | Fase 1 | Biasa | Bukan penyusun paket |
  | `KASBON_AJUKAN`, `KASBON_UBAH_JADWAL` (G8; termasuk pelunasan dipercepat) | Kalkulator | UANG | Bukan penerima, bukan pengaju, bukan pengisi proxy |
  | `KASBON_HAPUS_BUKU` (G8) | Kalkulator | UANG | Dua orang, bukan penerima dan bukan pengaju |
  | `KASBON_KEBIJAKAN`, `KLAIM_KEBIJAKAN` | Kalkulator | UANG | Bukan penyusun |
  | `KLAIM_AJUKAN`, `DINAS_AJUKAN`, `DINAS_PERTANGGUNGJAWABAN` (G9) | Kalkulator | UANG | Bukan penerima, bukan pengaju, bukan pengisi proxy |
  | `ASET_HAPUS` (M20) | Fase 4 | Biasa | Bukan pemegang dan bukan pencatat |
  | `ASET_POTONGAN_AJUKAN` (M20) | Fase 4 | UANG | Bukan pencatat kehilangan; hanya membuat usulan ke `PAYROLL_PENEMPATAN_KOMPONEN` |
  | `PENGUMUMAN_TERBIT_LUAS` (M21) | Fase 4 | Biasa | Bukan penulis |
  | `LKS_PP_PENGESAHAN` (M22) | Fase 4 | Biasa | Bukan penyusun |
  | `PERSELISIHAN_TUTUP` (M22) | Fase 4 | Biasa | Bukan penangan dan bukan pihak |
  | `PP_PKB_TERBIT` (H18.3) | Fase 1; dipakai Fase 4 | Biasa | Bukan penyusun |
  | `AKTIVASI_INTEGRASI` (L2.5) | Fase 6 | Biasa | Bukan pengaju |

- **F14.11 Langkah berfitur (`fitur_wajib`).** Registri jenis pengajuan menyimpan `fitur_wajib` per langkah. Untuk langkah berfitur, penyetuju **hanya** pemegang fitur itu pada kursi aktif, dengan cakupan objeknya. Delegasi F14.5, eskalasi F14.6, kursi kosong F14.4, dan lompat kursi F14.7 hanya boleh menuju pemegang fitur lain yang sah atau kursi `CADANGAN`-nya (F15.16); selain itu pengajuan **tertahan** dengan peringatan. Delegasi bebas ditolak untuk langkah berfitur **[P]**. Langkah tanpa fitur tetap mengikuti F14.1–F14.9. Pemeriksa CI mencocokkan tabel ini dengan syarat F14.10 dan katalog F7.10: syarat dua orang harus `min_kursi_efektif` ≥2, dan syarat "bukan …" harus bertanda `C` atau `BS`.

  | Jenis pengajuan | Langkah | `fitur_wajib` |
  |---|---|---|
  | `FITUR_KURSI_UBAH` | Setujui | `FITUR_KURSI.SETUJUI` |
  | `JABATAN_UBAH_KRITIS` | Setujui | `JABATAN.SETUJUI_KRITIS` |
  | `PAKET_FITUR_UBAH` | Setujui | `PAKET_FITUR.SETUJUI` |
  | `PERAN_LANGSUNG` | Setujui | `PERAN.SETUJUI_LANGSUNG` |
  | `MODE_PENEGAKAN_UBAH` / `ATRIBUT_PREDIKAT_UBAH` | Setujui | `KEPATUHAN.SETUJUI_MODE` / `KEPATUHAN.SETUJUI_ATRIBUT` |
  | `DOKUMEN_TERBIT`, `DOKUMEN_BATAL` | Setujui | `DOKUMEN.TERBITKAN` |
  | `CUTI_IZIN`, `LEMBUR` | Atasan | – (rute kursi) |
  | `KOREKSI_ABSENSI` | 1 atasan; 2 HRD | –; `ABSENSI.KOREKSI_HRD` |
  | `TUKAR_SHIFT` | Setujui | `TUKAR_SHIFT.SETUJUI` |
  | `UBAH_DATA_KARYAWAN` | Verifikasi | `DATA.VERIFIKASI_PERUBAHAN` |
  | `KUNCI_PERIODE_ABSENSI` | Kunci | `ABSENSI.KUNCI_PERIODE` |
  | `PKWT_KEPUTUSAN` | 1 atasan; 2 setujui | –; `KONTRAK.SETUJUI_PKWT` |
  | `KELUAR_KARYAWAN` | 1 atasan; 2 setujui | –; `KELUAR.SETUJUI` |
  | `PHK_PENGESAHAN` | Dua orang | `KELUAR.SETUJUI_PHK` |
  | `DISIPLIN_SP` | Terbitkan | `DISIPLIN.TERBITKAN` |
  | `PENGADUAN_TUTUP` | Tutup | `PENGADUAN.TANGANI` (kursi lain) |
  | `PAKET_DATA_PENGAWAS` | Setujui | `PENGAWAS.SETUJUI_PAKET` |
  | `PP_PKB_TERBIT`, `LKS_PP_PENGESAHAN` | Setujui | `PERATURAN.SETUJUI` |
  | `PAYROLL_SETUJU_RUN` / `PAYROLL_KUNCI_RUN` | Setujui / kunci | `GAJI.SETUJUI_RUN` / `GAJI.KUNCI_RUN` |
  | `PAYROLL_RUMUS` / `PAYROLL_PENEMPATAN_KOMPONEN` / `PAYROLL_KOREKSI_HASIL` | Setujui | `GAJI.SETUJUI_RUMUS` / `GAJI.SETUJUI_PENEMPATAN` / `GAJI.SETUJUI_KOREKSI` |
  | `KPI_PENILAIAN` | 1 atasan; 2 HRD | –; `KPI.SETUJUI_HRD` |
  | `KASBON_AJUKAN`, `KASBON_UBAH_JADWAL` | Setujui | `KASBON.SETUJUI` |
  | `KASBON_HAPUS_BUKU` | Dua orang | `KASBON.HAPUS_BUKU` |
  | `KASBON_KEBIJAKAN` / `KLAIM_KEBIJAKAN` | Setujui | `KASBON.SETUJUI_KEBIJAKAN` / `KLAIM.SETUJUI_KEBIJAKAN` |
  | `KLAIM_AJUKAN`, `DINAS_AJUKAN`, `DINAS_PERTANGGUNGJAWABAN` | 1 verifikasi; 2 setujui | `KLAIM.VERIFIKASI`; `KLAIM.SETUJUI` |
  | `PENYALURAN_BATCH` / `PENYALURAN_TEMPLATE_BANK` | Setujui | `SALUR.SETUJUI_BATCH` / `SALUR.SETUJUI_TEMPLATE` |
  | `REKENING_UBAH` | Setujui | `SALUR.SETUJUI_REKENING` |
  | `APPROVAL_KHUSUS` | Dua orang | `SALUR.APPROVAL_KHUSUS` |
  | `KOREKSI_STATUS_TRANSFER` / `TUTUP_EXCEPTION` | Setujui / tutup | `SALUR.SETUJUI_KOREKSI_STATUS` / `REKON.TUTUP_EXCEPTION` |
  | `TUTUP_KEWAJIBAN` | Setujui | `KEPATUHAN.TUTUP` |
  | `LIMIT_BANK_NAIK` / `GO_LIVE_BANK` | Dua orang | `BANK.LIMIT_SETUJUI` / `BANK.GO_LIVE_SETUJUI` |
  | `KALIBRASI_PENGESAHAN` | Sahkan | `KINERJA.SAHKAN_KALIBRASI` atau `TALENTA.SAHKAN_KALIBRASI` |
  | `PERMINTAAN_TENAGA_KERJA`, `PENAWARAN_KERJA`, `PENILAIAN_PENGESAHAN`, `PIP_USULAN`, `PELATIHAN_PENDAFTARAN`, `FLIGHT_RISK_AKTIVASI`, `RENCANA_PENERAPAN` | Rute kursi | – |
  | `ASET_HAPUS` / `ASET_POTONGAN_AJUKAN` | Setujui | `ASET.SETUJUI_HAPUS` / `GAJI.SETUJUI_PENEMPATAN` |
  | `PENGUMUMAN_TERBIT_LUAS` | Setujui | `PENGUMUMAN.SETUJUI_LUAS` |
  | `PERSELISIHAN_TUTUP` | Setujui | `PERSELISIHAN.SETUJUI_TUTUP` |
  | `KIRIM_BUPOT_PJAP` / `AKTIVASI_INTEGRASI` | Setujui | `INSTANSI.SETUJUI_KIRIM_BUPOT` / `INTEGRASI.AKTIVASI_SETUJUI` |

### F15. Fitur khusus jabatan
Setiap akun jabatan punya fitur khusus yang **melekat hanya pada jabatan itu** (keputusan pemilik, 30 November 2026).

- **F15.1 Melekat ke kursi, bukan orang.** Fitur khusus disimpan di `fitur_kursi` (kursi × kode fitur × aksi × cakupan data × mode), effective-dated bitemporal seperti §4. Lantik memberi dan Copot mencabut pada tanggal efektif, tanpa pengaturan ulang. Data yang dihasilkan tetap milik kursi. Orang tidak pernah membawa fitur kursi lama.
- **F15.2 Akun tetap milik orang.** "Akun jabatan" = akun orang yang sedang memangku kursi. Sandi dan MFA tidak pernah diwariskan ke pengganti. Kursi berfitur khusus otomatis `wajib_akun`, dan menempatkan orang tanpa akun ke kursi itu ditolak (F4.5). Kelas C **tidak memegang** fitur khusus di rilis awal, dan fitur khusus tidak punya kanal kiosk atau proxy. Karyawan biasa tetap fleksibel soal akun. Finance tanpa akun memakai alur bawaan pemilik (rekap di luar aplikasi); pencatat `DIBAYAR` = kursi HRD terdaftar dengan bukti, bukan pembuat rekap **[P]**.
- **F15.3 Mode dan cakupan.**
  - `EKSKLUSIF` (**default**): satu kode fitur dan aksi pada satu cakupan data dan subcakupan hanya dipegang **satu kursi**. Kursi `KUOTA` dengan kuota lebih dari satu, atau kursi berpemangku definitif lebih dari satu, **tidak boleh** memegang `EKSKLUSIF` atau `CADANGAN` **[P]**; database menolaknya dari kedua arah.
  - `BERSAMA`: hanya untuk fitur ber-`mode_wajib` `BERSAMA`, untuk kursi bernama yang didaftar bersama, dengan alasan minimal 20 karakter. Kursi `KUOTA` berpemangku banyak ditolak memegang fitur `kritis` dalam mode apa pun. Wajib untuk fitur `min_kursi_efektif` ≥2, dan boleh punya `CADANGAN`.
  - `CADANGAN`: kursi pengganti untuk satu fitur `EKSKLUSIF` atau `BERSAMA` pada cakupan dan subcakupan yang sama, di kursi berbeda (F15.16).
  - **Cakupan bertumpuk** (tenant–entitas–unit, unit induk–anak) dan campur `EKSKLUSIF`/`BERSAMA` ditolak **database**, juga saat pohon unit atau kursi berubah (§4). Cakupan lintas entitas hanya `TENANT` yang eksplisit **[P]**.
  - **Subcakupan** (`'*'` = semua) bertumpuk bila sama atau salah satunya `'*'`. Contoh: jenjang 1 dan jenjang 2 boleh dipegang kursi berbeda. Nilainya berasal dari registri `subcakupan_nilai` (FK, tanpa spasi tepi). Objek **wajib** menyebut subcakupan; otorisasinya `subcakupan in ('*', objek)`. Policy fitur bersubcakupan memakai `unit_sub_saya(...)`, sedangkan `unit_fitur_saya(...)` mengembalikan kosong untuk fitur itu, sehingga lupa memfilter berarti tertutup. Linter memeriksanya.
  - Contoh: "Setujui tukar shift" dipegang setiap kursi Kepala Toko, masing-masing hanya untuk unitnya.
- **F15.4 Golongan fitur** didefinisikan di F7.1. Hanya `KHUSUS_JABATAN` yang bisa masuk `fitur_kursi`; database menolak golongan lain. Fitur `hak_hukum` tidak bisa dijadikan khusus (`FITUR_HAK_HUKUM`).
- **F15.5 Resolusi akses (Tingkat 4).** Fitur `KHUSUS_JABATAN` aktif bila: Tingkat 1 ∧ Tingkat 2 per unit cakupan ∧ ada `fitur_kursi` berlaku pada kursi aktif ∧ pemegang efektif ∧ akun ∧ MFA ∧ kanal ∧ DPIA ∧ tahap penangguhan. Tingkat 4 tidak membuka yang ditutup Tingkat 1–2, masking, DPIA, F10.7, atau X1–X7. Berlaku di RLS, RPC, menu, klik kanan, pencarian, notifikasi, dan ekspor.
  - **Zona:** `berlaku` hibah dinilai di zona **cakupan** (TENANT memakai zona tenant), sedangkan masa jabatan di zona kursi. Perpindahan antarzona karena itu tidak menimbulkan dua pemegang.
  - **Job panjang** memeriksa hak tiap potongan dan saat commit dengan `clock_timestamp()`.
  - **Ekspor, jadwal laporan, dan notifikasi dimiliki kursi.** Hak dicek saat dibuat, dikirim, dan diunduh, dan unduhannya diproksi server.
- **F15.6 Kursi aktif.** Orang yang rangkap memilih satu kursi aktif per sesi lewat pengalih jabatan di top app bar. Hak **tidak digabung** lintas kursi. Setiap aksi dan baris audit mencatat orang dan kursi aktif. Pemisahan tugas (F8.5, F14.7) dihitung per orang. Nilai kursi aktif divalidasi server tiap statement terhadap masa jabatan dan status akun (F6.1a). Orang dengan satu kursi tidak perlu memilih. Hak `UMUM_KARYAWAN` atas data sendiri tidak bergantung pada kursi aktif. Tugas di kursi lain milik orang yang sama tampil sebagai lencana jumlah tanpa isi.
- **F15.7 Peran operasional ikut kursi** (F8.2). Penugasan langsung ke orang hanya sementara, bertanggal selesai, beralasan, maksimal 90 hari (usulan), dan tampil di Pusat Kepatuhan.
- **F15.8 PLT/PLH.** PLT mewarisi fitur khusus kursi dan **menangguhkan** fitur pemangku definitif selama PLT itu **efektif**; PLT yang nonaktif, tanpa MFA, atau cuti tidak menangguhkan siapa pun. PLH hanya aktif saat pemangku definitif tidak efektif **[P]**. Fitur `tidak_untuk_plt` tidak diwariskan; untuk fitur kritis perannya diisi `CADANGAN`. Delegasi F14.5 hanya mendelegasikan langkah persetujuan tanpa fitur (F14.11).
- **F15.9 Kursi kosong.** Kosong berarti tidak ada **pemegang efektif** (F15.15). Fitur tidak jatuh ke siapa pun selain `CADANGAN`-nya. Fitur `kritis` memicu `FITUR_KURSI_KOSONG` dan usulan PLT. Menutup kursi, memindah kursi, atau memindah unit **mewajibkan** pemindahan atau pengakhiran hibah dalam transaksi yang sama.
- **F15.10 Paket fitur jabatan.** Template per jenis jabatan/grade (`paket_fitur_jabatan`, berversi) menghasilkan **usulan** hibah saat kursi dibuat. Aktivasinya selalu lewat `FITUR_KURSI_UBAH`, dan perubahan paket lewat `PAKET_FITUR_UBAH`. Hibah yang bentrok eksklusif dilewati dan dilaporkan; pembuatan kursi tidak gagal. Isinya bisa diedit per kursi, disalin bukan ditautkan, dan ada "Terapkan ulang" dengan pratinjau (pola F5.9). Platform menyediakan paket contoh: Direktur Utama, Direktur/Manajer HRD, Staf Payroll, Staf Rekrutmen, Staf Hubungan Industrial, Manajer Finance, Kepala Divisi, Kepala Unit/Toko, Supervisor, dan Auditor Internal. Isi paket adalah **usulan** yang ditinjau pemilik (§9).
- **F15.11 Siapa mengatur.** Admin HRD mengusulkan dan orang kedua menyetujui (`FITUR_KURSI_UBAH`, F14.10). Tidak bisa mengubah fitur kursi yang sedang atau akan dipangku sendiri. Hanya berlaku maju. Cakupan hibah **dan** kursi tujuan wajib termuat dalam cakupan pengusul dan penyetuju sepanjang rentang yang tercatat. Pihak berkonflik = pemangku kini atau terjadwal di kursi tujuan (dan pengusul, untuk penyetuju); untuk objek itu cadangan pengusul/penyetuju yang bertindak, sehingga kursi pengusul dan penyetuju pun bisa diberi hibah. Saat disetujui, pengusul diperiksa ulang: usulan ditolak bila pengusul menjadi pemangku kini/terjadwal kursi tujuan, tidak lagi efektif, atau tidak lagi memegang `FITUR_KURSI.USUL` pada cakupan itu. Usulan kedaluwarsa 14 hari **[P]**. Pengusul dan penyetuju hibah tidak bisa dilantik ke kursi itu 30 hari **[P]** tanpa persetujuan pemangku `direksi` lain (F4.6). Admin HRD **mengatur** tetapi tidak otomatis **memakai** fitur khusus kursi lain. Super Admin platform tidak bisa memakai fitur kursi tenant.
- **F15.12 Ruang kerja jabatan.** Beranda, menu, tab kerja, menu klik kanan, dan dasbor disusun dari kursi aktif. Nama jabatan tampil di header. Halaman **"Fitur Jabatan"** menampilkan per kursi: fitur, mode, cakupan, pemangku, asal paket, dan riwayat; serta per fitur: kursi mana yang memegang. Berita Acara (F4.4) memuat daftar fitur yang diserahterimakan.
- **F15.13 Pengecualian demi keselamatan.** Auditor dan Direksi tetap melihat Pusat Kepatuhan (F10.9), pemilik data tetap melihat datanya sendiri, dan penonaktifan darurat (F6.5) tetap bisa. Eksklusivitas tidak boleh dipakai menyembunyikan data dari mereka.
- **F15.14 Fitur buatan tenant** tidak berupa kode. Tenant menyusun fitur khusus dari katalog: aksi, laporan tersimpan, dasbor, dan jenis pengajuan F14 yang terdaftar, masing-masing bisa diberi nama tampilan sendiri.
- **F15.15 Pemegang efektif** = masa jabatan berlaku (zona kursi) + akun tidak nonaktif + MFA terdaftar bila fitur mewajibkan + tidak cuti atau skorsing pada hari itu. Dipakai `FITUR_KURSI_KOSONG`, cadangan, dan syarat jumlah orang. **`TERKUNCI` tetap pemegang efektif** (keputusan audit jabatan, 30 November 2026): ia hanya menolak login baru, sesi sahnya tetap berjalan, dan cadangan **tidak** menyala, supaya dua orang tidak aktif bersamaan. Jalan keluarnya: kunci terbuka otomatis setelah backoff atau dibuka Admin HRD (F6.4), atau penonaktifan darurat (F6.5) yang langsung mengaktifkan cadangan.
- **F15.16 Cadangan.** Setiap fitur `kritis` atau `perlu_pengganti_konflik` yang `EKSKLUSIF` wajib punya satu kursi `CADANGAN` (kursi dan orang berbeda), disetujui di muka lewat `FITUR_KURSI_UBAH`.
  - Cadangan aktif **hanya** selama pemegang utama tidak efektif, segera setelah itu **[P]**, dan mati otomatis saat utama efektif lagi. Setiap aktivasi dicatat, memberi tahu kontak kepatuhan, dan tampil di Pusat Kepatuhan.
  - **Konflik diri:** bila pemegang utama berkonflik atas suatu objek (penerima, pemilik, pengusul, terlapor), cadangan aktif **untuk objek itu saja**, dinilai per unit objek. Pihak berkonflik dibaca server dari objek pengajuan; klien tidak bisa mengirimnya, dan fungsi berargumen konflik tidak diberikan ke `authenticated`. Cadangan juga bisa membaca objek itu (`objek_saya()`). Bila keduanya berkonflik, objek tertahan.
  - Dua orang tidak pernah bisa memakai fitur `EKSKLUSIF` yang sama atas objek yang sama pada saat yang sama. Pemisahan tugas tetap per orang.
  - **Orang yang sama** tidak boleh memangku kursi utama dan cadangan fitur yang sama pada tanggal yang sama, termasuk sebagai PLT/PLH atau terjadwal; trigger menolak Lantik dan hibahnya.
  - **Gerbang go-live dan pemeriksaan harian** menilai **pemegang**, bukan hanya kursi: utama kurang pemegang efektif, cadangan tanpa pemegang lain yang efektif, kritis tanpa cadangan, cadangan yatim, tanpa hibah, atau **orang efektif modul kurang dari `min_orang_efektif`** (tiga untuk modul uang) (`FITUR_KRITIS_TANPA_CADANGAN`).

### F16. Pembuat dokumen dan surat
- **F16.1 Templat berversi** per jenis: PKWT, PKWTT, perpanjangan, SK Lantik/Copot/Mutasi/Promosi, penawaran, SP, paklaring, surat PHK, persetujuan lembur, dan Berita Acara. Versi lama tidak bisa diedit. Isi hukum templat bawaan berstatus `PERLU_CEK`.
- **F16.2 Variabel dari data terkontrol, bukan kode.** Templat hanya menyebut variabel terdaftar. Variabel nominal dan `SPESIFIK` hanya terisi bila penyusun berhak, dan pembacaannya dicatat (F8.4).
  - Nominal yang belum punya sumber (dokumen fase 1 sebelum fase 2 hidup) adalah **isian terkunci per dokumen**, terenkripsi, dan **tidak** menjadi sumber gaji **[P]**.
- **F16.3 Nomor surat** per entitas dan jenis, **tanpa lompat dan tanpa ganda**. Nomor diambil saat terbit di transaksi yang sama dengan penguncian baris penomor, bukan dari sequence.
- **F16.4 Tanggal.** Setiap dokumen memuat tanggal berlaku dan tanggal dibuat (F2.5, X6).
- **F16.5 Bahasa.** Bahasa Indonesia wajib; dwibahasa opsional dengan klausul versi Indonesia yang berlaku (Ps 83; `DOKUMEN_BAHASA_INDONESIA`).
- **F16.6 Siklus** `DRAF → PRATINJAU → TERBIT → DITANDATANGANI | BATAL`. Dokumen `TERBIT` tidak bisa diubah; perbaikannya batal lalu terbit baru dengan nomor baru, dan nomor lama tetap tercatat `BATAL`.
- **F16.7 Hasil:** PDF, hash, dan arsip per orang dan per kursi. Akses mengikuti tingkat data isinya.
- **F16.8 Tanda tangan:** basah lalu unggah, kiosk QR + PIN, atau PSrE (fase 6). Cara dan waktunya tercatat.

### F17. Pusat notifikasi
- **F17.1 Katalog peristiwa** didaftarkan tiap fase: kode, penerima, kanal, wajib atau tidak, tingkat data, dan templat teks.
- **F17.2 Kanal:** dalam aplikasi, email, dan kiosk. WhatsApp menyusul di fase 6. Tidak ada native push; Web Push opsional.
- **F17.3 Penerima berbasis kursi**, sehingga ikut pindah saat pemangku berganti. Notifikasi pribadi (slip, hak) berbasis orang.
- **F17.4 Preferensi per orang.** Jenis wajib (hak, tenggat hukum, keamanan) tidak bisa dimatikan (`NOTIFIKASI_WAJIB`).
- **F17.5 Pengiriman** lewat outbox idempoten, dengan ringkasan harian, jam tenang (zona entitas), coba ulang, dan status baca. Jenis keamanan menembus jam tenang.
- **F17.6 Isi.** Email dan push tidak memuat data `SPESIFIK` atau nominal; hanya tautan yang tetap memeriksa hak saat dibuka.
- **F17.7 Kelas C** menerima notifikasi di kiosk setelah identifikasi (F11.2).

### F18. Beranda dan dasbor per jabatan
- **F18.1 Widget terdaftar** dengan sumber, golongan fitur, tingkat data, dan anggaran kinerja. Widget didaftarkan tiap fase; fase 0 hanya kerangka.
- **F18.2 Susunan default** dari paket jabatan kursi aktif (F15.10) dan bisa diatur ulang pengguna per kursi.
- **F18.3 Widget bawaan:** tugas saya, tenggat, pengecualian kepatuhan, kontrak berakhir, kursi kosong, dan absensi hari ini (fase 1).
- **F18.4 Batas.** Widget memakai hak dan cakupan kursi aktif dan tidak membuka data di luar hak. Agregat lintas orang memakai `AMBANG_ANONIMITAS_K`. Widget yang lambat atau gagal tidak menahan halaman.

### F19. Admin SaaS
- **F19.1 Paket dan modul:** paket langganan, modul Tingkat 1, masa uji coba, dan perpanjangan.
- **F19.2 Kuota** (karyawan, penyimpanan, kanal). Terlampaui = peringatan (`KUOTA_LANGGANAN`); **absen dan pencatatan hak tidak pernah diblokir**.
- **F19.3 Tagihan sendiri** dengan faktur dan status bayar. Pembayaran manual; penyedia pembayaran menyusul. Pajak keluaran `PERLU_CEK`.
- **F19.4 Metrik pemakaian agregat.** Super Admin tidak melihat data karyawan.
- **F19.5 Penangguhan bertahap dan aman** (`PENANGGUHAN_BERTAHAP`): `PENGINGAT` (1) → `BATAS_FITUR_BARU` (2) → `BACA_DAN_EKSPOR` (3). `TENANT_TANGGUHKAN` adalah **maker-checker platform di luar F14**. Lama tiap tahap = keputusan pemilik (§9). Penghapusan hanya lewat F13.1. **Daftar putih tertulis:**

  | Tahap | Tetap jalan |
  |---|---|
  | 1 | Semua |
  | 2 | Semua, kecuali mengaktifkan modul atau entitas baru |
  | 3 | Baca dan ekspor; seluruh `hak_hukum`; pengaduan termasuk penanganannya; paket data pengawas; hak subjek data; Lantik/Copot dan `FITUR_KURSI_UBAH`; penonaktifan darurat; absen; hak akhir, THR, dan bukti potong; run yang sedang berjalan sampai dibayar |

  Baris tahap 3 diberi `tahap_maks = 3` di katalog dan diuji satu per satu.

---

## 4. Model data (ringkas)

```
platform:  tenant, katalog_fitur, aturan_statutori, wilayah
tenant:    perusahaan, unit_organisasi(+_versi), grade(+_versi), kursi(+_versi), masa_jabatan(+_versi),
           berita_acara_serah_terima, orang, orang_sensitif, hubungan_kerja(+_versi),
           akun, peran, penugasan_peran, toggle_fitur(tingkat 2 & 3),
           perangkat_kiosk, pin_kiosk, log_audit, log_akses_baca,
           mode_penegakan_aturan, kebijakan_perusahaan, pengecualian_kepatuhan,
           kepesertaan_bpjs(+_versi) (hubungan_kerja × program)
```

Tambahan v0.2: `template_status_pekerja` (+`_versi`; bawaan platform dengan `tenant_id` null, atau milik tenant), `sesi_support`, `sesi_proxy`, `permintaan_subjek_data`, `kunci_tenant` (metadata, kunci aslinya di KMS).

Tambahan v0.3:
- Platform: `hak_bawaan_atasan` (registri di katalog fitur, F7.1), `retensi_kelas_data` (F13.5), katalog modul Tingkat 1 (F7.2).
- Tenant: `alur_persetujuan` (+`_versi`), `pengajuan`, `langkah_persetujuan` (append-only), `delegasi` (F14).
- Kolom: `kursi.direksi` dan `kursi.pekerjaan_berbahaya` (F3.1), enum `asal_data` (F7.1), kanal `PUBLIK`, dan status rule set `KEBIJAKAN_PLATFORM` (F10.1).
Tambahan v0.4:
- Platform: kolom `tingkat_bukti` di rule set (F10.1), `segel_audit` (per tenant, skema audit).
- Tenant: `akun_identitas` (F6.1), `sesi_tenant` (tenant aktif dan `aktivitas_terakhir` per `session_id`), `ropa`, `register_dpia`, `register_insiden`, `kontak_ppdp`, `daftar_subprosesor`, `register_transfer` (F13.6), `daftar_penghapusan` (F13.3). Closure `kursi_jangkauan` opsional, hanya kondisi hari ini (F8.3).
- Kolom: `perusahaan.jenis_badan`, `risiko_k3`, `klu_utama`, NITKU (juga di lokasi kerja; F1.2), `kursi.fungsi_sdm` (F3.1), `dicatat_sampai`, `koreksi_id`, dan `koreksi_tutup_id` di semua tabel versi (F2.5), `upah_jabatan_acuan` di grade dan kursi (F3.1), pihak pengelola dan bukti di `kepesertaan_bpjs` (F7.9), `tx xid8` dan `epoch_kluster` di log audit (F9.3), `hubungan_kerja.alasan_phk` (F5.7), `subjenis`, dasar pekerjaan PKWT, penyelenggara pemagangan, dan jalur alih daya (F5.6).
Tambahan v0.6:
- Platform: `katalog_fitur` (+`golongan`, `hak_hukum`, `kritis`), `katalog_fitur_aksi`, `paket_fitur_jabatan` (+`_versi`; bawaan platform atau milik tenant), `katalog_peristiwa`, `katalog_widget`, `paket_langganan`, `langganan`, `tagihan`, `pemakaian_agregat`.
- Tenant: `fitur_kursi` (+`_versi`), `penugasan_peran` (sasaran kursi; sasaran orang wajib bertanggal selesai), `templat_dokumen` (+`_versi`), `dokumen`, `penomor_surat`, `tanda_tangan_dokumen`, `notifikasi`, `outbox_notifikasi`, `preferensi_notifikasi`, `susunan_beranda`.
- Kolom: `sesi_tenant.kursi_aktif_id` (F6.1a); `kursi_id` aktif di log audit (F9.1, sudah ada).

- Semua tabel tenant memiliki `tenant_id uuid not null`, indeks `(tenant_id, ...)`, dan RLS `tenant_id = (select tenant_saya())`. Tabel global masuk **daftar putih** dengan policy baca-saja yang ikut diuji CI (audit R1).
- **Policy RLS** memanggil fungsi dalam bentuk `(select fungsi())` agar dievaluasi sekali per statement (initPlan), dengan fungsi `STABLE`. Pembungkus itu hanya menolong bila fungsinya tidak menerima nilai dari baris. Jangkauan memakai pola `kolom in (select jangkauan_saya())`, dan **fungsi per baris dilarang** (F8.3, audit T9).
- **Skema data tidak diekspos** ke Data API. Hak bawaan `anon`, `authenticated`, dan `service_role` dicabut lewat `alter default privileges ... revoke`, termasuk `TRUNCATE`, `REFERENCES`, dan `TRIGGER`, karena `TRUNCATE` tidak diperiksa RLS. Semua view memakai `security_invoker = true`. CI memeriksa keduanya.
- **Anti-siklus kursi dan unit:** tidak ada constraint yang mencegah siklus. RPC memeriksanya per rentang tanggal di bawah advisory lock per tenant, dan CTE rekursif memakai `UNION` atau `CYCLE`.
- Effective dating memakai satu kolom `berlaku daterange '[)'` (batas bawah inklusif, batas atas eksklusif) di semua tabel, ditambah `dicatat_pada`, `dicatat_sampai`, `koreksi_id`, dan `koreksi_tutup_id` (F2.5). Tidak ada campuran `tstzrange`. Copot tanggal X dan Lantik tanggal X tidak tumpang-tindih (audit T7).
- Butuh ekstensi `btree_gist` (dipasang di skema `extensions`) agar kolom `uuid` dan `text` bisa dipakai di constraint `exclude`.
- **EXCLUDE wajib di semua tabel versi**, selalu dengan predikat `dicatat_sampai = 'infinity'`. Tanpa predikat itu setiap koreksi dan setiap Copot ditolak `23P01` (riset 08 §2.2). Kunci per tabel: `masa_jabatan_versi` (DDL di bawah), `unit_organisasi_versi` (`unit_id`), `kursi_versi` (`kursi_id`), `hubungan_kerja_versi` (`hubungan_kerja_id`), `kepesertaan_bpjs_versi` (`kepesertaan_bpjs_id`). Tabel induk identitas punya `primary key (tenant_id, <objek>_id)`, dan **semua FK antar tabel tenant gabungan** `(tenant_id, <objek>_id)`. Predikat `current_date` ditolak PostgreSQL dan tidak dipakai. PostgreSQL 18 `WITHOUT OVERLAPS` tidak menerima predikat, jadi EXCLUDE parsial tetap dipakai. Trigger `jaga_versi()` dipasang di semua tabel versi. Tabel induk juga menolak `UPDATE` dan `DELETE`.
- `masa_jabatan`:
  - kolom `model` **disalin** dari kursi saat Lantik dan dijaga RPC. Perubahan `model_staffing` unit menutup lalu menyisip ulang **semua** baris aktif kursi itu dalam satu transaksi (F4.2);
  - kesalahan orang atau kursi dikoreksi dengan menutup masa jabatan itu dan melantik ulang dengan `masa_jabatan_id` baru, karena kursi dan orang melekat pada identitas;
  - DDL berikut **lulus 50 pemeriksaan** di PGlite PostgreSQL 17.5 dan 18.3 (30-11-2026): POSISI ganda, campur `KUOTA`/`POSISI`, `dicatat_sampai` palsu, enum salah, FK gabungan dan lintas tenant, PLT/PLH ganda, Copot, koreksi menjadi dua segmen, Lantik tanggal sama, pembatalan, ganti model, `DELETE`/`TRUNCATE`, dan `ENABLE ALWAYS` saat `session_replication_role = replica`. PGlite satu koneksi: konkurensi dan Supabase asli menunggu spike S1 dan S3.

    ```sql
    create type jenis_jabatan  as enum ('DEFINITIF','PLT','PLH');
    create type model_staffing as enum ('POSISI','KUOTA');

    -- Induk identitas: satu baris per masa jabatan, tidak berubah lintas versi
    create table masa_jabatan (
      tenant_id       uuid not null,
      masa_jabatan_id uuid not null default gen_random_uuid(),
      kursi_id        uuid not null,
      orang_id        uuid not null,
      primary key (tenant_id, masa_jabatan_id),
      unique (tenant_id, masa_jabatan_id, kursi_id, orang_id),
      foreign key (tenant_id, kursi_id) references kursi (tenant_id, kursi_id),
      foreign key (tenant_id, orang_id) references orang (tenant_id, orang_id)
    );

    create table masa_jabatan_versi (
      tenant_id       uuid not null,
      versi_id        uuid not null default gen_random_uuid(),
      masa_jabatan_id uuid not null,
      kursi_id        uuid not null,
      orang_id        uuid not null,
      berlaku         daterange not null
                      check (not isempty(berlaku) and not lower_inf(berlaku)),
      jenis           jenis_jabatan  not null,
      model           model_staffing not null,
      dicatat_pada    timestamptz not null,
      dicatat_sampai  timestamptz not null,
      koreksi_id       uuid,          -- aksi yang menyisip versi ini
      koreksi_tutup_id uuid,          -- aksi yang menutup versi ini
      primary key (tenant_id, versi_id),
      check (dicatat_sampai > dicatat_pada),
      foreign key (tenant_id, masa_jabatan_id, kursi_id, orang_id)
        references masa_jabatan (tenant_id, masa_jabatan_id, kursi_id, orang_id),
      -- satu segmen aktif per masa jabatan pada satu tanggal
      constraint satu_versi_per_masa_jabatan
        exclude using gist (tenant_id with =, masa_jabatan_id with =, berlaku with &&)
        where (dicatat_sampai = 'infinity'),
      constraint satu_definitif_per_kursi
        exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&)
        where (jenis = 'DEFINITIF' and model = 'POSISI' and dicatat_sampai = 'infinity'),
      constraint satu_orang_per_kursi_kuota
        exclude using gist (tenant_id with =, kursi_id with =, orang_id with =, berlaku with &&)
        where (model = 'KUOTA' and dicatat_sampai = 'infinity'),
      constraint model_tidak_campur
        exclude using gist (tenant_id with =, kursi_id with =, model with <>, berlaku with &&)
        where (jenis = 'DEFINITIF' and dicatat_sampai = 'infinity'),
      constraint satu_pelaksana_per_kursi
        exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&)
        where (jenis in ('PLT','PLH') and dicatat_sampai = 'infinity')
    );

    -- Satu waktu server per aksi. Nilai di luar jendela transaksi diabaikan.
    create function waktu_aksi() returns timestamptz language plpgsql as $$
    declare v timestamptz := nullif(current_setting('app.waktu_aksi', true), '')::timestamptz;
    begin
      if v is null or v < transaction_timestamp() or v > clock_timestamp() then
        v := clock_timestamp();
      end if;
      return v;
    end $$;

    create function jaga_versi() returns trigger language plpgsql as $$
    begin
      if tg_op = 'INSERT' then
        new.dicatat_pada := waktu_aksi();
        new.dicatat_sampai := 'infinity';
        new.koreksi_tutup_id := null;
        return new;
      elsif tg_op = 'UPDATE' then
        if old.dicatat_sampai <> 'infinity' then
          raise exception 'versi sudah ditutup' using errcode = '23001';
        end if;
        if (to_jsonb(new) - 'dicatat_sampai' - 'koreksi_tutup_id')
           <> (to_jsonb(old) - 'dicatat_sampai' - 'koreksi_tutup_id') then
          raise exception 'isi versi tidak boleh diubah' using errcode = '23001';
        end if;
        new.dicatat_sampai := waktu_aksi();
        return new;
      end if;
      raise exception 'versi tidak boleh dihapus' using errcode = '23001';
    end $$;

    create trigger jaga before insert or update or delete on masa_jabatan_versi
      for each row execute function jaga_versi();
    create trigger jaga_truncate before truncate on masa_jabatan_versi
      for each statement execute function jaga_versi();
    alter table masa_jabatan_versi enable always trigger jaga;
    alter table masa_jabatan_versi enable always trigger jaga_truncate;
    ```

  - RPC aksi menyetel `app.waktu_aksi` sekali di awal aksi dengan `clock_timestamp()` (bukan `now()`), **menutup baris lama dulu, baru menyisip**. Urutan terbalik ditolak. Nilai di luar jendela transaksi diabaikan trigger, jadi klien tidak bisa memalsukan waktu;
  - UI menampilkan "sampai tanggal" sebagai `upper(berlaku) - 1`;
  - kuota kursi `KUOTA` dijaga RPC dengan `SELECT … FOR UPDATE` pada baris kursi dan cek tumpang-tindih berbasis rentang (F4.2).
- `fitur_kursi` (F15). **DDL kanonik:** [ddl_fitur_kursi.sql](../riset/uji/ddl_fitur_kursi.sql). Tabel intinya:

    ```sql
    create table fitur_kursi_versi (
      tenant_id uuid not null, versi_id uuid not null default gen_random_uuid(),
      fitur_kursi_id uuid not null, kursi_id uuid not null, kode_fitur text not null, aksi text not null,
      mode mode_fitur not null default 'EKSKLUSIF', alasan_bersama text,
      cakupan_jenis jenis_cakupan not null,
      cakupan_id    uuid not null,          -- TENANT memakai tenant_id, sehingga tidak pernah NULL
      subcakupan    text not null default '*' check (btrim(subcakupan) <> ''),
      jenis_sub jenis_subcakupan, sub_nilai text,
      entitas_id uuid, unit_id uuid,        -- keempatnya diisi trigger; bukan generated (NULL di BEFORE trigger)
      berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
      dicatat_pada timestamptz not null, dicatat_sampai timestamptz not null,
      koreksi_id uuid, koreksi_tutup_id uuid,
      primary key (tenant_id, versi_id), check (dicatat_sampai > dicatat_pada),
      check (cakupan_jenis <> 'TENANT' or cakupan_id = tenant_id),
      check (entitas_id is not distinct from case when cakupan_jenis = 'ENTITAS' then cakupan_id end),
      check (unit_id    is not distinct from case when cakupan_jenis = 'UNIT'    then cakupan_id end),
      check ((jenis_sub is null) = (sub_nilai is null) and sub_nilai is not distinct from nullif(subcakupan, '*')),
      foreign key (tenant_id, jenis_sub, sub_nilai) references subcakupan_nilai (tenant_id, jenis, nilai),
      check (mode <> 'BERSAMA' or char_length(btrim(coalesce(alasan_bersama, ''))) >= 20),
      foreign key (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi)
        references fitur_kursi (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi),
      foreign key (tenant_id, entitas_id) references perusahaan (tenant_id, entitas_id),
      foreign key (tenant_id, unit_id)    references unit_organisasi (tenant_id, unit_id),
      constraint satu_segmen_per_fitur_kursi
        exclude using gist (tenant_id with =, fitur_kursi_id with =, berlaku with &&)
        where (dicatat_sampai = 'infinity'),
      constraint satu_kursi_eksklusif
        exclude using gist (tenant_id with =, kode_fitur with =, aksi with =, cakupan_jenis with =,
                            cakupan_id with =, subcakupan with =, berlaku with &&)
        where (mode = 'EKSKLUSIF' and dicatat_sampai = 'infinity'),
      constraint satu_cadangan
        exclude using gist (tenant_id with =, kode_fitur with =, aksi with =, cakupan_jenis with =,
                            cakupan_id with =, subcakupan with =, berlaku with &&)
        where (mode = 'CADANGAN' and dicatat_sampai = 'infinity'),
      constraint tidak_ganda_di_kursi
        exclude using gist (tenant_id with =, kursi_id with =, kode_fitur with =, aksi with =,
                            cakupan_jenis with =, cakupan_id with =, subcakupan with =, berlaku with &&)
        where (dicatat_sampai = 'infinity')
    );
    ```

  - **Trigger (semua `ENABLE ALWAYS`):** `jaga_cakupan` (tumpuk, mode, subcakupan, cadangan, entitas, KUOTA, orang sama); `jaga_pohon` di `unit_organisasi_versi` dan `kursi_versi` (satu entitas induk–anak, cakupan bertumpuk, hibah tertinggal); `jaga_pemangku` di `masa_jabatan_versi` (definitif kedua, orang sama di utama dan cadangan); `jaga_katalog` (termasuk `TRUNCATE`); `jaga_toggle`; `jaga_go_live` di `modul_tenant`; `jaga_versi`; `tolak_ubah`. Trigger cakupan, pohon, dan pemangku memegang advisory lock per tenant dan menolak isolasi selain READ COMMITTED (`25001`).
  - **Fungsi untuk `authenticated`:** `kursi_aktif_saya()`, `fitur_khusus_saya(kanal)`, `unit_fitur_saya(...)` (tanpa subcakupan), `unit_sub_saya(...)` (bersubcakupan), `hak_umum_saya(kanal)`, `boleh_setujui(pengajuan_id)`, `objek_saya()`, serta RPC `pilih_kursi_aktif`, `usul_fitur_kursi`, `setujui_fitur_kursi`, `wizard_setujui`, `jalankan_jabatan`, `setujui_jabatan`, dan `copot_darurat`. Semua fungsi lain (misalnya `hibah_pada`, `boleh_objek_internal`, `kekurangan_go_live`) dan semua hak tabel tidak diberikan.
  - **Hasil uji nyata:** [uji_fitur_kursi.mjs](../riset/uji/uji_fitur_kursi.mjs), **318 dari 318 lulus** di PGlite PostgreSQL 17.5 dan 18.3 (30-11-2026), termasuk serangan auditor tiga putaran (A1–A9, T1–T8; R, C, S, E, P; N1–N5, W1–W2). Mutasi DDL yang sengaja merusak satu penjaga (8 pada v0.8, 11 pada v0.9) semuanya tertangkap uji. Uji menemukan bahwa Copot darurat harus memakai tanggal zona kursi, bukan zona tenant.
  - **Tetap tidak dijamin database:** (1) hanya berlaku maju, karena SQL langsung oleh pemilik menerima tanggal mundur; (2) maker-checker, cakupan pengusul/penyetuju, pemeriksaan ulang pengusul, kedaluwarsa usulan, `JABATAN_UBAH_KRITIS`, dan larangan 30 hari hanya di RPC (SQL langsung oleh pemilik bisa melantik); (3) kelengkapan pemindahan hibah saat kursi pindah unit di entitas yang sama; (4) menutup hibah utama bisa meninggalkan cadangan yatim (tidak aktif, dilaporkan harian); (5) isi `pihak` pada objek pengajuan dan nilai katalog bawaan benar secara bisnis; (6) akhiran waktu: hibah dan masa jabatan bisa berakhir sehingga fitur kritis kosong, yang hanya dilaporkan; (7) dimensi kedua subcakupan; (8) pemuatan cakupan diperiksa pada saat usul/setujui, bukan diperiksa ulang bila pohon unit berubah kemudian; (9) syarat tiga orang diperiksa saat modul dinyalakan ke produksi, bukan dicabut otomatis saat orangnya berkurang; (10) semua hal di atas terhadap peran pemilik yang mematikan trigger.
  - **Belum diuji:** konkurensi dua koneksi (PGlite satu koneksi), kinerja pada 50.000 orang, Supabase dan claim JWT asli (`session_saya()`/`aal_saya()` memakai pengganti), serta jalur aplikasi (menu, ekspor, unduhan, linter policy). Masuk spike S1, S2, S4, dan S5.
  - Kolom `generated` tidak dipakai di tabel versi: nilainya NULL di `BEFORE` trigger, sehingga `jaga_versi()` menolak penutupan yang sah.
- Fungsi inti (`security definer`, `search_path` dikunci, di schema `private`; audit S4). Pengecualian: custom access token hook (F6.1a):
  - `tenant_saya()`, `orang_saya()`, `kursi_saya()` (dilarang di policy), `kursi_aktif_saya()`, `jangkauan_saya()`, `fitur_khusus_saya(kanal)`, `unit_fitur_saya(...)`, `fitur_aktif_saya(kanal)`, dan `hari_ini_entitas_saya()` (fungsi himpunan untuk RLS), `kelas_orang()` dan `hari_ini(entitas_id)` (hanya RPC);
  - `fitur_aktif()` (hanya RPC), `aturan_berlaku()`, `cek_kepatuhan()` (internal saja);
  - `lantik()`, `copot()`, `reshuffle()`, `mutasi()`, `promosi()`, `tunjuk_plt()`. Semua RPC aksi jabatan menerima `idempotency_key` (F4.8) dan `dry_run boolean` (F4.1). Dengan `dry_run = true`, hasil dihitung di subtransaksi yang dibatalkan lewat exception pembawa payload (F4.1). Pola ini lulus uji PGlite: payload kembali, outbox kosong, kunci advisory dilepas.
  - `REVOKE EXECUTE … FROM public, anon`. RPC yang terekspos hanya pembungkus tipis di schema `api`, dan masing-masing memanggil pemeriksa otorisasi `boleh(aksi, objek)` secara eksplisit.
- **Enkripsi data spesifik (audit T10):** tidak memakai pgsodium/TCE (deprecated di Supabase).
  - Enkripsi di sisi aplikasi dengan pola envelope: kunci data per tenant dan per **orang × tujuan** (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`; F13.3), dibungkus kunci induk di KMS. Nominal gaji dan rekening terenkripsi (F5.2).
  - Pencarian dan cek duplikat (misalnya NIK KTP saat impor) memakai **blind index HMAC** per tenant. Kunci HMAC berada **di KMS** (`GenerateMac`), bukan di env aplikasi, dengan batas laju dan pencatatan. Entropi NIK rendah, jadi blind index hanya seaman kuncinya.
  - KEK per tenant di KMS. Kunci per orang bukan kunci KMS dan disimpan di luar cadangan (F13.3). Supabase Vault boleh untuk rahasia aplikasi, tetapi bukan untuk KEK tenant.
  - Masking NIK memakai **2 digit akhir** yang disimpan terpisah (`**************04`), tanpa prefiks (F8.4), sehingga tampilan tersamar tidak perlu mendekripsi.
  - Data dibaca hanya lewat RPC yang mencatat akses baca.
- **Pemetaan kelas retensi** (F13.5). `AUDIT` tidak pernah lebih pendek dari kelas objek yang diaudit:

  | Data fase 0 | Kelas |
  |---|---|
  | `hubungan_kerja`, `masa_jabatan`, Berita Acara, `kepesertaan_bpjs`, `pengecualian_kepatuhan`, `mode_penegakan_aturan`, `pengajuan`, `langkah_persetujuan`, `delegasi` | `PAYROLL_DAN_BUKTI_HAK` |
  | `orang_sensitif`: NIK, NPWP, status PTKP, rekening yang mendukung dokumen pajak/pembayaran | Mengikuti dokumen yang didukung (`BERKAS_INSTANSI` atau `PAYROLL_DAN_BUKTI_HAK`) |
  | `orang_sensitif` lain, kontak, foto profil, data anak/tanggungan | `DATA_KARYAWAN_KELUAR` |
  | `log_audit`, `log_akses_baca`, `segel_audit`, `sesi_support`, `sesi_proxy` | `AUDIT` |
  | `akun`, `akun_identitas`, `sesi_tenant`, `pin_kiosk`, `perangkat_kiosk` | `DATA_KARYAWAN_KELUAR`; jejak loginnya `AUDIT` |
  | `ropa`, `register_dpia`, `register_insiden`, `register_transfer`, `permintaan_subjek_data`, `daftar_penghapusan` | `AUDIT` |
  | `fitur_kursi`, `paket_fitur_jabatan`, `penugasan_peran` | `AUDIT` |
  | `dokumen`, `tanda_tangan_dokumen`, `penomor_surat` | Mengikuti isi: bukti hak dan perjanjian `PAYROLL_DAN_BUKTI_HAK`; keluaran instansi `BERKAS_INSTANSI`; lainnya `DATA_KARYAWAN_KELUAR` |
  | `notifikasi`, `outbox_notifikasi`, `preferensi_notifikasi`, `susunan_beranda` | `NOTIFIKASI` |
  | `langganan`, `tagihan` | `TAGIHAN_LANGGANAN` |
  | Struktur, katalog, rule set, template, peran, toggle, `daftar_subprosesor`, `kontak_ppdp` | Bukan data subjek; versi disimpan selama dirujuk |

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| N1 | Isolasi tenant | 0 kebocoran. Uji otomatis lintas tenant untuk **setiap** tabel, view, dan RPC, serta cache Next.js, Storage, signed URL, dan Realtime, dijalankan di CI. CI juga gagal bila ada hak `TRUNCATE` bagi peran aplikasi atau view tanpa `security_invoker`. **Cache publik untuk data tenant dilarang** (`use cache` publik dan `unstable_cache`) |
| N2 | Kinerja | Bagan organisasi 5.000 kursi tetap interaktif (virtualisasi). Daftar 50.000 orang: halaman pertama tampil <1 detik (p95) |
| N3 | Aksesibilitas | WCAG 2.2 AA. axe-core tanpa pelanggaran serius di semua halaman. Bisa dipakai penuh dengan keyboard. Skrip kontras token di CI |
| N4 | Gerak | `prefers-reduced-motion` dihormati. Animasi hanya `transform`/`opacity`. 60 fps di Android kelas bawah untuk transisi utama |
| N5 | Keamanan | MFA kelas A yang ditegakkan policy `restrictive` (F6.2), pemulihan MFA dua orang. Kata sandi di-hash (Supabase Auth). PIN kiosk di-hash. Rate limit login dengan penerusan IP. Sesi admin ditutup setelah 30 menit tanpa aktivitas, dibangun sendiri per `session_id` (F6.4) |
| N6 | Privasi (UU PDP, PP 33/2026) | Data spesifik terenkripsi, dimasking, akses baca diaudit. Register F13.6 tersedia sebelum data produksi masuk. DPIA disetujui sebelum rilis tiap fitur berisiko (payroll, absen wajah, 360°, talenta) |
| N7 | Audit | Append-only dengan segel batch per tenant dan akar segel di WORM (F9.3). Retensi minimum ditetapkan platform di `retensi_kelas_data`: kelas `AUDIT` 10 tahun (`KEBIJAKAN_PLATFORM`, ⚠️ perlu konfirmasi hukum) dan `PAYROLL_DAN_BUKTI_HAK` minimum 10 tahun, keduanya `HANYA_NAIK`. Tenant hanya boleh memperpanjang (F13.5) |
| N11 | Uji beban | CI menjalankan uji beban dengan data sintetis 50.000 orang dan 5.000 kursi di PostgreSQL native untuk memverifikasi N2. Angka PGlite di riset 08 hanya perbandingan dan tidak dipakai sebagai bukti N2 |
| N8 | Bahasa | Antarmuka Bahasa Indonesia. Struktur i18n disiapkan untuk Inggris |
| N9 | Mobile | Responsif dari 320 px. Layar inti bisa dipakai di HP. Kanal `MOBILE` (F7.1) berarti **web di HP (PWA)**; tidak ada aplikasi native (keputusan pemilik 30 November 2026) |
| N10 | Keteruraian | Pesan galat dalam bahasa manusia dengan langkah perbaikan, tanpa kode teknis mentah |
| N12 | Lokasi data | Supabase tidak punya region Indonesia (terdekat Singapura). Region basis data dan fungsi disematkan eksplisit. Dokumen pajak/pembukuan disalin berkala ke penyimpanan WORM **di Indonesia** (region penyedia `PERLU_CEK`). **Diputuskan pemilik (30 November 2026):** Supabase region Singapura (`ap-southeast-1`) + salinan dokumen pajak dan pembukuan di WORM Indonesia. Basis data harus tetap bisa dipindah ke PostgreSQL biasa: fitur khusus Supabase (Auth, Storage, Realtime) dipakai lewat lapisan adaptor, migrasi berupa SQL standar, dan ekspor-impor penuh ke PostgreSQL non-Supabase diuji sebelum go-live. **Go-live produksi tertutup** sampai ada opini hukum (KUP Pasal 28 ayat (11), PP 33/2026). Latensi dari Indonesia diukur dan targetnya ditetapkan setelah region dipilih |
| N13 | Versi minimum | PostgreSQL 17.11 dan Next.js 16.4.5 (riset 08), dicek ulang saat kode dimulai. Versi dikunci di berkas lock |
| N14 | Tambalan keamanan | Rilis keamanan framework dan basis data dipasang ≤7 hari |

---

## 6. Kriteria penerimaan (acceptance criteria)

1. Pengguna tenant A **tidak bisa** membaca atau menulis satu baris pun milik tenant B. Ini diuji di semua tabel lewat API dan RPC.
2. Menempatkan orang tanpa akun ke kursi `wajib_akun` **gagal** dengan pesan yang jelas lewat `lantik()`, `reshuffle()`, `mutasi()`, `promosi()`, `tunjuk_plt()`, dan impor. Memindah kursi berpemangku tanpa akun ke unit `wajib_akun`, atau menyalakan `wajib_akun`, ditolak atau meminta masa tenggang berjejak. Setelah akun dibuat, aksi yang sama berhasil.
3. Dua pemangku definitif pada kursi `POSISI` di rentang waktu yang bertumpuk **ditolak database**, bahkan bila RPC dilewati. Tiga jalan pintas berikut juga gagal: (a) baris `KUOTA` di kursi yang dipangku `POSISI`; (b) `dicatat_sampai` diisi klien dengan tanggal masa depan; (c) `jenis` atau `model` di luar enum, termasuk huruf kecil.
4. Sejak tanggal efektif reshuffle (menurut zona waktu entitas), pemangku baru melihat data kursi tersebut dan pemangku lama kehilangan aksesnya, tanpa perlu login ulang. Berita Acara terbit untuk kedua pihak dan memuat tanggal berlaku serta tanggal dibuat.
5. Atasan langsung karyawan berubah otomatis saat kursi atasannya dipindah induk, dan perubahan itu berlaku sesuai tanggal efektif.
6. Fitur bertanda `WAJIB` tidak muncul untuk karyawan kelas C di kiosk. Fitur itu muncul di kanal PROXY hanya bila toggle aktif. Server menolak panggilan langsung ke fitur yang tidak aktif.
7. Mematikan fitur di Tingkat 2 untuk sebuah unit juga mematikannya di semua unit anak. Unit anak tidak bisa menyalakan fitur yang dimatikan induknya.
8. Daftar dan profil menampilkan NIK KTP hanya sebagai `**************04` (2 digit akhir). Prefiks tidak tersimpan di kolom masker mana pun. Membuka NIK KTP yang dimasking menambah satu baris `log_akses_baca`. Cek duplikat NIK saat impor tercatat dan dibatasi lajunya.
9. Klik kanan di tombol, tab, baris orang, kursi, area kosong, dan input menampilkan menu aplikasi yang sesuai. Menu di input, tautan, dan teks terseleksi memuat Salin/Tempel. Menu browser tidak muncul, kecuali dengan Shift + klik kanan. Shift+F10 dan long-press (termasuk di iPhone nyata) membuka menu yang sama.
10. Dengan `prefers-reduced-motion: reduce`, transisi halaman tidak memakai animasi bergerak.
11. Impor 10.000 karyawan dengan 3 baris salah: tidak ada data yang masuk, dan laporan galat menunjuk tepat 3 baris tersebut.
12. `aturan_berlaku('BPJS_JP_BATAS', '2026-04-01')` mengembalikan Rp11.086.300, berstatus `PERLU_CEK` dengan `tingkat_bukti` `SEKUNDER_KONSISTEN`, dan UI admin menampilkan badge peringatan. Untuk tanggal `2026-02-15` hasilnya Rp10.547.400.
13. axe-core tanpa pelanggaran serius, dan skrip kontras token lulus.
14. Aturan "masa percobaan pada PKWT" dengan mode `PERINGATAN`: aksi tanpa alasan ditolak; aksi dengan kategori + alasan berhasil, menambah satu baris `pengecualian_kepatuhan`, dan muncul di Pusat Kepatuhan. Dengan mode `BLOKIR`, aksi ditolak walau beralasan. Menyetel `BLOKIR` pada aturan `PERLU_CEK` ditolak (uji mode `BLOKIR` memakai aturan uji berstatus `TERVERIFIKASI`). Menyetel aturan `wajib_hukum` ke `INFO` atau `NONAKTIF` ditolak.
15. Mematikan modul hitung `BPJS_TK` untuk satu entitas memunculkan status "iuran dikelola di luar aplikasi" di Pusat Kepatuhan entitas itu, sedangkan entitas lain tidak terpengaruh, dan pencatatan kepesertaan per karyawan tetap wajib. Bruto PPh 21 karyawan di entitas itu **tetap memuat iuran pemberi kerja** (JKK, JKM, BPJS Kesehatan), dihitung atau dari nilai impor, dan run tanpa keduanya tidak bisa `DISETUJUI`. `DIKELOLA_LAIN` tanpa pihak pengelola, nomor, atau bukti ditolak (field wajib), dan yang lengkap tetap tercatat sebagai pengecualian. `TIDAK_IKUT` JKK tanpa kode alasan ditolak. Dengan `LAINNYA` + kategori + teks, aksi berhasil, tercatat di `pengecualian_kepatuhan`, dan status itu terlihat oleh karyawan di kiosk.
16. Label jenis buatan tenant yang tidak dipetakan ke jenis dasar ditolak. Menyimpan `MASA_PERCOBAAN` pada `PKWT_WAKTU`, TKA dengan `PKWTT`, atau TKA di kursi `fungsi_sdm` yang berada di luar unit HRD, memunculkan peringatan yang wajib dijawab dengan alasan. Mengangkat PKWT menjadi PKWTT membuat versi `hubungan_kerja` baru, dan versi lama tetap utuh.
17. Audit, dipecah menjadi empat uji:
    - (a) `authenticated` dan `service_role` ditolak saat `UPDATE`, `DELETE`, atau `TRUNCATE` tabel audit, sedangkan `INSERT` lewat jalur resmi berhasil.
    - (b) Di Supabase hosted, perubahan satu baris audit tersegel oleh peran `postgres` membuat verifikasi segel gagal dan memicu alarm.
    - (c) Di stack lokal, perubahan yang sama oleh `supabase_admin` juga terdeteksi.
    - (d) `DROP` tabel audit, penghapusan ekor rantai segel, atau rantai yang dihitung ulang terdeteksi dengan membandingkan akar di WORM.
18. Log audit untuk perubahan NIK KTP tidak memuat NIK dalam bentuk plaintext.
19. Lantik bertanggal berlaku 30 hari ke belakang memicu aturan `BACKDATE` (wajib beralasan), dan Berita Acara-nya mencetak tanggal berlaku dan tanggal dibuat. Toggle fitur atau mode penegakan dengan tanggal berlaku mundur ditolak.
20. Dua permintaan Lantik bersamaan ke kursi `KUOTA` yang tersisa satu slot: tepat satu berhasil. Permintaan dengan `idempotency_key` yang sama dua kali menghasilkan satu masa jabatan.
21. Perubahan mode penegakan tanpa persetujuan orang kedua tidak berlaku. Setelah disetujui, perubahan tampil di Pusat Kepatuhan dan notifikasi terkirim ke kontak kepatuhan.
22. Atasan tidak bisa membuka data `orang_sensitif` bawahannya tanpa peran eksplisit. Pengaju proxy tidak bisa menyetujui pengajuannya sendiri. Mengirim `atas_nama` palsu lewat API ditolak.
23. Salah PIN kiosk berulang dari banyak perangkat untuk satu orang memicu backoff, dan tidak mengunci karyawan lain.
24. Uji beban N11 lulus: daftar 50.000 orang tampil halaman pertama <1 detik (p95) dengan RLS aktif.
25. Memilih template "PKWT Pabrik 6 bulan" pada karyawan baru mengisi semua field bagian Umum – Status Pekerja tanpa mengubah data diri. Mengedit durasi menjadi 3 bulan berhasil dan field ditandai manual. Mengubah template ke versi baru tidak mengubah karyawan itu. "Terapkan ulang template" menampilkan pratinjau, melewati field manual, dan membuat versi `hubungan_kerja` baru. Mengedit hak cuti tahunan di bawah minimum hukum memunculkan peringatan wajib beralasan dan tercatat di `pengecualian_kepatuhan`.
26. Mesin persetujuan (F14): pengajuan dengan kursi penyetuju kosong naik ke PLT/PLH; tanpa PLT/PLH naik ke kursi atasan berikutnya; tanpa pemangku sampai puncak jatuh ke HRD unit. Reshuffle kursi penyetuju pada tanggal X memindahkan pengajuan yang belum diputus ke pemangku baru sejak tanggal X, sedangkan persetujuan yang sudah diberikan tetap mencatat orang dan kursi lama. Langkah yang lewat SLA diingatkan lalu dinaikkan, tanpa persetujuan otomatis. Pengaju tidak bisa menyetujui pengajuannya sendiri, pengisi proxy tidak bisa menyetujui pengajuan yang ia isi, dan delegasi ke diri sendiri atau ke pengaju ditolak. Pengajuan kelas UANG (F14.10) tanpa penyetuju yang memenuhi syarat **tertahan**, tidak jatuh ke HRD unit, dan tampil di Pusat Kepatuhan.
27. Registri `hak_bawaan_atasan`: tanpa entri registri, atasan hanya melihat data `DASAR` bawahannya, dan panggilan server untuk data `TERBATAS` ditolak. Setelah fitur didaftarkan di registri dengan tingkat `TERBATAS`, atasan bisa membuka data itu hanya untuk fitur tersebut. Mendaftarkan data `SPESIFIK`, nominal gaji, rekening, atau `upah_jabatan_acuan` ke registri ditolak.
28. `dry_run`: memanggil `lantik()`, `copot()`, `reshuffle()`, `mutasi()`, `promosi()`, atau `tunjuk_plt()` dengan `dry_run = true` mengembalikan hasil validasi dan dampaknya (termasuk peringatan `cek_kepatuhan` dan pengajuan yang akan berpindah), tetapi tidak menambah masa jabatan, Berita Acara, baris audit bisnis, baris outbox/notifikasi, atau `idempotency_key` terpakai. Sesudah panggilan, `pg_locks` transaksi itu tidak memuat kunci baris atau advisory yang diambil simulasi. Panggilan yang sama dengan `dry_run = false` menghasilkan perubahan sesuai pratinjau.
29. **Koreksi dan Copot bitemporal:** Copot memendekkan masa jabatan dan koreksi tanggal Lantik berhasil dengan menutup versi lama (`dicatat_sampai` terisi) lalu menyisip versi baru; `koreksi_tutup_id` versi lama sama dengan `koreksi_id` versi baru, `dicatat_sampai` lama sama persis dengan `dicatat_pada` baru, dan `masa_jabatan_id` tidak berubah. Versi lama tetap terbaca, dan isi bisnisnya tidak berubah. Pertanyaan "seperti diketahui pada waktu Y" sebelum koreksi mengembalikan versi lama. `UPDATE` kolom bisnis, atau mengisi `dicatat_sampai` untuk kedua kali, ditolak trigger. Uji dijalankan di semua tabel effective-dated.
30. **Rentang kosong:** menyimpan `berlaku` kosong (`[X,X)`) atau tanpa batas bawah ditolak database. Lantik dan Copot pada tanggal sama tercatat sebagai pembatalan. Copot tanggal X dan Lantik pengganti tanggal X tidak bentrok.
31. Melantik orang yang sama dua kali ke kursi `KUOTA` yang sama pada rentang bertumpuk ditolak database.
32. **Isolasi lapis lain:** tenant B tidak memperoleh data tenant A lewat cache Next.js, Storage, signed URL, Realtime, maupun view. CI gagal bila ada tabel tenant yang terekspos di Data API, hak `TRUNCATE` bagi peran aplikasi, view tanpa `security_invoker`, atau `current_date` di SQL bisnis.
33. **Jangkauan:** tidak ada policy yang memanggil fungsi dengan argumen dari baris (diperiksa CI). Perpindahan induk yang membentuk siklus pada sebagian rentang tanggal ditolak, juga saat dua perpindahan berjalan bersamaan.
34. **Identitas:** dua perangkat pengguna yang sama bisa aktif di dua tenant berbeda tanpa saling menimpa. Menonaktifkan akun memutus akses pada permintaan berikutnya walau token belum kedaluwarsa. Satu akun dengan identitas kata sandi dan SAML memberi hak yang sama. Login NIK tanpa email berhasil, dan reset email oleh pengguna ditolak.
35. **Sesi dan MFA:** sesi admin yang menganggur 30 menit ditolak server dan RLS. Akun kelas A dengan `aal1` ditolak di RLS dan RPC. Pemulihan MFA oleh satu orang saja ditolak. Salah login berulang mengunci akun, dan jalur login lain tidak bisa melewati penguncian.
36. **Zona waktu:** pada 30-11-2026 pukul 16.30 UTC, entitas Jakarta memakai tanggal 30-11-2026 dan entitas Jayapura memakai 01-12-2026 dalam satu query yang sama.
37. **Jenis hubungan kerja:** peringatan wajib beralasan muncul untuk: PKWT (semua jenis, termasuk proyek) melewati 2+1+1; PKWT tanpa perjanjian tertulis berbahasa Indonesia; PKWT tanpa dasar pekerjaan; pencatatan lewat 3 hari kerja (pesannya tidak menyebut PKWTT); `MAGANG` lebih dari 6 bulan atau tanpa nomor persetujuan penyelenggara; `PKL` di bawah 14 tahun; `ALIH_DAYA` di luar 4 jenis tanpa bukti jalur Ps 96–97. Dua vendor berurutan untuk objek pekerjaan sama dihitung kumulatif. `PKL` usia 16 tahun selama 7 jam/hari **tidak** memicu aturan 3 jam. Data PKWT lama hasil migrasi masuk daftar tinjauan hukum tanpa status pelanggaran.
38. **Berhenti:** `PHK` tanpa `alasan_phk` ditolak. `EFISIENSI` untuk tanggal sejak 28-10-2026 memunculkan peringatan "tidak ada di UU 27/2026". `MANGKIR` tanpa 2 panggilan tertulis memunculkan peringatan dan menampilkan hak UPH + uang pisah. Status `SKORSING` dan `DIRUMAHKAN` tidak mengosongkan upah.
39. **BPJS:** karyawan `MAGANG` baru otomatis `IKUT` JKK dan JKM, dan `TIDAK_IKUT` JKM tercatat sebagai pengecualian. TKA baru mendapat JP dan JKP `TIDAK_IKUT` berkode `WNA_TIDAK_BISA_JP_JKP`. Kode itu untuk WNI, dan `LEWAT_BATAS_DAFTAR_JP` untuk peserta yang usianya masih lebih dari 1 bulan di bawah usia pensiun, memunculkan `PERINGATAN` wajib beralasan dan tercatat sebagai pengecualian (tidak ditolak, karena `PERLU_CEK`). Penundaan manfaat JP lebih dari 3 tahun ditandai.
40. **Register PDP:** permintaan akses subjek menampilkan tenggat 72 jam kalender dan pengingatnya. Insiden baru memulai hitungan 3×24 jam. Fitur yang wajib DPIA tidak bisa diaktifkan di produksi tanpa entri DPIA yang disetujui. Data anak dengan persetujuan wali yang belum terverifikasi boleh tersimpan dengan `PERINGATAN` beralasan (status `MENUNGGU_WALI`), tetapi persetujuan itu **tidak dianggap sah** sebagai dasar pemrosesan.
41. **Penghapusan dan restore:** setelah kunci per orang dihapus lalu basis data dipulihkan dari cadangan, kolom terenkripsi orang itu tetap tidak terbaca dan daftar penghapusan diputar ulang. Segel audit tetap sah. Restore satu tenant mencatat peristiwa `RESTORE`, menyambung rantai segel, dan memulihkan objek Storage.
42. **Retensi:** tenant tidak bisa memendekkan `PAYROLL_DAN_BUKTI_HAK`, `BERKAS_INSTANSI`, atau `AUDIT`, dan tidak bisa memperpanjang `PELAMAR`, `FOTO_ABSEN`, `BIOMETRIK`, atau `PESAN_KANAL`. Data `PAYROLL_DAN_BUKTI_HAK` berumur 11 tahun tidak terhapus otomatis. Offboarding tenant ditolak selama salinan dokumen pajak belum ada di WORM Indonesia.
43. **Bukti aturan:** menaikkan aturan `BERTENTANGAN` ke `TERVERIFIKASI` ditolak. Aturan `PRIMER` yang belum dicocokkan tetap `PERLU_CEK`.
44. Karyawati kawin tanpa surat kecamatan tersimpan `TK/0`. Mengubahnya tanpa bukti terverifikasi tersimpan dengan `PERINGATAN` wajib beralasan dan tercatat sebagai pengecualian, tetapi perubahan itu **tidak dianggap sah** sebagai dasar PTKP: nilai turunan tetap `TK/0` sampai surat diverifikasi. Perubahan di tengah tahun berlaku awal tahun berikutnya.
45. **Kunci per tujuan:** memusnahkan kunci `BIOMETRIK` seseorang membuat templatnya tidak terbaca, sedangkan audit, kinerja, gaji, dan NIK orang itu tetap terbaca dan segel tetap sah. Memusnahkan kunci `GAJI` orang dengan dokumen pajak berumur 3 tahun tanpa salinan lain ditolak.
46. **Identitas stabil:** FK dari tabel lain ke `masa_jabatan_id` tetap sah setelah koreksi, Copot, dan ganti model. FK dengan `tenant_id` berbeda ditolak. Versi dengan kursi atau orang berbeda dari induknya ditolak. Pola yang sama lulus di semua objek effective-dated.
47. **PLT/PLH:** penunjukan PLT kedua, atau PLH yang bertumpuk dengan PLT, di kursi yang sama ditolak database; yang berurutan diterima.
48. **Ganti model:** mengganti `KUOTA` ke `POSISI` dengan dua pemangku aktif pada rentang sama ditolak; setelah satu Copot, penggantian berhasil dalam satu transaksi. Mengganti sebagian baris saja ditolak.
49. **Atribut predikat:** mengubah skala usaha dari menengah ke mikro tanpa penyetuju kedua, tanpa bukti, atau bertanggal mundur ditolak (`KEBIJAKAN_PLATFORM`). Setelah disetujui, Pusat Kepatuhan menampilkan aturan yang menjadi nonaktif dan kontak kepatuhan diberi tahu. Pelanggaran lama tetap tercatat.
50. **Nominal:** skema `hubungan_kerja` tidak memuat kolom nominal. Menerapkan template hanya membuat usulan komponen. Membaca nominal gaji, rekening, atau `upah_jabatan_acuan` menambah satu baris `log_akses_baca`.
51. **Gerbang DPIA:** mengaktifkan payroll atau fitur berisiko tinggi lain di produksi tanpa entri `register_dpia` yang disetujui ditolak. Mencabut DPIA menutup fiturnya. Modul `EWA` tidak bisa diaktifkan.
52. **Fungsi RLS:** CI gagal bila policy memanggil `fitur_aktif(...)` atau `hari_ini(...)`. `fitur_aktif_saya(kanal)` dan `fitur_aktif()` memberi jawaban sama untuk seluruh matriks uji.
53. **Segel setelah restore:** setelah restore, `epoch_kluster` naik, baris hasil restore disegel di rantai `RESTORE`, dan baris baru tidak pernah dianggap selesai memakai `xid8` epoch lama. Baris yang tidak tersegel lebih dari `SEGEL_AUDIT_MAKS_DETIK` memicu alarm.
54. **Registri dan penolakan:** CI gagal bila ada kode aturan di kode, rumus, atau PRD yang tidak ada di F10.11. Aturan `PERLU_CEK` yang menolak keras gagal uji, kecuali termasuk (a)–(c) F10.5.
55. **(a) Reshuffle:** setelah Reshuffle, pengganti langsung punya fitur khusus kursi dan pemangku lama langsung kehilangan, lewat UI, RPC langsung, dan RLS, tanpa login ulang. Sandi dan MFA pemangku lama tidak berpindah. Berita Acara memuat daftar fitur.
56. **(b) Eksklusif:** kursi kedua tidak bisa memegang fitur `EKSKLUSIF` yang sama pada cakupan sama atau bertumpuk (entitas–unit, unit induk–anak, akibat pindah induk unit, atau mulai tanggal depan), juga lewat SQL langsung (`23P01`). Campur `BERSAMA`/`EKSKLUSIF` pada cakupan bertumpuk ditolak. Job harian tetap menemukan sisa yang lolos.
57. **(c) Bukan pemangku:** Admin HRD, peran kustom, dan Super Admin yang tidak memangku kursi ditolak memakai fitur khusus lewat UI, RPC, RLS, pencarian, dan ekspor.
58. **(d) Rangkap:** orang rangkap hanya memperoleh hak kursi aktif, dan tidak bisa menyetujui buatannya sendiri lewat kursi lain.
59. **(e) Hak hukum:** fitur `UMUM_KARYAWAN` bertanda `hak_hukum` tidak bisa dijadikan khusus, eksklusif, atau dimatikan; database menolak baris `fitur_kursi`-nya.
60. **(f) Kursi kosong:** tanpa pemegang efektif, fitur hanya aktif bagi `CADANGAN`-nya; tanpa cadangan tidak aktif bagi siapa pun. Fitur `kritis` memunculkan `FITUR_KURSI_KOSONG` dan usulan PLT. Menutup atau memindah kursi tanpa memindahkan atau mengakhiri hibahnya ditolak.
61. **(g) PLT** yang efektif mendapat semua fitur kursi kecuali `tidak_untuk_plt`, menangguhkan pemangku definitif, dan kehilangan saat masa tugas berakhir. PLH hanya aktif saat definitif tidak efektif.
62. **(h) Kursi aktif palsu:** menulis `kursi_aktif_id` dari klien ditolak, dan nilai kursi yang tidak dipangku menghasilkan himpunan fitur kosong.
63. **(i) Kursi sendiri:** mengusulkan atau menyetujui `FITUR_KURSI_UBAH` untuk kursi yang dipangku sendiri, atau bertanggal mundur, ditolak.
64. **(j) Tingkat 1/2 Off** mematikan fitur kursi di semua kanal. Tingkat 4 tidak membuka data yang ditutup masking atau DPIA.
65. **Paket jabatan:** kursi baru menghasilkan usulan dari paket, tanpa hibah aktif sebelum disetujui; yang bentrok dilewati dan dilaporkan. Mengubah paket tanpa `PAKET_FITUR_UBAH` ditolak dan tidak mengubah kursi lama; "Terapkan ulang" menampilkan pratinjau. Penugasan peran langsung ke orang tanpa tanggal selesai atau lebih dari `PERAN_LANGSUNG_MAKS_HARI` ditolak.
66. **Pengecualian keselamatan:** fitur eksklusif tidak menghalangi Auditor/Direksi membuka Pusat Kepatuhan, karyawan membuka data sendiri, atau penonaktifan darurat F6.5.
67. **Dokumen:** 100 penerbitan bersamaan di satu entitas menghasilkan nomor berurutan tanpa lompat dan ganda. Dokumen `TERBIT` tidak bisa diubah. Variabel nominal kosong bagi penyusun tanpa hak. Perjanjian tanpa versi Indonesia memunculkan `DOKUMEN_BAHASA_INDONESIA`.
68. **Notifikasi:** setelah pemangku berganti, peristiwa kursi terkirim ke pemangku baru. Kirim ulang outbox tidak menggandakan. Mematikan jenis wajib ditolak. Email tidak memuat nominal atau data `SPESIFIK`.
69. **Beranda:** mengganti kursi aktif mengganti susunan dan data widget. Sel agregat di bawah `AMBANG_ANONIMITAS_K` tersamar. Widget gagal tidak menahan halaman.
70. **Langganan:** tenant menunggak di tahap terakhir tetap bisa membaca dan mengekspor, karyawan tetap membuka slip dan absen tetap tercatat, dan run payroll berjalan bisa diselesaikan dalam masa tenggang. Kuota terlampaui hanya memberi peringatan. Super Admin tidak bisa membuka data karyawan.
71. **Langkah berfitur:** orang tanpa `fitur_wajib` tidak bisa menyetujui walau ditunjuk lewat delegasi, eskalasi, kursi kosong, atau lompat kursi; pengajuan tertahan dengan peringatan. CI gagal bila syarat dua orang di F14.10 tidak berpasangan dengan `min_kursi_efektif` ≥2.
72. **Cadangan:** utama cuti, skorsing, nonaktif, tanpa MFA, atau digantikan PLT untuk fitur `tidak_untuk_plt` menyalakan cadangan pada statement berikutnya; utama efektif lagi mematikannya. Tidak ada saat keduanya aktif. Aktivasi tercatat dan kontak kepatuhan diberi tahu. `TERKUNCI` tidak menyalakan cadangan dan tidak memutus sesi sah.
73. **Konflik diri:** utama yang menjadi penerima objek ditolak, cadangan boleh untuk objek itu saja, dan bila keduanya berkonflik objek tertahan.
74. **Go-live:** modul dengan fitur kritis tanpa pemegang, tanpa cadangan, atau kurang dari `min_kursi_efektif` orang dan kursi ditolak.
75. **Wizard:** dua undangan ke orang yang sama ditolak; undangan hari ke-15 ditolak; modul uang mati sampai tiga orang efektif; pemulihan oleh satu orang ditolak, dan Super Admin tidak bisa memasukkan data.
76. **Subcakupan:** jenjang 1 dan 2 bisa dipegang dua kursi; `'*'` bentrok dengan keduanya; subcakupan pada fitur tanpa jenis ditolak.
77. **KUOTA:** hibah `EKSKLUSIF` ke kursi KUOTA lebih dari satu, mengubah kursi berfitur menjadi KUOTA, dan melantik definitif kedua di kursi berfitur `EKSKLUSIF` ditolak database.
78. **Zona cakupan:** memindah hibah `TENANT` pada tanggal X antara kursi di zona UTC−12 dan UTC+14 selalu menghasilkan tepat satu pemegang.
79. **Pohon unit:** memindah unit sehingga cakupan bertumpuk, sekarang atau mulai 2030, ditolak; memindah unit/kursi ke entitas lain dengan hibah tertinggal ditolak; `REPEATABLE READ` dan `SERIALIZABLE` ditolak.
80. **Tingkat 2 per unit cakupan:** mematikan fitur di satu unit hanya menutup unit itu dan anaknya, dan mematikannya di unit kursi tidak menutup cakupan lain.
81. **Katalog:** mencabut `hak_hukum`, mengganti golongan, menghapus baris, menambah kanal `PROXY`/`KIOSK` ke fitur khusus, fitur `UANG` tanpa MFA, dan toggle Off untuk hak hukum ditolak database. Modul Off tidak menutup data lama milik karyawan.
82. **Sesi support, audit, ekspor:** sesi support tidak mendapat baris apa pun dari data fitur khusus; penampil audit menolak nilai objek tanpa hak asal; tautan ekspor yang dibuat pemangku lama ditolak saat diunduh sesudah Copot.
83. **Penangguhan:** setiap butir daftar putih tahap 3 diuji berjalan, dan fitur lain ditolak. `TENANT_TANGGUHKAN` oleh satu operator ditolak. Ekspor offboarding berjalan walau semua kursi kosong.
84. **Pengaduan anonim:** baris audit, log aplikasi, dan ekspor tidak memuat IP, perangkat, sesi, atau `orang_id`; jeda pemeriksaan buta tidak membedakan pelapor dari bukan pelapor di layar pemutus, `pengecualian_kepatuhan`, atau waktu proses.
85. **(B1) Pengusul dan penyetuju:** hibah untuk kursi pengusul diusulkan cadangan pengusul, dan untuk kursi penyetuju disetujui cadangan penyetuju; cadangan pasif untuk kursi lain. Wizard menulis hibah awal hanya setelah dua orang berbeda ber-MFA menyetujui silang, sekali, sebelum kedaluwarsa. Pada tenant dua orang, perubahan fitur kursi sendiri tertahan.
86. **(B2) Entitas unit:** unit anak beda entitas dari induk ditolak dari kedua arah, juga bila mulai pada tanggal depan. Cakupan tidak menembus batas entitas.
87. **(B3) Pemegang:** go-live ditolak bila kursi utama atau cadangan kosong, tidak efektif, atau dipangku orang yang sama. Lantik, PLT, atau jadwal orang yang sama di utama dan cadangan ditolak database.
88. **(B4) Subcakupan:** nilai tak terdaftar, berspasi, atau `'*'` sebagai nilai objek ditolak. Objek tanpa subcakupan ditolak. `unit_fitur_saya` kosong untuk fitur bersubcakupan dan `unit_sub_saya` hanya memuat nilai yang dipegang.
89. **(B5) Konflik per objek:** cadangan dua unit hanya aktif untuk objek unit yang utamanya berkonflik. Cadangan fitur `BERSAMA` menyala bila pemegang efektif tanpa konflik kurang dari `min_kursi_efektif`.
90. **(B6) MFA dan cakupan:** menyetujui dengan `aal1` ditolak. Pengusul atau penyetuju lingkup entitas E ditolak untuk kursi atau cakupan entitas lain, `TENANT`, atau unit yang pindah entitas kelak.
91. **(B7) PLT:** PLT di kursi cadangan tidak mendapat fitur `tidak_untuk_plt`; penanda itu tidak bisa disetel per hibah.
92. **(B8) Katalog:** menurunkan kelas, MFA, `kritis`, `tidak_untuk_plt`, mengubah `min_kursi_efektif` atau jenis subcakupan selama ada hibah, dan `TRUNCATE` katalog ditolak.
93. **(B9) Konflik dari server:** memanggil fungsi berargumen konflik, menulis objek pengajuan, subcakupan, atau wizard dari `authenticated` ditolak.
94. **(B10) Hak umum:** `hak_umum_saya` tetap memuat hak hukum saat modul Off, tenant ditangguhkan, dan tanpa kursi aktif; fitur umum biasa mengikuti modul. Menjadikan fitur `hak_hukum` ditolak selama ada toggle Off.
95. **(K1) Tiga orang:** modul uang dengan dua orang lengkap bercadangan ditolak go-live; dengan tiga orang tetapi satu tidak efektif ditolak; dengan tiga orang efektif diterima. Modul non-uang dengan dua orang diterima.
96. **(T1) Hak hukum:** mengurangi kanal, memperketat `syarat_akun`, atau memindah modul fitur `hak_hukum` ditolak; menambah kanal diterima.
97. **(T2) Pengusul:** usulan ditolak bila pengusul dilantik atau dijadwalkan ke kursi tujuan, nonaktif, cuti, kehilangan `FITUR_KURSI.USUL`, atau usulan berumur lebih dari 14 hari.
98. **(T3) Mode:** hibah `BERSAMA` pada fitur `EKSKLUSIF` dan sebaliknya ditolak; fitur `kritis` di kursi `KUOTA` berpemangku banyak ditolak dalam mode apa pun; `mode_wajib` tidak bisa diubah dan `kritis` tidak bisa dinyalakan selama hibah yang melanggarnya ada.
99. **(T4) Kursi kritis:** Lantik, Copot, atau PLT pada kursi berfitur `UANG`/`PENGATUR` tidak berlaku sebelum disetujui; pengusul, orang yang dilantik, `aal1`, dan cadangan yang pasif ditolak; cadangan boleh bila penyetuju utama berkonflik.
100. **(T4) 30 hari dan darurat:** pelaku hibah yang dilantik ke kursi itu dalam 30 hari menjadi usulan dan hanya disetujui orang yang bukan pelaku hibah; sesudah 30 hari langsung berlaku. Copot darurat tanpa alasan cukup atau oleh bukan pelantik ditolak, dan yang sah berlaku seketika serta menyalakan cadangan.
101. **(T4) PLT dan wizard:** PLT nonaktif tidak menangguhkan definitif dan tidak menyalakan cadangan. Wizard menolak susunan yang memberi pemegang Lantik peran penyetuju hibah.

---

## 7. Urutan kerja yang disarankan dalam fase 0

1. Inisialisasi repo: Next.js 16 (minimum 16.4.5), PostgreSQL 17 (minimum 17.11), Tailwind 4, token Material 3, Motion, Radix, Supabase lokal, Vitest, axe-core, serta CI untuk lint (termasuk larangan `current_date`), uji, dan uji isolasi tenant. Versi dicek ulang dan dikunci saat kode dimulai.
2. Skema platform dan tenant, RLS, fungsi `tenant_saya()`, dan uji isolasi.
3. Orang, data sensitif, hubungan kerja, dan impor massal.
4. Unit, kursi, masa jabatan, dan bagan organisasi; lalu **mesin F14** dan **inti F16** (templat, nomor, terbit); baru Lantik–Copot dengan Berita Acara dan wizard F1.5.
5. Akun opsional, aturan `wajib_akun`, MFA, dan login dengan NIK karyawan.
6. Katalog fitur, toggle 3 tingkat, `fitur_aktif()`, dan halaman Peta Fitur; lalu F15: `fitur_kursi`, kursi aktif, Tingkat 4, paket, dan halaman Fitur Jabatan.
7. RBAC dengan cakupan, masking, audit, penyegelan batch dan WORM, log akses baca, serta register PDP (F13.6).
8. Rule set statutori beserta data awal.
9. Cangkang UI: navigasi, tab kerja, menu konteks, registri aksi, gesture, kiosk dasar, dan proxy.
10. Alur `FITUR_KURSI_UBAH`, cadangan, dan gerbang go-live; sisa F16, F17 notifikasi, F18 beranda, dan F19 admin SaaS.
11. Uji penerimaan 1–101.

Langkah 0 (sebelum langkah 8): Super Admin mencocokkan halaman UU 27/2026 yang dirujuk riset 06 dengan PDF resmi BPK, mencatat pemverifikasi, lalu menaikkan status rule set (audit C1, F10.4). JDIH Kemnaker dipantau tiap minggu sampai 28-10-2027 untuk aturan pelaksana.

**Spike sebelum dan selama kode** (riset 08 §4). Uji riset 08 memakai PGlite, bukan Supabase asli, jadi spike berikut wajib lulus sebelum bagian terkait dianggap selesai:

| Kode | Isi ringkas | Menjaga | Waktu |
|---|---|---|---|
| S1 | `btree_gist`, EXCLUDE, `REINDEX` di Supabase 17.11 nyata | §4 | Sebelum langkah 4 |
| S2 | `jangkauan_saya()` CTE vs closure, PostgreSQL native | N2, F8.3 | Langkah 2–4 |
| S3 | Peran audit, `ENABLE ALWAYS TRIGGER`, `session_replication_role`, `DROP` skema | F9.3, AC17 | Sebelum langkah 7 |
| S4 | Konkurensi 150 tulis/detik per tenant, rantai sinkron vs segel batch | F9.3 | Sebelum langkah 7 |
| S5 | Login NIK, penguncian, penutupan endpoint publik, satu IP, pemulihan MFA, ganti tenant | F6 | Sebelum langkah 5 |
| S6 | KMS `GenerateMac` + envelope untuk impor 10.000 baris | §4, F5.4 | Langkah 3 |
| S7 | Hapus orang → restore → tetap tidak terbaca | F13.3 | Sebelum uji penerimaan |
| S8 | S3 Object Lock Compliance, retensi 1 hari, akun terpisah | F9.3 | Sebelum langkah 7 |
| S9 | Web absen di HP: kamera, izin lokasi, putus-sambung, Chrome Android 8+ RAM 2 GB dan Safari iOS | Fase 1 | Fase 1 |
| S10 | Wajah + liveness di tablet kiosk | Fase 1 | Fase 1 |
| S11 | Satu mesin ZKTeco, Solution, Hikvision lewat gateway | Fase 1 | Fase 1 |
| S12 | 50.000 karyawan: rumus, pajak, tulis, audit di worker | Fase 2 | Fase 2 |
| S13 | Excel 250–50.000 sheet terenkripsi, ZIP AES, PDF 50.000 | Fase 2 kepatuhan | Fase 2 |
| S14 | Menu konteks lintas browser dan pembaca layar, 60 fps Android kelas bawah | AC9, N4 | Langkah 9 |
| S15 | Uji isolasi atas cache Next, Storage, signed URL, Realtime | N1, AC32 | Langkah 2 dan 9 |
| S16 | Restore satu tenant, termasuk Storage dan rantai segel | F13.2 | Sebelum uji penerimaan |

---

## 8. Risiko

| Risiko | Mitigasi |
|---|---|
| Kebocoran lintas tenant akibat tabel baru tanpa RLS | Uji CI yang gagal bila ada tabel tanpa RLS atau tanpa `tenant_id`, kecuali tabel di daftar putih global |
| Aturan ketenagakerjaan salah karena salinan UU 27/2026 belum dicocokkan dan aturan pelaksana belum terbit | Semua aturan terkait `PERLU_CEK` (tidak bisa `BLOKIR`), `tingkat_bukti` dicatat, pencocokan menjadi langkah 0, pantauan JDIH mingguan, butir Tafsir masuk daftar tinjauan hukum |
| Operator database mengubah audit | Segel batch + akar di WORM Compliance + break-glass dua orang (F9.3, F8.6). Deteksi, bukan pencegahan. Jendela sebelum akar keluar ke WORM tetap ada dan diungkapkan |
| Lokasi data di luar Indonesia (KUP Pasal 28 ayat (11), PP 33/2026) | N12: Supabase Singapura, go-live produksi tertutup sampai opini hukum, jalur pindah ke PostgreSQL di Indonesia diuji, salinan dokumen pajak di WORM Indonesia, register transfer |
| Penguncian akun, idle, dan login NIK tidak tersedia langsung di Supabase Auth | Dibangun sendiri atau paket Team, dibuktikan spike S5 sebelum langkah 5 |
| NIK tertebak dari masker atau cek duplikat | Masker 2 digit akhir, kunci HMAC di KMS, batas laju (F8.4, F5.4) |
| Penghapusan batal setelah restore | Kunci per orang di luar cadangan, daftar penghapusan diputar ulang (F13.2, F13.3) |
| Cakupan fitur eksklusif bertumpuk | Trigger database di hibah dan pohon unit dengan kunci per tenant, plus job harian (§4). Konkurensi dibuktikan di spike S4 |
| Kunci per tenant memperlambat perubahan struktur besar | Hanya menahan perubahan hibah, unit, kursi, dan masa jabatan, bukan absen atau payroll; diukur di N11 |
| Cadangan dipakai menggantikan utama dengan sengaja | Aktif hanya saat utama tidak efektif, dicatat, kontak kepatuhan diberi tahu, pemisahan tugas per orang |
| Kursi kosong memegang fitur kritis sehingga proses macet | Peringatan dan usulan PLT (F15.9), F14.4 untuk persetujuan, tidak jatuh diam-diam ke orang lain |
| Pengguna rangkap bingung karena hak tidak digabung | Pengalih jabatan selalu tampil, pesan "fitur ini ada di kursi X", nama jabatan di header |
| Resolusi Tingkat 4 membebani setiap statement | Fungsi himpunan sekali per statement, diukur di spike S2 dan N11 |
| Penangguhan langganan merugikan karyawan | Tahap bertingkat, baca + ekspor selalu terbuka (F19.5) |
| Nomor surat ganda atau lompat | Baris penomor dikunci di transaksi terbit, uji bersamaan (AC67) |
| Salah setel retensi WORM Compliance | Uji retensi 1 hari dulu (S8). Data pribadi di WORM selalu terenkripsi |
| Effective dating membuat query rumit | View "kondisi hari ini" + fungsi `pada_tanggal(tgl)` dipakai bersama |
| Angka regulasi berubah atau bertentangan (aturan pelaksana UU 27/2026, batas JP, PTKP 2027) | Rule set berversi dengan status `PERLU_CEK`, tanpa hardcode |
| Penegakan longgar disalahgunakan untuk melanggar hukum | Default `PERINGATAN` wajib beralasan, pengecualian tidak bisa disembunyikan dari Pusat Kepatuhan, keluaran ke instansi tetap memakai rumus resmi, dan syarat layanan menegaskan tanggung jawab hukum ada pada tenant (bagian 11). Fitur X1–X7 tidak pernah dibangun (bagian 10) |
| Animasi berat di HP murah | Anggaran kinerja di CI, reduced motion, virtualisasi |
| Menu klik kanan kustom mengganggu kebiasaan pengguna | Item standar (Salin/Tempel) tetap ada. Shift + klik kanan sebagai jalan keluar. Uji kegunaan |

---

## 9. Pertanyaan terbuka

1. Retensi: angka `AUDIT` 10 tahun dan keseimbangan `PAYROLL_DAN_BUKTI_HAK` (tanpa hapus otomatis, Ps 152) dengan minimisasi UU PDP. Butuh opini hukum. Jadwal `DATA_KARYAWAN_KELUAR` ditetapkan per tenant.
2. OAuth Google/Microsoft dan SAML SSO (dua keputusan terpisah): masuk fase 0 atau ditunda?
3. Nama produk dan domain untuk SaaS.
4. Bahasa Inggris: perlu di rilis pertama?
5. Hal hukum yang masih terbuka (riset 06 §4, riset 07 §10): pencocokan PDF resmi; aturan pelaksana UU 27/2026; nasib PKWT, PHK, dan TKA di fungsi SDM yang sudah berjalan; kompensasi PKWT bagi TKA; Permenaker 6/2020 terhadap Ps 36–38; status Permendikbud 50/2020; dasar upah iuran magang; program BPJS PKL/internship; surat asli batas upah JP 2026; naskah PP 33/2026; pasal alih segmen PBI ke PPU; kemitraan/platform (Ps 103).
6. ~~Batas `BACKDATE` 7 hari dan masa sanggah proxy 14 hari~~ **DISETUJUI pemilik (28 November 2026).** Keduanya tetap disimpan di rule set agar bisa diubah tanpa rilis kode.
7. ~~Hosting dan lokasi data~~ **Diputuskan pemilik (30 November 2026):** Supabase region Singapura (`ap-southeast-1`) + salinan dokumen pajak dan pembukuan di WORM Indonesia (N12). Yang masih menahan go-live produksi: opini hukum.
8. ~~Aplikasi absen native~~ **Diputuskan pemilik (30 November 2026): web saja (PWA daring)**, tanpa offline dan tanpa deteksi lokasi tiruan di HP (H7.4, H8.4 fase 1).
9. **Paket Supabase** Pro atau Team (keputusan pemilik; memengaruhi F6.4).
10. **Penyedia KMS dan WORM** beserta region-nya (keputusan pemilik; konfirmasi region Indonesia `PERLU_CEK`).
11. ~~Saluran pengaduan internal dan ekspor data pengawas belum punya fase~~ **Ditetapkan (30 November 2026):** H18 di fase 1.
12. `MASA_TUNGGU_REKENING_MIN` (usulan 3 hari kerja) dan `SEGEL_AUDIT_MAKS_DETIK` (usulan 60): menunggu keputusan pemilik.
13. Isi paket fitur jabatan bawaan (F15.10), `PERAN_LANGSUNG_MAKS_HARI` (usulan 90), lama tiap tahap penangguhan (F19.5), pajak keluaran SaaS, serta nilai retensi `PENGADUAN`, `NOTIFIKASI`, dan `KEANGGOTAAN_SERIKAT`: menunggu pemilik atau opini.
14. ~~Definitif yang diwakili PLT dan `EKSKLUSIF` di kursi `KUOTA`~~ **Ditetapkan audit jabatan (30 November 2026) sebagai default [P]:** PLT menangguhkan definitif, dan kursi `KUOTA` berpemangku lebih dari satu tidak boleh memegang `EKSKLUSIF`.
15. **Disetujui pemilik (30 November 2026):** (1) modul uang minimal tiga orang efektif; (2) Lantik, Copot, dan PLT pada kursi berfitur uang atau pengatur hak butuh orang kedua (`direksi`), Copot darurat tetap bisa langsung; (3) delegasi bebas ditolak untuk langkah berfitur, penggantinya hanya kursi cadangan; (4) kursi kedua PHK = `direksi`; (5) kelas C belum memegang fitur khusus di rilis awal. Lima butir ini bukan usulan lagi walau masih disebut di daftar [P]. **Sisanya usulan [P] yang dipakai sampai pemilik memutuskan:** delegasi bebas ditolak untuk langkah berfitur (F14.11); cadangan aktif segera (F15.16); kursi kedua PHK = `direksi`; wizard 14 hari (F1.5); **modul uang minimal tiga orang efektif** (menggantikan keputusan dua orang); usulan fitur dan jabatan kedaluwarsa 14 hari; `JABATAN_UBAH_KRITIS` untuk kursi berfitur `UANG`/`PENGATUR`; lintas entitas hanya `TENANT`; kelas C tanpa fitur khusus; larangan lantik 30 hari; jeda pemeriksaan buta 1 hari kerja; Finance tanpa akun dan pencatat `DIBAYAR`; nominal dokumen fase 1 sebagai isian terkunci; PLH hanya saat definitif tidak efektif;  subcakupan satu dimensi; isi hibah awal wizard dan cadangan silangnya (F1.5).

---

## 10. Fitur yang tidak akan dibangun (berlaku permanen, semua fase)

Keputusan pemilik, 28 November 2026. Penegakan longgar (F10.5) berarti aplikasi mengingatkan tanpa mengunci. Itu **tidak** berarti aplikasi membantu menyembunyikan atau memalsukan. Permintaan berikut ditolak, baik sebagai fitur produk maupun sebagai pekerjaan kustom berbayar, berapa pun nilainya:

| Kode | Fitur yang ditolak | Alasan |
|---|---|---|
| X1 | Payroll "dua buku": angka upah asli terpisah dari angka yang dilaporkan ke instansi | Memfasilitasi pemalsuan laporan pajak dan BPJS |
| X2 | Fitur untuk mengecilkan upah lapor BPJS di bawah upah sebenarnya, atau mengurangi jumlah peserta yang dilaporkan | Praktik PDS (perusahaan daftar sebagian) |
| X3 | Fitur untuk mengubah nilai bukti potong PPh agar berbeda dari hasil hitung payroll tanpa jejak koreksi | Pemalsuan bukti potong adalah pidana pajak (UU KUP) |
| X4 | Fitur untuk menghapus, mengubah, atau menonaktifkan audit trail dan catatan `pengecualian_kepatuhan` | Menghilangkan bukti dan melemahkan posisi pembuat software |
| X5 | Mode yang menyembunyikan data dari pengawas ketenagakerjaan, auditor, atau karyawan yang berhak atas datanya sendiri (misalnya slip gaji palsu untuk karyawan) | Penipuan terhadap pekerja dan menghalangi pemeriksaan |
| X6 | Pembuatan dokumen mundur tanggal (backdate) tanpa jejak, misalnya kontrak PKWT atau surat PHK | Pemalsuan dokumen |
| X7 | Tim produk mengoperasikan atau memasukkan data atas nama klien. **Larangan teknis:** penyedia tidak menjadi pihak kontrak API bank, tidak memakai kredensial platform bersama, tidak menampung dana, dan tidak memungut biaya per transfer | Pembuat software tidak boleh menjadi pelaku input data klien, dan tidak boleh menjadi penyelenggara transfer dana |

Ketentuan teknis pendukung:
- Koreksi angka tetap boleh, tetapi selalu lewat **mode koreksi** yang menyimpan nilai lama, nilai baru, aktor, dan alasan (F9).
- Akses dukungan teknis (support) ke data tenant hanya bisa dilakukan dengan izin tenant yang berjangka waktu, hanya-baca, dan tercatat di audit.
- Daftar ini dicantumkan di syarat layanan (bagian 11) supaya penolakan punya dasar kontrak.

---

## 11. Poin wajib syarat layanan (ToS) dan kontrak langganan

Draf poin untuk disusun pengacara. Dokumen ini **bukan** nasihat hukum.

1. **Tanggung jawab kepatuhan ada pada tenant.** Tenant adalah pemberi kerja dan pengendali data. Tenant bertanggung jawab penuh atas kepatuhannya terhadap peraturan ketenagakerjaan, perpajakan, jaminan sosial, dan pelindungan data.
2. **Aplikasi hanya memberi peringatan.** Peringatan, perhitungan, dan rule set disediakan sebagai alat bantu. Semua itu bukan nasihat hukum, pajak, atau ketenagakerjaan. Keputusan melewati peringatan adalah keputusan tenant dan tercatat.
3. **Ganti rugi (indemnity).** Tenant membebaskan penyedia dari tuntutan, denda, dan kerugian yang timbul dari data yang dimasukkan tenant, keputusan tenant, atau pelanggaran hukum oleh tenant.
4. **Larangan penggunaan.** Tenant dilarang memakai layanan untuk memalsukan laporan kepada instansi, membayar upah di bawah ketentuan dengan menyembunyikannya, atau menipu pekerja. Penyedia berhak menangguhkan atau mengakhiri layanan bila menemukan penggunaan seperti itu.
5. **Hak menolak permintaan kustom.** Penyedia berhak menolak permintaan pengembangan yang termasuk daftar X1–X7 atau yang menurut penilaian wajar penyedia melanggar hukum.
6. **Batas tanggung jawab penyedia.** Tanggung jawab penyedia dibatasi maksimal sebesar biaya langganan 12 bulan terakhir, kecuali untuk kelalaian berat atau kesengajaan.
7. **Pelindungan data.** Tenant sebagai pengendali data dan penyedia sebagai pemroses data, dengan perjanjian pemrosesan data (DPA) terlampir sesuai UU PDP 27/2022 dan PP 33/2026 (berlaku 16-01-2027; naskah belum dibaca). DPA memuat daftar subprosesor dan syarat persetujuan tertulis tenant, pemberitahuan insiden pada kesempatan pertama, mekanisme transfer lintas negara dan lokasi data, batas klaim penghapusan (F13.1), serta penyerahan dokumen pajak sebelum penghapusan.
8. **Audit trail tidak bisa dihapus.** Tenant menyetujui bahwa catatan audit dan pengecualian kepatuhan disimpan sesuai masa retensi dan tidak dapat dihapus atas permintaan tenant, kecuali diwajibkan peraturan. Audit menjamin deteksi perubahan dengan jendela risiko yang diungkapkan (F9.3), bukan ketidakmungkinan perubahan.
9. **Kewajiban hukum.** Penyedia akan memberikan data bila diwajibkan oleh perintah pengadilan atau permintaan instansi berwenang yang sah, dan akan memberi tahu tenant sejauh diizinkan hukum.
10. **Badan hukum penyedia.** Kontrak ditandatangani atas nama badan usaha penyedia (PT), bukan perorangan.
11. **Hukum yang berlaku dan penyelesaian sengketa.** Hukum Republik Indonesia. Forum penyelesaian sengketa (pengadilan negeri atau arbitrase BANI) ditentukan pengacara.

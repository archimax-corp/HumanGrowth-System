# PRD Fase 4: HRMS (Rekrutmen, Kinerja Lanjutan, Pelatihan)

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.10 (draf, Manpower Plan dibangun)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Riwayat perubahan:**
- 0.10 (14 Desember 2026): impor rencana training (Training Plan Achievement) dan hasilnya (Training Effectiveness): batch, peserta, nilai pre-test dan post-test per aspek, serta efektivitas. Nama dan nilai peserta hanya untuk hak kelola seluruh perusahaan dan tidak masuk log audit. Migrasi `0025_impor_dan_hasil_training.sql`, halaman `/manpower/pengembangan/hasil`. Semua daftar Manpower punya cari, urutkan, dan saring. Beranda menampilkan rekap perusahaan menurut jangkauan jabatan aktif, dengan rentang tanggal untuk data rekrutmen dan training.
- 0.9 (14 Desember 2026): keputusan pemilik: data pelamar per orang (nama, nomor HP, tautan CV, status tiap tahap) disimpan sekarang, mendahului enkripsi per pelamar, retensi, dan DPIA (M3.5, M3.9) yang tetap terbuka. Tambah daftar program People Development. Migrasi `0024_pelamar_dan_pengembangan.sql`, halaman `/manpower/pelamar` dan `/manpower/pengembangan`.
- 0.8 (12 Desember 2026): M1.8 sudah ada kodenya (migrasi `0017_manpower_plan.sql`, halaman `/manpower`). Pelamar disimpan sebagai jumlah per permintaan per bulan, bukan baris per orang.
- 0.7 (12 Desember 2026): tambah M1.8 Manpower Plan. Keputusan pemilik, diteruskan dari sesi kerja aplikasi KPI. Belum ada kodenya.
- 0.6 (30 November 2026): **Perubahan** mengikuti [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #3, #5, #6, #15, #16, #20, #23, dan Tambahan. Nama fitur mengikuti registri F7.10; langkah berfitur F14.11 dan kursi `CADANGAN`; subcakupan; persona dan kanal fitur khusus tanpa kiosk/proxy; peninjauan buta (M22.8); `LKS_BIPARTIT_WAJIB`, PP/PKB, dan paket pengawas (M22); kode dan kelas retensi disamakan. Kriteria penerimaan 59–64 ditambahkan.
- 0.5 (30 November 2026): **Perubahan** mengikuti [keputusan fitur jabatan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md). Tambah M20 Aset kerja, M21 Pengumuman dan peraturan perusahaan, M22 Hubungan industrial; M19 diperbarui (enam modul, golongan fitur F15, fitur khusus jabatan M19.6, jenis pengajuan M19.7); tautan H16 (keluar karyawan), H17 (disiplin), dan H18 (pengaduan, PP/PKB); model data, kelas retensi, DPIA, kode aturan, kriteria penerimaan 44–58, dan §9 ditambah.
- 0.4 (30 November 2026): **Perubahan** mengikuti [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #1, #2, #6, #7, #10, #11, #15, #23, #25, dan #32. Kunci per pelamar/orang × tujuan; identitas induk dan tabel versi; maker-checker atribut pengubah predikat (M19.5); status manual `TIDAK_WAJIB` dihapus (M2.7); nominal gaji hanya di `penempatan_komponen` (M6.5); DPIA tertutup (M3.9); `persetujuan_permintaan` dihapus (M1.4, §4); kode aturan terdaftar di registri F10 (M19.4); pemetaan kelas retensi (§4); `upah_jabatan_acuan` dari grade/kursi (M6.3). Kriteria penerimaan 35–43 ditambahkan.
- 0.3 (30 November 2026): **Perubahan** mengikuti [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) dan riset [06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [07](../riset/07-pajak-bpjs-pdp.md), [08](../riset/08-verifikasi-teknis.md). Tambah pelaporan lowongan (M2.7), hak 3×24 jam, ROPA, dan DPIA (M3.6, M3.9), `UPAH_POKOK_75` dan upah percobaan (M6.3), PKWT 2+1+1 dan pencatatan 3 hari kerja (M6.3, M6.7), isi perjanjian dan larangan menahan ijazah (M7.2, M7.11), batas pekerja anak dan PKL (M7.8), dokumen TKA terpisah dan larangan `fungsi_sdm` (M2.5, M7.9), magang/internship/PKL (M7.10), larangan PHK dan SP1–SP3 di PIP (M13.2, M13.6), batas potongan ikatan dinas (M17.4–M17.5), pola RLS `jangkauan_saya()`, bitemporal `dicatat_sampai`, dan `hari_ini(entitas)` (§4). Kriteria penerimaan 21–34 ditambahkan.
- 0.2 (28 November 2026): menyelaraskan dokumen dengan [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md) untuk audit 2, 4, 9, 11, 12, 13, 15, 18, 19, 21, 22, 25, 26, dan 27. Fase 4 ditetapkan sebagai pemilik `sesi_kalibrasi` (kolom `jenis`), `peserta_kalibrasi`, `idp`, `kegiatan_idp`, `profil_kompetensi`, dan `sertifikat_orang`. `ringkasan_kinerja` mengikuti kontrak G3.8. Semua persetujuan memakai mesin persetujuan F14. Mutasi dan Promosi memakai RPC fondasi. Kuota disabilitas, retensi pelamar, istilah "bank pelamar", kode modul, kunci rule set bernama, dan tingkat data diselaraskan. Seksi berhuruf diganti nomor angka dan pertanyaan terbuka 1 ditutup.
- 0.1 (28 November 2026): draf awal.

**Dasar:** [PRD Fase 0](PRD-FASE-0-FONDASI.md) (kursi dan atributnya F3.1 termasuk `fungsi_sdm`, Lantik–Copot F4, tingkat data F5.2, jenis hubungan kerja dan template status pekerja F5.6–F5.9, toggle dan katalog modul F7, penegakan F10, kiosk/proxy F11, PDP F13, mesin persetujuan F14 termasuk F14.11, fitur khusus jabatan F15, registri fitur F7.10, larangan X1–X7), [PRD Fase 2](PRD-FASE-2-KALKULATOR-GAJI.md) (kontrak data G3 termasuk `ringkasan_kinerja` G3.8, simulator G6, KPI dasar G7), riset [00-RISET-UTAMA.md](../riset/00-RISET-UTAMA.md) bagian 4 dan 8, [01](../riset/01-studi-terdahulu.md), [02](../riset/02-aplikasi-pesaing.md), [03](../riset/03-keluhan-praktisi-hrd.md), [06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md) §2.1–2.2, 2.4–2.7, 2.10, 2.11, 2.13, [07](../riset/07-pajak-bpjs-pdp.md) §6, [08](../riset/08-verifikasi-teknis.md) §2.3 dan §2.10.

> **Peringatan hukum:** UU 13/2003 telah dicabut oleh UU 27/2026 tentang Pelindungan Ketenagakerjaan (berlaku 28-10-2026). Batang tubuh UU 27/2026 **sudah dibaca** dari salinan pindaian (riset 06 §0), tetapi belum dicocokkan dengan PDF resmi BPK. PP dan Permenaker pelaksana yang baru belum ditemukan terbit. "Ps" di dokumen ini berarti pasal UU 27/2026 menurut riset 06. Semua aturan ketenagakerjaan di sini tetap `PERLU_CEK` dan tidak bisa `BLOKIR` sampai manusia mencocokkan halaman naskah dan Super Admin menaikkan statusnya (F10.4). Butir bertanda Tafsir, `BERTENTANGAN`, atau `TIDAK_DITEMUKAN` tetap `PERLU_CEK` walaupun naskah sudah dicocokkan. Dokumen ini bukan nasihat hukum.

---

## 1. Tujuan

1. **Rekrutmen berangkat dari kursi.** Lowongan hanya lahir dari kursi yang kosong atau akan kosong. Proses berakhir dengan **Lantik** ke kursi itu (F4), sehingga tidak ada karyawan baru tanpa kursi dan tidak ada kursi yang diisi dua kali.
2. **Penilaian kinerja yang adil dan bisa dipertanggungjawabkan,** dibangun di atas KPI dasar G7: kompetensi, umpan balik 360° opsional, kalibrasi berjejak, dan nilai per masa jabatan.
3. **Pelatihan yang terarah:** kebutuhan pelatihan diturunkan dari gap kompetensi kursi, sertifikasi wajib per kursi dipantau masa berlakunya, dan biaya pelatihan serta ikatan dinas tercatat.
4. Semua alur tetap mengikuti prinsip fondasi: data kerja melekat pada kursi, karyawan tanpa akun dilayani lewat kiosk/proxy, penegakan longgar (default `PERINGATAN`), bitemporal, dan larangan X1–X7.

**Di luar lingkup dokumen ini:**
- Matriks 9-box, suksesi, talent pool karyawan, perencanaan tenaga kerja, dan dasbor kuota disabilitas ([PRD Fase 5](PRD-FASE-5-HCM.md)). Fase 5 memakai tabel kalibrasi, IDP, dan profil kompetensi milik fase 4.
- Proses disiplin SP1–SP3 (fase 1 H17), alur keluar dan PHK (fase 1 H16), dan hak akhir (G4.8). PIP di fase ini **tidak** menyambung otomatis ke proses tersebut (M13.6).
- Integrasi API langsung ke job board, tes psikometri pihak ketiga, dan TTE/PSrE (fase 6). Fase 4 hanya menyediakan ekspor dan unggah hasil.
- Penyaringan atau pemeringkatan pelamar otomatis berbasis AI (lihat M5.6).

---

## 2. Persona

| Persona | Kelas | Akun | Kebutuhan utama di fase 4 |
|---|---|---|---|
| Admin/Staf HRD (rekrutmen) | A | Wajib + MFA | Mengelola permintaan tenaga kerja, lowongan, pipeline, penawaran, onboarding |
| Admin/Staf HRD (kinerja & pelatihan) | A | Wajib + MFA | Menyusun siklus penilaian, memfasilitasi kalibrasi, mengelola katalog, sertifikasi, ikatan dinas, anggaran |
| Manajer perekrut (pemangku kursi atasan) | B | Ya | Mengajukan permintaan, mewawancarai, mengisi scorecard, menilai bawahan, mengusulkan PIP dan pelatihan |
| Pewawancara/panel | B | Ya | Melihat jadwal dan profil kandidat sebatas tahapnya, mengisi scorecard |
| Penyetuju anggaran (Direksi/Finance) | B | Ya | Menyetujui permintaan tenaga kerja dan anggaran pelatihan |
| Karyawan berakun | B | Ya | Melamar internal, penilaian diri, umpan balik 360°, IDP, mendaftar pelatihan |
| Karyawan tanpa akun (frontline) | C | Tidak | Lewat kiosk: melihat nilai `FINAL`, mengakui PIP, hadir pelatihan, melihat sertifikat dan masa berlakunya. Lewat proxy: diisikan atasan/HRD |
| Pelamar eksternal | (bukan pengguna tenant) | Akun pelamar opsional | Melamar lewat portal karier, memantau status, mengunggah dokumen, menerima/menolak penawaran, meminta hapus data |
| Fasilitator/vendor pelatihan | (eksternal) | Tidak | Mengunggah daftar hadir dan nilai lewat tautan bertoken berjangka waktu |

---

## 3. Kebutuhan fungsional

### 3.1 Rekrutmen dan onboarding

### M1. Permintaan tenaga kerja (requisition) dari kursi
- **M1.1** Permintaan hanya bisa dibuat untuk kursi yang:
  - **kosong**: tidak ada pemangku definitif pada tanggal kebutuhan; atau
  - **akan kosong**: masa jabatan berjalan punya tanggal akhir (kontrak berakhir, pensiun, resign yang sudah dicatat, mutasi terjadwal), dihitung terhadap `hari_ini(entitas)` (F1.4); atau
  - untuk kursi `KUOTA`: jumlah slot yang diminta ≤ kuota dikurangi pemangku dan permintaan aktif lain pada tanggal kebutuhan.
- **M1.2** Isian: kursi, jumlah (selalu 1 untuk `POSISI`), tanggal kebutuhan, alasan (`PENGGANTIAN`/`KURSI_BARU`/`TAMBAHAN_KUOTA`), jenis hubungan kerja dan template status pekerja yang diusulkan (F5.9), rentang gaji, sumber (internal, eksternal, keduanya), dan kerahasiaan.
- **M1.3 Anggaran:** kursi bertanda `dianggarkan = false` memicu aturan `REKRUT_KURSI_TIDAK_DIANGGARKAN` (kebijakan anjuran, default `PERINGATAN`, bisa diperketat tenant menjadi `BLOKIR`). Rentang gaji di atas pagu grade memicu peringatan serupa.
- **M1.4 Persetujuan berbasis kursi:** fase 4 hanya mendeklarasikan rute dan kondisi di mesin persetujuan F14: rantai dari `kursi_atasan_id`, ditambah penyetuju anggaran sesuai ambang nilai. Penanganan kursi penyetuju yang kosong mengikuti aturan F14. Pengaju tidak bisa menyetujui permintaannya sendiri (F8.5). Jenis pengajuan fase 4 (`PERMINTAAN_TENAGA_KERJA`, `PENAWARAN_KERJA`, `PENILAIAN_PENGESAHAN`, `KALIBRASI_PENGESAHAN`, `PIP_USULAN`, `PELATIHAN_PENDAFTARAN`) terdaftar di F14.10, dan keputusan serta riwayatnya hanya tersimpan di tabel F14 (audit akhir #15).
- **M1.5** Satu slot kursi hanya boleh punya satu permintaan aktif. Dijaga constraint database, bukan hanya UI.
- **M1.6** Status: `DRAF → DIAJUKAN → DISETUJUI → DIBUKA → TERISI | DIBATALKAN | DITUNDA`. `TERISI` hanya terjadi lewat Lantik (M7.5).
- **M1.7** Saat kursi akan kosong, sistem **menyarankan** permintaan (misalnya H-60 akhir kontrak). Saran tidak pernah membuat permintaan otomatis.
- **M1.8 Manpower Plan (dimajukan dari fase 4):** menu pertama berisi dashboard, permintaan, dan jumlah pelamar per tahap. Tiket lama dari aplikasi KPI #1 masuk sebagai riwayat tanpa kursi dan boleh punya realisasi manual; pengecualian dari M1.1 dan M1.6 ini hanya untuk riwayat impor. Tiket baru wajib memilih kursi. Pelamar disimpan per orang dan hanya terbaca pemegang `MPP.KELOLA` unit itu; nama, nomor HP, CV, dan keterangan tidak masuk log audit. Enkripsi per pelamar, penghapusan otomatis (M3.5), dan DPIA (M3.9) belum dibangun. Jumlah per permintaan per bulan dihitung dari data orang; permintaan tanpa data orang tetap boleh diisi jumlah saja. Daftar program People Development mengikuti susunan Training Plan Achievement (KPI #4). Hak: `MPP.KELOLA` dan `MPP.LIHAT`, bisa dibatasi per unit. Mengimpor ulang satu tahun mengganti riwayat impor tahun itu saja.

### M2. Lowongan dan portal karier
- **M2.1** Lowongan dibuat dari permintaan yang `DISETUJUI`. Satu permintaan `KUOTA` boleh punya satu lowongan untuk banyak slot. Deskripsi diisi otomatis dari profil kursi (uraian tugas, kompetensi M10, sertifikasi wajib M16), lalu bisa diedit dan tidak dikunci.
- **M2.2 Portal karier per tenant:** subdomain atau path per tenant, warna brand tenant (F1.1), bahasa Indonesia (Inggris opsional), daftar lowongan publik, dan formulir lamaran. Semua aksi di portal tercatat dengan kanal `PUBLIK` (F7.1). Lowongan internal hanya tampil bagi karyawan tenant.
- **M2.3 Formulir lamaran** dirakit dari pustaka field. Field yang tidak relevan dengan pekerjaan (agama, status perkawinan, foto wajib, suku, golongan darah) **tidak tersedia secara default**. Menambahkannya memicu peringatan wajib beralasan (M2.5).
- **M2.4 Ekspor ke job board:** feed XML/JSON terstruktur (format schema.org `JobPosting`) dan teks siap tempel. Setiap lowongan punya tautan bersumber (`?sumber=`) untuk mengukur kanal.
- **M2.5 Validasi iklan** lewat `cek_kepatuhan` (F10.6), semuanya `PERLU_CEK` dan tidak bisa `BLOKIR`:
  - `IKLAN_DISKRIMINATIF`: kamus frasa dan pola (batas usia, jenis kelamin, agama, suku, "berpenampilan menarik", status perkawinan). Mode `PERINGATAN`. Pengecualian yang sah (misalnya syarat fisik yang melekat pada pekerjaan) wajib beralasan dan tercatat.
  - `IKLAN_TKA`: lowongan yang terbuka bagi TKA wajib mengacu ke rencana penggunaan TKA dan jabatan yang boleh diduduki TKA (Ps 62; PP 34/2021 sepanjang tidak bertentangan; riset 06 §2.6). Kursi dengan atribut `fungsi_sdm = true` (F3.1) yang dibuka untuk TKA memicu peringatan `TKA_FUNGSI_SDM`. Dasarnya adalah **fungsi** pengelolaan personalia/SDM pada kursi (Ps 62 ayat (3)), bukan nama jabatan atau letak unitnya.
  - `IKLAN_PEKERJA_ANAK`: lowongan untuk kursi `pekerjaan_berbahaya` tanpa syarat usia minimal 18 tahun, atau lowongan kerja yang membuka usia di bawah 18 tahun di luar jalur Ps 107–109 (M7.8), memicu peringatan. Syarat usia minimal karena larangan pekerja anak tidak dihitung sebagai `IKLAN_DISKRIMINATIF`.
- **M2.6** Lowongan punya tanggal buka dan tutup. Penutupan otomatis tidak menghapus lamaran.
- **M2.7 Pelaporan lowongan** (Ps 46 ayat (2); riset 06 §2.13): pemberi kerja melaporkan lowongan **dan** lowongan yang terisi ke Kementerian.
  - Setiap lowongan punya dua jenis catatan lapor: `LOWONGAN` (saat dibuka) dan `TERISI` (satu per slot yang terisi lewat Lantik, M7.5). Status: `BELUM` atau `DILAPORKAN` (tanggal, nomor/bukti, pelapor). Tidak ada status manual yang menyatakan lowongan tidak wajib dilaporkan. Ketidakwajiban hanya datang dari predikat P11.2 (`TIDAK_BERLAKU`, dihitung sistem) atau dari `pengecualian_kepatuhan` beralasan (F10.5); pengecualian tidak mengubah status lapor (audit akhir #7).
  - Aturan `LOWONGAN_LAPOR` berjenis `wajib_hukum`, mode `PERINGATAN`, `PERLU_CEK`. Catatan `BELUM` muncul di Pusat Kepatuhan dan kalender P11.1.
  - Tenggat, kanal pelaporan, sanksi selain Ps 46, dan perlakuan lowongan khusus internal belum ditemukan (riset 06 §4 nomor 11). Nilainya parameter rule set tanpa default tenggat hukum. Sistem menyiapkan data dan ekspor, dan **tidak** mengirim otomatis.

### M3. Pelamar dan UU PDP
- **M3.1** `pelamar` adalah entitas terpisah dari `orang`. Pelamar baru menjadi `orang` saat menerima penawaran (M6.5). Karyawan yang melamar internal tetap memakai `orang`-nya.
- **M3.2 Pemberitahuan dan dasar pemrosesan** (UU 27/2022 tentang PDP):
  - Formulir menampilkan pemberitahuan privasi tenant: tujuan, jenis data, masa simpan, pihak penerima, hak pelamar, subprosesor, serta lokasi dan transfer data ke luar negeri bila ada (riset 07 §6).
  - Dasar pemrosesan dicatat per tujuan: `PELAKSANAAN_PRA_KONTRAK` untuk proses lowongan yang dilamar, dan `PERSETUJUAN` terpisah (opsional, tidak dicentang default) untuk disimpan di **bank pelamar** (`bank_pelamar`) dan ditawari lowongan lain. Istilah "talent pool" hanya dipakai untuk karyawan di fase 5. Penamaan dasar pemrosesan mengikuti UU PDP, `PERLU_CEK`. Persetujuan tidak dipakai sebagai dasar tunggal untuk data yang wajib diproses karena hukum atau perjanjian.
  - Pelamar atau calon peserta di bawah 18 tahun wajib persetujuan orang tua/wali yang **diverifikasi** sebelum lamaran diproses (UU PDP Ps 25; nomor pasal PP 33/2026 `BERTENTANGAN`, riset 07 §6). Datanya di tingkat `SPESIFIK`.
  - Persetujuan bisa ditarik kapan saja dari tautan di email atau akun pelamar. Penarikan tercatat.
- **M3.3 Minimisasi data:** dokumen identitas (KTP, NPWP), rekening, dan data kesehatan **tidak** diminta di tahap lamaran. Data itu baru dikumpulkan di tahap penawaran/onboarding dan langsung masuk `orang_sensitif` (F5.2).
- **M3.4 Disabilitas:** pelamar boleh menyatakan disabilitas secara sukarela dan terpisah dari penilaian. Data ini terenkripsi, tidak terlihat oleh pewawancara, dan hanya dipakai untuk akomodasi wawancara dan, setelah pelamar menjadi pekerja, untuk dasbor kuota disabilitas milik fase 5 (M7.7).
- **M3.5 Retensi:** masa simpan pelamar yang ditolak atau mundur diatur lewat kelas data `PELAMAR` di tabel `retensi_kelas_data` fondasi (F13.5) dengan arah `HANYA_TURUN` (minimisasi data, `PERLU_CEK`). Usulan default 12 bulan sejak keputusan akhir, atau sampai persetujuan bank pelamar ditarik. Tenant boleh memperpendek. Memperpanjang tanpa persetujuan pelamar ditolak.
  - Job harian menurut `hari_ini(entitas lowongan)` menghapus kunci per pelamar × tujuan (crypto-shredding, audit akhir #1), objek berkas di storage, dan blind index pelamar yang lewat masa simpan (pola F13.3). Klaim crypto-shredding dibatasi pada kolom terenkripsi yang kuncinya di luar cadangan. Berkas dan kolom lain dihapus biasa, dan daftar penghapusan diputar ulang setelah pemulihan cadangan (riset 08 §3 nomor 12). Statistik anonim (jumlah, sumber, tahap gugur) tetap tersimpan.
- **M3.6 Hak subjek data:** permintaan pelamar masuk kerangka F13.3 dengan jam mulai, tenggat, dan status (riset 07 §6; PP 33/2026 berlaku 16-01-2027, naskah belum dibaca, `PERLU_CEK`):
  - akses, koreksi, penarikan persetujuan, dan pembatasan: tenggat default **3×24 jam kalender** (akses dan koreksi `SEKUNDER_KONSISTEN`; penarikan dan pembatasan `SEKUNDER_TUNGGAL`);
  - salinan data: tenggat `BERTENTANGAN` antarsumber, sehingga pengingat awal memakai 3×24 jam sebagai `KEBIJAKAN_PLATFORM`;
  - penghapusan: tenggatnya tidak ditetapkan riset, `PERLU_CEK`. Portabilitas hanya bila dasarnya persetujuan atau perjanjian **dan** pemrosesannya otomatis;
  - keberatan atas keputusan otomatis ditelaah manusia (M5.6).

  Permintaan yang lewat tenggat muncul di Pusat Kepatuhan. Identitas pemohon diverifikasi dulu tanpa mengumpulkan data baru yang tidak perlu.
- **M3.7 Anti-duplikat:** deteksi pelamar ganda memakai blind index HMAC atas email dan nomor ponsel (pola §4 Model data PRD Fase 0), tanpa mendekripsi. Kunci blind index berada di KMS per tenant dengan batas laju.
- **M3.8 Pemindaian berkas:** CV dan lampiran dipindai malware, dibatasi tipe dan ukurannya, lalu disimpan di storage terpisah per tenant (F13.4).
- **M3.9 ROPA, DPIA, dan insiden** (kerangka F13; riset 07 §6):
  - fase 4 mendaftarkan kegiatan pemrosesan ke **ROPA** F13: rekrutmen, bank pelamar, tes dan psikotes, onboarding, penilaian kinerja, 360°, PIP, pelatihan. Tiap baris memuat tujuan, dasar pemrosesan, jenis dan tingkat data, penerima/subprosesor, kelas retensi, dan aliran data;
  - **DPIA** terpisah didaftarkan di `register_dpia` F13.6 untuk rekrutmen (memuat data anak, disabilitas, dan tes kesehatan), penilaian kinerja (skor sistematis), dan 360°. Ditambah **keanggotaan serikat dan perselisihan** (M22.2, M22.5). Keempatnya fitur berisiko tinggi: mengikuti satu aturan fondasi (F10.7), fitur **tertutup** di entitas yang belum punya entri DPIA disetujui. Penutupan ini tidak bisa dilonggarkan dengan alasan (audit akhir #11). DPIA platform selesai **sebelum rilis**. DPIA ditinjau lagi bila tujuan, jenis data, atau risikonya berubah;
  - kebocoran data pelamar masuk register insiden F13 dengan jam **3×24 jam** untuk pemberitahuan tertulis ke subjek dan Lembaga (awal hitungan `PERLU_CEK`). Alamat Lembaga berupa parameter karena lembaganya belum terbentuk;
  - vendor pengirim pesan, kalender, pemindai malware, dan tes masuk `daftar_subprosesor` F13.6. Penyimpanan atau akses dari luar negeri masuk register transfer lintas negara.

### M4. Pipeline, wawancara, dan tes
- **M4.1** Tahap pipeline dikonfigurasi per lowongan dari template tenant, misalnya `MELAMAR → SELEKSI_BERKAS → TES → WAWANCARA_HR → WAWANCARA_USER → PENAWARAN → DITERIMA`, ditambah status akhir `DITOLAK` dan `MUNDUR` yang wajib berkode alasan.
- **M4.2** Pindah tahap bisa satu per satu atau massal, dengan seret-lepas di papan kanban, tombol, dan menu konteks (F12.4–F12.5). Setiap perpindahan tercatat dengan aktor dan waktu.
- **M4.3 Jadwal wawancara:** slot dari kalender pewawancara (iCal, integrasi kalender opsional), undangan ke pelamar dengan tautan memilih slot, lokasi atau tautan video, pengingat, dan penjadwalan ulang. Zona waktu mengikuti lokasi kerja (F1.4).
- **M4.4 Akses berbasis tahap:** pewawancara hanya melihat data pelamar yang relevan dengan tahapnya. Kolom yang tidak relevan (kontak lengkap, gaji yang diharapkan) disembunyikan dari panel bila tenant mengaturnya.
- **M4.5 Tes:** tenant mendefinisikan tes (tertulis, praktik, psikotes, kesehatan) per tahap. Hasil dari pihak ketiga diunggah sebagai berkas beserta nilai. Hasil tes kesehatan masuk kategori data spesifik dan hanya dilihat peran yang berhak.
- **M4.6** Komunikasi ke pelamar (undangan, penolakan, penawaran) memakai template pesan. Penolakan tidak menyebut alasan yang bersifat diskriminatif. Kirim massal menampilkan pratinjau.

### M5. Scorecard terstruktur
- **M5.1** Scorecard per lowongan berisi kriteria dari kompetensi kursi (M10) dan kriteria tambahan, masing-masing dengan skala berjangkar perilaku (misalnya 1–5 dengan deskripsi tiap angka) dan bobot.
- **M5.2** Setiap pewawancara mengisi scorecard **sendiri sebelum** bisa melihat isian pewawancara lain, untuk mengurangi bias ikut-ikutan.
- **M5.3** Rekomendasi per pewawancara: `SANGAT_DIREKOMENDASIKAN`/`DIREKOMENDASIKAN`/`TIDAK_DIREKOMENDASIKAN`/`SANGAT_TIDAK`. Catatan bebas wajib untuk nilai ekstrem.
- **M5.4** Ringkasan panel menampilkan sebaran nilai per kriteria dan menyorot ketidaksepakatan besar.
- **M5.5** Scorecard yang sudah dikirim tidak bisa diubah. Koreksi membuat versi baru dengan alasan.
- **M5.6** Sistem **tidak** membuat keputusan lolos/gugur secara otomatis. Filter berbasis aturan (misalnya "wajib SIM B1") hanya menandai, dan keputusan tetap di tangan manusia. Ini menjaga hak pelamar untuk keberatan atas keputusan yang semata-mata otomatis menurut UU PDP dan PP 33/2026 Ps 93–96 (sumber sekunder, `PERLU_CEK`).

### M6. Penawaran kerja
- **M6.1** Penawaran dibuat dari kandidat di tahap `PENAWARAN`. Memilih jenis hubungan kerja langsung menerapkan **template status pekerja** (F5.9): durasi kontrak, masa percobaan, pola kerja, komponen upah, hak, dan dokumen wajib. Semua field bisa diedit dan ditandai "diubah dari template".
- **M6.2 Simulasi gaji** memakai simulator G6 (sama persis dengan mesin payroll, G6.4): bruto, BPJS, PPh 21, dan bersih per bulan. Mode net-to-gross (G6.2) tersedia bila kandidat menegosiasikan gaji bersih. Simulasi memakai versi rule set pada tanggal mulai: pajak `PESERTA_KEGIATAN` untuk magang/PKL/internship, kode BPJS `LEWAT_BATAS_DAFTAR_JP` dan `WNA_TIDAK_BISA_JP_JKP` (F7.9), serta badge `PERLU_CEK` pada angka yang belum terverifikasi.
- **M6.3 Validasi** lewat `cek_kepatuhan`, semuanya mengikuti rule set F5.6 dan F10:
  - upah di bawah upah minimum yang berlaku di lokasi kerja (UMP/UMK/UMSP/UMSK, F10.2);
  - `UPAH_POKOK_75` (`wajib_hukum`, Ps 150, riset 06 §2.10): upah pokok < 75% × (upah pokok + tunjangan tetap). Tunjangan tidak tetap tidak masuk pembagi. Bila upah hanya terdiri dari pokok dan tunjangan tidak tetap, upah pokok dibandingkan dengan upah minimum (Ps 140 ayat (3));
  - `UPAH_PERCOBAAN` (`wajib_hukum`, kode sama dengan G, Ps 92 ayat (2), riset 06 §2.2): upah masa percobaan < 75% upah jabatan itu **atau** < upah minimum. Pembandingnya `upah_jabatan_acuan` milik grade/kursi di fondasi (F3.1), dipakai sama oleh penawaran dan payroll; fase 4 hanya membaca versi yang berlaku pada tanggal mulai dan tidak menyimpan nilai tandingan. Bila kosong, hasil cek adalah `PERINGATAN` "tidak bisa dicek" dan tugas mengisi acuan ke pemilik grade/kursi (audit akhir #32). Jaminan sosial tetap wajib selama masa percobaan;
  - masa percobaan pada PKWT (Ps 86: syarat itu batal demi hukum dan masa kerjanya tetap dihitung), masa percobaan PKWTT lebih dari 3 bulan, atau masa percobaan yang tidak tertulis (Ps 92);
  - `PKWT_DURASI` (Ps 82): batas 2+1+1 untuk **semua** dasar PKWT (jangka waktu maupun selesainya pekerjaan): awal paling lama 2 tahun, paling banyak 2 perpanjangan, masing-masing paling lama 1 tahun. Dasar pekerjaan Ps 87 ayat (1) wajib dipilih. Riwayat PKWT orang itu di tenant ditampilkan; cara menghitung kontrak baru setelah jeda `PERLU_CEK`. PKWT yang dibuat sebelum 28-10-2026 masuk daftar tinjauan hukum, tanpa vonis;
  - TKA dengan `PKWTT`, di kursi `fungsi_sdm`, atau dengan dokumen yang belum lengkap (M7.9);
  - usia di bawah 18 tahun (M7.8) dan syarat magang/internship/PKL (M7.10);
  - gaji di luar rentang yang disetujui di permintaan (M1.2).
- **M6.4 Persetujuan penawaran** wajib bila gaji di atas rentang permintaan atau ada pengecualian kepatuhan. Rute dan kondisinya dideklarasikan di mesin persetujuan F14. Pembuat penawaran tidak bisa menyetujuinya.
- **M6.5 Surat penawaran** dicetak dari template dokumen, memuat tanggal berlaku dan tanggal dibuat (F2.5), dan dikirim lewat tautan bertoken. Penerimaan pelamar tercatat dengan waktu, IP, dan versi dokumen. Saat diterima:
  - pelamar menjadi `orang`, dengan `hubungan_kerja` versi baru berstatus kepegawaian `CALON` (F5.7) yang menyimpan `template_id` dan jejak penawaran (`penawaran_id` dan versinya), **tanpa nominal**;
  - nominal gaji yang diterima ditulis hanya ke `penempatan_komponen` (fase 2) lewat RPC-nya, dengan mulai berlaku = tanggal mulai. Template hanya membawa **usulan** komponen. Nominal di dokumen penawaran adalah isi tawaran beku dan tidak pernah dibaca payroll (audit akhir #10);
  - penerimaan surat penawaran **tidak** menggantikan perjanjian kerja tertulis (M7.2);
  - lamaran lain pelamar itu di tenant yang sama ditandai.
- **M6.6** Penawaran berversi. Revisi setelah dikirim membatalkan tautan lama. Penawaran kedaluwarsa otomatis pada tanggal batas.
- **M6.7 Penawaran PKWT** (riset 06 §2.1, semuanya `PERLU_CEK`):
  - perjanjian tertulis berbahasa Indonesia dan huruf latin (Ps 83). Tanpa perjanjian tertulis, `PKWT_TANPA_TULISAN` muncul (Ps 85: demi hukum PKWTT);
  - panel penawaran menampilkan sisa kuota 2+1+1, tanggal terakhir pemberitahuan perpanjangan (7 hari sebelum berakhir, `PKWT_PERPANJANGAN_H7`), dan perkiraan uang kompensasi;
  - saat perjanjian ditandatangani, tugas `PKWT_PENCATATAN` terbit dengan tenggat **3 hari kerja** (kalender kerja entitas, Ps 87 ayat (3)) dan isian nomor/bukti pencatatan. Pesannya tidak menyebut "menjadi PKWTT" karena akibat itu tidak diatur untuk telat mencatat (Tafsir, riset 06 §2.1);
  - kompensasi PKWT bagi TKA `BERTENTANGAN`, sehingga hanya memunculkan peringatan.

### M7. Onboarding sampai Lantik
- **M7.1** Paket onboarding dibuat dari **template onboarding** per jenis hubungan kerja, unit, atau kursi (pola sama: diisi otomatis, bisa diedit). Isinya tugas untuk HRD, atasan, IT, Finance, dan karyawan baru, masing-masing dengan tenggat relatif terhadap tanggal mulai.
- **M7.2 Tugas bawaan** yang selalu ada:
  - pengumpulan data spesifik (NIK KTP, NPWP, rekening, status PTKP) langsung ke `orang_sensitif`;
  - dokumen wajib dari template status pekerja (perjanjian kerja tertulis, dokumen TKA M7.9, surat kampus/sekolah, perjanjian pemagangan);
  - **isi perjanjian** (Ps 77, riset 06 §2.2): aturan `PERJANJIAN_ISI_MINIMAL` memeriksa nama/alamat/jenis usaha; nama, jenis kelamin, usia, dan alamat pekerja; jabatan; tempat kerja; upah dan cara bayar; syarat kerja; mulai dan jangka waktu; tempat/tanggal dibuat; tanda tangan. Perjanjian dibuat minimal 2 rangkap, dan tugas **serah satu rangkap ke karyawan** ditutup dengan bukti terima (akun, kiosk QR + PIN, atau tanda terima cetak). PKWTT lisan wajib surat pengangkatan tertulis (Ps 93–94);
  - pencatatan kepesertaan BPJS per program (F7.9), tetap wajib pada masa percobaan;
  - pembuatan akun bila kursi `wajib_akun` atau `berhak_akun` (F6);
  - pendaftaran PIN/QR kiosk bagi kelas C (F11.2);
  - sertifikasi wajib kursi (M16) yang belum dimiliki;
  - pelatihan orientasi dan K3 (M14–M15).
- **M7.3** Karyawan baru tanpa akun mengisi tugasnya lewat kiosk pada hari pertama, atau diisikan HRD lewat proxy dengan jejak `atas_nama` (F11.4).
- **M7.4 Kesiapan Lantik:** panel menampilkan semua prasyarat. Prasyarat keras mengikuti fondasi (misalnya akun aktif untuk kursi `wajib_akun`, F4.5). Prasyarat lain (dokumen belum lengkap, sertifikasi belum ada) mengikuti `cek_kepatuhan` dengan mode masing-masing.
- **M7.5 Lantik** dijalankan memakai RPC `lantik()` fondasi dengan `idempotency_key` dari penawaran. Tidak ada jalur lain untuk mengisi kursi dari rekrutmen. Sesudah Lantik:
  - permintaan menjadi `TERISI` dan lowongan ditutup bila semua slot terisi;
  - status kepegawaian berubah dari `CALON` ke `MASA_PERCOBAAN` atau `AKTIF` pada tanggal mulai;
  - Berita Acara Serah Terima terbit (F4.4).
- **M7.6** Calon yang batal bergabung sebelum tanggal mulai: `hubungan_kerja` ditutup dengan alasan, permintaan kembali `DIBUKA`, dan kandidat cadangan di pipeline ditawarkan untuk dilanjutkan.
- **M7.7 Kuota disabilitas:** dasbor kuota disabilitas dimiliki [PRD Fase 5](PRD-FASE-5-HCM.md) (C6.6) dan fase 4 hanya merujuknya. Aturan `KUOTA_DISABILITAS` berjenis `wajib_hukum` dengan lantai `PERINGATAN` di tingkat entitas (Ps 105: perusahaan ≥1%, pemerintah/BUMN/BUMD ≥2% dari jumlah pekerja, riset 06 §2.5; UU 8/2016 tentang Penyandang Disabilitas; tetap `PERLU_CEK` sampai PDF resmi dicocokkan, dan PP 31/2026 belum dibaca). Aturan ini tidak pernah memblokir rekrutmen perorangan. Fase 4 hanya menyediakan data pernyataan disabilitas sukarela (M3.4) yang tersimpan di tingkat data `SPESIFIK` (F5.2).
- **M7.8 Pekerja anak dan remaja:** tanggal lahir di bawah 18 tahun pada penawaran atau onboarding memicu `PEKERJA_ANAK` (`wajib_hukum`, lantai `PERINGATAN`, `PERLU_CEK`): wajib persetujuan orang tua/wali yang diverifikasi (F13.3) dan larangan untuk kursi bertanda `pekerjaan_berbahaya` (atribut kursi F3.1). Jalur yang tersedia (Ps 106–110, riset 06 §2.5):
  - **pekerjaan ringan** (Ps 107): hanya 15–<18 tahun; izin tertulis **dan** perjanjian dengan orang tua/wali, sehingga orang tua/wali ikut menjadi pihak perjanjian; ≤3 jam/hari pada 06.00–18.00; tidak mengganggu sekolah; K3; upah dibayar;
  - **bakat dan minat** (Ps 109): ≤3 jam/hari dan 12 jam/minggu dengan akses pengawasan orang tua;
  - **bagian kurikulum/PKL** (Ps 108): minimal 14 tahun, kurikulum disahkan pejabat berwenang, petunjuk, bimbingan, pengawasan, dan K3. Batas 3 jam **tidak** berlaku di jalur ini;
  - di luar ketiganya, peringatan `PEKERJA_ANAK` menyebut tidak ada jalur yang cocok. Usia <15 tahun hanya bisa lewat Ps 108 (≥14) atau Ps 109. Onboarding menampilkan syarat pemisahan tempat kerja (Ps 110).
- **M7.9 TKA** (Ps 62–70, riset 06 §2.6): onboarding TKA memakai `register_izin_tka` dengan satu baris per dokumen. **RPTKA yang disahkan Menteri** dan **pengesahan penggunaan TKA** adalah dua dokumen terpisah, masing-masing bernomor dan bermasa berlaku.
  - Daftar lain: izin tinggal, penunjukan **pendamping WNI** (menunjuk orang/kursi), pelatihan, bahasa Indonesia, bukti dana kompensasi (DKPTKA), dan pemulangan. Pengingat muncul sebelum kedaluwarsa.
  - Pengecualian RPTKA Ps 62 ayat (4) (misalnya diplomat, kunjungan bisnis, menikah sah ≥5 tahun dengan WNI) dipilih eksplisit dengan bukti. Direksi/komisaris pemegang saham **tidak** ada di daftar itu.
  - Perjanjian hanya untuk jabatan dan waktu tertentu (Ps 62 ayat (5)); `PKWTT` memicu peringatan.
  - Kursi `fungsi_sdm = true` memicu `TKA_FUNGSI_SDM` di lowongan, penawaran, Lantik, Mutasi, dan Promosi. TKA yang sudah memangku kursi itu sebelum 28-10-2026 masuk daftar tinjauan hukum, tanpa vonis otomatis.
  - Tanpa dokumen lengkap, aturan `TKA_TANPA_IZIN` (`wajib_hukum`, `PERLU_CEK`) muncul di Pusat Kepatuhan. Angka rasio pendamping tidak ada di riset 06.
- **M7.10 Magang, internship, dan PKL** (riset 06 §2.4; bukan hubungan kerja). Penawarannya memakai template perjanjian program, bukan perjanjian kerja, dan tidak memuat masa percobaan:
  - `MAGANG` (Ps 36–38): peserta pencari kerja; penyelenggara LPK pemerintah/swasta atau program pemerintah dengan nomor persetujuan dan kerja sama; ≤6 bulan, 8 jam/hari, 40 jam/minggu; uang saku; **JKK dan JKM wajib**, JHT pilihan; sertifikat atau surat keterangan. Tanpa perjanjian, peserta berubah menjadi pekerja (Ps 37 ayat (10)), sehingga Lantik tanpa perjanjian memicu peringatan `MAGANG_TANPA_PERJANJIAN`;
  - `INTERNSHIP` (Permendiktisaintek 39/2025 jo. 10/2026): **kontrak internship** memuat perguruan tinggi, surat PT, pembimbing, status program, dan durasi yang ditetapkan PT. Uang saku dan asuransi program Magang Berdampak `TIDAK_DITEMUKAN`, sehingga field-nya ada tanpa nilai wajib;
  - `PKL`: surat sekolah, minimal 14 tahun, kurikulum, bimbingan, K3 (Ps 108; Permendikbud 50/2020, bukti pencabutan `TIDAK_DITEMUKAN`), dan persetujuan wali terverifikasi bila <18 tahun;
  - peserta yang diangkat bekerja mendapat `hubungan_kerja` baru lewat penawaran baru. Catatan program lamanya tidak diubah.
- **M7.11 Larangan menahan dokumen asli** (Ps 78–79, riset 06 §2.2): sistem tidak menyediakan status, field, atau templat "ijazah/dokumen asli ditahan" di rekrutmen, onboarding, maupun ikatan dinas. Tugas onboarding hanya meminta salinan dan verifikasi asli di tempat. Templat tenant yang memuat frasa penahanan dokumen sebagai jaminan memicu `DOKUMEN_ASLI_DITAHAN` (`wajib_hukum`, lantai `PERINGATAN`). Pengecualian hanya sertifikat dari pelatihan yang dibiayai pemberi kerja berdasarkan perjanjian tertulis, dan perjanjiannya wajib ditautkan (M17.2).

### M8. Kandidat internal, mutasi, dan promosi
- **M8.1** Lowongan bersumber internal tampil di menu karyawan dan kiosk. Karyawan tanpa akun bisa menyatakan minat di kiosk atau lewat atasan/HRD (proxy).
- **M8.2** Profil kandidat internal menampilkan **riwayat kursi** (F4.7), nilai kinerja `FINAL` per masa jabatan (M9), kompetensi, dan sertifikasi. Data spesifik tetap mengikuti F8.3–F8.4.
- **M8.3 Kerahasiaan:** tenant memilih apakah atasan saat ini diberi tahu saat bawahannya melamar internal. Defaultnya diberi tahu saat kandidat mencapai tahap wawancara user.
- **M8.4** Hasil kandidat internal yang diterima adalah aksi **Mutasi** atau **Promosi** (F4.1) yang dijalankan lewat RPC fondasi `mutasi()` atau `promosi()` dengan `idempotency_key`, bukan `hubungan_kerja` baru. Fase 4 tidak membuat jalur pemindahan kursi sendiri. Bila jenis hubungan kerja ikut berubah (misalnya PKWT menjadi PKWTT), sistem membuat versi `hubungan_kerja` baru dan menawarkan template jenis baru (F5.9). Validasi M6.3, M6.7, dan M7.9 berlaku sama untuk kandidat internal. Mutasi yang merugikan melewati jeda peninjauan buta H18 (M22.8).
- **M8.5** Kursi lama kandidat yang terisi otomatis menjadi "akan kosong" dan memunculkan saran permintaan baru (M1.7).

### 3.2 Penilaian kinerja lanjutan

### M9. Siklus penilaian dan nilai per masa jabatan
- **M9.1 Siklus:** tenant membuat siklus (misalnya "Tengah Tahun 2027", "Akhir Tahun 2027") dengan cakupan entitas/unit/grade, periode yang dinilai, dan fase berjadwal: `PERSIAPAN → PENILAIAN_DIRI → PENILAIAN_ATASAN → UMPAN_BALIK_360 (opsional) → KALIBRASI → PERCAKAPAN → FINAL`.
- **M9.2 Komponen nilai** dan bobotnya dikonfigurasi per siklus dan bisa berbeda per grade:
  - **Hasil (KPI):** dibaca dari `ringkasan_kpi` berstatus `FINAL` (G3.3, G7). Fase 4 **tidak** membuat kamus atau paket target kedua.
  - **Kompetensi** (M10).
  - **Umpan balik 360°** (M11), hanya sebagai masukan atau sebagai komponen berbobot, sesuai pilihan tenant.
- **M9.3 Nilai per masa jabatan:**
  - Unit penilaian adalah **masa jabatan × siklus**, bukan orang × siklus. Pemangku yang berganti kursi di tengah periode punya satu lembar per masa jabatan, dinilai oleh atasan kursi pada masa itu.
  - Masa jabatan yang lebih pendek dari ambang (konfigurasi tenant, usulan 3 bulan) ditandai "data terbatas" dan boleh dilewati dengan alasan.
  - **Nilai per orang** untuk laporan dan bonus = rata-rata nilai masa jabatan berbobot durasi. Rumusnya memakai mesin rumus G2 dan bisa diubah tenant.
  - Rangkap jabatan: setiap kursi dinilai terpisah. Tenant menentukan kursi utama atau pembobotan.
- **M9.4 Penilai:** diturunkan dari kursi atasan (F3.3). Pengesahan lembar penilaian dideklarasikan sebagai rute di mesin persetujuan F14, termasuk penanganan kursi atasan yang kosong. PLT/PLH boleh menilai bila tenant mengizinkan. Karyawan tanpa akun: penilaian diri boleh dilewati atau diisi lewat wawancara yang dicatat atasan via proxy, dan pengisi proxy tidak bisa menyetujuinya (F8.5).
- **M9.5 Keluaran:** `kinerja.nilai_akhir` dan `kinerja.predikat` setelah kalibrasi diterbitkan sebagai `ringkasan_kinerja` per orang per siklus dengan status `FINAL`, mengikuti kontrak G3.8 PRD Fase 2 kalkulator. Ringkasan ini berversi dan hanya dibaca kalkulator gaji bila `FINAL`.
  - Setiap komponen gaji memilih **secara eksplisit** satu sumber, `kpi.*` atau `kinerja.*`. Tidak ada pemilihan sumber otomatis.
  - Koreksi sesudah `FINAL` membuat versi baru dan memicu rapel (G3.6).
  - Keberatan mengikuti pola G7.8 dengan masa keberatan dari kunci rule set `MASA_KEBERATAN_NILAI_HARI` (14 hari).
  - Nilai kinerja berada di tingkat data `TERBATAS` (F5.2).
- **M9.6 Percakapan kinerja:** atasan mencatat ringkasan percakapan. Karyawan mengakui telah menerima nilai lewat akun atau kiosk (QR + PIN), dan boleh menambahkan tanggapan tertulis. Pengakuan bukan persetujuan atas nilai.
- **M9.7** Karyawan melihat nilai `FINAL` beserta rincian komponennya. Isian kalibrasi dan identitas penilai 360° tidak ditampilkan (M11.3).

### M10. Kompetensi per kursi dan grade
- **M10.1 Kamus kompetensi:** `kode`, nama, kelompok (inti, manajerial, teknis), definisi, dan tingkat 1–5 dengan indikator perilaku.
- **M10.2 Profil kompetensi** ditetapkan per grade (template) lalu diturunkan ke kursi dan bisa diedit per kursi. Setiap kompetensi punya **tingkat yang disyaratkan**. Profil berversi dan bitemporal. Tabel `profil_kompetensi` dimiliki fase 4 dan dipakai fase 5 untuk gap suksesi dan IDP; fase 5 tidak membuat tabel profil kompetensi sendiri.
- **M10.3** Penilaian kompetensi menghasilkan tingkat aktual per pemangku. **Gap** = tingkat disyaratkan − tingkat aktual, dan menjadi masukan kebutuhan pelatihan (M14.2).
- **M10.4** Profil kompetensi kursi dipakai ulang di scorecard rekrutmen (M5.1) dan deskripsi lowongan (M2.1).

### M11. Umpan balik 360° (opsional)
- **M11.1** Fitur `PENILAIAN_360` di-toggle per entitas/unit (F7.3). Bila mati, fase `UMPAN_BALIK_360` dilewati.
- **M11.2** Responden: atasan, rekan sejawat (kursi dengan atasan yang sama), bawahan, dan pihak lain yang diusulkan karyawan lalu disetujui atasan. Jumlah responden per lembar dibatasi.
- **M11.3 Anonimitas:** hasil per kelompok responden hanya ditampilkan bila jumlah responden kelompok itu mencapai ambang kunci rule set `AMBANG_RESPONDEN_360` (default 3; tenant hanya boleh menaikkan, tidak bisa di bawah 3). Data 360° berada di tingkat data `TERBATAS` (F5.2). Kelompok di bawah ambang digabung atau disembunyikan. Komentar bebas ditampilkan tanpa identitas. Atasan langsung boleh tidak anonim bila tenant mengaturnya.
- **M11.4** Identitas responden tersimpan terenkripsi untuk keperluan audit dan penyalahgunaan, dan hanya bisa dibuka lewat prosedur dua orang yang tercatat. Membukanya tercatat di `log_akses_baca`.
- **M11.5** Responden tanpa akun mengisi lewat kiosk. Pengisian lewat proxy **tidak** diizinkan untuk 360° karena merusak anonimitas.

### M12. Kalibrasi
- **M12.1 Panduan distribusi:** tenant boleh menetapkan distribusi acuan per predikat (misalnya A 10%, B 25%, C 50%, D 15%). Defaultnya acuan saja. Mode distribusi paksa adalah kebijakan perusahaan (`PERUSAHAAN.*`) yang hanya memberi peringatan bila sebaran menyimpang, dengan alasan wajib.
- **M12.2 Sesi kalibrasi:** tabel `sesi_kalibrasi` dan `peserta_kalibrasi` dimiliki fase 4. Kolom `jenis` bernilai `KINERJA` untuk kalibrasi nilai kinerja di fase ini, atau `TALENTA` untuk kalibrasi 9-box yang dipakai fase 5. Sesi dibuat per kelompok (unit, grade, atau gabungan), dengan fasilitator HRD dan peserta (pemangku kursi atasan dalam cakupan). Tampilan memuat sebaran awal, daftar nama per predikat, dan perbandingan antarpenilai.
- **M12.3 Jejak perubahan:** setiap perubahan nilai di sesi menyimpan nilai sebelum, nilai sesudah, aktor, alasan berkategori, dan waktu. Jejak ini append-only dan masuk audit F9. Notulen sesi dan daftar hadir tersimpan.
- **M12.4** Sesi ditutup oleh fasilitator. Nilai baru berlaku setelah disetujui pemilik siklus (orang kedua) lewat rute persetujuan di mesin F14. Penilai asli diberi tahu perubahan atas penilaiannya.
- **M12.5** Peserta tidak bisa mengkalibrasi nilainya sendiri. Bila karyawan yang dinilai hadir sebagai peserta, barisnya disembunyikan darinya.

### M13. PIP (rencana perbaikan kinerja)
- **M13.1** PIP diusulkan atasan (kursi) dan wajib disetujui HRD lewat rute persetujuan di mesin F14. Isinya: area kinerja, sasaran yang terukur, dukungan yang diberikan (pelatihan, pendampingan, sumber daya), durasi (konfigurasi tenant, usulan 30–90 hari), dan jadwal tinjauan berkala.
- **M13.2** Syarat pengajuan (`cek_kepatuhan`, mode `PERINGATAN`): ada dasar data (nilai `FINAL`, catatan kinerja, atau capaian KPI) dan sasaran yang bisa diukur. PIP untuk karyawan yang sedang cuti melahirkan, sakit berkepanjangan, atau dalam masa sengketa memicu peringatan tambahan (`PERLU_CEK`). Aturan `PIP_LARANGAN_PHK` menampilkan pengingat Ps 230 (10 alasan yang dilarang menjadi dasar PHK, antara lain sakit ≤12 bulan, hamil, menikah, kegiatan serikat, dan mengadukan pidana; riset 06 §2.11). Fakta kesehatan, kehamilan, atau serikat tidak ditampilkan ke atasan: atasan hanya melihat "konsultasikan ke HRD", dan rinciannya hanya bagi HRD yang berhak atas data `SPESIFIK`.
- **M13.3** Karyawan mengakui PIP lewat akun atau kiosk (QR + PIN), boleh menambahkan tanggapan tertulis, dan menerima salinan. Penolakan mengakui dicatat apa adanya oleh HRD dengan saksi.
- **M13.4** Setiap tinjauan mencatat kemajuan per sasaran, bukti, dan catatan kedua pihak. Semua versi tersimpan.
- **M13.5** Hasil: `BERHASIL`, `DIPERPANJANG` (dengan batas jumlah perpanjangan), `TIDAK_BERHASIL`, atau `DIHENTIKAN` (misalnya karena mutasi).
- **M13.6 PIP bukan alat PHK otomatis.** Hasil `TIDAK_BERHASIL` **tidak** memicu aksi apa pun secara otomatis: tidak ada surat peringatan, perubahan status kepegawaian, atau penghitungan pesangon. Tindak lanjut apa pun adalah proses manual terpisah di H17 (disiplin) atau H16 (keluar karyawan) dengan syarat hukumnya sendiri (`PERLU_CEK`). PHK karena pelanggaran mensyaratkan **SP1, SP2, dan SP3 berturut-turut**, masing-masing paling lama 6 bulan kecuali ditetapkan lain (Ps 231 huruf k, riset 06 §2.11). PIP, tinjauan PIP, dan pengakuan PIP **bukan** surat peringatan dan tidak dihitung sebagai SP. UI menampilkan penegasan ini di halaman hasil PIP.
- **M13.7** PIP berada di tingkat data `TERBATAS` (F5.2): hanya terlihat oleh karyawan, atasan pengusul, HRD yang berhak, dan Auditor. Atasan pengganti setelah reshuffle mewarisi PIP yang berjalan sebagai data kursi, dengan pemberitahuan ke karyawan.

### 3.3 Pelatihan dan pengembangan

### M14. Katalog dan kebutuhan pelatihan
- **M14.1 Katalog:** `kode`, judul, jenis (internal, eksternal, e-learning, on-the-job), penyelenggara/vendor, durasi, biaya standar, kompetensi dan tingkat yang dikembangkan (M10), sertifikat yang dihasilkan (M16), prasyarat, dan apakah wajib.
- **M14.2 Kebutuhan pelatihan otomatis:** sistem menyusun daftar kebutuhan dari:
  - gap kompetensi pemangku terhadap profil kursi (M10.3);
  - sertifikasi wajib kursi yang belum dimiliki atau akan kedaluwarsa (M16);
  - pelatihan wajib per kursi atau jenis hubungan kerja (misalnya orientasi, K3);
  - sasaran PIP (M13.1).

  Setiap kebutuhan menautkan pelatihan katalog yang cocok. Daftar ini adalah usulan; HRD dan atasan memutuskan.
- **M14.3** Rekap kebutuhan per unit dan per kompetensi menjadi masukan rencana pelatihan tahunan dan anggaran (M18).

### M15. Rencana pengembangan individu (IDP), pendaftaran, dan kehadiran
- **M15.1 IDP** per orang per tahun: sasaran pengembangan, kompetensi target, kegiatan (pelatihan katalog, penugasan, mentoring), tenggat, dan status. IDP dibuat karyawan atau atasan dan disetujui atasan. Karyawan tanpa akun: IDP disusun atasan lewat proxy dan bisa dilihat di kiosk. Tabel `idp` dan `kegiatan_idp` dimiliki fase 4. Fase 5 membaca IDP dan hanya menambah tautan ke penerus kursi (suksesi).
- **M15.2 Sesi pelatihan:** jadwal, lokasi atau tautan, kapasitas, fasilitator, dan daftar tunggu.
- **M15.3 Pendaftaran:** oleh karyawan, atasan, atau HRD (massal). Persetujuan dideklarasikan sebagai rute di mesin persetujuan F14 dengan kondisi kursi atasan dan ketersediaan anggaran. Pelatihan wajib didaftarkan langsung tanpa persetujuan.
- **M15.4 Kehadiran:**
  - kiosk (NIK + PIN atau QR, F11.2) yang dipasang di ruang pelatihan dalam mode sesi pelatihan;
  - QR sesi yang dipindai karyawan berakun;
  - daftar hadir oleh fasilitator, termasuk vendor lewat tautan bertoken berjangka waktu;
  - impor daftar hadir dan nilai dari vendor.
- **M15.5** Pelatihan pada jam kerja atau di luar jam kerja ditandai. Pelatihan di luar jam kerja yang diwajibkan perusahaan memunculkan informasi ke modul lembur/absensi (`PERLU_CEK` apakah dihitung waktu kerja).
- **M15.6 Evaluasi:** reaksi peserta (survei singkat, bisa di kiosk) dan hasil belajar (pre/post-test atau nilai vendor). Kelulusan menentukan apakah sertifikat atau kompetensi diperbarui.

### M16. Sertifikasi wajib per kursi
- **M16.1 Kamus sertifikasi:** `kode`, nama, penerbit (misalnya lembaga sertifikasi profesi berlisensi BNSP, Kemnaker untuk Ahli K3/operator, lembaga lain), dasar hukum bila wajib (`PERLU_CEK` per jenis; contoh UU 1/1970 tentang Keselamatan Kerja beserta peraturan pelaksananya, PP 10/2018 tentang BNSP), masa berlaku default, dan apakah perlu diperbarui.
- **M16.2 Syarat per kursi:** kursi atau profil grade menyebut sertifikasi yang wajib, dengan tanda `wajib_hukum` (misalnya operator alat angkat) atau `kebijakan_perusahaan`.
- **M16.3 Sertifikat per orang:** nomor, penerbit, tanggal terbit, tanggal kedaluwarsa, berkas bukti, dan status verifikasi (`DIUNGGAH`/`DIVERIFIKASI_HRD`). Sertifikat melekat pada **orang**, bukan kursi, sehingga ikut pindah saat mutasi. Tabel `sertifikat_orang` dimiliki fase 4 dan menjadi satu-satunya catatan sertifikasi; PRD Fase 1 merujuk tabel ini.
- **M16.4 Validasi** `SERTIFIKASI_WAJIB_KURSI` lewat `cek_kepatuhan` saat Lantik, Mutasi, Promosi, dan setiap hari untuk pemangku berjalan. Untuk sertifikasi `wajib_hukum` lantainya `PERINGATAN`. Pemangku dengan sertifikat kedaluwarsa muncul di Pusat Kepatuhan.
- **M16.5 Pengingat:** H-90, H-30, dan H-7 sebelum kedaluwarsa ke karyawan, atasan, dan HRD. Ambang bisa diubah lewat konfigurasi tenant. Karyawan tanpa akun melihat status sertifikatnya di kiosk dan menerima pengingat cetak lewat atasan.
- **M16.6** Lulus pelatihan katalog yang menghasilkan sertifikat internal membuat catatan sertifikat otomatis. Sertifikat eksternal tetap wajib diunggah dan diverifikasi.

### M17. Ikatan dinas
- **M17.1** Perjanjian ikatan dinas dibuat untuk pelatihan atau pendidikan bernilai di atas ambang tenant. Isinya: pelatihan terkait, biaya yang ditanggung perusahaan (rincian), masa ikatan (bulan), tanggal mulai ikatan (default tanggal selesai pelatihan), cara pengembalian, dan pengecualian (misalnya PHK oleh perusahaan, meninggal).
- **M17.2** Perjanjian dibuat dari template dokumen, wajib ditandatangani karyawan **sebelum** pelatihan dimulai, memuat tanggal berlaku dan tanggal dibuat, dan tersimpan sebagai dokumen berversi. Pengakuan lewat kiosk wajib QR + PIN.
- **M17.3 Perhitungan pengembalian prorata (default, bisa diubah per perjanjian):**
  `pengembalian = biaya_ditanggung × (sisa_bulan_ikatan / total_bulan_ikatan)`, dibulatkan ke bawah per rupiah. Rumus memakai mesin G2 dan versi rumus tersimpan di perjanjian.
- **M17.4 Status hukum `PERLU_CEK`:** UU 27/2026 tidak mengatur nilai, masa, maupun penagihan ikatan dinas (riset 06 §2.10). Kewajaran nilai dan cara penagihan menunggu opini hukum perdata. UU hanya menyebut syarat resign "tidak terikat dalam ikatan dinas" (Ps 231 huruf i angka 2) dan pengecualian sertifikat pelatihan (Ps 78 ayat (2)). Resign dalam masa ikatan menampilkan `RESIGN_IKATAN_DINAS` (`wajib_hukum`, `PERINGATAN`, `PERLU_CEK`, `PRIMER`) tanpa memblokir atau menolak otomatis. Seluruh fitur ini menampilkan badge `PERLU_CEK`, dan perjanjian tidak boleh memakai ijazah atau dokumen asli sebagai jaminan (M7.11).
- **M17.5 Tidak ada potongan otomatis.** Saat karyawan berhenti dalam masa ikatan, sistem hanya **menghitung** nilai pengembalian dan menampilkannya di daftar periksa hak akhir. Memotong dari upah atau hak akhir hanya terjadi lewat komponen run khusus (G4.7) yang dibuat HRD secara eksplisit, dengan dasar perjanjian tertulis dan total seluruh potongan tunduk `POTONGAN_MAKS_50` (≤50% tiap pembayaran upah, PP 36/2021 Ps 63–65, riset 06 §2.10). Golongan potongan ikatan dinas dan penerapan batas itu pada hak akhir `PERLU_CEK`. Sisa yang tidak dipotong dicatat sebagai piutang di luar payroll.
- **M17.6** Perjanjian, perhitungan, dan setiap perubahannya masuk audit. Mengubah biaya atau masa ikatan setelah ditandatangani membuat versi baru yang wajib diakui ulang karyawan.

### M18. Anggaran pelatihan
- **M18.1** Anggaran per tahun per entitas dan cost center/unit, opsional dipecah per kategori (wajib, teknis, kepemimpinan).
- **M18.2** Pemakaian dihitung dalam tiga lapis: **direncanakan** (rencana tahunan), **terikat** (pendaftaran disetujui), dan **terealisasi** (biaya aktual dicatat setelah pelatihan).
- **M18.3** Pendaftaran yang melampaui sisa anggaran memicu kebijakan `PERUSAHAAN.ANGGARAN_PELATIHAN` (default `PERINGATAN`, bisa `BLOKIR`). Pelatihan bertanda wajib hukum tidak pernah diblokir oleh anggaran, hanya diberi peringatan.
- **M18.4** Laporan: anggaran vs realisasi per unit, biaya per peserta, jam pelatihan per karyawan, dan nilai ikatan dinas berjalan. Ekspor untuk Finance mengikuti pola rekap G4.6.

### M19. Toggle, kanal, dan antarmuka
- **M19.1 Katalog fitur** (F7.1) yang ditambahkan fase 4, dengan modul Tingkat 1, syarat akun, dan kanal. Fase 4 memakai enam kode modul dari katalog modul fondasi (F7.2): `REKRUTMEN`, `KINERJA`, `PELATIHAN`, `ASET`, `KOMUNIKASI`, dan `HUBUNGAN_INDUSTRIAL`. Kolom golongan mengikuti F15: `UMUM_KARYAWAN`, `PERAN`, atau `KHUSUS_JABATAN` (rinciannya di M19.6).

  | Kode fitur | Modul | Syarat akun | Kanal |
  |---|---|---|---|
  | `REKRUT_PERMINTAAN`, `REKRUT_PIPELINE`, `REKRUT_PENAWARAN` | `REKRUTMEN` | `WAJIB` | `WEB`, `MOBILE` |
  | `PORTAL_KARIER` | `REKRUTMEN` | (publik, tanpa login) | `PUBLIK` |
  | `LAMARAN_INTERNAL` | `REKRUTMEN` | `OPSIONAL` | `WEB`, `MOBILE`, `KIOSK`, `PROXY` |
  | `ONBOARDING_KARYAWAN` | `REKRUTMEN` | `TANPA_AKUN` | `WEB`, `KIOSK`, `PROXY`, `CETAK` |
  | `PENILAIAN_KINERJA` | `KINERJA` | `OPSIONAL` | `WEB`, `MOBILE`, `KIOSK` (lihat), `PROXY` |
  | `PENILAIAN_360` | `KINERJA` | `OPSIONAL` | `WEB`, `MOBILE`, `KIOSK` (tanpa `PROXY`) |
  | `KALIBRASI` | `KINERJA` | `WAJIB` | `WEB` |
  | `PIP` | `KINERJA` | `OPSIONAL` | `WEB`, `KIOSK` (akui), `CETAK` |
  | `PELATIHAN`, `IDP`, `SERTIFIKASI` | `PELATIHAN` | `OPSIONAL` | `WEB`, `MOBILE`, `KIOSK`, `PROXY` |
  | `IKATAN_DINAS` | `PELATIHAN` | `OPSIONAL` | `WEB`, `KIOSK` (akui), `CETAK` |
  | Aset sendiri (`UMUM_KARYAWAN`) | `ASET` | `TANPA_AKUN` | `WEB`, `MOBILE`, `KIOSK`, `PROXY`, `CETAK` |
  | `ASET.SERAH_TERIMA`, `ASET.KELOLA_STOK`, `ASET.SETUJUI_HAPUS` | `ASET` | `WAJIB` | `WEB` |
  | Baca pengumuman (`NOTIFIKASI.BACA_WAJIB` untuk yang wajib baca, `UMUM_KARYAWAN`) | `KOMUNIKASI` | `TANPA_AKUN` | `WEB`, `MOBILE`, `KIOSK`, `CETAK` |
  | `PENGUMUMAN.TERBITKAN`, `PENGUMUMAN.SETUJUI_LUAS` | `KOMUNIKASI` | `WAJIB` | `WEB` |
  | `PERATURAN.BACA` (PP/PKB, `hak_hukum`) | `INTI` (H18) | `TANPA_AKUN` | `WEB`, `MOBILE`, `KIOSK`, `CETAK` |
  | `SERIKAT.SENDIRI` (`hak_hukum`) | `HUBUNGAN_INDUSTRIAL` | `TANPA_AKUN` | `WEB`, `KIOSK` |
  | `LKS.KELOLA`, `PERUNDINGAN.KELOLA`, `PERSELISIHAN.KELOLA` | `HUBUNGAN_INDUSTRIAL` | `WAJIB` | `WEB` |

  Mematikan modul tidak menutup data lama dan kanal wajib `hak_hukum` (F7.6).

- **M19.2** Semua akses memakai `fitur_aktif()` (F7.6), dan toggle mengikuti tingkatnya di PRD Fase 0 (F7). Fitur `KHUSUS_JABATAN` juga melewati Tingkat 4 (F15): harus ada `fitur_kursi` aktif pada kursi aktif, divalidasi server tiap statement, lewat satu sumber `fitur_khusus_saya(kanal)`.
- **M19.3 Antarmuka** mengikuti F12: Material 3 palet hijau–biru, Motion (kartu kandidat → detail dengan shared layout, seret kanban), menu konteks per objek (kandidat, lowongan, lembar penilaian, sesi pelatihan, sertifikat), dan setiap aksi juga punya tombol yang terlihat (F12.5). Papan kanban punya alternatif keyboard dan daftar untuk WCAG 2.2 AA (kriteria 2.5.7 gerakan seret).
- **M19.4 Registri kode aturan** (audit akhir #23): semua kode aturan ada di registri tunggal F10 (kode, pemilik, pemakai, lantai, predikat, `status_verifikasi`, `tingkat_bukti`), dan CI menolak kode yang tidak terdaftar. Kode milik fase 4: `REKRUT_KURSI_TIDAK_DIANGGARKAN`, `IKLAN_DISKRIMINATIF`, `IKLAN_TKA`, `IKLAN_PEKERJA_ANAK`, `LOWONGAN_LAPOR` (ditampilkan di P11), `PERJANJIAN_ISI_MINIMAL`, `DOKUMEN_ASLI_DITAHAN`, `MAGANG_TANPA_PERJANJIAN`, `TKA_TANPA_IZIN`, `PIP_LARANGAN_PHK`, `RESIGN_IKATAN_DINAS`, `SERTIFIKASI_WAJIB_KURSI`. Kode yang hanya dipakai: `PKWT_DURASI`, `PKWT_TANPA_TULISAN`, `PKWT_PENCATATAN`, `PKWT_PERPANJANGAN_H7`, `TKA_FUNGSI_SDM`, `PEKERJA_ANAK`, `UPAH_MINIMUM`, `UPAH_POKOK_75`, `UPAH_PERCOBAAN`, `POTONGAN_MAKS_50`, `KUOTA_DISABILITAS`, serta `PKWT_PERCOBAAN`, `PKWTT_PERCOBAAN_DURASI`, `PKWT_DASAR_PEKERJAAN`, `TKA_PKWTT`, `MAGANG_DURASI_6_BULAN`, `MAGANG_PENYELENGGARA`, `INTERNSHIP_SYARAT`, dan `PKL_SYARAT`. Bila registri F10 menetapkan pemilik atau nama lain, registri yang dipakai. Kode baru v0.5: `LKS_BIPARTIT_WAJIB` (`wajib_hukum`, predikat ≥10 pekerja **dan bukan mikro/kecil** (Ps 171 ayat (2), Tafsir), Ps 171–172), `PERSELISIHAN_TENGGAT` (`wajib_hukum`), `ASET_POTONGAN_TANPA_DASAR` (`wajib_hukum`, PP 36/2021 Ps 63–65), `ASET_BELUM_KEMBALI` dan `PENGUMUMAN_WAJIB_BACA` (anjuran, `PERINGATAN`; tidak menahan hak), serta `SERIKAT_TIDAK_DINILAI` (`KEBIJAKAN_PLATFORM`, menolak). Yang hukum berlantai `PERINGATAN` dan berstatus `PERLU_CEK`; kecuali yang tertulis, lantai mengikuti F10.11. `PP_WAJIB`, `PP_PENDAPAT_PEKERJA`, `PP_PEMBAGIAN`, dan `PKB_PEMBAGIAN` milik fase 1. `PP_PEMBARUAN` hanya dipakai (pemilik P11/H18).
- **M19.5 Atribut pengubah predikat `wajib_hukum`** (audit akhir #6): perubahan `fungsi_sdm`, `pekerjaan_berbahaya`, skala usaha, jenis badan, atau risiko K3 yang diajukan dari layar fase 4, serta tanda `wajib_hukum` pada syarat sertifikasi (M16.2), memakai alur fondasi (`ATRIBUT_PREDIKAT_UBAH`, F10.10): orang kedua (F14), bukti, berlaku maju saja, tampil di Pusat Kepatuhan, dan notifikasi ke kontak kepatuhan. Layar rekrutmen dan onboarding tidak punya jalur tulis langsung.
- **M19.6 Fitur khusus jabatan** (F15; nama dan sifat dari registri tunggal F7.10, golongan `KHUSUS_JABATAN`, kanal `WEB`, akun wajib). Pemegang contoh adalah usulan isi `paket_fitur_jabatan`, bukan keputusan. Kode hanya didapat lewat `fitur_kursi`, bukan peran, kelas, atau penugasan orang. Fase 4 tidak membuat kode di luar F7.10.

  | Kode (F7.10) | Aksi | Cakupan (subcakupan) | Mode dan penanda | Kelas | Pemegang contoh (usulan) |
  |---|---|---|---|---|---|
  | `REKRUT.TERBITKAN_LOWONGAN` | Terbitkan, tutup, catat lapor (M2) | Entitas | `EKSKLUSIF` | – | Staf Rekrutmen |
  | `REKRUT.KIRIM_PENAWARAN` | Kirim/cabut penawaran (M6) | Entitas | `EKSKLUSIF` | U | Staf Rekrutmen |
  | `KONTRAK.PROSES_PKWT` | Catat bukti pencatatan (M6.7) | Entitas | `EKSKLUSIF`, K | – | Staf Hubungan Industrial |
  | `TKA.KELOLA_REGISTER` | Kelola dokumen TKA (M7.9) | Entitas | `EKSKLUSIF`, K | – | Staf Hubungan Industrial |
  | `SERTIFIKAT.VERIFIKASI` | Verifikasi (M16.3) | Unit | `EKSKLUSIF`, K, C | – | Staf Pelatihan |
  | `IKATAN_DINAS.KELOLA` | Buat, hitung pengembalian (M17) | Entitas | `EKSKLUSIF` | U | Manajer HRD |
  | `PELATIHAN.ATUR_ANGGARAN` | Atur anggaran (M18) | Entitas | `EKSKLUSIF` | U | Manajer HRD |
  | `KINERJA.FASILITASI_KALIBRASI` | Pimpin dan tutup sesi `KINERJA` (M12) | Entitas (`SIKLUS`) | `BERSAMA` | – | Manajer HRD |
  | `KINERJA.SAHKAN_KALIBRASI` | Sahkan (M12.4) | Entitas (`SIKLUS`) | `EKSKLUSIF`, K, C, X | – | Direktur HRD |
  | `KINERJA.BUKA_RESPONDEN_360` | Buka identitas responden (M11.4), dua orang | Entitas | `BERSAMA`, 2, X | S | Direktur HRD, Auditor Internal |
  | `ASET.SERAH_TERIMA` | Serahkan, terima kembali (M20) | Unit (`LOKASI`) | `EKSKLUSIF`, C | – | Kepala Unit |
  | `ASET.KELOLA_STOK` | Katalog dan stok (M20) | Entitas | `EKSKLUSIF` | – | Staf Umum |
  | `ASET.SETUJUI_HAPUS` | Setujui penghapusan (M20) | Entitas | `EKSKLUSIF`, C | – | Manajer HRD |
  | `PENGUMUMAN.TERBITKAN` | Terbitkan, tarik (M21) | Entitas/unit | `EKSKLUSIF` | – | Manajer HRD, Kepala Unit untuk unitnya |
  | `PENGUMUMAN.SETUJUI_LUAS` | Setujui sasaran seluruh entitas (M21) | Entitas | `EKSKLUSIF`, C | – | Direktur HRD |
  | `LKS.KELOLA` | Kelola LKS (M22) | Entitas | `EKSKLUSIF` | – | Staf Hubungan Industrial |
  | `PERUNDINGAN.KELOLA` | Kelola perundingan (M22) | Entitas | `EKSKLUSIF` | – | Staf Hubungan Industrial |
  | `PERSELISIHAN.KELOLA` | Kelola kasus (M22) | Entitas | `EKSKLUSIF`, K, C | – | Staf Hubungan Industrial |
  | `PERSELISIHAN.SETUJUI_TUTUP` | Setujui penutupan (M22) | Entitas | `EKSKLUSIF`, C | – | Direktur/Manajer HRD |
  | `SERIKAT.KELOLA_KEANGGOTAAN` | Catat keanggotaan atas permintaan (M22.2) | Entitas | `EKSKLUSIF`, X | S | Staf Hubungan Industrial |

  - Penanda: **K** = kritis, **C** = `perlu_pengganti_konflik`, **X** = `tidak_untuk_plt`, **2** = `min_kursi_efektif` 2; U = `UANG`, S = `SPESIFIK` (keduanya wajib MFA). Nama, mode, dan cakupan mengikuti F7.10 bila berbeda dengan teks.
  - `EKSKLUSIF` bertanda K atau C wajib punya kursi `CADANGAN` (kursi dan orang berbeda). Cadangan aktif hanya selama pemegang utama tidak efektif (F15.15–F15.16); untuk C juga saat pemegang utama berkonflik, **untuk objek itu saja**. Tanpa cadangan, go-live modul ditolak (`FITUR_KRITIS_TANPA_CADANGAN`). Dua orang tidak pernah memakai fitur yang sama pada saat sama. Penanda X pada fitur kritis diganti perannya oleh `CADANGAN`.
  - Cakupan yang lebih sempit dari subcakupan F7.10 (populasi sesi, jenis objek) diperiksa RPC dan **tidak dijamin database**.
  - Kelas C tidak memegang fitur khusus; kanal kiosk dan proxy tidak dipakai untuk fitur khusus. Kursi `KUOTA` berpemangku lebih dari satu tidak boleh memegang `EKSKLUSIF`.
  - PLT yang efektif menangguhkan fitur pemangku definitif; PLH hanya aktif saat definitif tidak efektif. Tugas kursi lain milik orang rangkap tampil sebagai lencana jumlah tanpa isi. Policy memakai `unit_fitur_saya(kode, aksi, kanal)` dan `kursi_aktif_saya()`, bukan `kursi_saya()`.
  - Langkah pengajuan berfitur (F14.11) hanya disetujui pemegang `fitur_wajib` pada kursi aktif; delegasi bebas, eskalasi, dan kursi kosong hanya menuju pemegang sah lain atau `CADANGAN`, selain itu tertahan dengan peringatan. Pemisahan tugas dihitung per orang.
  - Dipakai dari pemilik lain: `PERATURAN.SETUJUI` (H18, rute `LKS_PP_PENGESAHAN`) dan `GAJI.SETUJUI_PENEMPATAN` (rute `ASET_POTONGAN_AJUKAN`).
  - Tetap `UMUM_KARYAWAN`, yang merupakan `hak_hukum` tidak bisa dijadikan khusus atau dimatikan: `KINERJA.SENDIRI`, `SERIKAT.SENDIRI`, `SANGGAH.AJUKAN`, `PERATURAN.BACA`, `NOTIFIKASI.BACA_WAJIB`, `PENGADUAN.BUAT`; juga IDP, sertifikat, pengakuan PIP, dan aset sendiri mengikuti modulnya.
  - Tetap rute kursi atau hak bawaan: mengusulkan permintaan, mewawancara, menilai bawahan. Pengajuan fase 4 tanpa `fitur_wajib` (permintaan tenaga kerja, penawaran, pengesahan penilaian, PIP, pendaftaran pelatihan) memakai F14.1–F14.9.
  - Widget F18 fase 4: lowongan belum dilapor, sertifikat habis, aset belum kembali, tenggat perselisihan, pengumuman belum dibaca.
- **M19.7 Jenis pengajuan F14 dan langkah berfitur** (terdaftar di F14.10–F14.11): `ASET_HAPUS` setujui `ASET.SETUJUI_HAPUS` (bukan pemegang dan bukan pencatat); `ASET_POTONGAN_AJUKAN` (UANG) setujui `GAJI.SETUJUI_PENEMPATAN` (bukan pencatat kehilangan); `PENGUMUMAN_TERBIT_LUAS` setujui `PENGUMUMAN.SETUJUI_LUAS` (bukan penulis); `LKS_PP_PENGESAHAN` setujui `PERATURAN.SETUJUI` (bukan penyusun); `PERSELISIHAN_TUTUP` setujui `PERSELISIHAN.SETUJUI_TUTUP` (bukan penangan dan bukan pihak); `KALIBRASI_PENGESAHAN` sahkan `KINERJA.SAHKAN_KALIBRASI` (bukan fasilitator). `FITUR_KURSI_UBAH` dan `PAKET_FITUR_UBAH` milik fondasi.

### 3.4 Aset kerja, komunikasi, dan hubungan industrial

### M20. Aset kerja
Modul `ASET`. Bukan akuntansi aset tetap: tidak ada penyusutan, nilai buku, atau jurnal.
- **M20.1 Katalog dan jenis:** `kode`, nama, kategori, foto, satuan, `melekat_ke` (`KURSI` atau `ORANG`, **dipilih per jenis**), wajib kembali, masa pakai acuan, dan nilai penggantian (nominal, tidak terlihat oleh pemegang lain). Jenis berseri punya satu baris per unit fisik (kode unik tenant + QR/label cetak); jenis habis pakai dihitung stok.
- **M20.2 Aset melekat kursi** tetap di kursi saat pemangku berganti: Copot memunculkan serah terima, Lantik memunculkan penerimaan untuk pemangku baru, dalam transaksi atau tugas yang mengikuti F4.4. **Aset melekat orang** ikut orang saat mutasi dan wajib kembali saat keluar. Mengubah jenis melekat tidak memindahkan aset yang beredar.
- **M20.3 Serah terima:** Berita Acara dari F16 (kondisi, foto, kelengkapan, tanggal berlaku dan tanggal dibuat), dipicu oleh kursi pemegang `ASET.SERAH_TERIMA`. Penerima mengakui lewat akun, kiosk QR + PIN, atau cetak dengan saksi. Menyerahkan ke diri sendiri ditolak. Pengakuan bisa disanggah dalam `MASA_SANGGAH_HARI`.
- **M20.4 Pengembalian dan kondisi:** status `TERSEDIA`, `DIPINJAMKAN`, `DIKEMBALIKAN`, `RUSAK`, `HILANG`, `DIHAPUS`. Riwayat penuh per aset, append-only. Kondisi dinilai petugas dan bisa ditanggapi karyawan. Scan QR membuka riwayat bagi yang berhak.
- **M20.5 Kehilangan/kerusakan:** laporan oleh pemegang, petugas, atau kiosk, dengan kronologi dan bukti. Status `HILANG` **tidak** membuat potongan. Potongan ganti rugi hanya diusulkan lewat `ASET_POTONGAN_AJUKAN` dengan dasar PK/PP/PKB atau perjanjian tertulis (PP 36/2021 Ps 63–65, riset 06 §2.10, `PERLU_CEK`); tanpa dasar memicu `ASET_POTONGAN_TANPA_DASAR`. Nilai akhir tetap tunduk `POTONGAN_MAKS_50` lintas potongan.
- **M20.6 Stok sederhana:** saldo per lokasi, masuk/keluar, stok minimum, dan opname dengan selisih beralasan. Stok tidak boleh negatif (dijaga database).
- **M20.7 Tautan H16:** clearance H16 membaca daftar aset orang dan kursi (`ASET_BELUM_KEMBALI`, `PERINGATAN` tanpa menahan hak). Clearance yang belum selesai **tidak menahan** hak akhir, surat keterangan kerja, atau pengembalian dokumen asli. Kasbon tetap milik G8.
- **M20.8** Karyawan melihat aset yang dipegangnya di akun atau kiosk (`UMUM_KARYAWAN`), termasuk kewajiban pengembaliannya.

### M21. Pengumuman dan peraturan perusahaan
Modul `KOMUNIKASI`. Bagian PP/PKB adalah modul `INTI`.
- **M21.1 Sasaran:** entitas, unit (beserta anak), kursi, grade, atau kelas A/B/C. Sasaran dihitung saat terbit dan saat pemangku baru dilantik selama masa berlaku. Atribut sensitif, keanggotaan serikat, dan status hubungan pribadi tidak bisa menjadi sasaran.
- **M21.2 Siklus:** `DRAF → DIJADWALKAN → TERBIT → DITARIK | BERAKHIR`. Penjadwalan memakai zona `hari_ini(entitas)`/jam lokal entitas. Isi terbit tidak diubah; koreksi menerbitkan versi baru, dan versi lama tetap ada di arsip. Sasaran seluruh entitas memakai `PENGUMUMAN_TERBIT_LUAS`.
- **M21.3 Penerbit** = fitur khusus jabatan `PENGUMUMAN.TERBITKAN` (M19.6). Kepala Unit hanya untuk unitnya. Penulis, penerbit, dan kursi aktif tercatat.
- **M21.4 Wajib baca:** tanda baca per orang dan versi, lewat akun atau kiosk (NIK + PIN/QR). Tanda baca bukan persetujuan atas isi dan tidak dipakai sebagai dasar sanksi otomatis. Laporan belum baca hanya bagi penerbit dan HRD, dengan `AMBANG_ANONIMITAS_K` untuk agregat lintas unit. Pengingat lewat F17.
- **M21.5 Lampiran** dipindai malware, dibatasi tipe dan ukurannya (pola M3.8). Pengumuman tidak memuat data pribadi orang lain, nominal, atau data `SPESIFIK`; validasi pola nomor identitas dan rekening memunculkan `PERINGATAN`.
- **M21.6 PP/PKB:** berkas, masa berlaku (PP ≤2 tahun, Ps 175–184, riset 06 §2.13), salinan, dan tanda terima adalah milik **H18**. M21 menampilkan tautan `PERATURAN.BACA` di daftar pengumuman, kiosk, dan onboarding, dan menerbitkan pengumuman saat PP/PKB baru disahkan (dipicu H18/M22.4). Tidak ada tabel PP/PKB kedua. Modul `KOMUNIKASI` Off tidak mematikan akses PP/PKB.
- **M21.7** Pengumuman tidak menggantikan pemberitahuan hukum per orang (SP, PHK, perpanjangan PKWT). Itu tetap lewat F16/F17 dan alurnya masing-masing.

### M22. Hubungan industrial
Modul `HUBUNGAN_INDUSTRIAL`. Hasilnya alat bantu dan catatan, **bukan nasihat hukum**. Ps 187–226 (PKB, serikat, mogok, penutupan) baru dibaca sekilas (riset 06 §0), jadi tenggat, syarat, dan akibat dari bagian itu `PERLU_CEK` dan tidak punya nilai bawaan.
- **M22.1 Serikat:** nama, nomor pencatatan dan bukti, pengurus, masa bakti, kontak, dan kursi perwakilan. Data pengurus bertugas bersifat organisasi; keanggotaan orang lain bukan.
- **M22.2 Keanggotaan:** sukarela, dinyatakan dan dicabut oleh karyawan sendiri (akun/kiosk) atau dicatat HRD atas permintaan tertulisnya. Tingkat `SPESIFIK` (disamakan, F5.2), terenkripsi kunci `SENSITIF`, akses hanya pemegang `SERIKAT.KELOLA_KEANGGOTAAN` pada kursi aktif dan pemilik data (`SERIKAT.SENDIRI`), akses baca dicatat. Pemakaian untuk penilaian ditolak `SERIKAT_TIDAK_DINILAI`. Atasan, penilai, dan rekruter tidak pernah bisa melihatnya: keanggotaan **tidak tersedia** sebagai field, filter, kolom ekspor, variabel rumus G2, sasaran pengumuman, atau input kinerja, kalibrasi, talenta, PIP, promosi, dan PHK (diuji CI; sejalan C5.3). Agregat mengikuti `AMBANG_ANONIMITAS_K`. Wajib DPIA sebelum fitur dibuka (F10.7).
- **M22.3 LKS Bipartit** (≥10 pekerja, Ps 171–172, riset 06 §2.13): susunan wakil pengusaha dan pekerja, masa jabatan, jadwal, undangan, risalah dan daftar hadir, tindak lanjut bertenggat, tanda terima cetak/kiosk. Predikat jumlah pekerja per entitas dihitung sistem; kurang dari 10, atau mikro/kecil (skala usaha F1.2), = `TIDAK_BERLAKU`. `LKS_BIPARTIT_WAJIB` `PERLU_CEK`, dan jadwal minimum rapat tidak ditetapkan riset sehingga diatur tenant. Usaha mikro/kecil dikecualikan (Ps 171 ayat (2), Tafsir, `PERLU_CEK`). Dokumen LKS di Pusat Kepatuhan tetap milik P11/H18.
- **M22.4 Perundingan PP/PKB:** agenda, pihak, jadwal, risalah, butir usulan dan hasil, versi naskah. Hasil yang disahkan (`LKS_PP_PENGESAHAN`) diserahkan ke H18 sebagai PP/PKB baru; masa berlaku dan pengingat `PP_PEMBARUAN` di P11/H18. Pendapat pekerja atas rancangan PP dicatat di perundingan dan menjadi bukti `PP_PENDAPAT_PEKERJA` (Ps 178). Pembagian salinan memakai `PP_PEMBAGIAN` atau `PKB_PEMBAGIAN`, tidak digabung.
- **M22.5 Perselisihan:** jenis (hak, kepentingan, PHK, antarserikat; `PERLU_CEK`), pihak, kronologi, tahap `BIPARTIT → MEDIASI/KONSILIASI → PHI → SELESAI`, bukti, biaya internal, dan hasil. Tenggat: bipartit ≤30 hari kerja (Ps 228, untuk PHK; pemakaian pada jenis lain `PERLU_CEK`); tenggat mediasi dan PHI tidak ada di riset 06 sehingga menjadi parameter `PERLU_CEK` tanpa default. `PERSELISIHAN_TENGGAT` mengingatkan, tidak menutup kasus. Kasus PHK ditautkan ke H16; tanpa perjanjian bersama/penetapan, peringatan batal demi hukum milik H16 yang tampil. Penutupan memakai langkah `PERSELISIHAN.SETUJUI_TUTUP`; penangan atau pihak kasus yang memegangnya dilewati dan `CADANGAN`-nya aktif untuk kasus itu. Pengaduan masuk H18 dan **tidak** dipindah otomatis.
- **M22.6 Mogok:** catatan pemberitahuan, waktu, cakupan, peserta yang dilaporkan serikat, dan hasil penilaian sah/tidak sah oleh manusia (Ps 187–226 belum dibaca rinci, `PERLU_CEK`). Penilaian "sah" membuka usulan izin `MOGOK_SAH` (H5) agar upah mengikuti Ps 149 (riset 06 §2.9); sistem tidak mengubah status absen atau upah sendiri dan tidak menyimpan daftar peserta sebagai keanggotaan serikat.
- **M22.7** Data hubungan industrial bertingkat `TERBATAS` (perselisihan, risalah) atau `SPESIFIK` (keanggotaan). Paket pengawas (H18): ruang lingkup mengikuti **permintaan tertulis** pengawas; data yang diminta tetapi tidak disertakan dicatat sebagai selisih beralasan; persetujuan orang kedua dan cadangan wajib. Keanggotaan serikat hanya disertakan bila diminta tertulis.
- **M22.8 Peninjauan buta pelapor** (H18; audit fitur jabatan #6): setiap usulan SP, PHK, mutasi merugikan, dan tidak diperpanjang melewati jeda peninjauan yang sama 1 hari kerja **[P]** di H18.1 (aturan `PELAPOR_DILINDUNGI`, satu pemilik); tanpa penangan efektif, jeda lewat dan hanya tercatat agregat. M22 tidak menyimpan, menampilkan, atau menautkan hasil peninjauan, identitas pelapor, maupun tanda bahwa pengaduan ada; kasus perselisihan PHK hanya menampilkan "jeda selesai" atau "menunggu jeda". Catatan jeda hanya di tabel pengaduan H18, **bukan** `pengecualian_kepatuhan`. Penangan perselisihan yang terlapor digantikan `CADANGAN` untuk kasus itu saja.

---

## 4. Model data (ringkas)

```
rekrutmen:  permintaan_tenaga_kerja(+_versi), lowongan(+_versi),
            kanal_lowongan, template_formulir_lamaran, pelamar, pelamar_sensitif,
            dasar_pemrosesan_pelamar, persetujuan_pelamar, bank_pelamar, lamaran, tahap_pipeline,
            riwayat_tahap, jadwal_wawancara, scorecard(+_versi), isian_scorecard,
            tes, hasil_tes, penawaran(+_versi), template_onboarding(+_versi),
            paket_onboarding, tugas_onboarding, register_izin_tka (satu baris per dokumen),
            lapor_lowongan, rangkap_perjanjian (bukti serah), program_belajar_kerja (magang/internship/PKL)
kinerja:    siklus_penilaian, komponen_siklus, lembar_penilaian (masa_jabatan × siklus),
            kamus_kompetensi, profil_kompetensi (grade/kursi, +_versi), nilai_kompetensi,
            permintaan_360, responden_360, jawaban_360, sesi_kalibrasi (jenis KINERJA/TALENTA),
            peserta_kalibrasi,
            perubahan_kalibrasi, ringkasan_kinerja(+_versi), keberatan_kinerja,
            pip(+_versi), sasaran_pip, tinjauan_pip
pelatihan:  katalog_pelatihan(+_versi), kebutuhan_pelatihan, idp, kegiatan_idp,
            sesi_pelatihan, pendaftaran_pelatihan, kehadiran_pelatihan, evaluasi_pelatihan,
            kamus_sertifikasi, syarat_sertifikasi_kursi, sertifikat_orang,
            perjanjian_ikatan_dinas(+_versi), hitung_pengembalian, anggaran_pelatihan,
            realisasi_biaya_pelatihan
aset:       jenis_aset(+_versi), aset, penempatan_aset(+_versi) (kursi atau orang),
            serah_terima_aset, kejadian_aset (append-only), stok_aset, mutasi_stok_aset, opname_aset
komunikasi: pengumuman(+_versi), sasaran_pengumuman, tanda_baca (orang × versi)
hubungan industrial: serikat(+_versi), pengurus_serikat(+_versi), keanggotaan_serikat(+_versi, SPESIFIK),
            lks_bipartit(+_versi), anggota_lks, rapat_lks, risalah_lks, tindak_lanjut_lks,
            perundingan, usulan_perundingan, perselisihan, tahap_perselisihan (append-only),
            pencatatan_mogok
```

- Semua tabel ber-`tenant_id` dengan RLS dan bitemporal (`berlaku` + `dicatat_pada` + `dicatat_sampai` + `koreksi_id`, F2.5). Isi bisnis baris tidak diubah; koreksi menutup `dicatat_sampai` sekali, lalu menyisipkan versi baru. Semua tabel effective-dated memakai EXCLUDE berpredikat `dicatat_sampai = 'infinity'` dan CHECK rentang tidak kosong serta berbatas bawah. Masuk uji isolasi N1.
- **Identitas lintas versi** (audit akhir #2): setiap objek effective-dated atau berversi punya tabel induk `<objek>` (PK `<objek>_id`, tetap) dan `<objek>_versi` (PK `versi_id`). FK dan kunci kontrak menunjuk induk: `lembar_penilaian.masa_jabatan_id` ke tabel induk `masa_jabatan`, bukan ke baris versi. Dokumen yang membekukan isi (perjanjian, penawaran terkirim) juga menyimpan `versi_id` yang dipakai.
- **Kunci enkripsi per tujuan** (audit akhir #1): per orang × tujuan (`AUDIT`, `SENSITIF`, `KINERJA`, `BIOMETRIK`, `GAJI`). Disabilitas, tes kesehatan, dan identitas memakai `SENSITIF`; nilai, 360°, kalibrasi, dan PIP memakai `KINERJA`; nominal penawaran dan pengembalian ikatan dinas memakai `GAJI`. Pelamar memakai kunci sendiri per pelamar × tujuan, terpisah dari kunci `orang`. Payload audit pelamar hanya memuat ID dan nama field, tanpa nilai. Pagar dokumen 10 tahun berlaku untuk semua kunci per orang: kunci yang masih membuka data wajib simpan tidak dimusnahkan.
- **Pemetaan kelas retensi** (F13.5, audit akhir #25):

  | Data fase 4 | Kelas |
  |---|---|
  | Pelamar yang ditolak/mundur, lamaran, berkas, scorecard, hasil tes, bank pelamar | `PELAMAR` |
  | Perjanjian kerja/program dan bukti serah, penawaran yang diterima, perhitungan ikatan dinas, `ringkasan_kinerja` yang dipakai gaji, kehadiran pelatihan yang menjadi jam kerja/lembur | `PAYROLL_DAN_BUKTI_HAK` |
  | Bukti lapor lowongan, pencatatan PKWT, dan dokumen TKA | `BERKAS_INSTANSI` |
  | Kinerja lain, 360°, kalibrasi, PIP, IDP, pelatihan, sertifikat, onboarding lainnya | `DATA_KARYAWAN_KELUAR` |
  | Aset, serah terima, kejadian, stok, tanda baca pengumuman, LKS, perundingan | `DATA_KARYAWAN_KELUAR` |
  | Usulan potongan ganti rugi aset, perselisihan dan mogok yang menyangkut upah | `PAYROLL_DAN_BUKTI_HAK` |
  | Keanggotaan serikat | `KEANGGOTAAN_SERIKAT` (`HANYA_TURUN`) |
  | Isi pengumuman tanpa data pribadi | `RENCANA_TANPA_DATA_PRIBADI` (kelas terdekat; usulan §9) |
  | Jejak audit dan log akses baca | `AUDIT` |

  Audit atas suatu objek tidak lebih pendek dari kelas objeknya. Data pelamar yang diterima dan masih diperlukan pindah kelas saat Lantik; sisanya tetap dihapus menurut `PELAMAR`.
- **RLS cakupan atasan** memakai `kursi_id in (select jangkauan_saya())` (riset 08 §2.3). Fungsi yang menerima kolom baris, misalnya `dalam_jangkauan(kursi_id)`, dilarang di policy. Akses pewawancara (M4.4) memakai pola himpunan yang sama atas penugasan panel. Peran bercakupan seluruh tenant memakai jalur tanpa daftar kursi. View memakai `security_invoker`.
- **Tanggal** di SQL, job, pengingat, dan retensi memakai `hari_ini(entitas)`; `current_date` ditolak linter CI (F1.4). Job harian berjalan dari cron UTC tiap jam, memproses entitas yang masuk jam lokal jadwalnya, dan idempoten per entitas × tanggal lokal.
- `permintaan_tenaga_kerja` punya constraint unik "satu permintaan aktif per slot kursi" (M1.5). Untuk `KUOTA`, jumlah slot dicek dengan `SELECT … FOR UPDATE` pada baris kursi, sama seperti F4.2.
- `lembar_penilaian.masa_jabatan_id` wajib, sehingga nilai selalu terikat ke masa jabatan.
- **Kepemilikan tabel:** fase 4 adalah pemilik `sesi_kalibrasi`, `peserta_kalibrasi`, `idp`, `kegiatan_idp`, `profil_kompetensi`, `sertifikat_orang`, dan `bank_pelamar`. Fase 5 memakai `sesi_kalibrasi` dengan `jenis = 'TALENTA'`, membaca `idp` dan `profil_kompetensi`, dan hanya menambah tautan suksesi. PRD Fase 1 merujuk `sertifikat_orang`.
- **Tingkat data** (F5.2): `pelamar_sensitif`, pernyataan disabilitas, dan hasil tes kesehatan berada di tingkat `SPESIFIK`. `nilai_kompetensi`, `lembar_penilaian`, `ringkasan_kinerja`, `jawaban_360`, `perubahan_kalibrasi`, dan `pip` berada di tingkat `TERBATAS`. Keduanya dienkripsi envelope dengan kunci per pelamar/orang × tujuan (F13.3), dimasking, dan akses bacanya dicatat.
- `perubahan_kalibrasi`, `riwayat_tahap`, isian scorecard yang dikirim, dan pengakuan PIP/ikatan dinas bersifat append-only.
- Akses portal karier publik hanya lewat RPC di schema `api` dengan rate limit. Tabel tidak pernah terekspos ke peran `anon`.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| MN1 | Kinerja portal karier | Halaman lowongan p95 <1 detik di 4G. Tahan 200 lamaran per menit per tenant saat lowongan massal |
| MN2 | Kinerja pipeline | Papan 5.000 kandidat per lowongan tetap interaktif (virtualisasi). Pindah tahap massal 1.000 kandidat ≤10 detik |
| MN3 | Kinerja siklus | Membuka siklus untuk 50.000 lembar penilaian ≤5 menit di worker latar belakang dengan progres terlihat |
| MN4 | Keamanan portal | Rate limit per IP dan per email, proteksi bot, pemindaian malware semua unggahan, batas ukuran berkas 10 MB per berkas |
| MN5 | Privasi | Job retensi pelamar berjalan harian. 0 data pelamar yang lewat masa simpan (diuji). Anonimitas 360° dengan ambang `AMBANG_RESPONDEN_360` tidak bisa dilewati lewat API maupun ekspor |
| MN6 | Aksesibilitas | WCAG 2.2 AA di portal karier dan semua halaman fase 4. axe-core tanpa pelanggaran serius. Kanban punya alternatif tanpa seret |
| MN7 | Keteruraian | Setiap peringatan kepatuhan menyebut aturan, dasar hukum, status verifikasi, dan langkah perbaikan |
| MN8 | Audit | Semua perubahan tahap, scorecard, kalibrasi, PIP, dan ikatan dinas tercatat di audit F9 dengan aktor dan kanal |
| MN9 | Idempotensi | Kirim lamaran, terima penawaran, dan Lantik dari rekrutmen memakai `idempotency_key`. Klik ganda tidak menggandakan data |
| MN10 | Ketersediaan portal | Portal karier 99,5% per bulan dan tetap bisa menerima lamaran saat modul admin dalam pemeliharaan |
| MN11 | Pelindungan data | 100% kegiatan pemrosesan fase 4 terdaftar di ROPA. Setiap permintaan hak pelamar punya jam tenggat (default 3×24 jam) dan eskalasi sebelum lewat |

---

## 6. Kriteria penerimaan

1. Membuat permintaan untuk kursi `POSISI` yang memiliki pemangku definitif tanpa tanggal akhir ditolak. Untuk kursi yang pemangkunya berakhir kontrak 45 hari lagi, permintaan berhasil dengan alasan `PENGGANTIAN`.
2. Dua permintaan aktif untuk slot kursi yang sama ditolak database, bahkan bila RPC dilewati. Dua permintaan bersamaan ke kursi `KUOTA` yang tersisa satu slot: tepat satu berhasil.
3. Permintaan untuk kursi `dianggarkan = false` tanpa alasan ditolak. Dengan kategori + alasan berhasil dan tercatat di `pengecualian_kepatuhan`. Pengaju tidak bisa menyetujui permintaannya sendiri.
4. Iklan berisi "usia maksimal 25 tahun" dan "pria" memunculkan peringatan `IKLAN_DISKRIMINATIF` yang wajib dijawab dengan alasan. Menyetel aturan ini ke `BLOKIR` ditolak karena berstatus `PERLU_CEK`.
5. Formulir lamaran baru tidak memuat field agama, status perkawinan, atau foto wajib. Menambahkan field agama memunculkan peringatan wajib beralasan.
6. Pelamar yang tidak mencentang persetujuan bank pelamar tidak muncul di pencarian `bank_pelamar`. Pelamar yang ditolak lewat masa simpan kelas `PELAMAR` di `retensi_kelas_data` tidak bisa dibaca lagi (kunci per pelamar, objek berkas, dan blind index dihapus), dan tetap tidak terbaca setelah pemulihan cadangan, sementara statistik anonim lowongan tetap ada.
7. Pewawancara tidak bisa melihat isian scorecard pewawancara lain sebelum mengirim isiannya sendiri. Scorecard yang sudah dikirim tidak bisa diedit tanpa membuat versi baru beralasan.
8. Penawaran PKWT dengan template "PKWT Pabrik 6 bulan" mengisi semua field status pekerja. Hasil simulasi gaji sama persis dengan simulator G6 untuk input yang sama. Upah di bawah UMK lokasi kerja memunculkan peringatan wajib beralasan.
9. Pelamar menerima penawaran lewat tautan: terbentuk satu `orang` dengan `hubungan_kerja` berstatus `CALON`. Menerima dua kali dengan `idempotency_key` yang sama tidak menggandakan data.
10. Lantik dari onboarding ke kursi `wajib_akun` gagal bila akun belum aktif, dengan pesan "Buat akun dulu". Setelah akun dibuat, Lantik berhasil, permintaan menjadi `TERISI`, dan Berita Acara terbit.
11. Penawaran untuk calon berusia 16 tahun memicu `PEKERJA_ANAK` yang wajib dijawab dan mensyaratkan izin dan perjanjian dengan orang tua/wali. Untuk kursi bertanda `pekerjaan_berbahaya`, peringatan tambahan muncul. Calon TKA tanpa register izin muncul di Pusat Kepatuhan.
12. Kandidat internal yang diterima diproses sebagai aksi Promosi lewat RPC fondasi `promosi()`: masa jabatan lama ditutup, masa jabatan baru dibuka, tidak ada `hubungan_kerja` baru bila jenisnya tidak berubah, dan kursi lamanya muncul sebagai saran permintaan.
13. Karyawan yang direshuffle di tengah siklus memiliki dua lembar penilaian (satu per masa jabatan), masing-masing dinilai atasan kursi pada masa itu. Nilai per orang sama dengan rata-rata berbobot durasi. Komponen KPI di kedua lembar dibaca dari `ringkasan_kpi` `FINAL` milik masa jabatan masing-masing.
14. Dengan `AMBANG_RESPONDEN_360` = 3, hasil 360° kelompok rekan sejawat dengan 2 responden tidak ditampilkan di UI, API, maupun ekspor. Pengisian 360° lewat proxy ditolak.
15. Setiap perubahan nilai di sesi kalibrasi tersimpan dengan nilai sebelum/sesudah, aktor, dan alasan. Nilai hasil kalibrasi tidak berlaku sebelum disetujui orang kedua. Peserta tidak bisa mengubah nilainya sendiri.
16. PIP berstatus `TIDAK_BERHASIL` tidak mengubah status kepegawaian, tidak membuat surat peringatan, dan tidak membuat komponen gaji apa pun. Karyawan tanpa akun bisa mengakui PIP di kiosk dengan QR + PIN.
17. Lantik karyawan ke kursi yang mensyaratkan sertifikat K3 `wajib_hukum` tanpa sertifikat valid memunculkan peringatan wajib beralasan. Sertifikat yang kedaluwarsa besok membuat pemangku muncul di Pusat Kepatuhan sejak lusa, dan pengingat H-30 dan H-7 terkirim.
18. Kehadiran pelatihan bisa dicatat lewat kiosk dengan NIK + PIN. Kehadiran yang sama dua kali tidak tercatat ganda.
19. Ikatan dinas Rp24.000.000 untuk 24 bulan, karyawan berhenti setelah 10 bulan: perhitungan menampilkan Rp14.000.000 dengan badge `PERLU_CEK`. Tidak ada potongan gaji yang terbentuk sampai HRD membuat komponen run khusus secara eksplisit.
20. Pendaftaran pelatihan yang melampaui sisa anggaran unit memunculkan peringatan. Pendaftaran pelatihan wajib hukum tidak pernah diblokir oleh anggaran.
21. Lowongan yang dibuka tanpa catatan lapor muncul sebagai `LOWONGAN_LAPOR` di Pusat Kepatuhan. Setelah Lantik, catatan `TERISI` terbit. Tidak ada tenggat hukum bawaan dan tidak ada kiriman otomatis ke instansi.
22. Penawaran upah pokok Rp7.000.000 dengan tunjangan tetap Rp3.000.000 (70%) memicu `UPAH_POKOK_75`; Rp7.500.000 + Rp2.500.000 tidak memicunya. Menambah tunjangan tidak tetap tidak mengubah hasil.
23. Penawaran PKWTT dengan upah jabatan Rp8.000.000 dan upah percobaan Rp5.900.000 memicu `UPAH_PERCOBAAN`; Rp6.000.000 tidak memicunya, kecuali upah minimum lokasi lebih tinggi. Grade/kursi tanpa `upah_jabatan_acuan` menampilkan peringatan "tidak bisa dicek" dan tugas pengisian.
24. PKWT proyek 24 bulan dengan 2 perpanjangan 12 bulan lolos; perpanjangan ketiga atau awal 30 bulan memicu `PKWT_DURASI`. PKWT yang ditandatangani 1 Oktober 2026 masuk daftar tinjauan tanpa vonis.
25. PKWT yang ditandatangani Jumat di entitas 5 hari kerja memberi tenggat `PKWT_PENCATATAN` pada Rabu berikutnya (tanpa hari libur). Pesan lewat tenggat tidak memuat kata "menjadi PKWTT".
26. Perjanjian tanpa alamat pekerja atau cara bayar memicu `PERJANJIAN_ISI_MINIMAL`. Tugas serah rangkap tidak bisa ditutup tanpa bukti terima karyawan, dan karyawan tanpa akun bisa mengakui lewat kiosk.
27. Tidak ada field atau status penahanan ijazah di skema, API, dan UI. Templat berisi "ijazah asli disimpan perusahaan sebagai jaminan" memicu `DOKUMEN_ASLI_DITAHAN`.
28. Calon 14 tahun di jalur PKL dengan surat sekolah, kurikulum, dan wali terverifikasi tidak dikenai batas 3 jam; calon 14 tahun untuk pekerjaan ringan memicu `PEKERJA_ANAK` tanpa jalur yang cocok.
29. Kandidat TKA untuk kursi `fungsi_sdm = true` di unit non-HRD memicu `TKA_FUNGSI_SDM`, sedangkan kursi `fungsi_sdm = false` di unit HRD tidak. TKA dengan RPTKA tanpa pengesahan penggunaan tetap muncul di `TKA_TANPA_IZIN`.
30. Penawaran `MAGANG` 7 bulan atau tanpa nomor persetujuan penyelenggara memicu peringatan; JKK dan JKM default `IKUT`. `INTERNSHIP` tanpa surat PT atau pembimbing memicu peringatan, dan simulasinya memakai `PESERTA_KEGIATAN` tanpa PTKP/TER.
31. PIP untuk karyawan hamil menampilkan pesan umum ke atasan dan rincian Ps 230 hanya ke HRD yang berhak. Tiga PIP `TIDAK_BERHASIL` tidak menghasilkan satu pun SP.
32. Permintaan akses pelamar hari Jumat 16.00 jatuh tempo Senin 16.00 (72 jam kalender). Fitur 360° tanpa DPIA tenant yang disetujui tertutup (kriteria 40).
33. Policy RLS fase 4 yang memanggil fungsi dengan argumen kolom, atau SQL yang memakai `current_date`, gagal di CI. Pengingat sertifikat entitas WIT mengikuti tanggal WIT walaupun tanggal UTC masih hari sebelumnya. Koreksi `profil_kompetensi` menutup `dicatat_sampai` versi lama tanpa mengubah isinya.
34. Resign dalam masa ikatan dinas menampilkan `RESIGN_IKATAN_DINAS` dan tetap bisa diproses. Komponen run khusus pengembalian yang membuat total potongan 60% dari pembayaran memunculkan `POTONGAN_MAKS_50`.
35. Memusnahkan kunci `BIOMETRIK` seorang karyawan tidak mengubah keterbacaan nilai kinerja, PIP, dan auditnya. Memusnahkan kunci pelamar yang lewat retensi tidak menyentuh kunci `orang`. Permintaan memusnahkan kunci `GAJI` yang masih membuka dokumen dalam 10 tahun ditolak.
36. Koreksi `masa_jabatan` (versi baru) tidak mengubah `masa_jabatan_id`; `lembar_penilaian` lama tetap terhubung tanpa pembaruan baris.
37. Mengubah `fungsi_sdm` dari true ke false tanpa orang kedua dan bukti, atau dengan tanggal mundur, ditolak. Perubahan yang sah tampil di Pusat Kepatuhan dan memberi tahu kontak kepatuhan.
38. Status `TIDAK_WAJIB` ditolak skema dan API `lapor_lowongan`. Lowongan dengan pengecualian tetap berstatus `BELUM` dan tampil sebagai pengecualian di Pusat Kepatuhan.
39. Menerima penawaran membuat baris `penempatan_komponen`, dan tidak ada kolom nominal di `hubungan_kerja`. Mengubah nominal di `penempatan_komponen` tidak mengubah dokumen penawaran, dan payroll hanya membaca `penempatan_komponen`.
40. Mengaktifkan rekrutmen, penilaian kinerja, atau 360° di entitas tanpa entri DPIA disetujui ditolak server, juga oleh Admin HRD dengan alasan. Setelah DPIA disetujui, aktivasi berhasil.
41. Tabel `persetujuan_permintaan` tidak ada di skema. Persetujuan permintaan tenaga kerja terbaca dari tabel F14, dan pengaju tidak bisa menyetujuinya.
42. CI gagal bila fase 4 memakai kode aturan yang tidak ada di registri F10. Mengubah `upah_jabatan_acuan` grade mengubah hasil cek penawaran dan payroll sekaligus.
43. CI gagal bila ada tabel fase 4 tanpa kelas retensi, atau bila retensi auditnya lebih pendek dari kelas objeknya.
44. Aset jenis `KURSI` tetap di kursi setelah Reshuffle dan memunculkan serah terima ke pemangku baru; aset jenis `ORANG` ikut orang saat mutasi. Mengubah `melekat_ke` tidak memindahkan aset beredar.
45. Menyerahkan aset ke diri sendiri ditolak. Pengakuan lewat kiosk dengan QR + PIN tercatat, dan kode aset ganda ditolak database. Stok negatif ditolak database.
46. Status `HILANG` tidak membuat potongan apa pun. Usulan potongan tanpa dasar PK/PP/PKB/perjanjian memicu `ASET_POTONGAN_TANPA_DASAR`, dan gabungannya dengan potongan lain tetap kena `POTONGAN_MAKS_50`.
47. Karyawan keluar dengan aset belum kembali memunculkan `ASET_BELUM_KEMBALI` di H16, dan hak akhir, surat keterangan kerja, serta dokumen asli tetap bisa diproses.
48. Pengumuman terbit tidak bisa diubah; koreksi menjadi versi baru. Kepala Unit A menerbitkan ke unit B ditolak oleh UI, RPC langsung, dan RLS. Pengumuman terjadwal 08.00 WIT terbit pukul 23.00 UTC hari sebelumnya.
49. Pemangku baru yang dilantik selama masa berlaku mendapat pengumuman wajib baca; tanda baca lewat kiosk tercatat per versi. Laporan belum baca tidak memunculkan sel di bawah `AMBANG_ANONIMITAS_K`.
50. Modul `KOMUNIKASI` Off: daftar pengumuman tertutup, tetapi PP/PKB (H18) tetap bisa dibaca di akun dan kiosk. Tidak ada tabel PP/PKB di skema fase 4.
51. Keanggotaan serikat tidak tersedia di API daftar karyawan, filter, ekspor, variabel G2, sasaran pengumuman, kinerja, kalibrasi, atau PIP (uji CI). Atasan dan rekruter ditolak RLS. Karyawan bisa menyatakan dan mencabut sendiri lewat kiosk.
52. Mengaktifkan keanggotaan serikat tanpa DPIA disetujui ditolak. Mencabut DPIA menutup fitur dan tidak menghapus data tanpa keputusan.
53. Entitas menengah 12 pekerja tanpa LKS memunculkan `LKS_BIPARTIT_WAJIB`; entitas 9 pekerja, dan entitas kecil 12 pekerja, berstatus `TIDAK_BERLAKU`. Aturan tidak bisa `BLOKIR`.
54. Perselisihan PHK menampilkan tenggat bipartit 30 hari kerja dan tautan H16. Tahap mediasi dan PHI tanpa parameter tidak menampilkan tenggat. Penangan menutup kasusnya sendiri ditolak.
55. Penilaian mogok "sah" hanya membuat usulan izin `MOGOK_SAH`; status absen dan upah tidak berubah sampai HRD menyetujui. Daftar peserta tidak membuat baris keanggotaan serikat.
56. Kursi lain, Admin HRD, peran kustom, dan Super Admin yang tidak memangku kursi pemegang tidak bisa menjalankan satu pun fitur di M19.6 lewat RPC langsung, RLS, pencarian, ekspor, atau notifikasi. Setelah Reshuffle, pengganti bisa dan yang lama tidak, tanpa login ulang.
57. Kursi kedua memegang `EKSKLUSIF` pada cakupan dan subcakupan sama atau bertumpuk (`'*'` bertumpuk dengan semua) ditolak. PLT mendapat `LKS.KELOLA`, dan selama masa itu pemangku definitif kehilangannya; PLT tidak mendapat `KINERJA.SAHKAN_KALIBRASI`, `KINERJA.BUKA_RESPONDEN_360`, dan `SERIKAT.KELOLA_KEANGGOTAAN`.
58. Orang rangkap dengan fitur `REKRUT.KIRIM_PENAWARAN` di satu kursi dan fitur persetujuan di kursi lain tidak bisa menyetujui penawarannya sendiri. Menjadikan nilai `FINAL` sendiri, IDP sendiri, atau PP/PKB sebagai `KHUSUS_JABATAN` ditolak.
59. CI gagal bila ada kode fitur fase 4 di luar F7.10 atau dua kode untuk satu wewenang. Mendaftarkan fitur khusus dengan kanal `KIOSK` atau `PROXY` ditolak.
60. `PERSELISIHAN_TUTUP` hanya bisa disetujui pemegang `PERSELISIHAN.SETUJUI_TUTUP`; delegasi ke kursi tanpa fitur ditolak. Saat pemegang adalah pihak kasus, cadangan hanya aktif untuk kasus itu, dan kasus lain tetap di pemegang utama. Tanpa cadangan, go-live `HUBUNGAN_INDUSTRIAL` ditolak.
61. `KINERJA.BUKA_RESPONDEN_360` dengan satu kursi efektif menolak pembukaan identitas. Satu orang rangkap di dua kursi tetap dihitung satu.
62. Usulan PHK dan mutasi merugikan menunggu jeda 1 hari kerja yang sama, ada atau tidaknya pengaduan; tampilan, log, dan waktu responsnya di M22 identik untuk kedua kondisi. `pengecualian_kepatuhan` tidak bertambah.
63. Paket pengawas tanpa permintaan tertulis ditolak, dan data yang diminta tetapi tidak disertakan muncul sebagai selisih beralasan. PP tanpa pendapat pekerja memunculkan `PP_PENDAPAT_PEKERJA`; pembagian PKB tidak menutup `PP_PEMBAGIAN`.
64. Kursi `KUOTA` berpemangku dua orang ditolak memegang `ASET.SERAH_TERIMA`. Mematikan modul `HUBUNGAN_INDUSTRIAL` tidak menutup `SERIKAT.SENDIRI` untuk membaca dan mencabut data sendiri.

---

## 7. Ketergantungan

| Ketergantungan | Status | Dampak |
|---|---|---|
| Fondasi ([PRD Fase 0](PRD-FASE-0-FONDASI.md)): kursi dan atributnya (F3.1), RPC `lantik()`/`mutasi()`/`promosi()` (F4.1), tingkat data (F5.2), template status pekerja, toggle dan katalog modul (F7.1–F7.2), `cek_kepatuhan`, kunci rule set bernama (F10.1), kiosk/proxy, `retensi_kelas_data` (F13.5), mesin persetujuan F14, ROPA/DPIA/insiden F13, `fungsi_sdm` F3.1, `hari_ini(entitas)` F1.4, registri kode aturan F10, `upah_jabatan_acuan` di grade/kursi (F3.1) | Draf v0.9 | Wajib selesai. Fase 4 tidak membuat jalur pengisian kursi atau mesin persetujuan sendiri |
| Fase 1 ([PRD Fase 1](PRD-FASE-1-HRIS-INTI.md)): HRIS inti, absensi, kiosk penuh | Draf | Kehadiran pelatihan di kiosk memakai kerangka kiosk fase 1. Pelatihan di luar jam kerja butuh modul absensi/lembur. Fase 1 merujuk `sertifikat_orang` |
| Fase 2 ([PRD Fase 2 kalkulator](PRD-FASE-2-KALKULATOR-GAJI.md)): kontrak G3, simulator G6, KPI dasar G7, `penempatan_komponen` | Draf | Penawaran memakai G6 dan menulis nominal ke `penempatan_komponen`. Penilaian membaca `ringkasan_kpi` `FINAL`. `ringkasan_kinerja` mengikuti kontrak G3.8 dan rapel G3.6 |
| Fase 1 H16 (keluar karyawan), H17 (disiplin), H18 (pengaduan, paket pengawas, PP/PKB); fase 0 F15 (fitur khusus jabatan), F16 (dokumen), F17 (notifikasi), F18 (beranda) | Ditulis paralel | Hasil PIP dan pengembalian ikatan dinas hanya masukan bagi H16, tanpa aksi otomatis. Clearance aset dan serah terima (M20) dibaca H16. Penyimpanan dan pembagian PP/PKB milik H18; M21–M22 hanya menautkannya |
| Fase 5 ([PRD Fase 5 HCM](PRD-FASE-5-HCM.md)): 9-box, suksesi, dasbor kuota disabilitas | Draf v0.6 | Memakai `ringkasan_kinerja`, `sesi_kalibrasi` jenis `TALENTA`, `idp`, `profil_kompetensi`, dan riwayat kursi dari fase 4 |
| Pencocokan salinan UU 27/2026 dengan PDF resmi BPK, dan PP/Permenaker pelaksana | Belum dicocokkan; aturan pelaksana belum ditemukan terbit | Semua aturan ketenagakerjaan fase 4 tetap `PERLU_CEK` |
| Opini hukum lokasi data (hosting diputuskan: N12 fase 0); naskah PP 33/2026 (berlaku 16-01-2027) | Menunggu | Go-live portal karier mengikuti NFR lokasi data fase 0 |
| Templat pemberitahuan privasi pelamar dan DPA | Perlu pengacara | Bersama DPIA platform (M3.9), wajib ada sebelum portal karier dibuka untuk umum |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Portal karier menjadi pintu kebocoran data pribadi pelamar | Minimisasi data (M3.3), enkripsi per pelamar, pemindaian berkas, rate limit, RPC tanpa akses tabel langsung, uji isolasi N1 mencakup storage lamaran |
| Data pelamar ditolak disimpan selamanya | Job retensi harian dengan crypto-shredding (M3.5) dan uji MN5 |
| Keanggotaan serikat dipakai menilai atau memecat | Fitur terpisah `SPESIFIK`, tidak tersedia di semua input keputusan, DPIA, log baca, uji CI (M22.2) |
| Aset dijadikan alasan menahan hak keluar | Clearance tidak pernah menahan hak, potongan hanya lewat dasar dan `POTONGAN_MAKS_50` (M20.5, M20.7) |
| Diskriminasi dalam rekrutmen (iklan, formulir, keputusan) | Kamus frasa, field sensitif tidak tersedia default, scorecard terstruktur dengan isian buta (M5.2), tidak ada keputusan otomatis (M5.6), alasan penolakan berkode |
| Kursi terisi di luar sistem atau ganda | Lantik hanya lewat RPC fondasi, satu permintaan aktif per slot (M1.5), constraint `exclude` F4.2 |
| Nilai kinerja dimanipulasi di kalibrasi | Jejak append-only, alasan wajib, persetujuan orang kedua, pemberitahuan ke penilai asli (M12.3–M12.4) |
| Anonimitas 360° bocor sehingga responden enggan jujur | Ambang `AMBANG_RESPONDEN_360` ditegakkan di server, tanpa proxy, identitas terenkripsi dengan pembukaan dua orang (M11.3–M11.5) |
| PIP dipakai sebagai jalan pintas PHK | Tidak ada tautan otomatis ke SP/PHK, syarat dasar data dan sasaran terukur, penegasan di UI (M13.6) |
| Ikatan dinas tidak sah atau potongan upah melanggar hukum | Badge `PERLU_CEK`, tidak ada potongan otomatis, potongan hanya lewat run khusus eksplisit (M17.4–M17.5) |
| Pelaporan lowongan, pencatatan PKWT, atau penyerahan rangkap perjanjian terlewat | Tugas dan Pusat Kepatuhan (M2.7, M6.7, M7.2); tenggat yang tidak ditemukan tidak dikarang |
| Ijazah atau dokumen asli ditahan | Tidak ada field/status, pemeriksaan templat (M7.11) |
| Sertifikasi wajib terlewat sehingga pekerja tidak kompeten bekerja di area berbahaya | Validasi saat Lantik dan harian, pengingat bertingkat, Pusat Kepatuhan (M16.4–M16.5) |
| Modul terlalu rumit sehingga adopsi rendah (riset 01, 03) | Template diisi otomatis, saran (bukan paksaan), ≤3 langkah untuk tugas harian pewawancara dan karyawan, siklus 360° dan kalibrasi opsional |
| Duplikasi logika KPI antara fase 2 dan fase 4 | Fase 4 hanya membaca `ringkasan_kpi`. Kamus dan paket target tetap milik G7 |

---

## 9. Pertanyaan terbuka

1. **Ditutup.** 9-box ditetapkan di fase 5 HCM sesuai keputusan penyelarasan lintas PRD. Fase 4 menyediakan `sesi_kalibrasi` dengan jenis `TALENTA` yang dipakai fase 5. Letak OKR berjenjang tetap perlu keputusan pemilik.
2. Masa simpan default data pelamar yang ditolak: 12 bulan cukup? Butuh konfirmasi hukum PDP.
3. Kuota disabilitas (dasbor milik fase 5): apakah data pernyataan disabilitas dari fase 4 dihitung per entitas (PT) atau per tenant? Bagaimana perlakuan pekerja alih daya dan magang?
4. Ambang minimum masa jabatan agar dinilai (usulan 3 bulan): disetujui? Ambang anonimitas 360° sudah ditetapkan sebagai kunci `AMBANG_RESPONDEN_360` = 3.
5. Distribusi paksa: perlu didukung sebagai `BLOKIR` untuk tenant yang memintanya, atau cukup peringatan?
6. Ikatan dinas: ambang nilai pelatihan yang mewajibkan perjanjian, batas masa ikatan maksimum, dan apakah potongan dari hak akhir boleh ditawarkan sama sekali. Butuh opini hukum.
7. Portal karier: subdomain per tenant (butuh sertifikat TLS wildcard) atau path di domain platform?
8. Apakah pelamar eksternal perlu akun pelamar, atau cukup tautan bertoken per lamaran?
9. Integrasi job board langsung (API) dan tes psikometri pihak ketiga: masuk fase 4 atau tetap fase 6?
10. Tenggat, kanal, dan sanksi pelaporan lowongan, serta apakah lowongan khusus internal wajib dilaporkan: perlu aturan pelaksana (riset 06 §4 nomor 11).
11. Awal hitungan tenggat 3×24 jam hak subjek data dan tenggat salinan data: menunggu naskah PP 33/2026.
12. Usulan isi `paket_fitur_jabatan` untuk fitur M19.6 dan mode/cakupan F7.10: perlu ditinjau pemilik, termasuk usulan **[P]** (delegasi bebas ditolak untuk langkah berfitur, jeda 1 hari kerja, kursi `KUOTA` tanpa `EKSKLUSIF`, PLT/PLH, dan paket pengawas).
13. Usulan kelas retensi untuk isi dan tanda baca pengumuman; sementara memakai kelas terdekat. `KEANGGOTAAN_SERIKAT` sudah ada, nilainya `PERLU_CEK`.
14. Usulan potongan iuran serikat lewat payroll: di luar lingkup v0.6, butuh surat kuasa pekerja yang bisa ditarik dan keputusan pemilik.
15. Isi Ps 187–226 (PKB, serikat, mogok, penutupan) serta tenggat mediasi/PHI perlu dibaca dari naskah sebelum parameter M22.5–M22.6 diisi.
16. Usulan: apakah aset kelas C bisa diakui lewat kiosk tanpa saksi untuk nilai di atas ambang tertentu?

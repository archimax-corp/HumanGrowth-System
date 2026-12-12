# PRD Fase 5: HCM (Manajemen Talenta, Perencanaan Tenaga Kerja, Analisis Produktivitas, Perencanaan Suksesi)

**Produk:** HumanResources System (HRIS · HRMS · HCM, SaaS multi-tenant)
**Versi dokumen:** 0.6 (draf, perbaikan audit fitur jabatan)
**Tanggal:** 30 November 2026
**Patch putaran verifikasi kedua (30 November 2026):** rujukan PRD Fase 0 v0.9; PLT hanya menangguhkan bila efektif; modul uang butuh tiga orang efektif (F1.5).
**Patch sambungan (30 November 2026):** kode aturan mengikuti F10.11, jenis pengajuan F14.10, daftar DPIA dan kelas retensi F13.5–F13.6, serta versi rujukan diselaraskan lintas PRD. Tanpa fitur atau keputusan baru.
**Riwayat perubahan:**
- 0.6 (30 November 2026): **Perubahan** mengikuti [audit fitur jabatan](../audit/AUDIT-FITUR-JABATAN-2026-11-30.md) #1, #3, #5, #14, #15, #16, #23, dan Tambahan. Nama fitur dari F7.10; persona dan izin lama dihapus (§2); langkah berfitur F14.11 dan `CADANGAN`; laporan terjadwal, ekspor, dan notifikasi dimiliki kursi (C9.7–C9.8); `KURSI_KRITIS_UBAH` dihapus karena tidak terdaftar. Kriteria penerimaan 45–49 ditambahkan.
- 0.5 (30 November 2026): **Perubahan** mengikuti [keputusan fitur jabatan](../audit/KEPUTUSAN-FITUR-JABATAN-DAN-KELENGKAPAN-2026-11-30.md). Tambah C11.4–C11.6 (fitur khusus jabatan F15, jenis pengajuan, golongan), kode fitur dari izin lama, tautan H16–H18 dan M22, kriteria penerimaan 39–44, dan §9 butir 11–12.
- 0.4 (30 November 2026): **Perubahan** mengikuti [audit akhir](../audit/AUDIT-AKHIR-2026-11-30.md) #2, #11, #21, #22, #25, dan #30. Identitas induk dan tabel versi (§4); DPIA tertutup untuk talenta, flight risk, dan analitik (C5.9, C12.2); tingkat F5.2 sebagai kontrol internal dan perlakuan nominal gaji (C12.1, §4); `dpia_hcm` dihapus; pemetaan kelas retensi (C12.5, §4); status PRD (§7). Kriteria penerimaan 33–38 ditambahkan.
- 0.3 (30 November 2026): **Perubahan** mengikuti [keputusan pembaruan riset](../audit/KEPUTUSAN-PEMBARUAN-RISET-2026-11-30.md) dan riset [06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md), [07](../riset/07-pajak-bpjs-pdp.md), [08](../riset/08-verifikasi-teknis.md). Skenario `EFISIENSI` diberi peringatan Ps 231 dan langkah Ps 228 (C6.3), PKWT 2+1+1 dan akhir magang/internship (C6.4), biaya pensiun, istirahat panjang, dana cadangan pesangon, dan validasi upah (C6.5), kuota disabilitas 1%/2% dan TKA `fungsi_sdm` (C6.6, C7.6), DPIA/ROPA talenta (C5.9, C12), pola RLS `jangkauan_saya()`, bitemporal `dicatat_sampai`, serta jadwal refresh per zona waktu (§4). Kriteria penerimaan 23–32 ditambahkan.
- 0.2 (28 November 2026): menyelaraskan dokumen dengan [keputusan penyelarasan lintas PRD](../audit/KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md) untuk audit 2, 10, 13, 20, 21, 22, 23, 25, dan 26. Fase 5 memakai tabel fase 4 (`sesi_kalibrasi` jenis `TALENTA`, `peserta_kalibrasi`, `idp`, `kegiatan_idp`, `profil_kompetensi`) dan menghapus `profil_kompetensi_kursi`. Perluasan hak atasan didaftarkan di registri `hak_bawaan_atasan`, data talenta ditetapkan di tingkat `TERBATAS`, dasbor kuota disabilitas dimiliki fase ini, persetujuan memakai mesin F14, simulasi suksesi memakai `dry_run` RPC fondasi, ambang k memakai kunci `AMBANG_ANONIMITAS_K`, pembuat laporan swalayan penuh ditambahkan (C9.8), dan kode modul HCM ditetapkan (C11).
- 0.1 (28 November 2026): draf awal.

**Dasar:** [PRD Fase 0](PRD-FASE-0-FONDASI.md) (kursi dan atributnya F3.1 termasuk `fungsi_sdm`, masa jabatan dan RPC aksi jabatan dengan `dry_run` F4.1, tingkat data F5.2, bitemporal F2.5, katalog fitur dan registri `hak_bawaan_atasan` F7.1, katalog modul F7.2, RBAC dan masking F8, audit F9, rule set dan kunci bernama F10.1, PDP F13, mesin persetujuan F14, larangan X1–X7), [PRD Fase 2](PRD-FASE-2-KALKULATOR-GAJI.md) (kontrak G3 termasuk `ringkasan_kinerja` G3.8, simulator G6, KPI dasar G7), [PRD Fase 4](PRD-FASE-4-HRMS.md) v0.6 (kamus dan profil kompetensi M10, kalibrasi M12, IDP M15, sertifikasi M16), dan [riset utama](../riset/00-RISET-UTAMA.md) bagian 6 dan 8, riset [06](../riset/06-uu-27-2026-dan-ketenagakerjaan.md) §2.1, 2.4–2.6, 2.9–2.11, riset [07](../riset/07-pajak-bpjs-pdp.md) §6, riset [08](../riset/08-verifikasi-teknis.md) §2.3 dan §2.10.

> **Peringatan hukum:** usia pensiun perusahaan, kewajiban TKA dan pendamping, kuota disabilitas, PKWT, dan biaya pengakhiran diambil dari rule set. Batang tubuh UU 27/2026 **sudah dibaca** dari salinan pindaian (riset 06 §0), tetapi belum dicocokkan dengan PDF resmi BPK, dan PP pelaksananya belum ditemukan terbit. "Ps" di dokumen ini berarti pasal UU 27/2026 menurut riset 06. Semua nilainya tetap `PERLU_CEK` dan tidak bisa `BLOKIR` sampai dinaikkan Super Admin (F10.4). Butir Tafsir, `BERTENTANGAN`, dan `TIDAK_DITEMUKAN` tetap `PERLU_CEK`. Dokumen ini bukan nasihat hukum.

> **Prinsip fase ini:** HCM adalah **alat bantu keputusan**, bukan pengambil keputusan. Tidak ada fitur di fase 5 yang mengubah jabatan, gaji, status kepegawaian, atau hak seseorang secara otomatis. Semua perubahan nyata tetap lewat aksi fondasi (Lantik/Copot/Reshuffle F4) atau modul terkait, dengan pelaku manusia yang tercatat.

---

## 1. Tujuan

1. **Manajemen talenta:** HRD, direksi, dan atasan punya satu profil talenta per orang yang memadukan kompetensi, kinerja historis per masa jabatan, aspirasi, dan kesediaan mobilitas, lalu memetakannya ke 9-box lewat sesi kalibrasi yang tercatat.
2. **Perencanaan tenaga kerja:** kebutuhan headcount dan biaya tenaga kerja 1–5 tahun ke depan dihitung **per kursi**, dengan skenario yang bisa dibandingkan, memakai mesin hitung yang sama dengan payroll (G6).
3. **Analisis produktivitas:** dasbor metrik tenaga kerja yang bisa ditelusuri per unit, bisa dilihat "seperti pada tanggal X", bisa diekspor, dan tidak pernah membuka identitas individu lewat agregat kecil.
4. **Perencanaan suksesi:** setiap kursi kritis punya daftar penerus berkesiapan, gap kompetensi, rencana pengembangan, dan simulasi "bila pemangku dicopot, siapa yang dilantik" yang **tidak mengubah data**.

**Di luar lingkup fase 5:**
- Rekrutmen, pelatihan, kamus kompetensi, umpan balik 360°, dan kalibrasi skor kinerja (fase 4). Fase 5 **membaca** hasilnya.
- Pengambilan keputusan otomatis atas orang (promosi, PHK, mutasi, kenaikan gaji). Tidak akan dibangun (C10).
- Survei keterlibatan karyawan (engagement survey) dan analisis sentimen teks bebas.
- Integrasi data output dari sistem ERP/MES secara langsung. Di fase 5 data output masuk lewat impor atau API terdokumentasi (C9.2).
- Pelaporan kepatuhan ke instansi (WLKP, laporan disabilitas, TKA). Fase 5 hanya menyediakan angka perencanaan; berkasnya milik lapisan Kepatuhan.

---

## 2. Persona dan hak lihat

Hak lihat data talenta **sangat terbatas** (keputusan pemilik). Default di bawah ini berlaku untuk tenant baru. Tenant boleh **mempersempit**, dan hanya boleh memperluas lewat fitur khusus jabatan (F15) atau registri `hak_bawaan_atasan`, berlog (F8.1–F8.2).

| Persona | Kelas | Kebutuhan utama | Hak lihat data talenta (default) |
|---|---|---|---|
| Admin HRD / HR Business Partner | A | Menyusun profil talenta, memimpin sesi kalibrasi, mengelola talent pool dan suksesi | Sesuai fitur kursi aktif (C11.4) dan cakupannya |
| Staf HRD (Talent/OD) | A | Menyiapkan data, rencana pengembangan | Sesuai fitur kursi aktif. Flight risk hanya bila kursinya memegang `TALENTA.LIHAT_RISIKO` |
| Direksi | A/B (kursi bertanda `direksi`) | Melihat 9-box, suksesi kursi kritis, rencana tenaga kerja, dasbor | Seluruh entitas yang dipimpin |
| Atasan | B | Mengusulkan penilaian potensi, menyiapkan bawahan sebagai penerus | **Hanya kursi bawahan** (rekursif, `jangkauan_saya()`), lewat perluasan yang terdaftar di registri `hak_bawaan_atasan` (C1.9). Tidak melihat 9-box rekan sejajar atau atasannya |
| Perencana tenaga kerja / Finance | B | Menyusun skenario headcount dan biaya | Agregat dan data kursi. **Tidak** melihat data talenta per orang, kecuali kursinya memegang fitur C11.4 |
| Karyawan | B/C | Melihat data talenta diri sendiri, mengisi aspirasi dan mobilitas | Data diri sendiri **sesuai kebijakan tenant** (C1.6). Kelas C lewat kiosk atau cetak |
| Auditor | – | Memeriksa jejak sesi kalibrasi, akses baca, dan model risiko | Baca saja, termasuk log akses baca dan kartu model (C1.9) |

---

## 3. Kebutuhan fungsional

### C1. Profil talenta
- **C1.1** Profil talenta melekat pada **orang**, tetapi setiap data kinerja dan potensi disimpan **per masa jabatan** (F4), sehingga riwayat di kursi A tidak tercampur dengan kursi B.
- **C1.2 Isi profil:**
  - **kompetensi:** tingkat per kompetensi dari kamus kompetensi fase 4, beserta sumber (asesmen, 360°, sertifikasi) dan tanggal;
  - **kinerja historis:** skor `FINAL` dari KPI dasar (G7) dan hasil kalibrasi kinerja fase 4, dikelompokkan per masa jabatan dan per periode;
  - **potensi:** penilaian potensi berskala 1–3 (rendah/sedang/tinggi) dengan kriteria tertulis per tingkat, diisi atasan dan disahkan di sesi kalibrasi (C2);
  - **aspirasi:** kursi atau keluarga jabatan yang diminati, horizon waktu, diisi karyawan sendiri (atau atasan lewat proxy F11.4);
  - **mobilitas:** kesediaan pindah lokasi, dinas luar kota, dan pindah entitas, diisi karyawan sendiri;
  - **riwayat jabatan dan pelatihan** (dibaca dari F4.7 dan fase 4).
- **C1.3** Semua isi profil bersifat **bitemporal** (F2.5). Tampilan "seperti pada tanggal X" menunjukkan profil sebagaimana diketahui saat itu.
- **C1.4** Aspirasi dan mobilitas adalah **pernyataan karyawan**. HRD dan atasan tidak bisa mengubahnya, hanya bisa menambah catatan terpisah.
- **C1.5 Data spesifik tidak masuk profil talenta.** Agama, kesehatan, disabilitas, status perkawinan, suku, dan data `orang_sensitif` lain (F5.2) tidak ditampilkan di profil talenta, 9-box, maupun suksesi.
- **C1.6 Kebijakan lihat diri sendiri** (per tenant, berlaku maju, diaudit):
  - `PENUH`: karyawan melihat kompetensi, kinerja, potensi, posisi 9-box, dan status talent pool miliknya;
  - `TANPA_POTENSI` (**default**): seperti `PENUH`, tetapi potensi dan posisi 9-box tidak ditampilkan;
  - `MINIMAL`: hanya kompetensi, kinerja `FINAL`, aspirasi, mobilitas, dan rencana pengembangan.
  - Di semua mode, karyawan **selalu** bisa melihat data yang ia isi sendiri, skor kinerja `FINAL`-nya, dan rencana pengembangannya (larangan X5). Skor flight risk tidak pernah ditampilkan ke karyawan yang bersangkutan maupun ke rekan sejajarnya (C5.6).
- **C1.7** Karyawan bisa meminta koreksi data talentanya lewat kerangka hak subjek data (F13.3). Permintaan dan hasilnya tercatat.
- **C1.8** Setiap pembukaan profil talenta orang lain dicatat di `log_akses_baca` (F8.4, F9.2).
- **C1.9** Data talenta berada di tingkat data `TERBATAS` (F5.2). Hak bawaan atasan default hanya data `DASAR` (F8.3). Fase 5 mendaftarkan perluasannya di registri `hak_bawaan_atasan` katalog fitur (F7.1): fitur `PROFIL_TALENTA`, tingkat `TERBATAS`, cakupan bawahan rekursif, aksi lihat, **hanya** untuk butir C1.2 kompetensi, kinerja, potensi, aspirasi, dan mobilitas. Flight risk tidak didaftarkan di registri dan hanya terbuka lewat fitur `TALENTA.LIHAT_RISIKO` (C5.6). Akses atasan di luar entri registri ditolak server.

### C2. 9-box dan sesi kalibrasi
- **C2.1** 9-box memetakan **kinerja** (sumbu X, 3 tingkat dari skor kinerja terkalibrasi fase 4 atau G7 bila fase 4 tidak dipakai) dan **potensi** (sumbu Y, 3 tingkat dari C1.2). Batas tingkat kinerja diatur tenant per periode.
- **C2.2** Nama dan deskripsi kotak bisa diubah tenant (misalnya "Bintang", "Andalan"). Kode kotak (`K1P1`…`K3P3`) dikunci platform agar laporan lintas tenant konsisten.
- **C2.3 Sesi kalibrasi** (`DRAF → BERJALAN → DITUTUP → DISAHKAN`) memakai tabel `sesi_kalibrasi` dan `peserta_kalibrasi` milik fase 4 (M12.2) dengan `jenis = 'TALENTA'`. Fase 5 tidak membuat tabel sesi kalibrasi sendiri:
  - dibuat HRD untuk satu populasi (unit, grade, atau daftar kursi) dan satu periode;
  - peserta sesi (fasilitator HRD dan para atasan) ditetapkan saat dibuat; hanya peserta yang bisa melihat isi sesi;
  - atasan mengusulkan posisi awal; di sesi, posisi bisa digeser dengan **alasan wajib** per pergeseran;
  - setiap pergeseran mencatat posisi lama, posisi baru, aktor, alasan, dan waktu;
  - distribusi panduan (misalnya kotak K3P3 ≤10%) boleh diatur tenant sebagai `PERINGATAN`, tidak pernah `BLOKIR`;
  - pengesahan oleh orang yang berbeda dari fasilitator (maker-checker, F8.5), dideklarasikan sebagai rute di mesin persetujuan F14;
  - atasan tidak bisa menggeser posisi dirinya sendiri, dan orang yang dinilai tidak bisa menjadi peserta sesi untuk populasinya sendiri.
- **C2.4** Hasil `DISAHKAN` bersifat append-only. Koreksi membuat versi baru dengan alasan, versi lama tetap terbaca.
- **C2.5** Grid 9-box menampilkan jumlah per kotak dan daftar nama (bagi yang berhak). Setiap grid punya **tampilan tabel setara** (WCAG, CN8). Seret kartu antar-kotak hanya tersedia di sesi `BERJALAN`, dan selalu punya alternatif tombol "Pindahkan ke…" (F12.5).
- **C2.6** Posisi 9-box **tidak pernah** dipakai otomatis oleh modul lain (gaji, insentif, terminasi). Modul lain boleh menampilkannya sebagai informasi, bukan sebagai input rumus. Mesin rumus G2 tidak menyediakan variabel 9-box.

### C3. Talent pool dan high-potential
- **C3.1** Talent pool adalah daftar bernama (misalnya "Calon Kepala Cabang 2027") dengan kriteria tertulis, pemilik, dan masa berlaku.
- **C3.2** Anggota pool ditambahkan HRD, baik manual maupun dari **saran kriteria** (misalnya kotak 9-box tertentu + kompetensi tertentu ≥ tingkat 3). Saran tidak pernah otomatis menjadi keanggotaan; HRD wajib mengonfirmasi.
- **C3.3** Status high-potential (HiPo) adalah atribut keanggotaan pool bertanggal efektif, ditetapkan di sesi kalibrasi atau oleh HRD dengan alasan.
- **C3.4** Kriteria pool tidak boleh memakai data spesifik (C1.5), usia, jenis kelamin, atau status TKA. Penyimpanan kriteria yang merujuk atribut tersebut ditolak dengan pesan yang menjelaskan alasannya.
- **C3.5** Laporan keragaman pool (sebaran jenis kelamin, rentang usia) hanya tersedia sebagai agregat dengan ambang `AMBANG_ANONIMITAS_K` (C9.5), untuk pemantauan bias, bukan sebagai filter.

### C4. Rencana pengembangan individu (IDP)
- **C4.1** IDP dimiliki fase 4 (`idp`, `kegiatan_idp`, M15.1). Fase 5 **hanya membaca** IDP untuk profil talenta dan suksesi, dan tidak membuat tabel IDP kedua.
- **C4.2** Fase 5 hanya menambah **tautan suksesi**: satu kegiatan IDP atau satu IDP bisa ditautkan ke baris penerus kursi (C7.3) lewat tabel `tautan_idp_penerus`. Membuat dan mengubah IDP tetap lewat fitur IDP fase 4. Karyawan selalu bisa melihat IDP miliknya (C1.6).
- **C4.3** Gap kompetensi dihitung dari `profil_kompetensi` kursi target (fase 4, M10.2) dikurangi tingkat kompetensi orang (C1.2), ditampilkan per kompetensi.
- **C4.4** Kemajuan IDP memperbarui kesiapan penerus (C7.3) sebagai **saran**; perubahan kesiapan tetap dikonfirmasi HRD.

### C5. Risiko keluar (flight risk)
- **C5.1** Flight risk adalah **indikator bantu** untuk percakapan retensi, bukan penilaian atas orang. Fitur ini **default nonaktif** dan diaktifkan Admin HRD per entitas (F7.3) dengan persetujuan orang kedua lewat mesin persetujuan F14 (`FLIGHT_RISK_AKTIVASI`).
- **C5.2 Dua mode:**
  - `ATURAN`: skor dari aturan transparan yang ditulis tenant di mesin rumus G2 (misalnya masa jabatan di kursi yang sama >4 tahun, kontrak PKWT berakhir <90 hari, tidak ada kenaikan grade 3 tahun);
  - `MODEL`: model statistik yang dilatih per tenant dari riwayat keluar sukarela tenant itu sendiri.
- **C5.3 Fitur yang dilarang dipakai** (keduanya mode): semua data `orang_sensitif` (F5.2), jenis kelamin, usia dan tanggal lahir, status perkawinan, jumlah tanggungan, status PTKP, kehamilan dan cuti melahirkan, cuti sakit, keanggotaan serikat pekerja (M22.2), data pengaduan (H18) dan disiplin (H17), status TKA dan kewarganegaraan, lokasi tempat tinggal, serta atribut turunannya yang bisa menjadi proksi. Daftar larangan disimpan di rule set platform `HCM_FITUR_TERLARANG` dan tidak bisa dikurangi tenant.
- **C5.4 Keterjelasan wajib:**
  - setiap skor menampilkan 3–5 faktor penyumbang utama dalam kalimat sederhana beserta arah pengaruhnya;
  - mode `MODEL` hanya memakai model yang bisa dijelaskan per individu (misalnya regresi logistik atau pohon keputusan dangkal dengan atribusi fitur); model kotak hitam tanpa penjelasan per skor ditolak;
  - setiap versi model punya **kartu model**: fitur yang dipakai, periode data latih, ukuran sampel, metrik akurasi, dan hasil uji ketimpangan antarkelompok (C5.7).
- **C5.5 Tidak ada keputusan otomatis.** Skor tidak memicu aksi apa pun di sistem (tidak ada notifikasi ke karyawan, tidak ada perubahan status, tidak ada masukan ke rumus gaji). Skor hanya tampil di layar orang yang berhak, dengan label "indikator, bukan keputusan".
- **C5.6** Skor flight risk hanya terlihat oleh pemegang fitur `TALENTA.LIHAT_RISIKO` pada kursi aktif, dalam cakupannya. Atasan tidak melihat skor bawahannya kecuali kursinya memegang fitur itu. Skor tidak muncul di ekspor massal.
- **C5.7 Uji ketimpangan:** sebelum versi model diaktifkan, sistem menghitung rasio rata-rata skor antarkelompok (jenis kelamin, rentang usia) **hanya untuk evaluasi**, pada agregat dengan ambang k-anonymity. Rasio di luar ambang rule set memunculkan `PERINGATAN` yang wajib dijawab dengan alasan sebelum aktivasi.
- **C5.8** Pelatihan model berjalan per tenant, di dalam batas tenant. Data satu tenant tidak pernah dipakai melatih model tenant lain.
- **C5.9** Flight risk, di mode `ATURAN` maupun `MODEL`, adalah fitur berisiko tinggi (skor sistematis atas orang, riset 07 §6, `SEKUNDER_KONSISTEN`). Mengikuti satu aturan fondasi (F10.7), kedua mode **tertutup** sampai entri DPIA entitas itu di `register_dpia` F13.6 disetujui, dan tidak bisa dibuka dengan alasan (audit akhir #11). Status DPIA tampil di Pusat Kepatuhan. DPIA talenta lainnya di C12.

### C6. Perencanaan tenaga kerja
- **C6.1 Basis kursi.** Rencana disusun per kursi (F3). Setiap kursi dalam rencana punya status per tahun rencana: `TERISI`, `KOSONG_DIANGGARKAN`, `KOSONG_TIDAK_DIANGGARKAN`, `RENCANA_BUKA`, `RENCANA_TUTUP`. Kursi `KUOTA` direncanakan per jumlah kuota.
- **C6.2 Horizon:** 1–5 tahun, per bulan untuk tahun pertama dan per kuartal untuk tahun berikutnya.
- **C6.3 Skenario:** satu rencana punya satu skenario dasar dan beberapa skenario turunan, misalnya:
  - `PERTUMBUHAN`: buka kursi baru per unit dengan tanggal target;
  - `EFISIENSI`: tutup atau bekukan kursi, gabungkan unit. Skenario ini selalu menampilkan `EFISIENSI_BUKAN_ALASAN_PHK` (`PERINGATAN`, `PERLU_CEK`): efisiensi **tidak ada** di daftar alasan PHK Ps 231 (riset 06 §2.11). Perencana memilih langkah Ps 228 ayat (2) (misalnya mengurangi lembur, sif, atau jam kerja; tidak memperpanjang PKWT; merumahkan; pensiun dini). Pekerja yang dirumahkan tetap dibayar (Ps 149 ayat (2) huruf f). Menutup kursi di skenario tidak berarti mengakhiri hubungan kerja pemangkunya, dan biaya PHK tidak dihitung tanpa alasan Ps 231 yang dipilih eksplisit;
  - `EKSPANSI_LOKASI`: unit dan kursi baru di wilayah UMK lain (master wilayah F10.2);
  - skenario bebas buatan tenant.
  Skenario bisa dibandingkan berdampingan (headcount, biaya, rasio kepatuhan).
- **C6.4 Sumber perubahan otomatis** (dihitung, bisa diedit, tidak dikunci):
  - **pensiun mendatang:** tanggal mencapai usia pensiun dari tanggal lahir dan aturan usia pensiun perusahaan, dihitung dari `hari_ini(entitas)` (kebijakan perusahaan `PERUSAHAAN.USIA_PENSIUN`, F10.8, default mengikuti PKB/peraturan perusahaan; usia pensiun JP PP 45/2015 ditampilkan sebagai pembanding);
  - **PKWT berakhir:** tanggal selesai `hubungan_kerja` dan sisa kuota **2+1+1** (Ps 82, riset 06 §2.1), dengan pilihan asumsi per skenario (diperpanjang, diangkat PKWTT, atau berakhir). Asumsi "diperpanjang" yang melampaui sisa kuota memicu `PKWT_DURASI`. Skenario menampilkan beban pemberitahuan 7 hari dan pencatatan 3 hari kerja per perpanjangan. PKWT yang dibuat sebelum 28-10-2026 ditandai "tinjauan hukum" dan asumsinya dipilih manual;
  - **program magang, internship, dan PKL berakhir:** tanggal selesai program (magang ≤6 bulan, Ps 38; internship menurut perguruan tinggi). Peserta bukan pekerja, sehingga tidak dihitung sebagai headcount karyawan dan tampil sebagai baris terpisah. Perlakuan mereka di penyebut kuota disabilitas `PERLU_CEK` (pertanyaan terbuka 6);
  - **turnover historis:** laju keluar sukarela per unit/grade 3 tahun terakhir sebagai asumsi kekosongan yang bisa diedit;
  - **kekosongan berjalan** dan rekrutmen yang sedang berjalan (fase 4), termasuk lowongan yang belum berstatus dilaporkan (M2.7).
- **C6.5 Biaya tenaga kerja** dihitung oleh **simulator G6** dengan rule set berlaku, bukan rumus terpisah:
  - asumsi kenaikan UMK per wilayah per tahun (persen atau nilai), kenaikan gaji berkala, dan perubahan tarif atau batas upah BPJS, masing-masing dicatat sebagai asumsi skenario. Asumsi upah minimum memakai wilayah dan sektor (UMP/UMK/UMSP/UMSK);
  - hasil simulasi divalidasi `UPAH_POKOK_75` (Ps 150) dan upah minimum. Kursi yang melanggar ditandai, dan biaya tidak diperbaiki otomatis;
  - kursi kosong dihitung memakai titik tengah rentang grade atau nilai yang diisi perencana;
  - hasil per kursi, per unit, per entitas, per tahun: gaji bruto, beban BPJS perusahaan, THR, dan perkiraan biaya dari sumber perubahan C6.4. Setiap baris menyebut dasar, versi rule set, dan status verifikasi:
    - **pensiun:** 2 × UP + 1 × UPMK + UPH (Ps 247, 232, riset 06 §2.11). Bila ada program pensiun, iuran pemberi kerja dapat diperhitungkan dan hanya selisihnya menjadi biaya (Ps 248). Usaha mikro/kecil memakai besaran kesepakatan yang diisi perencana (Ps 250);
    - **kompensasi PKWT:** rumus sementara PP 35/2021 Ps 15–17 (bulan/12 × pokok + tunjangan tetap, masa kerja ≥1 bulan), dibayar di tiap akhir periode termasuk sebelum perpanjangan. Rincian baru menunggu PP (Ps 88); untuk TKA `BERTENTANGAN`;
    - **istirahat panjang:** 30 hari kalender per 5 tahun berturut-turut dengan upah tetap dibayar, meniadakan cuti tahunan tahun berjalan (Ps 118). Biaya = upah yang tetap dibayar ditambah biaya pengganti bila diasumsikan. Masa kerja sebelum 28-10-2026 `TIDAK_DITEMUKAN`, sehingga perencana memilih dihitung atau tidak, dan hasil kedua pilihan bisa dibandingkan;
    - **dana cadangan pesangon** (Ps 253, kecuali usaha mikro/kecil): baris biaya tersendiri dengan besaran dan jadwal **kosong sampai PP terbit**. Perencana boleh mengisi asumsi sendiri yang diberi label "asumsi perencana, bukan ketentuan". Baris ini tidak dijumlahkan dua kali dengan biaya pengakhiran yang dibayar darinya;
  - angka bersumber rule set `PERLU_CEK` diberi badge peringatan di hasil.
- **C6.6 Rasio kepatuhan per skenario:**
  - **TKA dan pendamping** (Ps 62, 65, riset 06 §2.6): jumlah TKA dan pendamping WNI per entitas. TKA tanpa pendamping terencana, TKA di kursi `fungsi_sdm = true` (`TKA_FUNGSI_SDM`), TKA `PKWTT`, dan TKA tanpa RPTKA **atau** tanpa pengesahan penggunaan TKA (dua dokumen, M7.9) ditandai. Angka rasio pendamping tidak ada di riset 06, sehingga nilainya parameter rule set `PERLU_CEK` tanpa default;
  - **kuota disabilitas:** persentase pekerja penyandang disabilitas terhadap total pekerja per entitas, dibandingkan kuota rule set (Ps 105 dan UU 8/2016: ≥1% perusahaan, ≥2% pemerintah/BUMN/BUMD, menurut jenis badan usaha entitas di F1.2; riset 06 §2.5; `PERLU_CEK`, PP 31/2026 belum dibaca). Cara membulatkan angka pecahan `PERLU_CEK`, sehingga dasbor menampilkan persentase dan kekurangan orang dalam angka desimal. Angka ini dihitung dari data tingkat `SPESIFIK` (F5.2), termasuk pernyataan sukarela dari rekrutmen fase 4 (M3.4), oleh fungsi server dan **hanya keluar sebagai agregat** (jumlah dan persentase), tidak pernah daftar nama, dan hanya bagi pemegang fitur `HCM.LIHAT_KUOTA_DISABILITAS`;
  - rasio TKA berupa `cek_kepatuhan` mode `INFO` atau `PERINGATAN` (F10.6). Aturan `KUOTA_DISABILITAS` berjenis `wajib_hukum` dengan lantai `PERINGATAN`, sehingga tenant tidak bisa menurunkannya ke `INFO`. Keduanya tidak pernah `BLOKIR` atas sebuah rencana.
  - **Dasbor kuota disabilitas** per entitas dimiliki fase 5 dan memakai perhitungan di atas, untuk kondisi berjalan maupun per skenario. PRD Fase 4 (M7.7) hanya merujuk dasbor ini.
- **C6.7 Rencana tidak mengubah struktur.** Kursi `RENCANA_BUKA` hanya hidup di skenario. Menerapkan rencana memakai aksi fondasi (buka kursi F3, tandai `dianggarkan`) yang diajukan satu per satu atau per batch dengan pratinjau, persetujuan orang kedua lewat mesin persetujuan F14 (`RENCANA_PENERAPAN`), dan tanggal efektif maju.
- **C6.8** Rencana berstatus `DRAF → DIAJUKAN → DISETUJUI → DIARSIPKAN`. Rencana `DISETUJUI` dibekukan sebagai versi; rencana baru bisa dibuat dari salinannya. Realisasi (kursi terisi dan biaya aktual dari payroll) dibandingkan dengan rencana yang disetujui.

### C7. Perencanaan suksesi
- **C7.1 Kursi kritis** ditandai HRD atau direksi dengan alasan dan kriteria (dampak bisnis, kelangkaan kompetensi, risiko kekosongan). Penandaan bertanggal efektif dan melekat pada **kursi**, bukan pada pemangkunya.
- **C7.2** Setiap kursi kritis memakai `profil_kompetensi` kursi milik fase 4 (M10.2) sebagai acuan gap. Fase 5 tidak membuat tabel profil kompetensi sendiri.
- **C7.3 Penerus per kursi:** daftar terurut calon penerus dengan kesiapan `SIAP_SEKARANG`, `SIAP_1_2_TAHUN`, atau `SIAP_3_TAHUN_LEBIH`, alasan, gap kompetensi (C4.3), dan IDP fase 4 yang ditautkan (C4.2). Satu orang boleh menjadi penerus beberapa kursi; sistem menampilkan jumlah kursi yang ia "tanggung".
- **C7.4 Risiko kekosongan** per kursi kritis dihitung dari aturan transparan: tidak ada penerus `SIAP_SEKARANG`, pemangku mendekati usia pensiun (C6.4), kontrak pemangku berakhir, kontrak PKWT tanpa sisa kuota 2+1+1, atau semua penerus juga penerus kursi lain. Flight risk pemangku hanya ikut dihitung bila C5 aktif dan pembaca memegang `TALENTA.LIHAT_RISIKO`.
- **C7.5 Kedalaman bangku:** ringkasan per unit berisi jumlah kursi kritis, persentase yang punya ≥1 penerus `SIAP_SEKARANG`, dan persentase tanpa penerus sama sekali.
- **C7.6 Simulasi "bila pemangku kursi X dicopot":**
  - pengguna memilih kursi dan tanggal simulasi; sistem menampilkan penerus terurut dan, untuk penerus pilihan, **rantai efek**: kursi asal penerus menjadi kosong, penerus kursi asal itu, dan seterusnya sampai kedalaman yang diatur (default 3);
  - setiap langkah memeriksa aturan yang sama dengan aksi nyata: `wajib_akun` (F4.5), kuota kursi `KUOTA` (F4.2), larangan TKA di kursi `fungsi_sdm` (Ps 62 ayat (3)), dan rasio kepatuhan (C6.6), lalu menampilkan hasilnya sebagai peringatan simulasi;
  - simulasi memanggil RPC aksi jabatan fondasi (`copot()`, `lantik()`, `reshuffle()`) dengan `dry_run = true` (F4.1): hasil dihitung lalu transaksi di-rollback. Fase 5 tidak membuat logika validasi tiruan. Simulasi **tidak** menulis masa jabatan, Berita Acara, audit aksi jabatan, atau notifikasi;
  - hasil simulasi bisa disimpan sebagai **draf skenario suksesi** (tabel terpisah) dan diekspor untuk rapat;
  - tombol "Ajukan sebagai Reshuffle" membuka formulir Reshuffle F4 yang terisi dari simulasi. Aksi nyata tetap butuh tanggal efektif, wewenang F4.6, `idempotency_key`, dan konfirmasi pengguna.
- **C7.7** Simulasi bisa dijalankan untuk banyak kursi sekaligus (misalnya "direksi pensiun 2028") dan menampilkan konflik, misalnya satu penerus terpilih untuk dua kursi.

### C8. Analisis produktivitas: metrik
- **C8.1 Katalog metrik bawaan** (definisi terkunci platform, nama tampilan bisa diubah tenant):

  | Metrik | Definisi ringkas | Sumber |
  |---|---|---|
  | Headcount dan FTE | Jumlah orang dan FTE aktif per tanggal, per jenis hubungan kerja | F4, F5 |
  | Output per karyawan | Output tenant ÷ FTE, per unit per periode. **Hanya muncul bila tenant mengunggah data output** (C9.2) | Data output tenant |
  | Biaya per karyawan | (Bruto + beban perusahaan dari run `DIKUNCI`) ÷ FTE | Payroll fase 2 |
  | Rasio biaya tenaga kerja | Biaya tenaga kerja ÷ pendapatan, bila tenant mengunggah pendapatan | Payroll + data tenant |
  | Absensi | Persentase alpa, sakit, dan izin terhadap hari kerja terjadwal | `ringkasan_absensi` |
  | Lembur | Jam lembur disetujui per FTE dan biaya lembur | `ringkasan_absensi`, payroll |
  | Turnover | Keluar ÷ rata-rata headcount, dipisah sukarela/tidak sukarela dan per alasan berhenti (F5.7) | F5.7 |
  | Retensi tahun pertama | Persentase karyawan baru yang masih aktif setelah 12 bulan | F5 |
  | Time-to-fill | Hari dari kursi kosong dianggarkan sampai Lantik | F3, F4, rekrutmen fase 4 |
  | Rentang kendali | Jumlah kursi bawahan langsung per kursi atasan (bukan per orang), plus kedalaman lapisan | `kursi_atasan_id` (F3.3) |
  | Kekosongan kursi | Kursi `dianggarkan` tanpa pemangku dan lama kekosongannya | F3, F4 |

- **C8.2 Metrik tenant:** tenant bisa menambah metrik turunan memakai mesin rumus G2 atas variabel yang tersedia di lapisan semantik (C9.3). Metrik tenant tidak bisa membaca data spesifik.
- **C8.3** Setiap metrik menampilkan definisi, rumus, sumber, dan waktu penyegaran terakhir.

### C9. Analisis produktivitas: dasbor, telusur, dan ekspor
- **C9.1 Dasbor** per entitas dan unit dengan filter periode, jenis hubungan kerja, grade, dan lokasi. **Telusur (drill-down)** dari entitas ke unit anak sampai unit terkecil yang masih lolos ambang k-anonymity (C9.5).
- **C9.2 Data output:** tenant mengunggah data output (misalnya ton produksi, transaksi, kunjungan) per unit per periode lewat impor Excel berpenyusun tetap atau API terdokumentasi. Data output berversi; unggah ulang membuat versi baru.
- **C9.3 Lapisan semantik** stabil: dimensi (waktu, entitas, unit, kursi, grade, lokasi, jenis hubungan kerja) dan ukuran (metrik C8) dengan nama tetap, sehingga dasbor dan ekspor tidak rusak saat skema OLTP berubah (riset T3).
- **C9.4 "Seperti pada tanggal X":**
  - dimensi struktur memakai versi berlaku pada tanggal X (F2.5), sehingga unit yang kemudian digabung tetap tampil sebagaimana adanya;
  - pilihan tambahan "seperti diketahui pada waktu Y" memakai baris dengan `dicatat_pada` ≤ Y < `dicatat_sampai`, untuk mengulang angka yang pernah dilaporkan sebelum koreksi;
  - setiap tampilan mencantumkan kedua tanggal di kepala dasbor dan di berkas ekspor.
- **C9.5 Penyamaran agregat kecil (k-anonymity):**
  - sel agregat dengan populasi < k orang (k dari kunci rule set `AMBANG_ANONIMITAS_K`, default 5, F10.1; tenant hanya boleh menaikkan) ditampilkan sebagai "< 5" atau disembunyikan;
  - **penyamaran sekunder:** bila satu sel disembunyikan dan nilainya bisa dihitung dari total dikurangi sel lain, minimal satu sel lain di baris/kolom itu ikut disembunyikan;
  - telusur berhenti di tingkat yang masih lolos ambang;
  - filter kombinasi (misalnya unit + grade + jenis kelamin) yang menghasilkan populasi < k ditolak dengan pesan;
  - metrik biaya dan gaji memakai ambang yang sama. Penyamaran dilakukan **di server** sebelum data dikirim ke klien.
  - Pengecualian: HRD dengan cakupan unit tersebut dan fitur `HCM.LIHAT_ANALITIK_RINCI` bisa melihat sel kecil, dan setiap pembukaan tercatat di `log_akses_baca`.
- **C9.6 Ekspor** ke Excel dan CSV mengikuti penyamaran yang sama, mencantumkan definisi metrik dan tanggal data, dan tercatat lengkap dengan hash berkas (F9.2).
- **C9.7** Dasbor bisa disimpan sebagai tampilan pribadi atau dibagikan ke kursi atau unit tertentu. Berbagi tidak memperluas hak lihat: penerima hanya melihat data dalam cakupannya sendiri.
- **C9.8 Pembuat laporan swalayan (report builder):** fase 1 hanya menyediakan laporan tersimpan (filter, pilih kolom, ekspor). Fase 5 menambah pembuat laporan swalayan penuh di atas lapisan semantik (C9.3):
  - pengguna memilih dimensi dan ukuran dari lapisan semantik, menyusun filter, pengelompokan, pivot, dan grafik tanpa menulis SQL;
  - laporan hanya membaca schema `analytics` lewat fungsi di schema `api`, sehingga tenant, cakupan kursi aktif, penyamaran `AMBANG_ANONIMITAS_K` (C9.5), dan "seperti pada tanggal X" (C9.4) selalu berlaku;
  - data tingkat `SPESIFIK` tidak tersedia sebagai dimensi atau ukuran, dan data `TERBATAS` hanya muncul bagi pemegang fitur yang berhak pada kursi aktif;
  - laporan bisa disimpan, dijadwalkan (`LAPORAN.JADWALKAN`), dibagikan (C9.7), dan diekspor (C9.6). Setiap eksekusi dan ekspor tercatat;
  - laporan terjadwal, ekspor, dan notifikasinya **milik kursi**, bukan orang: jadwal ikut pindah ke pengganti dan berhenti saat kursi tidak punya pemegang efektif. Hak dan cakupan diperiksa saat dibuat, saat dikirim, dan saat diunduh, dengan fitur kursi penerima pada saat itu; hasil lama yang tidak lagi berhak ditolak. Job panjang memeriksa ulang hak tiap potongan dan saat commit;
  - unduhan diproksi server, tidak lewat tautan bertanda tangan ke storage. Sesi support ditolak untuk data fitur khusus, dan penampil audit memakai hak objek asal.

### C10. Batas etika dan larangan khusus HCM
Melengkapi X1–X7 PRD Fase 0. Permintaan berikut ditolak, baik sebagai fitur maupun pekerjaan kustom:
- **C10.1** Keputusan otomatis atas orang (promosi, PHK, mutasi, penetapan gaji, penolakan kenaikan) berdasarkan skor, 9-box, atau model.
- **C10.2** Memakai data spesifik, usia, jenis kelamin, kehamilan, keanggotaan serikat, atau proksinya sebagai fitur model, kriteria talent pool, atau kriteria suksesi.
- **C10.3** Daftar "karyawan yang akan keluar" yang dibagikan ke luar pemegang fitur `TALENTA.LIHAT_RISIKO`, atau dipakai sebagai dasar tindakan disipliner.
- **C10.4** Menyembunyikan skor kinerja `FINAL` atau rencana pengembangan dari karyawan yang bersangkutan (turunan X5).
- **C10.5** Menghapus jejak sesi kalibrasi atau mengubah hasil `DISAHKAN` tanpa versi baru (turunan X4).

### C11. Modul, toggle, dan kanal
- **C11.1** Fase 5 memakai empat kode modul Tingkat 1 dari katalog modul fondasi (F7.2):

  | Kode modul | Cakupan |
  |---|---|
  | `HCM_TALENTA` | Profil talenta, 9-box dan sesi kalibrasi jenis `TALENTA`, talent pool, tautan IDP, flight risk (C1–C5) |
  | `HCM_PERENCANAAN` | Perencanaan tenaga kerja, rasio kepatuhan, dasbor kuota disabilitas (C6) |
  | `HCM_SUKSESI` | Kursi kritis, penerus, simulasi suksesi (C7) |
  | `HCM_ANALITIK` | Katalog metrik, dasbor, telusur, ekspor, pembuat laporan swalayan (C8–C9) |

- **C11.2** Setiap fitur fase 5 terdaftar di katalog fitur (F7.1) dengan modulnya. Semua fitur HCM ber-`syarat_akun` `WAJIB` untuk pengguna kelas A/B, kecuali tampilan data diri sendiri yang tersedia lewat `KIOSK` dan `CETAK` untuk kelas C (C1.6). Akses memakai `fitur_aktif()` fondasi.
- **C11.3** Perluasan hak atasan untuk data talenta didaftarkan di registri `hak_bawaan_atasan` (C1.9). Fase 5 tidak mendaftarkan perluasan lain.
- **C11.4 Fitur khusus jabatan** (F15; nama dan sifat dari registri tunggal F7.10, golongan `KHUSUS_JABATAN`, kanal `WEB`, akun wajib). Kode lama yang dulu berupa izin peran (`TALENTA.LIHAT_RISIKO`, `HCM.LIHAT_ANALITIK_RINCI`, `HCM.LIHAT_KUOTA_DISABILITAS`) kini hanya didapat lewat `fitur_kursi`, bukan peran, kelas, atau penugasan langsung. Pemegang contoh adalah usulan `paket_fitur_jabatan`.

  | Kode (F7.10) | Aksi | Cakupan (subcakupan) | Mode dan penanda | Kelas | Pemegang contoh (usulan) |
  |---|---|---|---|---|---|
  | `TALENTA.KELOLA` | Susun profil, pool, HiPo (C1–C3) | Entitas/unit | `EKSKLUSIF` | – | Staf Talenta |
  | `TALENTA.FASILITASI_KALIBRASI` | Pimpin sesi `TALENTA` (C2.3) | Entitas (`SIKLUS`) | `BERSAMA` | – | Direktur/Manajer HRD |
  | `TALENTA.SAHKAN_KALIBRASI` | Sahkan sesi (C2.3) | Entitas (`SIKLUS`) | `EKSKLUSIF`, K, C, X | – | Direktur HRD |
  | `TALENTA.LIHAT_RISIKO` | Lihat skor flight risk (C5.6) | Unit | `BERSAMA`, X | S | Manajer HRD |
  | `TALENTA.KELOLA_MODEL_RISIKO` | Susun aturan/model, kartu model (C5) | Entitas | `EKSKLUSIF`, X | S | Manajer HRD |
  | `RENCANA.SUSUN` | Susun rencana dan skenario (C6) | Entitas | `EKSKLUSIF` | – | Perencana tenaga kerja |
  | `RENCANA.LIHAT_BIAYA` | Lihat biaya per orang/kursi (C12.1) | Entitas | `BERSAMA`, X | U | Manajer HRD, Manajer Finance |
  | `HCM.LIHAT_KUOTA_DISABILITAS` | Lihat agregat kuota (C6.6) | Entitas | `BERSAMA` | S | Staf Hubungan Industrial, Direksi |
  | `SUKSESI.TANDAI_KURSI_KRITIS` | Tandai kursi kritis (C7.1) | Unit | `EKSKLUSIF` | – | Belum diputuskan (§9 nomor 4) |
  | `SUKSESI.KELOLA` | Susun penerus, simulasi (C7) | Unit | `EKSKLUSIF`, K | – | Direktur/Manajer HRD |
  | `HCM.LIHAT_ANALITIK_RINCI` | Lihat sel kecil (C9.5) | Unit | `BERSAMA`, X | S | Manajer HRD |
  | `LAPORAN.JADWALKAN` | Jadwalkan dan bagikan laporan (C9.8) | Entitas/unit | `BERSAMA` | – | Analis HR |

  - Penanda: **K** = kritis, **C** = `perlu_pengganti_konflik`, **X** = `tidak_untuk_plt`, **2** = `min_kursi_efektif` 2; U = `UANG`, S = `SPESIFIK` (keduanya wajib MFA). Nama, mode, dan cakupan mengikuti F7.10 bila berbeda dengan teks.
  - `EKSKLUSIF` bertanda K atau C wajib punya kursi `CADANGAN` (kursi dan orang berbeda). Cadangan aktif hanya selama pemegang utama tidak efektif (F15.15–F15.16); untuk C juga saat pemegang utama berkonflik, **untuk objek itu saja**. Tanpa cadangan, go-live modul ditolak (`FITUR_KRITIS_TANPA_CADANGAN`). Dua orang tidak pernah memakai fitur yang sama pada saat sama. Penanda X pada fitur kritis diganti perannya oleh `CADANGAN`.
  - Cakupan yang lebih sempit dari subcakupan F7.10 (populasi sesi, jenis objek) diperiksa RPC dan **tidak dijamin database**.
  - Kelas C tidak memegang fitur khusus; kanal kiosk dan proxy tidak dipakai untuk fitur khusus. Kursi `KUOTA` berpemangku lebih dari satu tidak boleh memegang `EKSKLUSIF`.
  - PLT yang efektif menangguhkan fitur pemangku definitif; PLH hanya aktif saat definitif tidak efektif. Tugas kursi lain milik orang rangkap tampil sebagai lencana jumlah tanpa isi. Policy memakai `unit_fitur_saya(kode, aksi, kanal)` dan `kursi_aktif_saya()`, bukan `kursi_saya()`.
  - Langkah pengajuan berfitur (F14.11) hanya disetujui pemegang `fitur_wajib` pada kursi aktif; delegasi bebas, eskalasi, dan kursi kosong hanya menuju pemegang sah lain atau `CADANGAN`, selain itu tertahan dengan peringatan. Pemisahan tugas dihitung per orang.
  - Tetap `UMUM_KARYAWAN`: profil sendiri sesuai C1.6, `KINERJA.SENDIRI` dan `DATA_PRIBADI.AJUKAN_HAK` (`hak_hukum`, tidak bisa dimatikan), aspirasi, mobilitas, IDP sendiri, koreksi dan keberatan (C1.7, C12.3).
  - Tetap rute kursi atau hak bawaan: mengusulkan potensi bawahan (registri C1.9), dasbor agregat berpenyamaran, `FLIGHT_RISK_AKTIVASI` dan `RENCANA_PENERAPAN` (tanpa `fitur_wajib`). Tidak satu pun fitur membuka data di luar masking, DPIA, F10.7, atau X1–X7.
  - Simulasi suksesi (C7.6) menampilkan fitur kursi yang berpindah atau mati bersama jabatannya, kursi kritis yang fitur K-nya akan kosong, dan cadangan yang akan aktif, memakai `dry_run` F4.1.
- **C11.5 Jenis pengajuan dan kode aturan:** pengesahan kalibrasi memakai `KALIBRASI_PENGESAHAN` dengan langkah berfitur `TALENTA.SAHKAN_KALIBRASI` (bukan fasilitator, F14.11); `FLIGHT_RISK_AKTIVASI` dan `RENCANA_PENERAPAN` tetap rute kursi. Perubahan fitur kursi memakai `FITUR_KURSI_UBAH` dan paket memakai `PAKET_FITUR_UBAH`. Kode milik fase 5 di F10.11: `EFISIENSI_BUKAN_ALASAN_PHK`; dipakai: `SERIKAT_TIDAK_DINILAI`, `FITUR_KRITIS_TANPA_CADANGAN`.
- **C11.6 Tautan fase 1 dan 4:** skenario `EFISIENSI` dan pensiun hanya menautkan ke H16 (keluar karyawan) dan tidak memulainya. Data disiplin (H17), pengaduan (H18), dan keanggotaan serikat (M22.2) **tidak** dibaca profil talenta, flight risk, talent pool, suksesi, maupun pembuat laporan. Laporan perselisihan dan LKS tetap di M22.

### C12. Pelindungan data pribadi HCM
Memakai kerangka F13 (riset 07 §6; PP 33/2026 berlaku 16-01-2027, naskah belum dibaca, `PERLU_CEK`).
- **C12.1** Fase 5 mendaftarkan ke **ROPA** F13: profil talenta dan 9-box, talent pool, flight risk, suksesi, perencanaan tenaga kerja, dan analitik. Tingkat F5.2 adalah tingkat **kontrol internal**, bukan klasifikasi UU PDP. Nominal gaji diperlakukan sebagai data keuangan pribadi: aksesnya bertingkat `TERBATAS`, tetapi dienkripsi dan log akses bacanya seperti `SPESIFIK`, dan tidak bisa dibuka lewat registri `hak_bawaan_atasan` (audit akhir #21). Ini berlaku untuk biaya per orang dan per kursi berpemangku di C6.5: rincian itu hanya bagi pemegang `RENCANA.LIHAT_BIAYA`, sedangkan perencana lain melihat agregat dengan penyamaran C9.5.
- **C12.2 DPIA** terpisah di `register_dpia` F13.6 untuk matriks talenta/9-box, flight risk, dan analitik berskala besar. Fitur itu **tertutup** di entitas tanpa entri DPIA disetujui (F10.7, audit akhir #11). DPIA platform selesai **sebelum rilis**. DPIA ditinjau bila sumber data atau fitur model berubah.
- **C12.3** Permintaan akses, koreksi, penarikan persetujuan, dan pembatasan atas data talenta (C1.7) memakai tenggat default **3×24 jam kalender** dari F13.3. Keberatan atas skor ditelaah manusia (PP 33/2026 Ps 93–96, sumber sekunder). Tenggat salinan `BERTENTANGAN`.
- **C12.4** Kebocoran data talenta masuk register insiden F13 (3×24 jam). Vendor analitik atau pelatihan model masuk `daftar_subprosesor` F13.6, dan pemrosesan di luar negeri masuk register transfer lintas negara.
- **C12.5** Data analitik mengikuti retensi sumbernya (pemetaan di §4). Penghapusan atau pseudonimisasi orang di OLTP dijalankan juga di schema `analytics` pada siklus ETL berikutnya.

---

## 4. Model data (ringkas)

```
oltp (schema tenant):
  profil_talenta (orang), penilaian_potensi (masa_jabatan × periode, +_versi),
  aspirasi_talenta, mobilitas_talenta, kebijakan_lihat_talenta,
  posisi_9box (+_versi), geser_9box,
  talent_pool, anggota_pool (+_versi), tautan_idp_penerus,
  model_risiko (+_versi, kartu_model), skor_risiko,
  kursi_kritis (+_versi), penerus_kursi (+_versi),
  skenario_suksesi (draf simulasi), rencana_tenaga_kerja (+_versi), skenario_rencana,
  asumsi_skenario, kursi_rencana (kursi × tahun × skenario), data_output (+_versi),
  laporan_swalayan (+_versi), jadwal_laporan, eksekusi_laporan

dipakai dari fondasi (tidak dibuat ulang):
  register_dpia, daftar_subprosesor (F13.6), masa_jabatan (induk)

dipakai dari fase 4 (tidak dibuat ulang):
  sesi_kalibrasi (jenis = 'TALENTA'), peserta_kalibrasi, idp, kegiatan_idp,
  kamus_kompetensi, profil_kompetensi, nilai_kompetensi, ringkasan_kinerja

analitik (schema analytics, terpisah dari OLTP):
  dim_waktu, dim_unit (SCD tipe 2 dari unit_organisasi_versi), dim_kursi, dim_grade,
  dim_lokasi, dim_jenis_hubungan
  fakta_headcount_harian, fakta_mutasi (masuk/keluar/pindah), fakta_absensi_periode,
  fakta_biaya_periode (agregat unit × grade × periode, tanpa orang/kursi), fakta_lowongan, fakta_output
  mv_metrik_unit_bulanan, mv_rentang_kendali, mv_kedalaman_bangku
```

- **Pemisahan OLTP dan analitik.** Dasbor tidak pernah membaca tabel OLTP langsung. Data mengalir ke schema `analytics` lewat job ETL inkremental. Penanda kemajuannya membaca baris dengan `dicatat_pada` **atau** `dicatat_sampai` yang lebih baru dari batas terakhir, dengan jendela tumpang tindih agar transaksi yang commit terlambat tidak terlewat, dan penulisannya idempoten, lalu diringkas di **materialized view** yang di-refresh `CONCURRENTLY`.
- **Jadwal refresh:** fakta harian setiap entitas pukul 02.00 **waktu entitas**. Penjadwal memakai cron UTC **tiap jam** yang memproses entitas yang baru melewati 02.00 menurut zonanya (riset 08 §3 nomor 27), dengan tanggal `hari_ini(entitas)`, idempoten per entitas × tanggal lokal, dan mengejar jam yang terlewat. Materialized view di-refresh sekali per siklus sesudah semua fakta dalam siklus itu selesai. Refresh tambahan otomatis setelah run gaji `DIKUNCI` atau ringkasan absensi dikunci. Refresh manual oleh HRD dibatasi (rate limit) dan berjalan di worker latar belakang. `current_date` dilarang di SQL bisnis dan RLS (F1.4).
- **Snapshot bitemporal:** tabel fakta menyimpan `tanggal_berlaku`, `dicatat_pada`, dan `dicatat_sampai` sumbernya, sehingga C9.4 bisa menjawab "seperti pada tanggal X" dan "seperti diketahui pada tanggal Y" tanpa membaca OLTP.
- **RLS di schema analitik** sama ketatnya dengan OLTP: `tenant_id = (select tenant_saya())` plus `kursi_id in (select jangkauan_saya())` (F8.3, riset 08 §2.3). Fakta setingkat unit disaring dengan himpunan unit yang diturunkan sekali dari jangkauan yang sama. Fungsi per baris seperti `kursi_dalam_jangkauan(kursi_id)` dilarang. Peran bercakupan seluruh tenant memakai jalur tanpa daftar kursi. View memakai `security_invoker`, dan hak `TRUNCATE` dicabut dari peran aplikasi. Materialized view tidak bisa dipasangi RLS, sehingga hanya diakses lewat fungsi `security definer` di schema `api` yang menerapkan tenant, cakupan, dan penyamaran k-anonymity sebelum mengembalikan hasil (`REVOKE SELECT` langsung dari `authenticated`).
- **Data spesifik tidak disalin** ke schema analitik. Kuota disabilitas dihitung oleh fungsi khusus dari `orang_sensitif` dan hanya mengembalikan jumlah agregat.
- Semua tabel ber-`tenant_id`, bitemporal (F2.5: `berlaku`, `dicatat_pada`, `dicatat_sampai`, `koreksi_id`), dan masuk uji isolasi N1. Tabel effective-dated memakai EXCLUDE berpredikat `dicatat_sampai = 'infinity'`; koreksi menutup versi lama lalu menyisip versi baru. Hasil sesi kalibrasi jenis `TALENTA`, `geser_9box`, `skor_risiko`, dan `kartu_model` append-only.
- **Identitas lintas versi** (audit akhir #2): setiap objek berversi punya induk `<objek>` (PK `<objek>_id`, tetap) dan `<objek>_versi` (PK `versi_id`). FK dan kunci kontrak (`penilaian_potensi`, `posisi_9box`, `penerus_kursi`, `tautan_idp_penerus`) menunjuk induk; `masa_jabatan_id` menunjuk induk `masa_jabatan`. Tabel fakta menyimpan `<objek>_id` dan `versi_id` sumbernya.
- **Pemetaan kelas retensi** (F13.5, audit akhir #25):

  | Data fase 5 | Kelas |
  |---|---|
  | Profil talenta, potensi, 9-box, talent pool, flight risk, penerus, aspirasi, mobilitas | `DATA_KARYAWAN_KELUAR` |
  | Rincian nominal per orang di rencana dan simulasi (salinan, bukan sumber hak) | `DATA_KARYAWAN_KELUAR` |
  | Rencana, skenario, data output, laporan swalayan tanpa data pribadi | `RENCANA_TANPA_DATA_PRIBADI` (F13.5) |
  | Schema `analytics` | Kelas sumbernya; agregat tanpa orang boleh tetap |
  | Jejak audit, log akses baca, kartu model | `AUDIT` |

  Audit atas suatu objek tidak lebih pendek dari kelas objeknya.
- **Tingkat data** (F5.2): `profil_talenta`, `penilaian_potensi`, `posisi_9box`, `geser_9box`, `anggota_pool`, `penerus_kursi`, dan `skor_risiko` berada di tingkat `TERBATAS`. Data `SPESIFIK` tidak disimpan di tabel HCM. Nominal gaji di `kursi_rencana` dienkripsi dengan kunci orang × tujuan `GAJI`, dan data talenta dengan kunci `KINERJA`; setiap bacaan rincian nominal masuk `log_akses_baca` (audit akhir #21). Kursi kosong tidak punya orang, sehingga memakai kunci tenant.
- Simulasi suksesi (C7.6) memanggil RPC fondasi `copot()`, `lantik()`, dan `reshuffle()` dengan `dry_run = true` (F4.1), yang menghitung hasil lalu me-rollback transaksi. Hasilnya hanya ditulis ke `skenario_suksesi` bila pengguna memilih menyimpan.

---

## 5. Kebutuhan non-fungsional

| Kode | Kebutuhan | Target |
|---|---|---|
| CN1 | Kinerja dasbor | Dasbor unit untuk tenant 50.000 orang tampil ≤2 detik (p95) dari materialized view; telusur satu tingkat ≤1 detik (p95) |
| CN2 | Kesegaran data | Data analitik tertinggal paling lama 24 jam dari OLTP; ≤30 menit setelah run gaji dikunci. Waktu penyegaran terakhir selalu tampil |
| CN3 | Kinerja simulasi | Simulasi suksesi satu kursi dengan kedalaman 3 ≤3 detik (p95). Skenario biaya 5 tahun untuk 5.000 kursi ≤5 menit di worker latar belakang dengan progres terlihat |
| CN4 | Ketepatan biaya | Biaya tahun pertama skenario dasar untuk karyawan yang ada sama dengan hasil simulator G6 sampai rupiah terakhir (input dan versi rule set sama) |
| CN5 | Privasi agregat | 0 sel dengan populasi < k yang terkirim ke klien tanpa fitur `HCM.LIHAT_ANALITIK_RINCI`. Diuji otomatis termasuk serangan selisih (penyamaran sekunder) |
| CN6 | Isolasi | Uji lintas tenant N1 mencakup semua tabel OLTP HCM, schema `analytics`, materialized view, fungsi `api`, dan job pelatihan model |
| CN7 | Keterjelasan model | 100% skor flight risk punya 3–5 faktor penyumbang. 100% versi model aktif punya kartu model dan hasil uji ketimpangan |
| CN8 | Aksesibilitas | WCAG 2.2 AA. Setiap grafik dan grid 9-box punya tabel setara yang bisa dibaca pembaca layar, warna tidak menjadi satu-satunya pembeda, pola/label tersedia. axe-core tanpa pelanggaran serius |
| CN9 | Antarmuka | Material 3 dan Motion mengikuti F12. Transisi grafik menghormati `prefers-reduced-motion` (N4). Seret di 9-box dan bagan selalu punya alternatif tombol (F12.5) |
| CN10 | Audit | Setiap pembukaan profil talenta orang lain, skor risiko, sel kecil, dan ekspor tercatat. Log akses baca HCM bisa difilter per pembaca dan per subjek |

---

## 6. Kriteria penerimaan

1. Atasan membuka profil talenta bawahan langsung dan bawahan tidak langsung: berhasil, dan satu baris `log_akses_baca` bertambah per profil. Atasan yang sama membuka profil rekan sejajar atau atasannya: ditolak oleh RLS, termasuk lewat panggilan API langsung.
2. Dengan kebijakan `TANPA_POTENSI`, karyawan melihat kompetensi, skor kinerja `FINAL`, aspirasi, dan IDP miliknya, tetapi tidak melihat potensi dan posisi 9-box. Setelah kebijakan diubah ke `PENUH` (berlaku maju), posisi 9-box tampil. Skor flight risk tidak tampil di mode mana pun.
3. Reshuffle di tengah periode: kinerja di kursi lama dan kursi baru tampil sebagai dua masa jabatan terpisah di profil talenta, sesuai G7.1.
4. Di sesi kalibrasi `BERJALAN`, menggeser kartu tanpa alasan ditolak; dengan alasan berhasil dan mencatat posisi lama, posisi baru, aktor, dan alasan. Fasilitator tidak bisa mengesahkan sesinya sendiri. Hasil `DISAHKAN` tidak bisa diubah kecuali lewat versi baru.
5. Grid 9-box dan setiap grafik dasbor punya tampilan tabel setara. Pindah kotak bisa dilakukan lewat tombol "Pindahkan ke…" tanpa seret. axe-core tanpa pelanggaran serius.
6. Menyimpan kriteria talent pool atau rumus flight risk mode `ATURAN` yang merujuk jenis kelamin, usia, agama, disabilitas, atau atribut lain di `HCM_FITUR_TERLARANG` ditolak dengan pesan yang menyebut atributnya.
7. Versi model flight risk tanpa kartu model atau tanpa uji ketimpangan tidak bisa diaktifkan. Setiap skor menampilkan 3–5 faktor penyumbang. Skor tinggi tidak mengubah data apa pun dan tidak mengirim notifikasi; diverifikasi lewat audit yang tidak bertambah selain log akses baca.
8. Atasan tanpa fitur `TALENTA.LIHAT_RISIKO` tidak melihat skor risiko bawahannya, termasuk lewat ekspor dan API.
9. Rencana tenaga kerja 3 tahun dengan skenario `EKSPANSI_LOKASI` ke kabupaten lain menghitung biaya memakai UMK wilayah tujuan dan asumsi kenaikan UMK skenario. Biaya tahun pertama untuk karyawan yang ada sama persis dengan hasil simulator G6.
10. Karyawan berusia pensiun perusahaan pada tahun ke-2 dan PKWT yang berakhir dalam horizon muncul otomatis sebagai sumber kekosongan, dan asumsinya bisa diedit per skenario tanpa mengubah `hubungan_kerja`.
11. Skenario yang menambah TKA tanpa kursi pendamping terencana dan skenario yang membuat persentase pekerja disabilitas di bawah kuota rule set memunculkan peringatan rasio. Angka kuota disabilitas tampil hanya sebagai jumlah dan persentase, tidak pernah daftar nama, dan hanya bagi pemegang `HCM.LIHAT_KUOTA_DISABILITAS`.
12. Rencana `DISETUJUI` tidak membuka kursi apa pun. Menerapkan rencana membuat pengajuan buka kursi dengan pratinjau, persetujuan orang kedua, dan tanggal efektif maju; tanggal efektif mundur ditolak.
13. Simulasi "bila pemangku kursi X dicopot" dengan kedalaman 3 menampilkan rantai kursi yang menjadi kosong dan peringatan `wajib_akun` untuk penerus tanpa akun. Setelah simulasi, jumlah baris `masa_jabatan`, `berita_acara_serah_terima`, dan log audit aksi jabatan tidak berubah.
14. "Ajukan sebagai Reshuffle" dari simulasi membuka formulir Reshuffle F4 yang terisi, dan aksi baru terjadi setelah pengguna mengisi tanggal efektif dan mengonfirmasi. Mengirim ulang dengan `idempotency_key` yang sama tidak menghasilkan dua masa jabatan.
15. Dasbor turnover per unit dengan sel berpopulasi 3 orang menampilkan "< 5", dan minimal satu sel lain di baris itu ikut disamarkan sehingga nilai sel kecil tidak bisa dihitung dari total. Ekspor menunjukkan penyamaran yang sama. Respons API mentah juga tidak memuat nilai sel tersebut.
16. Dasbor "seperti pada tanggal 1 Januari 2026" menampilkan unit dengan struktur yang berlaku saat itu (sebelum penggabungan unit berikutnya), dan kepala dasbor serta berkas ekspor mencantumkan tanggal berlaku dan tanggal data.
17. Rentang kendali dihitung per kursi atasan: kursi atasan yang kosong tetap muncul dengan jumlah kursi bawahannya, dan orang yang rangkap dua kursi atasan dihitung sebagai dua rentang terpisah.
18. Pengguna tenant A tidak bisa membaca baris mana pun di schema `analytics`, materialized view, atau fungsi `api` HCM milik tenant B (uji N1). Model flight risk tenant A tidak pernah memakai data tenant B.
19. Tanpa entri fase 5 di registri `hak_bawaan_atasan`, atasan hanya melihat data `DASAR` bawahannya dan permintaan profil talenta ditolak server. Setelah entri `PROFIL_TALENTA` terdaftar, atasan melihat butir C1.2 bawahannya, tetapi tetap tidak melihat skor flight risk.
20. Sesi kalibrasi 9-box tersimpan di `sesi_kalibrasi` dengan `jenis = 'TALENTA'` dan tidak terlihat di daftar kalibrasi kinerja fase 4 (`jenis = 'KINERJA'`). Tidak ada tabel `profil_kompetensi_kursi` di skema.
21. Pembuat laporan swalayan: laporan turnover per unit × jenis kelamin yang menghasilkan sel < `AMBANG_ANONIMITAS_K` menampilkan penyamaran yang sama dengan dasbor (C9.5). Dimensi dari data `SPESIFIK` tidak tersedia di pilihan. Laporan yang dibagikan tidak memperluas hak lihat penerima.
22. Aturan `KUOTA_DISABILITAS` tidak bisa diturunkan tenant ke `INFO`; mencoba menyimpannya ditolak karena lantai `PERINGATAN`.
23. Skenario `EFISIENSI` selalu menampilkan `EFISIENSI_BUKAN_ALASAN_PHK` dan daftar langkah Ps 228. Tanpa alasan Ps 231 dipilih, biaya PHK skenario itu nol, dan "efisiensi" tidak tersedia sebagai alasan.
24. Biaya pensiun orang bermasa kerja 10 tahun dengan upah pokok + tunjangan tetap Rp10.000.000: 2 × 9 + 1 × 4 = 22 bulan upah, yaitu Rp220.000.000 sebelum UPH. Dengan iuran pensiun pemberi kerja Rp50.000.000 yang diperhitungkan, biayanya Rp170.000.000. Keduanya berbadge `PERLU_CEK`.
25. Asumsi "diperpanjang" untuk PKWT yang sudah dua kali diperpanjang memicu `PKWT_DURASI`. PKWT proyek memakai batas yang sama. PKWT sebelum 28-10-2026 tidak mendapat asumsi otomatis.
26. Pekerja dengan 5 tahun berturut-turut di tahun rencana memunculkan istirahat panjang 30 hari kalender dan cuti tahunan tahun itu nol. Mengubah pilihan masa kerja sebelum 28-10-2026 mengubah hasil kedua varian, dan keduanya berlabel `PERLU_CEK`.
27. Baris dana cadangan pesangon kosong dan bertanda "menunggu PP" pada tenant baru; asumsi yang diisi perencana berlabel bukan ketentuan. Entitas mikro/kecil tidak menampilkan baris ini.
28. Entitas BUMN dengan 150 pekerja memakai kuota 2% dan entitas swasta 1%. Magang, internship, dan PKL tampil di baris terpisah dan tidak masuk headcount karyawan.
29. Skenario atau simulasi suksesi yang menempatkan TKA di kursi `fungsi_sdm = true` di luar unit HRD memunculkan `TKA_FUNGSI_SDM`. TKA dengan RPTKA tanpa pengesahan penggunaan ditandai.
30. Pada pukul 17.10 UTC, siklus memproses entitas WIT (02.00 lokal) tetapi bukan WIB dan WITA; menjalankan ulang siklus itu tidak menggandakan fakta. Siklus yang terlewat dikejar dengan tanggal lokal yang benar.
31. Koreksi data sumber yang hanya menutup `dicatat_sampai` (pembatalan tanpa pengganti) ikut terbawa ETL: "seperti diketahui" sebelum koreksi menampilkan nilai lama, dan sesudahnya tidak.
32. Policy dengan fungsi berargumen kolom baris, SQL dengan `current_date`, atau peran aplikasi yang memegang hak `TRUNCATE` di schema `analytics` gagal di CI. Permintaan koreksi data talenta memiliki jam 3×24 jam, dan 9-box tanpa DPIA tenant yang disetujui tertutup (kriteria 34).
33. Koreksi `masa_jabatan` tidak mengubah `masa_jabatan_id`; potensi, posisi 9-box, dan fakta yang menunjuknya tetap terhubung. Versi baru kursi kritis mempertahankan `kursi_kritis_id`.
34. Mengaktifkan 9-box, flight risk mode `ATURAN` atau `MODEL`, atau analitik di entitas tanpa entri DPIA disetujui ditolak server, juga dengan alasan. Skema tidak memuat `dpia_hcm`.
35. Mendaftarkan nominal gaji atau biaya per orang ke registri `hak_bawaan_atasan` ditolak. Membaca rincian biaya per kursi berpemangku menambah satu baris `log_akses_baca` per pembacaan.
36. Dump database memperlihatkan nominal per orang di `kursi_rencana` sebagai ciphertext, dan schema `analytics` tidak memuat nominal per orang atau per kursi.
37. CI gagal bila ada tabel fase 5 tanpa kelas retensi atau bila retensi auditnya lebih pendek dari kelas objeknya. Setelah orang dihapus di OLTP, siklus ETL berikutnya menghapus atau mempseudonimkan barisnya di `analytics`.
38. Semua policy fase 5 memakai `(select tenant_saya())`; bentuk `tenant_saya()` tanpa `select` ditolak CI.
39. Admin HRD, peran kustom, Super Admin, atau mantan pemangku tidak bisa memakai satu pun fitur di C11.4 lewat RPC langsung, RLS, ekspor, atau pencarian. Setelah Reshuffle, pengganti bisa dan yang lama tidak, tanpa login ulang.
40. Peran lama yang memuat `TALENTA.LIHAT_RISIKO`, `HCM.LIHAT_ANALITIK_RINCI`, atau `HCM.LIHAT_KUOTA_DISABILITAS` tidak lagi memberi akses; migrasi hanya menghasilkan daftar usulan `fitur_kursi` yang ditinjau orang kedua.
41. Kursi kedua memegang `TALENTA.SAHKAN_KALIBRASI` pada cakupan atau siklus bertumpuk ditolak. PLT tidak mendapat `TALENTA.LIHAT_RISIKO` dan `TALENTA.SAHKAN_KALIBRASI`, dan selama masa PLT pemangku definitif kehilangan fitur yang diwariskan.
42. Orang rangkap kursi fasilitator dan pengesah tidak bisa mengesahkan sesinya. Memalsukan kursi aktif dari klien ditolak.
43. Simulasi suksesi menampilkan fitur kursi yang mati atau berpindah dan tidak menulis baris `fitur_kursi` apa pun.
44. Uji CI: profil talenta, flight risk, talent pool, suksesi, dan laporan swalayan tidak membaca tabel `keanggotaan_serikat`, pengaduan H18, atau disiplin H17.
45. Jadwal laporan milik kursi: setelah Reshuffle, jadwal berjalan atas pengganti tanpa dibuat ulang, dan pemangku lama tidak bisa mengunduh hasil lama. Saat kursi kosong, jadwal berhenti.
46. Hak dicabut antara pembuatan dan pengiriman: laporan tidak dikirim. Dicabut sesudah pengiriman: unduhan ditolak. Tautan storage langsung tidak tersedia, dan sesi support ditolak membuka hasilnya.
47. `KALIBRASI_PENGESAHAN` jenis `TALENTA` hanya disetujui pemegang `TALENTA.SAHKAN_KALIBRASI` pada siklus itu; pemegang subcakupan siklus lain, delegasi tanpa fitur, dan fasilitator ditolak. Saat pemegang utama fasilitator, cadangan hanya aktif untuk sesi itu.
48. CI gagal bila ada kode fitur fase 5 di luar F7.10. Policy memakai `kursi_saya()` atau peran untuk fitur C11.4 gagal di CI.
49. Kursi `KUOTA` berpemangku dua orang ditolak memegang `SUKSESI.KELOLA`. Go-live `HCM_SUKSESI` tanpa cadangan untuk `SUKSESI.KELOLA` ditolak. PLH pada kursi dengan pemangku efektif tidak mendapat fitur apa pun.

---

## 7. Ketergantungan

| Ketergantungan | Status | Dampak |
|---|---|---|
| Fondasi ([PRD Fase 0](PRD-FASE-0-FONDASI.md)): kursi dan `fungsi_sdm`, masa jabatan, `jangkauan_saya()`, bitemporal `dicatat_sampai`, `hari_ini(entitas)`, ROPA/DPIA/insiden F13, fitur kursi F15, tingkat data (F5.2), registri `hak_bawaan_atasan` (F7.1), katalog modul (F7.2), RBAC, audit, rule set, mesin persetujuan F14 | Draf v0.9 | Wajib selesai. Simulasi C7.6 memakai `dry_run` RPC aksi jabatan (F4.1) |
| HRIS inti fase 1 ([PRD Fase 1](PRD-FASE-1-HRIS-INTI.md)): absensi, cuti, `ringkasan_absensi`, laporan tersimpan | Draf (revisi audit fitur jabatan) | Metrik absensi dan lembur (C8). Pembuat laporan swalayan (C9.8) melanjutkan laporan tersimpan fase 1 |
| Payroll dan simulator G6, KPI dasar G7 (PRD Fase 2) | Draf (revisi audit fitur jabatan) | Biaya tenaga kerja (C6.5, CN4), kinerja historis (C1.2) |
| HRMS fase 4 ([PRD Fase 4](PRD-FASE-4-HRMS.md) v0.6): `sesi_kalibrasi`, `peserta_kalibrasi`, `idp`, `kegiatan_idp`, `profil_kompetensi`, `ringkasan_kinerja`, rekrutmen | Draf v0.6 | Tabel kalibrasi, IDP, dan profil kompetensi milik fase 4 wajib tersedia. Sumbu kinerja 9-box, gap kompetensi, time-to-fill. Tanpa modul `KINERJA` aktif, 9-box memakai skor G7 |
| Data historis minimal | Bergantung tenant | Turnover dan model flight risk butuh ≥24 bulan riwayat keluar. Mode `MODEL` tidak bisa diaktifkan bila data kurang dari ambang rule set |
| Rule set: `PERUSAHAAN.USIA_PENSIUN`, rasio TKA pendamping, `KUOTA_DISABILITAS`, `AMBANG_ANONIMITAS_K` (F10.1), `HCM_FITUR_TERLARANG` | Sebagian ada di fondasi | Ditambahkan Super Admin sebelum fase 5 (F10.4). Rasio TKA `PERLU_CEK` |
| Pencocokan UU 27/2026 dengan PDF resmi; PP dana cadangan pesangon, PHK, PKWT, dan istirahat panjang | Belum dicocokkan; PP belum ditemukan terbit | Biaya C6.5 tetap berbadge `PERLU_CEK`, dana cadangan kosong |
| Opini hukum lokasi data (hosting diputuskan: N12 fase 0); naskah PP 33/2026 | Menunggu | Go-live analitik dan talenta mengikuti NFR lokasi data fase 0 |
| Worker latar belakang dan penjadwal ETL | Dipakai fase 2 | Refresh analitik, skenario biaya, pelatihan model |

---

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Data talenta bocor ke rekan kerja atau atasan yang tidak berhak | Tingkat data `TERBATAS` dan registri `hak_bawaan_atasan` (C1.9), default sangat sempit, RLS lewat `jangkauan_saya()`, log akses baca, uji otomatis per persona |
| Model flight risk mendiskriminasi lewat proksi | Daftar fitur terlarang di rule set platform, uji ketimpangan wajib (C5.7), model yang bisa dijelaskan, default nonaktif, DPIA, tidak ada keputusan otomatis |
| Skor dipakai sebagai alasan PHK atau penolakan promosi | Label "indikator, bukan keputusan", tidak ada variabel skor di mesin rumus, tidak ada pemicu aksi, larangan C10 di syarat layanan |
| Identifikasi individu lewat agregat kecil atau selisih filter | k-anonymity di server, penyamaran sekunder, penolakan filter kombinasi, uji CN5 |
| Kalibrasi menjadi formalitas atau bias atasan | Alasan wajib per pergeseran, jejak lengkap, distribusi panduan sebagai peringatan, laporan keragaman agregat (C3.5) |
| Angka biaya rencana berbeda dari payroll | Satu mesin (G6), uji CN4, badge `PERLU_CEK` pada asumsi rule set |
| Simulasi suksesi tidak sengaja menulis data | Transaksi selalu rollback, tabel draf terpisah, uji kriteria 13 di CI |
| Materialized view melewati RLS | Akses hanya lewat fungsi `api` yang menerapkan tenant, cakupan, dan k-anonymity; `REVOKE SELECT` langsung; uji CN6 |
| Beban ETL mengganggu OLTP di jam sibuk | ETL inkremental malam hari, refresh `CONCURRENTLY`, rate limit refresh manual, opsi replika baca |
| Data historis tenant baru belum cukup | Metrik menampilkan "data belum cukup" dengan ambang, mode `MODEL` terkunci sampai data memadai, mode `ATURAN` tetap tersedia |
| Skenario efisiensi dibaca sebagai dasar PHK | Peringatan `EFISIENSI_BUKAN_ALASAN_PHK`, langkah Ps 228, tanpa biaya PHK bila alasan Ps 231 tidak dipilih (C6.3) |
| Asumsi dana cadangan dianggap ketentuan | Kosong sampai PP terbit, label asumsi perencana, baris terpisah (C6.5) |
| Usia pensiun, rasio TKA, dan biaya pengakhiran berubah karena PP pelaksana UU 27/2026 | Rule set berversi `PERLU_CEK`, tanpa hardcode, badge di hasil rencana |

---

## 9. Pertanyaan terbuka

1. Default kebijakan lihat diri sendiri: `TANPA_POTENSI` (usulan) atau `MINIMAL`?
2. `AMBANG_ANONIMITAS_K` sudah ditetapkan 5 di fondasi. Perlukah ambang lebih tinggi (misalnya 10) khusus metrik biaya dan gaji?
3. Flight risk mode `MODEL`: dibangun di rilis pertama fase 5, atau cukup mode `ATURAN` dulu?
4. Siapa yang boleh menandai kursi kritis: HRD saja, direksi saja, atau keduanya dengan persetujuan?
5. Usia pensiun perusahaan: satu nilai per entitas, atau boleh berbeda per grade/jenis pekerjaan sesuai PKB?
6. Angka rasio TKA terhadap pendamping, penyebut dan pembulatan kuota disabilitas (termasuk magang dan alih daya), serta isi PP 31/2026: perlu verifikasi naskah. Nilai kuota 1%/2% sudah dibaca di Ps 105 (riset 06 §2.5), dan menunggu pencocokan PDF resmi.
7. Kedalaman default rantai simulasi suksesi: 3 (usulan) atau dapat diatur per tenant?
8. Perlu replika baca terpisah untuk schema `analytics` sejak awal, atau cukup jadwal ETL malam di database yang sama?
9. Data output dan pendapatan: cukup impor Excel di rilis pertama, atau API wajib tersedia sejak awal?
10. Istirahat panjang: masa kerja sebelum 28-10-2026 dihitung atau tidak, dan hangus bila tidak diambil (riset 06 §4 nomor 5). Perlu opini hukum atau PP.
11. Usulan pemegang fitur khusus jabatan C11.4 perlu ditinjau pemilik, termasuk mode `BERSAMA` pada `TALENTA.LIHAT_RISIKO`, `RENCANA.LIHAT_BIAYA`, dan `HCM.LIHAT_ANALITIK_RINCI`.
12. Usulan **[P]** audit fitur jabatan yang berlaku sampai pemilik memutuskan: PLT/PLH, kursi `KUOTA`, dan cadangan aktif segera.

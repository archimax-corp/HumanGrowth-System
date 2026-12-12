# Audit fitur jabatan — 30 November 2026

25 temuan (6 kritis, 14 tinggi, 4 sedang, 1 rendah) atas F15–F19, H15–H18, G8–G9, M20–M22 dan tabel fitur jabatan. Penyelesaian di bawah **wajib** dan mengalahkan dokumen lain, kecuali X1–X7 dan keputusan pemilik. Tanda **[P]** = usulan yang dipakai sebagai default sampai pemilik memutuskan; tulis di §9.
Rujukan: "audit jabatan #n".

## Kritis
1. **F14 × F15.** Tambah **F14.11**: registri jenis pengajuan punya `fitur_wajib` per langkah. Untuk langkah berfitur, penyetuju **hanya** pemegang fitur itu pada kursi aktif. Delegasi F14.5, eskalasi, kursi kosong, dan lompat kursi hanya boleh menuju pemegang fitur lain yang sah atau kursi `CADANGAN`-nya; selain itu pengajuan tertahan dengan peringatan. Delegasi bebas ditolak untuk langkah berfitur **[P]**. Hapus tafsir berlawanan di fase 1, 2, 3, 6.
2. **Mode ketiga `CADANGAN`.** Setiap fitur bertanda `kritis` wajib punya satu kursi cadangan (kursi berbeda, orang berbeda), disetujui di muka lewat `FITUR_KURSI_UBAH`. Cadangan **aktif hanya** selama pemegang utama tidak efektif (#12), segera setelah itu **[P]**, dicatat, memberi tahu kontak kepatuhan, tampil di Pusat Kepatuhan, mati otomatis saat utama efektif lagi. Pemisahan tugas tetap per orang. Modul ditolak go-live bila fitur kritisnya tanpa cadangan. Dua orang tidak pernah bisa memakai fitur yang sama pada saat sama.
3. **Syarat dua orang/konflik diri.** Katalog fitur mendapat `min_kursi_efektif` dan `perlu_pengganti_konflik`. Fitur penyetuju yang syaratnya dua orang = `BERSAMA` ≥2 kursi bernama; fitur dengan syarat "bukan penerima/pemilik/pengusul/terlapor" = `EKSKLUSIF` + `CADANGAN`, dan cadangan juga aktif **untuk objek itu saja** saat pemegang utama berkonflik. PHK: kursi kedua = kursi `direksi` **[P]**. Pisahkan `REKON.TUTUP_EXCEPTION` dari pencatat status. Pemeriksa CI: F14.10 × katalog fitur.
4. **F1.5 Wizard penyiapan tenant** sekali pakai, kedaluwarsa 14 hari **[P]**: Super Admin mengirim dua undangan ke dua orang berbeda (dari kontrak); keduanya membuat akun + MFA; sistem membuat kursi awal HRD dan kursi `direksi`; masing-masing dilantik oleh yang lain. Modul uang mati sampai dua orang efektif. Admin HRD efektif <2 = peringatan; pemulihan = kontak kepatuhan + pemangku `direksi`, dua orang, tercatat, penyedia tidak memasukkan data (X7). Perusahaan dengan hanya dua orang (HRD + pemilik) boleh go-live payroll dengan pembagian tugas per orang; satu orang tidak boleh **[P]**.
5. **Cakupan:** `fitur_kursi` mendapat `subcakupan text not null default '*'` dengan jenis terdaftar per fitur (`REKENING_SUMBER`, `JENJANG`, `JENIS_INTEGRASI`, `JENIS_DOKUMEN`, `SIKLUS`, `LOKASI`). `'*'` bertumpuk dengan semua nilai. Masuk EXCLUDE (nilai sama) dan trigger (`'*'`). Fungsi himpunan mengembalikannya.
6. **Pelapor:** `PELAPOR_DILINDUNGI` diganti pemeriksaan buta. **Semua** usulan SP, PHK, mutasi merugikan, dan tidak diperpanjang melewati jeda peninjauan yang sama 1 hari kerja **[P]**; penangan pengaduan tanpa konflik menandai "lanjut" atau "tinjau" tanpa alasan yang terlihat pemutus; catatannya hanya di tabel pengaduan, **bukan** `pengecualian_kepatuhan`. Tanpa penangan efektif, jeda lewat dan tercatat agregat. F9.1 mendapat pengecualian tertulis untuk pengaduan anonim: tanpa IP, perangkat, `orang_id`; log infrastruktur kanal itu diminimalkan; keterbatasannya disebut jujur kepada pelapor.

## Tinggi
7. Trigger database (bukan hanya RPC) mencegah cakupan bertumpuk tenant–entitas–unit–induk/anak dan campur `BERSAMA`: pada `fitur_kursi_versi` **dan** `unit_organisasi_versi`, advisory lock per tenant, wajib READ COMMITTED (`25001` bila bukan), memakai pohon bitemporal. Diuji. Job harian tetap sebagai jaring.
8. `berlaku` fitur dinilai di zona **cakupan** (TENANT: zona tenant); masa jabatan di zona kursi. Job panjang memeriksa hak tiap potongan dan saat commit dengan `clock_timestamp()`.
9. Satu fungsi `fitur_khusus_saya(kanal)`: kanal, syarat akun, MFA, DPIA, tahap penangguhan, Tingkat 1, Tingkat 2 **per unit cakupan**. Pindah kursi/unit wajib memindah atau mengakhiri hibah. Cakupan lintas entitas hanya `TENANT` yang eksplisit **[P]**.
10. `PROXY` dilarang untuk `KHUSUS_JABATAN` (CHECK). Kelas C tidak memegang fitur khusus di rilis awal **[P]**; kiosk untuk fitur khusus dihapus.
11. Paket = **usulan**; aktivasi selalu lewat `FITUR_KURSI_UBAH`; perubahan paket lewat `PAKET_FITUR_UBAH`. Bentrok eksklusif dilewati dan dilaporkan, pembuatan kursi tidak gagal. Pengusul dan penyetuju hibah tidak bisa dilantik ke kursi itu 30 hari **[P]** tanpa persetujuan pemangku `direksi` lain.
12. **Pemegang efektif** = masa jabatan berlaku + akun `AKTIF` + MFA bila wajib + tidak cuti/skorsing pada hari itu. Dipakai `FITUR_KURSI_KOSONG` dan cadangan. `TERKUNCI` hanya menolak login baru; sesi sah tetap. Penonaktifan darurat menampilkan fitur kritis yang terdampak.
13. Katalog `wajib_mfa`; semua fitur UANG dan `SPESIFIK` = wajib MFA. Kursi berfitur `WAJIB` = `wajib_akun`. Finance tanpa akun: alur default pemilik tetap, pencatat DIBAYAR = kursi HRD terdaftar dengan bukti, bukan pembuat rekap. Fitur khusus pada kursi non-HRD memang memerlukan akun bagi pemangkunya; karyawan biasa tetap fleksibel **[P]**.
14. Sesi support ditolak untuk data fitur khusus. Ekspor, jadwal laporan, dan notifikasi dimiliki **kursi**; hak dicek saat buat, kirim, dan unduh; unduhan diproksi server. Penampil audit memakai hak objek asal.
15. Semua hak lama lewat peran yang kini khusus jabatan dihapus dari persona, rute, dan teks. Tabel kanonik `jenis pengajuan × langkah × fitur_wajib` di F14.10; rute fase 1 (`TUKAR_SHIFT`, `DISIPLIN_SP`, `PKWT_KEPUTUSAN`, `PP_PKB_TERBIT`) disesuaikan.
16. **Registri kode fitur tunggal di F7.1** (kode, golongan, aksi berkode, jenis cakupan/subcakupan, mode, `kritis`, `tidak_untuk_plt`, MFA, kanal, pemilik). Satu wewenang = satu kode, gaya `MODUL.AKSI`. Kode ganda disatukan; pemilik fase yang lebih awal.
17. `KASBON_HAPUS_BUKU` karyawan aktif wajib membuat komponen penghasilan di run (nilai pajak `PERLU_CEK`). Kode `PDS_PEMBAYARAN_NON_GAJI` masuk P10. Per diem wajib bukti perjalanan.
18. Daftar putih penangguhan per tahap tertulis: baca, ekspor, hak karyawan, pengaduan termasuk penanganan, pengawas, hak subjek data, Lantik/Copot, penonaktifan darurat, hak akhir/THR/bupot, run berjalan. Ekspor offboarding = hak tenant (dua orang), bukan fitur kursi. `TENANT_TANGGUHKAN` = maker-checker platform, di luar F14.
19. Trigger menolak `hak_hukum` true→false dan perubahan golongan; toggle untuk `hak_hukum` ditolak; baca data lama dan kanal wajib melewati Tingkat 1–3. Daftar `hak_hukum` ditulis di F7.1.
20. `LKS_BIPARTIT_WAJIB` mengecualikan mikro/kecil (Ps 171 ayat (2); Tafsir). Pisah `PP_PEMBAGIAN`/`PKB_PEMBAGIAN`. Tambah `PP_PENDAPAT_PEKERJA` (Ps 178). Paket pengawas: ruang lingkup mengikuti permintaan tertulis, selisih dicatat, cadangan wajib.

## Sedang dan rendah
21. `BALIK` kasbon = sisa saldo; cicilan yang telanjur dipotong menjadi utang pengembalian di run berikut.
22. Urutan kerja: F14 dan inti F16 dipindah sebelum Berita Acara/F15. Nominal di dokumen fase 1 = isian terkunci per dokumen, terenkripsi, **tidak** menjadi sumber gaji **[P]**. Koreksi pemilik/pemakai kode.
23. Samakan kode aturan dengan F10.11; `PENGADUAN_TUTUP` + "bukan penangan".
24. Uji ditulis ulang agar membuktikan klaim: RPC minimal `ubah_fitur_kursi()`, GRANT nyata, A1–A9, T1–T8, dua zona, pindah unit, KUOTA, cadangan, subcakupan.
25. Indeks (redaksi).

## Tambahan
- Kursi `KUOTA` dengan lebih dari satu pemangku **tidak** boleh memegang fitur `EKSKLUSIF` (trigger) **[P]**: pemilik meminta "hanya pada jabatan itu saja".
- PLT menangguhkan fitur pemangku definitif selama masa PLT; PLH hanya aktif saat definitif tidak efektif **[P]**.
- `tidak_untuk_plt` diganti perannya oleh `CADANGAN` untuk fitur kritis.
- Tugas di kursi lain milik orang rangkap tampil sebagai lencana jumlah tanpa isi. Policy dilarang memakai `kursi_saya()`; pakai `kursi_aktif_saya()`.

## Keputusan sesudah penerapan fase 0
- **#12 disesuaikan:** `TERKUNCI` dianggap pemegang efektif, supaya sesi sah dan cadangan tidak aktif bersamaan. Jalan keluarnya: buka kunci otomatis setelah backoff atau oleh Admin HRD, atau penonaktifan darurat (F6.5) yang langsung mengaktifkan cadangan.
- Subcakupan tetap satu dimensi; pemeriksaan kedua (misalnya rekening sumber) oleh RPC dan ditulis sebagai tidak dijamin database.

## Putaran verifikasi (30 November 2026): penyelesaian B1–B10
- **B1:** kursi pengusul/penyetuju harus bisa diberi hibah. `FITUR_KURSI.USUL` dan `.SETUJUI` = EKSKLUSIF, kritis, ber-`CADANGAN`. RPC memakai pemeriksaan objek dengan konflik = pemangku kini atau terjadwal di kursi tujuan. Wizard F1.5 menulis hibah awal tetap, disetujui silang oleh dua orang itu. Isi hibah awal **[P]**: kursi HRD = usul fitur, Lantik, data karyawan; kursi `direksi` = setujui fitur, setujui mode kepatuhan, setujui run; fitur lain lewat usul–setujui biasa.
- **B2:** trigger menolak unit anak dengan entitas berbeda dari induk (dua arah, rentang beririsan). `unit_hibah` berhenti di batas entitas.
- **B3:** go-live dan pemeriksaan harian menilai **pemegang** (bukan hanya kursi): utama dan cadangan terisi, efektif, dan orangnya berbeda. Trigger Lantik menolak orang yang sama di utama dan cadangan.
- **B4:** nilai subcakupan berasal dari registri ber-FK; otorisasi `subcakupan in ('*', objek)`; objek wajib menyebut subcakupan; policy wajib memfilternya (linter).
- **B5:** konflik dinilai per unit objek. `BERSAMA` boleh punya `CADANGAN`, aktif bila pemegang efektif tanpa konflik kurang dari `min_kursi_efektif`.
- **B6:** MFA wajib untuk semua fitur pengatur hak, Lantik, persetujuan kepatuhan, PHK, dan SP. Cakupan hibah dan kursi tujuan wajib termuat dalam cakupan pengusul **dan** penyetuju.
- **B7:** `tidak_untuk_plt` milik katalog, dipaksa trigger untuk semua mode.
- **B8:** katalog menolak penurunan kelas, MFA, kritis, `min_kursi_efektif`, dan perubahan jenis subcakupan selama ada hibah.
- **B9:** konflik dihitung server dari objek; fungsi berargumen konflik dicabut dari `authenticated`.
- **B10:** menjadikan fitur `hak_hukum` ditolak bila masih ada toggle Off; `hak_umum_saya()` melewati Tingkat 1–3 untuk baca data lama dan kanal wajib, diuji saat modul Off.
- Sisa sebagian: #15 (Akuntan wajib akun bila memegang `JURNAL.PETA_AKUN`), #19, #20 (kutip Ps 198), #22 (`PP_PEMBARUAN` pemakai fase 1), #23 (`UANG_MUKA_LEWAT_BATAS` menahan uang muka baru = kebijakan beralasan, bukan blokir), #24.

## Putaran verifikasi kedua: K1, T1–T4
- **K1 [P]:** modul uang (`PAYROLL`, `PENYALURAN_*`, `INTEGRASI_BANK`, `KASBON`, `KLAIM`, `KEPATUHAN_INSTANSI` yang mengirim) butuh **minimal tiga orang efektif** dengan fitur kritis dan cadangan lengkap. Dua orang hanya untuk modul non-uang. Mengganti penyelesaian #4 dan keputusan D di indeks; semua teks "dua orang boleh go-live payroll" diubah.
- **T1:** katalog menolak pengurangan kanal, pengetatan `syarat_akun`, dan pindah modul untuk `hak_hukum`.
- **T2:** penyetujuan ditolak bila pengusul menjadi pemangku kini/terjadwal kursi tujuan, tidak lagi efektif, atau tidak lagi memegang USUL pada cakupan itu; usulan kedaluwarsa 14 hari [P]; larangan 30 hari diterapkan di RPC Lantik contoh dan diuji.
- **T3:** `katalog_fitur.mode_wajib`; trigger menolak `BERSAMA` pada fitur `EKSKLUSIF`. Fitur `BERSAMA` hanya yang didaftar katalog, dan tetap hanya kursi bernama; kursi `KUOTA` berpemangku banyak ditolak untuk fitur kritis dalam mode apa pun.
- **T4 [P]:** Lantik/Copot/PLT pada kursi berfitur UANG atau PENGATUR = pengajuan `JABATAN_UBAH_KRITIS` dengan orang kedua (fitur `JABATAN.SETUJUI_KRITIS`, kursi `direksi`, ber-`CADANGAN`). Copot darurat tetap bisa sepihak (menonaktifkan, tidak menempatkan), tercatat. PLT menangguhkan definitif hanya bila PLT efektif. Wizard tidak memberi pemegang Lantik peran penyetuju hibah.

## Persetujuan pemilik
**Disetujui pemilik (30 November 2026):** (1) modul uang minimal tiga orang efektif; (2) Lantik, Copot, dan PLT pada kursi berfitur uang atau pengatur hak butuh orang kedua (`direksi`), Copot darurat tetap bisa langsung; (3) delegasi bebas ditolak untuk langkah berfitur, penggantinya hanya kursi cadangan; (4) kursi kedua PHK = `direksi`; (5) kelas C belum memegang fitur khusus di rilis awal. Lima butir ini bukan usulan lagi walau masih disebut di daftar [P].

# Keputusan: fitur khusus jabatan dan 13 fitur tambahan — 30 November 2026

Perintah pemilik: tambahkan 13 fitur yang belum ada, dan **setiap akun jabatan punya fitur khusus yang melekat hanya pada jabatan itu saja**. Dokumen ini dipakai bila bertentangan dengan dokumen sebelumnya, kecuali X1–X7 dan keputusan pemilik lain.

## A. F15 — Fitur khusus jabatan (fase 0)

1. **Melekat ke kursi, bukan orang.** Fitur khusus disimpan di `fitur_kursi` (kursi × kode fitur × aksi × cakupan data × mode, effective-dated bitemporal seperti §4). Lantik memberi, Copot mencabut, pada tanggal efektif, tanpa pengaturan ulang. Data yang dihasilkan tetap milik kursi. Orang tidak pernah membawa fitur kursi lama.
2. **Akun tetap milik orang.** "Akun jabatan" = akun orang yang sedang memangku kursi. Sandi dan MFA tidak pernah diwariskan ke pengganti. Kursi dengan fitur khusus ber-`syarat_akun` `WAJIB` otomatis `berhak_akun`; Lantik orang tanpa akun ke kursi itu ditolak (aturan F4.5). Untuk kelas C, fitur khusus hanya boleh yang kanalnya `KIOSK`/`PROXY` dan `TANPA_AKUN`.
3. **Mode:**
   - `EKSKLUSIF` (**default** fitur khusus): satu kode fitur pada satu cakupan data hanya boleh dipegang satu kursi. Dijaga database (EXCLUDE atas tenant × fitur × aksi × cakupan × waktu). Cakupan yang bertumpuk (unit induk dan anak) juga ditolak oleh RPC.
   - `BERSAMA`: kursi tertentu yang didaftar bersama. Dipilih sadar, beralasan.
   Contoh: "Setujui tukar shift" dipegang setiap kursi Kepala Toko, masing-masing hanya untuk unitnya.
4. **Tiga golongan fitur di katalog F7.1** (`golongan`):
   - `UMUM_KARYAWAN`: hak setiap karyawan (profil sendiri, slip, saldo cuti, status BPJS, sanggah, pengaduan, permintaan data pribadi, baca peraturan). **Tidak bisa** dijadikan khusus, eksklusif, atau dimatikan bila merupakan hak hukum (X5).
   - `PERAN`: lewat RBAC F8.
   - `KHUSUS_JABATAN`: hanya lewat `fitur_kursi`. Tidak bisa didapat dari peran, kelas, delegasi bebas, atau penugasan langsung ke orang.
5. **Resolusi akses (Tingkat 4).** Fitur `KHUSUS_JABATAN` aktif bila: Tingkat 1 ∧ Tingkat 2 ∧ ada `fitur_kursi` aktif pada **kursi aktif** ∧ syarat akun ∧ kanal. Tingkat 4 tidak pernah membuka yang ditutup Tingkat 1–2, masking, DPIA, F10.7, atau X1–X7. `fitur_aktif_saya(kanal)` memuatnya dalam bentuk himpunan. Diterapkan di RLS, RPC, menu, klik kanan, pencarian, notifikasi, dan ekspor; menyembunyikan tombol saja tidak cukup.
6. **Kursi aktif.** Orang yang rangkap memilih satu kursi aktif per sesi (pengalih jabatan di top app bar). Hak **tidak digabung** lintas kursi. Setiap aksi mencatat orang dan kursi aktif. Pemisahan tugas (F8.5, F14.7) dihitung per **orang**, sehingga rangkap kursi tidak bisa menjadi pembuat sekaligus penyetuju. Nilai kursi aktif divalidasi server tiap statement, bukan dipercaya dari klien.
7. **Peran operasional ikut kursi.** Penugasan peran (F8.2) default ke kursi. Penugasan langsung ke orang hanya sementara, bertanggal selesai, beralasan, maksimal 90 hari (usulan), dan tampil di Pusat Kepatuhan.
8. **PLT/PLH:** mewarisi fitur khusus kursi yang dijabat, kecuali yang ditandai `tidak_untuk_plt` (misalnya pengesahan akhir). Delegasi F14.5 hanya mendelegasikan langkah persetujuan, bukan fitur.
9. **Kursi kosong:** fitur tidak jatuh ke siapa pun. Fitur bertanda `kritis` memicu peringatan "kursi kosong" dan usulan PLT; persetujuan mengikuti F14.4/F14.10. Kursi ditutup mewajibkan pemindahan fitur ke kursi lain dalam transaksi yang sama.
10. **Paket fitur jabatan.** Template per jenis jabatan/grade (`paket_fitur_jabatan`, berversi) mengisi otomatis fitur kursi saat kursi dibuat, tetap bisa diedit per kursi, disalin bukan ditautkan, ada "Terapkan ulang" dengan pratinjau (pola F5.9). Platform menyediakan paket contoh: Direktur Utama, Direktur/Manajer HRD, Staf Payroll, Staf Rekrutmen, Staf Hubungan Industrial, Manajer Finance, Kepala Divisi, Kepala Unit/Toko, Supervisor, Auditor Internal. Isi paket = usulan yang ditinjau pemilik.
11. **Siapa mengatur:** Admin HRD mengusulkan, orang kedua menyetujui (`FITUR_KURSI_UBAH`, F14.10). Tidak bisa mengubah fitur kursi yang sedang dipangku sendiri. Hanya berlaku maju. Admin HRD **mengatur** tetapi tidak otomatis **memakai** fitur khusus kursi lain. Super Admin platform tidak bisa memakai fitur kursi tenant.
12. **Ruang kerja jabatan.** Beranda, menu, tab kerja, menu klik kanan, dan dasbor disusun dari kursi aktif. Nama jabatan tampil di header. Halaman "Fitur Jabatan" menampilkan per kursi: fitur, mode, cakupan, pemangku, asal paket, riwayat; dan per fitur: kursi mana yang memegang. Berita Acara (F4.4) memuat daftar fitur yang diserahterimakan.
13. **Pengecualian demi keselamatan:** Auditor/Direksi tetap melihat Pusat Kepatuhan (F10.9), pemilik data tetap melihat datanya sendiri, penonaktifan darurat F6.5 tetap bisa. Eksklusivitas tidak boleh dipakai menyembunyikan data dari mereka.
14. **Fitur baru buatan tenant** tidak berupa kode. Tenant menyusun fitur khusus dari katalog: aksi, laporan tersimpan, dasbor, dan jenis pengajuan F14 yang didaftarkan, masing-masing bisa diberi nama tampilan sendiri.

Kriteria penerimaan minimum: (a) setelah Reshuffle, pengganti langsung punya fitur khusus dan yang lama langsung kehilangan, lewat UI, RPC langsung, dan RLS, tanpa login ulang; (b) kursi kedua tidak bisa memegang fitur `EKSKLUSIF` yang sama pada cakupan sama atau bertumpuk, termasuk lewat SQL langsung untuk cakupan sama; (c) Admin HRD, peran kustom, dan Super Admin yang tidak memangku kursi ditolak; (d) orang rangkap tidak menggabungkan hak dan tidak bisa menyetujui buatannya sendiri lewat kursi lain; (e) fitur `UMUM_KARYAWAN` yang merupakan hak hukum tidak bisa dijadikan khusus; (f) kursi kosong = fitur tidak aktif bagi siapa pun; (g) PLT mendapat semua kecuali `tidak_untuk_plt`; (h) memalsukan kursi aktif dari klien ditolak; (i) mengubah fitur kursi sendiri ditolak; (j) Tingkat 1/2 Off mematikan fitur kursi.

## B. Penempatan 13 fitur

| # | Fitur | Kode | Modul | Fase |
|---|---|---|---|---|
| 1 | Pembuat dokumen dan surat | F16 | `INTI` | 0 |
| 4 | Pusat notifikasi | F17 | `INTI` | 0 |
| 5 | Beranda dan dasbor per jabatan | F18 | `INTI` | 0 (kerangka); widget didaftarkan tiap fase |
| 13 | Admin SaaS (langganan, tagihan, kuota) | F19 | platform | 0 |
| 2 | Alur perpanjangan/akhir PKWT | H15 | `INTI` | 1 |
| 3 | Alur keluar karyawan | H16 | `INTI` | 1 |
| 6 | Proses disiplin SP1–SP3 | H17 | `INTI` | 1 |
| 11 | Pengaduan internal dan paket data pengawas | H18 | `INTI` (kewajiban hukum, tidak bisa dimatikan) | 1 |
| 7 | Pinjaman/kasbon karyawan | G8 | `KASBON` | 2 |
| 8 | Klaim, reimbursement, perjalanan dinas | G9 | `KLAIM` | 2 |
| 9 | Aset kerja | M20 | `ASET` | 4 |
| 10 | Pengumuman dan peraturan perusahaan | M21 | `KOMUNIKASI`; bagian peraturan perusahaan `INTI` | 4; **penyimpanan dan pembagian PP/PKB (kewajiban Ps 175 dst.) kerangkanya di fase 1 H18** |
| 12 | Hubungan industrial | M22 | `HUBUNGAN_INDUSTRIAL` | 4 |

## C. Isi minimum
- **F16 Dokumen:** templat berversi per jenis (PKWT, PKWTT, perpanjangan, SK Lantik/Copot/Mutasi/Promosi, penawaran, SP, paklaring, surat PHK, persetujuan lembur, Berita Acara); variabel dari data terkontrol, bukan kode; pratinjau; nomor surat per entitas tanpa lompat/ganda; tanggal berlaku dan tanggal dibuat (X6); bahasa Indonesia wajib, dwibahasa opsional dengan klausul yang berlaku versi Indonesia (Ps 83); dokumen final tidak bisa diubah (batal + terbit baru); PDF, hash, arsip per orang/kursi; tanda tangan basah/unggah, kiosk QR + PIN, PSrE fase 6; akses per tingkat data; nominal hanya untuk yang berhak. Isi hukum templat bawaan `PERLU_CEK`.
- **F17 Notifikasi:** katalog peristiwa, kanal dalam aplikasi + email + kiosk (WhatsApp fase 6), preferensi per orang, jenis wajib tidak bisa dimatikan (hak, tenggat hukum, keamanan), penerima **berbasis kursi** sehingga ikut pindah, outbox idempoten, ringkasan harian, jam tenang, tanpa data `SPESIFIK`/nominal di email atau push, status baca, kelas C di kiosk. Tidak ada native push; Web Push opsional.
- **F18 Beranda:** widget terdaftar (sumber, golongan fitur, tingkat data, kinerja), susunan default dari paket jabatan, bisa diatur ulang pengguna; tugas saya, tenggat, pengecualian kepatuhan, kontrak berakhir, kursi kosong, absensi hari ini; k-anonymity; tidak membuka data di luar hak.
- **F19 Admin SaaS:** paket, modul, kuota (karyawan, penyimpanan, kanal), masa uji coba, perpanjangan, tagihan sendiri + status bayar (faktur; pembayaran manual/penyedia menyusul), pajak keluaran `PERLU_CEK`, penangguhan **bertahap dan aman**: baca + ekspor tetap terbuka, data karyawan tidak disandera, kewajiban payroll yang sedang berjalan diberi masa tenggang; Super Admin tidak melihat data karyawan; metrik pemakaian agregat. Lebih kuota = peringatan, bukan pemblokiran absen.
- **H15 PKWT:** daftar kontrak berakhir (H-90/60/30), usulan atasan (perpanjang/akhiri/angkat PKWTT), persetujuan F14, cek 2+1+1 dan pemberitahuan ≤7 hari sebelum berakhir, dokumen F16, pencatatan 3 hari kerja (bukti), kompensasi dikirim ke G4.8, jejak; tanpa perpanjangan otomatis; lewat tanggal tetapi masih bekerja = peringatan hukum, bukan status otomatis.
- **H16 Keluar karyawan:** pemicu (resign, PKWT berakhir, PHK, pensiun, meninggal, mangkir), syarat resign ≥30 hari dan bukan masa ikatan dinas (Ps 231 huruf i; `PERINGATAN`), jalur PHK (pencegahan Ps 228 ayat (2), larangan Ps 230, bipartit ≤30 hari kerja, perjanjian bersama/PHI, tanpa penetapan = peringatan batal demi hukum), tanggal akhir, Copot/serah terima kursi, checklist clearance (aset, kasbon, dokumen, akses, data), exit interview sukarela dan rahasia, hak akhir G4.8, surat keterangan kerja, pencabutan akses F6.6, pengembalian dokumen asli, retensi. Hak karyawan **tidak ditahan** karena clearance belum selesai; potongan hanya menurut aturan.
- **H17 Disiplin:** laporan kejadian, pemeriksaan (hak jawab karyawan), usulan, persetujuan F14, SP1–SP3 (≤6 bulan kecuali PK/PP/PKB), terbit F16, penyampaian dan pengakuan (menolak tanda tangan dicatat), sanggah `MASA_SANGGAH_HARI`, kedaluwarsa otomatis, tanpa sanksi otomatis dari skor risiko, akses terbatas (`TERBATAS`).
- **H18 Pengaduan dan pengawas:** (a) pengaduan internal Ps 46 ayat (8) huruf h (wajib, mudah diakses, kiosk dan tautan tanpa akun, anonim opsional, kategori kekerasan/diskriminasi/perundungan/upah/K3), penangan berbasis kursi dan **tidak pernah** terlapor/atasannya, pelindungan pelapor, SLA, jejak, tidak bisa dihapus; konseling hanya rujukan. (b) Paket data pengawas Ps 259: permintaan dengan surat tugas, pemeriksaan HRD + orang kedua, ruang lingkup minimum, ekspor berhash, audit; tidak menyembunyikan atau mengubah data (X4–X5), tanpa akses langsung ke basis data. (c) PP/PKB: unggah, masa berlaku (PP ≤2 tahun), bagikan salinan cetak/elektronik, baca di kiosk, tanda terima.
- **G8 Kasbon:** plafon dan kebijakan per entitas, tanpa bunga dan tanpa biaya (pinjaman berbunga di luar lingkup), pengajuan (akun/kiosk/proxy), persetujuan F14 kelas UANG, perjanjian tertulis F16, jadwal cicilan, potongan masuk `POTONGAN_MAKS_50` lintas potongan, sisa saat keluar hanya dipotong menurut aturan/kesepakatan, pelunasan dipercepat, buku mutasi append-only, pencairan lewat kanal P2, nominal `TERBATAS` terenkripsi.
- **G9 Klaim dan dinas:** jenis klaim + plafon + periode, bukti foto, deteksi bukti ganda (hash, nomor), persetujuan F14 UANG, uang muka perjalanan dan pertanggungjawaban, per diem per grade/wilayah, perlakuan pajak/natura per jenis = `PERLU_CEK`, bayar lewat payroll atau batch terpisah; transfer bank otomatis non-gaji tetap di luar lingkup fase 3; karyawan tanpa akun lewat kiosk/proxy; cek konflik (penyetuju = penerima ditolak).
- **M20 Aset:** katalog, kode/QR, serah terima (Berita Acara), **aset melekat ke kursi atau orang** (dipilih per jenis), pengembalian, kondisi, kehilangan (tanpa potongan otomatis; potongan menurut aturan), stok sederhana, tautan H16. Bukan akuntansi aset tetap.
- **M21 Pengumuman:** sasaran per entitas/unit/kursi/kelas, jadwal, wajib baca + tanda baca, kiosk, lampiran, arsip, laporan belum baca; penerbit = fitur khusus jabatan.
- **M22 Hubungan industrial:** serikat dan keanggotaan (sukarela, `SPESIFIK`, tidak dipakai untuk penilaian apa pun), LKS Bipartit (≥10 pekerja, Ps 171), jadwal dan risalah, perundingan PP/PKB, perselisihan dan tenggat bipartit/mediasi/PHI, mogok sah (terhubung upah), tautan H16. Hasil bukan nasihat hukum.

## D. Batas
Semua memakai F14, F15, F9, F10.11, F13.5, F13.6, dan F8. Kode aturan, jenis pengajuan, kelas retensi, dan fitur DPIA baru wajib didaftarkan. Angka hukum: rule set `PERLU_CEK`. Jangan mengubah X1–X7. Jangan memutuskan hal di luar dokumen ini; pilihan tambahan ditulis sebagai usulan di §9.

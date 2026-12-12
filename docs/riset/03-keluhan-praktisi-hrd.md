# Keluhan Praktisi HRD terhadap Software dan Proses HR

Riset 27 November 2026. Metode: WebSearch dan WebFetch.

**Sinyal frekuensi:** Tinggi = banyak sumber independen. Sedang = beberapa sumber. Lemah = 1–2 sumber atau sumber vendor.

**Catatan bias:**
- Banyak sumber Indonesia adalah blog vendor HRIS (Talenta, KantorKu, Gadjian, HashMicro).
- Kutipan Play Store diambil lewat artikel Jibble, yang merupakan pesaing, sehingga kutipannya sudah diseleksi.
- Halaman Play Store tidak bisa diambil langsung.

---

## 1. Coretax / e-Bupot PPh 21: impor gagal, NIK tidak valid (Tinggi)
- Impor XML gagal dengan pesan "Value cannot be null" bila ada kolom kosong. Sebab lain: template usang, encoding salah, NIK/NPWP tidak cocok, batch terlalu besar, antrean sistem, cache, atau koneksi.
- NIK pegawai tidak ditemukan. Solusi DJP: pegawai mendaftar akun Coretax dulu, jadi HR bergantung pada tiap karyawan.
- Bupot A1 tidak bisa dibuat bila karyawan masih memakai NPWP sementara. Ada juga status macet "Signing in Progress".
- Gangguan peluncuran Coretax pada Januari–Februari 2025. Ombudsman memperingatkan potensi maladministrasi, dan DJP menghapus sanksi keterlambatan.

**Kebutuhan:**
- Generator XML yang mengikuti template terbaru, dengan versioning.
- Validasi sebelum ekspor.
- Pemecahan batch otomatis.
- Status per bupot (draft, uploaded, signing, final, error) dan retry.
- Daftar karyawan yang belum mendaftar Coretax.
- Kalender tenggat.

Sumber: [Talenta](https://www.talenta.co/blog/gagal-impor-ebupot-pph-21-coretax/), [DDTC XML](https://news.ddtc.co.id/berita/nasional/1818523/impor-bukti-potong-xml-di-coretax-gagal-coba-cek-kolom-yang-kosong), [DDTC NIK](https://news.ddtc.co.id/berita/nasional/1808384/nik-pegawai-tidak-ditemukan-saat-bikin-bupot-djp-beberkan-solusinya), [Pajakku NPWP sementara](https://pajakku.com/artikel/tak-bisa-buat-bupot-a1-karena-karyawan-pakai-npwp-sementara-ini-solusinya), [Hukumonline](https://www.hukumonline.com/berita/a/efek-domino-karut-marut-coretax-lt678a0779a7905?page=all), [Ombudsman](https://ombudsman.go.id/news/download/ombudsman-pelototi-coretax-ingatkan-djp-potensi-maladministrasi), [Bisnis](https://ekonomi.bisnis.com/read/20250111/259/1830694/curhatan-warga-soal-coretax-bermasalah-bikin-proses-bisnis-terhambat/2), [OnlinePajak](https://www.online-pajak.com/produk/ebupot)

## 2. Payroll error dan sulit dikoreksi (Tinggi global, Sedang Indonesia)
- UKG Pro: kesalahan input sulit dikoreksi dan butuh vendor. Kode payroll kacau sehingga diedit manual.
- Payroll Excel di Indonesia: satu salah ketik merusak rumus lembur.
- Talenta: kustomisasi payroll dan laporan terbatas.

**Kebutuhan:**
- Undo/rerun payroll run.
- Retro otomatis.
- Simulasi dan diff per karyawan sebelum finalisasi.
- Audit per komponen.
- Rumus dikonfigurasi admin tanpa tiket ke vendor.

Sumber: [Capterra UKG](https://www.capterra.com/p/480/UKG-Pro/reviews/), [TrustRadius UKG](https://www.trustradius.com/reviews/ukg-pro-2025-04-08-10-38-45), [Talenta Excel](https://www.talenta.co/blog/susahnya-menghitung-payroll-dengan-excel/), [KantorKu](https://kantorku.id/blog/risiko-payroll-jika-masih-pakai-excel/), [Jibble Talenta](https://www.jibble.io/id/review/mekari-talenta)

## 3. Rekonsiliasi BPJS (Sedang, bukti lemah)
- Mutasi masuk/keluar tidak sinkron dengan payroll, sehingga iuran kurang atau lebih bayar.
- Tenggat tanggal 15 terasa ketat bagi perusahaan multi-entitas.
- Iuran yang belum disetor bisa menyebabkan layanan rumah sakit ditolak.
- BPK menilai rekonsiliasi program JKP di Kemnaker tidak rutin.

**Kebutuhan:**
- Rekonsiliasi otomatis peserta vs payroll per entitas.
- Peringatan bila KPJ belum ada atau karyawan keluar belum dinonaktifkan.
- Laporan selisih.

Sumber: [Talenta](https://www.talenta.co/blog/batas-pembayaran-bpjs-ketenagakerjaan/), [Gadjian](https://www.gadjian.com/blog/2026/10/05/karyawan-tidak-didaftarkan-bpjs/), [DPR brief JKP](https://repositori.dpr.go.id/id/eprint/745/1/BRIEF%20TRIWULAN%20IV%20KOMISI%20IX_AKUNTABILITAS%20PENGELOLAAN%20PROGRAM%20JKP_KEMNAKER%20RI.pdf)

## 4. Kecurangan absensi: fake GPS dan titip absen (Tinggi)
- Lebih dari 300 ASN di Asahan memanipulasi absen dengan fake GPS (Juli 2026).
- Pola kecurangan: lokasi melompat tidak realistis, aplikasi mock location terpasang.

**Kebutuhan:**
- Deteksi mock location, root, dan emulator.
- Geofence.
- Selfie dengan liveness check.
- Analitik anomali.
- Peringatan ke admin.

Sumber: [iNews/RCTI+](https://www.rctiplus.com/news/detail/inews/5433612/manipulasi-absen-online-pakai-fake-gps--300-lebih-asn-asahan-terancam-sanksi-berat), [KantorKu](https://kantorku.id/blog/fake-gps-location/), [HashMicro](https://www.hashmicro.com/id/blog/fake-gps/), [Talenta](https://www.talenta.co/blog/aplikasi-fake-gps-location/)

## 5. Absen mobile gagal: GPS, wajah, clock-out, sinyal (Tinggi)
- Talenta: clock-out tidak terekam. Login "Failed to Load Page". Geotag kurang akurat.
- Hadirr: wajah tidak dikenali, lambat saat sinyal lemah, status absen tidak terlihat oleh karyawan.
- GreenHCM: wajah tidak terdeteksi.

**Kebutuhan:**
- Absen offline-first dengan validasi di server.
- Fallback PIN, foto, atau verifikasi supervisor.
- Status absen hari ini selalu terlihat.
- Login OTP via SMS/WhatsApp.
- Bisa jalan di HP Android murah.

Sumber: [Jibble Talenta](https://www.jibble.io/id/review/mekari-talenta), [Jibble Hadirr](https://www.jibble.io/id/review/hadirr), [App Store Talenta](https://apps.apple.com/id/app/talenta/id1459958693), [App Store GreenHCM](https://apps.apple.com/id/app/greenhcm/id1498577411)

## 6. UI enterprise rumit dan lambat (Tinggi)
- Workday: sekitar 30–36 ulasan G2 menyebut navigasi membingungkan dan terlalu banyak klik.
- SuccessFactors: pengalaman pengguna lambat dan tidak konsisten.
- Darwinbox: kurva belajar curam dan lambat di jam sibuk.

**Kebutuhan:**
- Tugas karyawan yang sering dilakukan selesai dalam 3 klik atau kurang.
- Pencarian global.
- Uji beban puncak.

Sumber: [G2 Workday HCM](https://www.g2.com/products/workday-hcm/reviews), [Capterra SuccessFactors](https://www.capterra.com/p/144575/SuccessFactors-Perform-and-Reward/reviews/), [G2 Darwinbox](https://www.g2.com/products/darwinbox/reviews_and_filters)

## 7. Laporan kaku (Tinggi)
- Workday: pelaporan dinilai tidak memadai.
- Oracle: template terbatas, butuh OTBI, dan update kuartalan merusak laporan kustom.
- Darwinbox butuh support untuk membuat laporan.
- LinovHR (1 ulasan) dan Talenta: analitik terbatas.

**Kebutuhan:**
- Report builder mandiri.
- Laporan bawaan untuk kebutuhan Indonesia.
- Semantic layer stabil agar laporan tidak rusak saat upgrade.

Sumber: [G2 Workday FM](https://www.g2.com/products/workday-financial-management/reviews), [PeerSpot Oracle](https://www.peerspot.com/products/oracle-hcm-cloud-reviews/page-6), [RFP.wiki](https://www.rfp.wiki/hr-office/oracle-hcm-cloud), [Capterra Oracle](https://www.capterra.com/p/72011/Oracle-HCM-Cloud/reviews/), [G2 LinovHR](https://www.g2.com/products/linovhr/reviews)

## 8. Approval kaku dan perubahan struktur organisasi (Sedang)
- Workday: kustomisasi workflow terbatas (sekitar 31 ulasan).
- BambooHR: approval nonstandar dikerjakan lewat workaround di luar sistem.
- Reorg bertanggal masa depan membuat approval yang sedang berjalan salah rute.
- Hadirr: persetujuan absen menumpuk di pagi hari.

**Kebutuhan:**
- Effective dating penuh.
- Approval berbasis posisi dengan delegasi, eskalasi SLA, dan pengganti.
- Penanganan approval in-flight saat atasan berganti.
- Mutasi massal dengan pratinjau dampak.

Sumber: [G2 Workday](https://www.g2.com/products/workday/reviews), [G2 BambooHR](https://www.g2.com/discussions/can-bamboohr-approval-workflows-be-changed-for-teams-with-more-than-one-approver), [CloudApper](https://www.cloudapper.ai/?p=173320), [FitGap](https://us.fitgap.com/stack-guides/prevent-manager-led-reclassification-churn-and-constant-org-chart-edits)

## 9. Implementasi lama dan mahal, migrasi data (Tinggi enterprise)
- Workday: rata-rata go-live 6,1 bulan. 15% ulasan 2026 menyebut setup kompleks.
- SuccessFactors butuh pihak ketiga.
- Waktu dan kebersihan data migrasi sering diremehkan.

**Kebutuhan:**
- Template impor dengan validator per baris.
- Payroll paralel dengan diff.
- Preset aturan Indonesia.

Sumber: [G2 implementasi Workday](https://www.g2.com/articles/workday-hcm-implementation), [Acciyo](https://www.acciyo.com/payroll-implementation-myths-reddit-debunking-the-biggest-headaches-that-trip-up-companies/)

## 10. Dukungan vendor lambat (Tinggi)
- UKG: tiket ditutup tanpa solusi, dan 46 ulasan G2 menyebut hal ini.
- Darwinbox dan SuccessFactors: respons lambat.
- Data untuk Indonesia lemah.

**Kebutuhan:**
- SLA support berbahasa Indonesia.
- Konfigurasi mandiri.

Sumber: [TrustRadius UKG](https://www.trustradius.com/reviews/ukg-pro-2025-04-08-10-38-45), [G2 Darwinbox](https://www.g2.com/products/darwinbox/reviews_and_filters)

## 11. Harga per karyawan berat untuk headcount besar (Sedang, lemah)
- Harga PEPM USD 4–30, naik linear, belum termasuk add-on.
- Klaim "sekitar 45% reviewer mengeluhkan harga" belum terverifikasi.

**Kebutuhan:**
- Tier harga per band headcount.
- Harga khusus pekerja frontline.

Sumber: [G2 pricing](https://learn.g2.com/hr-software-pricing), [HR Cloud](https://www.hrcloud.com/blog/bamboohr-alternative-for-growing-teams), [KantorKu](https://kantorku.id/blog/aplikasi-hris-terbaik/)

## 12. Hak akses dan privasi (UU PDP) (Sedang)
- UU PDP mewajibkan notifikasi insiden dalam 3x24 jam, dan pengurus perusahaan berisiko pidana.
- Data gaji sebaiknya hanya untuk HR dan Keuangan.
- Perusahaan perlu perjanjian pemrosesan data (DPA) dengan vendor.

**Kebutuhan:**
- RBAC per entitas, cabang, dan grade.
- Masking field sensitif.
- Audit akses baca.
- Alur hak subjek data dan retensi.

Sumber: [Hukumonline](https://www.hukumonline.com/berita/a/kelalaian-pelindungan-data-pribadi-berpotensi-pengurus-perusahaan-terancam-pidana-lt698bf5736f816), [DataOn](https://dataon.com/id-id/blog/perlindungan-data-karyawan/), [KantorKu](https://kantorku.id/blog/data-payroll-bocor-dampaknya-apa)

## 13. Karyawan tanpa smartphone atau email (Lemah)
- Buruh dengan jari kapalan gagal fingerprint, sehingga diabsen manual oleh admin.
- Absensi digital bergantung pada perangkat.
- Vendor menawarkan ESS lewat perangkat bersama.

**Kebutuhan:**
- Kiosk atau tablet bersama dengan wajah, kartu, atau PIN.
- Integrasi mesin absen yang sudah ada.
- Slip via WhatsApp/SMS atau cetak.
- Login NIK + OTP.
- Proxy entry oleh admin dengan jejak audit.

Sumber: [Petra](https://dewey.petra.ac.id/digital/get-file/466265), [Jurnal UST](https://ejournal.ust.ac.id/index.php/JIMB_ekonomi/article/view/5446/3637), [Talenta ESS manufaktur](https://www.talenta.co/blog/fitur-employe-self-service-ess-untuk-industri-manufaktur/)

---

## Celah bukti
- Thread primer Reddit tidak ditemukan.
- Ulasan Play Store GreatDay, LinovHR, Gadjian, dan KantorKu tidak terverifikasi.
- Forum Indonesia (Kompasiana, Kaskus, Quora) tidak muncul di hasil pencarian.

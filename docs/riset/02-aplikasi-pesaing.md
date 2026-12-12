# Analisis Aplikasi HR Pesaing (per 27 November 2026)

Metode: riset web. Klaim fitur sebagian besar berasal dari situs vendor sendiri, jadi perlakukan sebagai klaim pemasaran. **[UV]** = belum terverifikasi.

## 1. Vendor global

| Vendor | Segmen | Model org/posisi | Karyawan tanpa akun | Kepatuhan Indonesia | Harga | Catatan |
|---|---|---|---|---|---|---|
| Workday HCM | Enterprise | Supervisory org. Tiap org memilih position management atau job management, dan pilihan terkunci setelah dipakai ([docs](https://doc.workday.com/workday-education/en-us/course-manuals/hcm-core-for-administrators/staffing-models.html)) | Time Kiosk dengan ID karyawan. Tidak mendukung biometrik atau badge pihak ketiga ([FAQ](https://doc.workday.com/admin-guide/en-us/human-capital-management/time-tracking/time-entry-setup/time-kiosk/faq--time-kiosk.html)) | Payroll native hanya di negara tertentu. Negara lain lewat mitra ([blog](https://blog.workday.com/en-us/workdays-global-payroll-strategy-a-connected-hr-and-payroll-experience.html)) | Tidak publik | Model posisi paling matang. Payroll Indonesia bergantung mitra |
| SAP SuccessFactors | Enterprise | Objek Position effective-dated ([SAPinsider](https://sapinsider.org/articles/an-introduction-to-position-management-in-successfactors-employee-central/)). Mode effective dating tidak bisa diubah belakangan ([KBA](https://userapps.support.sap.com/sap/support/knowledge/en/2745619)) | Terminal Clock In Clock Out untuk pekerja produksi tanpa akses SF ([SAP](https://www.sap.com/products/hcm/partners/icaro-software-gmbh-icaro-realtime-for-sap-successfactors-time-tracking.html)) | Ada KBA PPh 21 ([3019819](https://userapps.support.sap.com/sap/support/knowledge/en/3019819)) dan TER ([3494263](https://userapps.support.sap.com/sap/support/knowledge/en/3494263)). Coretax [UV] | Tidak publik | Implementasi berat |
| Oracle Fusion HCM | Enterprise | Position hierarchy menyinkronkan manajer lini, diatur per legal employer ([docs](https://docs.oracle.com/en/cloud/saas/human-resources/faigh/set-up-position-synchronization.html)) | [UV] | Lokalisasi Indonesia [UV] | Tidak publik | Kuat untuk multi-legal-employer |
| UKG Pro | Enterprise AS | [UV] | Clock dengan badge/ID 8 digit ([UCSB](https://www.timekeeping.ucsb.edu/news/action-required-badge-number-changes-time-clock-users-wfm)) | [UV] | Tidak publik | Fokus WFM |
| Dayforce | Mid–enterprise | [UV] | [UV] | [UV] | G-Cloud UK sekitar £12,75–30 per orang per bulan ([G-Cloud](https://www.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-14/services/330899885691362)) | – |
| ADP | Multinasional | – | – | Global Payroll 140+ negara ([ADP](https://www.adp.com/what-we-offer/products/adp-global-payroll.md)) | Tidak publik | Agregator payroll |
| BambooHR | SMB | Berbasis orang [UV] | – | Tidak ada [UV] | $10/$17/$25 per karyawan per bulan ([pricing](https://www.bamboohr.com/pricing/)) | Bukan untuk enterprise |
| Rippling | SMB–mid | [UV] | – | [UV] | Mulai $8 per karyawan per bulan + biaya dasar, per modul ([Gusto](https://gusto.com/resources/guides/switch-payroll-providers/rippling-pricing)) | Lisensi modular |
| HiBob | Mid | [UV] | – | Payroll native hanya AS/UK ([HackerNoon](https://hackernoon.com/best-hr-software-of-2026)) | Core + modul ([pricing](https://www.hibob.com/pricing-plans/)) | – |
| Zoho People | SMB | [UV] | – | [UV] | Sekitar $1,25–9 per user ([SaaSworthy](https://www.saasworthy.com/product/zoho-people/pricing)) | Dangkal untuk enterprise |
| Darwinbox | Mid–enterprise Asia | [UV] | Integrasi WhatsApp ([People Matters](https://sea.peoplemattersglobal.com/amp/news/hr-technology/hr-tech-platform-darwinbox-to-integrate-with-whatsapp-for-business-25382), [Marketplace](https://marketplace.darwinbox.com/en-US/apps/429127/whatsapp-integration-powered-by-cheerio/features)) | Klaim BPJS, TER, THR, Tapera ([blog](https://darwinbox.com/blog/10-best-payroll-software-indonesia-bpjs-compliant)). Coretax tidak disebut | Sekitar $6–15 per karyawan per bulan [UV] ([Softwarefinder](https://softwarefinder.com/hr/darwinbox/pricing)) | Mobile-first |
| PeopleStrong | Enterprise 1.000+ | [UV] | Absensi offline untuk frontline ([hr.software](https://www.hr.software/reviews/peoplestrong)) | Payroll Indonesia menurut ulasan [UV] | Berdasarkan penawaran | – |

## 2. Vendor Indonesia

| Vendor | Segmen | Model org/posisi | Karyawan tanpa akun | Kepatuhan | Harga | Catatan |
|---|---|---|---|---|---|---|
| Mekari Talenta | SMB–enterprise | Holding, PT/SBU, cabang. Approval bertingkat ([enterprise](https://www.talenta.co/en/solution/business/large-enterprise/)). Multi-company diaktifkan lewat support ([Help](https://help-center.talenta.co/hc/en-us/articles/34771066737177)). Approval "auto ascend" ([Help](https://help-center.talenta.co/hc/en-us/articles/15785538496153)) | Talenta Portal: tablet biometrik tanpa login di lokasi tetap ([blog](https://www.talenta.co/blog/talenta-portal-solusi-praktis-absensi-karyawan-on-site/)) | e-Bupot ([Help](https://help-center.talenta.co/hc/en-us/articles/52138544631193-How-to-Issue-Withholding-Tax-Slip-e-Bupot)). Coretax lewat KlikPajak ([fitur](https://www.talenta.co/en/features/klikpajak-integration/)) | Essential/Plus/360, tanpa harga publik ([harga](https://talenta.co/harga)) | Terlengkap di pasar lokal. Belum memakai slot posisi yang dianggarkan [UV] |
| LinovHR | Mid–enterprise | Org Mgmt: drag-drop, job level, manpower planning, cost center ([LinovHR](https://www.linovhr.com/en/organization-modul/)) | [UV] | BPJS, PPh 21, THR (klaim pihak ketiga) | Jumlah karyawan × modul ([pricing](https://www.linovhr.com/en/pricing/), [FAQ](https://www.linovhr.com/faqs/faq-produk-modul-fitur/)) | Lisensi per modul |
| Gadjian | UKM | Sederhana [UV] | Hadirr (selfie) ([blog](https://www.gadjian.com/blog/2023/10/22/sistem-absensi-karyawan/)) | Impor Bupot TER ke Coretax ([tutorial](https://www.gadjian.com/blog/2025/01/30/lapor-spt-masa-pph-21-di-core-tax-membuat-bukti-potong/)) | Rp12.500/Rp20.000 per karyawan per bulan ([pricing](https://gadjian.com/llm-info/id-pricing.md)) | – |
| Hadirr | UKM | – | Absen selfie | – | Sekitar Rp12.500 per karyawan [UV] ([Jibble](https://www.jibble.io/id/review/hadirr)) | Absensi saja |
| GreatDay HR | Mid | [UV] | Mobile-first | Klaim pihak ketiga | Mulai Rp15.000 [UV] ([Dealls](https://dealls.com/pengembangan-karir/aplikasi-hrd-terbaik)) | Coretax [UV] |
| SunFish (DataOn) | Mid–enterprise | [UV] | [UV] | Klaim patuh regulasi ([DataOn](https://dataon.com/id-id/sunfish-hr/payroll/)) | Tidak publik | Klaim 2000+ klien ([klien](https://dataon.com/en-id/customers/customers-list/)) |
| CATAPA | Mid | [UV] | [UV] | XML Coretax (BPA1, BPMP, BP21, BP26), PDF 1721-A1, converter XLSX→XML ([CATAPA](https://catapa.com/en/income-tax)) | Tidak publik | Ekspor Coretax paling eksplisit |
| KantorKu | UKM–mid | [UV] | Wajah + GPS | Pajak dan BPJS | Rp4.999–9.990, angka tidak konsisten ([KantorKu](https://kantorku.id/blog/alternatif-bamboohr)) | – |
| Fingerspot / Jojonomic | Perangkat | – | Mesin wajah/sidik jari ke cloud, sekitar Rp1,2–3,1 juta ([KantorKu](https://kantorku.id/blog/mesin-absensi-face-recognition)) | – | [UV] | Lapisan hardware |

**WLKP:** Tidak ada vendor yang terbukti terhubung API ke WLKP. Vendor hanya menyiapkan data untuk dilaporkan lewat Sisnaker/OSS ([HashMicro](https://www.hashmicro.com/id/blog/cara-wajib-lapor-ketenagakerjaan-online/), [KantorKu](https://kantorku.id/blog/wlkp-adalah/)). **Master UMK per kabupaten/kota** tidak ditemukan sebagai fitur eksplisit [UV].

## 3. Celah fitur
1. **Position management sejati** (slot dianggarkan, status vacant/filled, effective dating, sinkronisasi atasan otomatis). Ada di vendor global, lemah di vendor lokal.
2. **Coretax end-to-end skala ribuan** (BPMP, BPA1, BP21/26, DTP, pembetulan). Vendor lokal mengandalkan XML. Vendor global tidak menunjukkan dukungan Coretax.
3. **Payroll Indonesia native** di suite global belum ada.
4. **Frontline tanpa email/ponsel di banyak lokasi.** Kiosk Workday tanpa biometrik. Talenta Portal hanya untuk lokasi tetap. ESS lewat WhatsApp/OTP lengkap belum ditemukan [UV].
5. **WLKP, UMK per wilayah, multi-NPWP** belum otomatis. Talenta membatasi jumlah NPWP per paket.
6. **Multi-company swalayan** belum ada (Talenta mengaktifkannya lewat support).

## 4. Pola yang layak ditiru
- **Workday:** model staffing dipilih per org (posisi ketat vs headcount longgar).
- **SuccessFactors:** Position effective-dated. Tetapkan mode effective dating sejak awal karena tidak bisa diubah belakangan.
- **Oracle:** hierarki posisi menentukan manajer lini secara otomatis, diatur per legal employer.
- **SAP Clock In Clock Out:** pekerja tanpa akun cukup terdaftar sebagai person, tanpa user.
- **Talenta:** approval "auto ascend" dan Portal biometrik bersama.
- **Darwinbox:** ESS lewat WhatsApp. **PeopleStrong:** punch offline.
- **CATAPA:** generator XML Coretax sebagai standar minimum. Target akhirnya integrasi PJAP.

## 5. Lisensi dan toggle fitur
- **Core wajib + modul per karyawan:** HiBob, Rippling, BambooHR.
- **Tier + add-on:** Talenta, Gadjian. LinovHR menghitung jumlah karyawan × modul.
- **Toggle per org/entitas:** Workday, Oracle, Talenta (feature access).
- **Per jenis karyawan:** SAP Clock In Clock Out group ([KBA](https://userapps.support.sap.com/sap/support/knowledge/en/3153554)), Talenta Live Tracking add-on. Harga khusus frontline tanpa login tidak ditemukan [UV].
- **Implikasi desain:** entitlement tiga tingkat:
  1. tenant × modul;
  2. entitas/org × fitur;
  3. kelas karyawan (user penuh / frontline tanpa login / nonaktif) × kanal (web, aplikasi, kiosk, WhatsApp).

## Tidak diperiksa / risiko
- UKG, Dayforce, ADP, dan Oracle untuk Indonesia hampir kosong.
- Effective dating di vendor lokal belum terverifikasi.
- Belum ada demo langsung.
- Banyak harga berasal dari agregator atau blog pesaing. Konfirmasi ke vendor.

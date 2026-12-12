# Audit konsistensi lintas PRD (fase 0–6) — 28 November 2026

**Verdict:** REVISI. 30 temuan (1 KRITIS, 9 TINGGI, 13 SEDANG, 7 RENDAH). Keputusan penutupnya ada di [KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md](KEPUTUSAN-PENYELARASAN-LINTAS-PRD-2026-11-28.md).

Singkatan berkas: F0 = FASE-0, F1 = FASE-1, F2K = FASE-2-KALKULATOR, F2P = FASE-2-KEPATUHAN-DAN-PENYALURAN, F3 = FASE-3, F4 = FASE-4, F5 = FASE-5, F6 = FASE-6. Nomor baris mengacu ke versi sebelum perbaikan.

## KRITIS
1. **Kredensial:** F3 B9.1 hanya KMS; F6 L1.3 dan tabel `kredensial_integrasi` menyimpan kredensial terenkripsi di DB dan kata sandi Coretax; F2P P11.4/P13.4 melarang menyimpannya. → F6 mengikuti B9, hapus kata sandi Coretax.

## TINGGI
2. **Tabel ganda F4/F5:** `sesi_kalibrasi`, `peserta_kalibrasi`, `idp`, `kegiatan_idp`, `profil_kompetensi` vs `profil_kompetensi_kursi`. → Pemilik F4, kolom `jenis` pada kalibrasi; F5 memakai.
3. **Status bupot dan kanal kirim F2P vs F6:** F6 L2.6 memakai status lain, kanal `XML_MANUAL`, tabel `pengiriman_bupot`. → F6 memakai status P7.6 + substatus di `status_kiriman`, kanal `UNDUH_MANUAL`.
4. **`ringkasan_kinerja` F4 M9.5** dibaca kalkulator, tidak ada di kontrak F2K G3. → Tambah G3.8, komponen memilih sumber secara eksplisit.
5. **Granularitas `ringkasan_kpi`:** per orang (G3.3) vs per masa jabatan (F4 AC13, F2K AC12). → Kunci masa jabatan × periode.
6. **Nama variabel `ringkasan_absensi`** berbeda F1 vs F2K; `lembur_jam_hari_libur` ambigu; sakit dibayar/tidak tanpa variabel. → Nama final di dokumen keputusan.
7. **EWA** butuh ringkasan harian yang tidak ada. → RPC `absensi_harian` final, pengecualian di G3.1.
8. **F3 mendefinisikan ulang tabel penyaluran F2P.** → F3 memakai nama F2P.
9. **Mesin persetujuan** didefinisikan berkali-kali (F1 H3, F2K G7.7, F4 M1.4/M9.4/M6.4/M15.3, F5 C2.3). → Pindah ke F0 F14.
10. **Hak bawaan atasan** F0 F8.3 dilanggar F5 C1.9, F1 kalender tim, F2K KPI tim. → Registri `hak_bawaan_atasan`.

## SEDANG
11. Penanda kursi `direksi` dan `pekerjaan_berbahaya` tidak ada di F0 F3.1.
12. RPC `mutasi()`, `promosi()`, dan mode `dry_run` tidak ada di F0.
13. Kuota disabilitas di bawah lantai `wajib_hukum` (F4, F5) dan dasbor dibuat dua kali.
14. Percepatan masa tunggu rekening F2P P4.2 vs F3 B8.4.
15. Arah retensi: F0 hanya naik, F4 M3.5 hanya turun; kelas data tidak disebut.
16. WLKP dimiliki F1 dan F2P; F1 bergantung kalender fase 2.
17. F1 menandai `HARIAN_LEPAS_21_HARI` dan `MANGKIR_5_HARI` "Terverifikasi"; `MANGKIR` lantai INFO; status "–" di luar enum.
18. "Talent pool" untuk pelamar (F4) dan karyawan (F5).
19. Sertifikasi dicatat dua kali (F1 vs F4) dengan pengingat berbeda.
20. Klasifikasi data tidak seragam (dasar/terbatas/spesifik).
21. Tabrakan kode: F1 H* vs audit H*, F5 C* vs audit C*, riset T* vs audit T*, "F4 model data", seksi F4 berhuruf.
22. Kode modul Tingkat 1 tidak ada untuk fase 1, 2, 4, 5.
23. Report builder wajib menurut riset, tidak dibangun di fase mana pun.

## RENDAH
24. Enum kanal F7.1 tidak diperluas (`PORTAL_KARIER`, mesin, `IMPOR`, `KOREKSI`); `metode_tanda_tangan` menduplikasi `dikonfirmasi_via`.
25. Rujukan basi: "9-box fase 4", "PRD belum ditulis", pertanyaan terbuka yang sudah diputuskan.
26. Istilah "rule set tenant"; ambang anonimitas 3 vs 5.
27. Masa keberatan 14 hari tanpa kunci rule set.
28. F2P mencantumkan nomor pasal PMK 81/2024 dari sumber sekunder.
29. Pertanyaan terbuka F3 (mitra teknis SNAP) dan F6 (platform menjadi PJAP) berisiko melanggar X7.
30. F2P P2.5 "Rekap yang `DIKUNCI`" padahal enum rekap tidak punya `DIKUNCI`.

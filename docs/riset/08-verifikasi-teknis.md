# 08. Verifikasi teknis asumsi PRD

**Tanggal:** 30 November 2026
**Lingkup:** PRD Fase 0 (F2.5, F4, F6.1a, F8, F9.3, F11, F12, §4, §5), Fase 1 (H7–H9, HN), Fase 2 (G4.6, GN1, P1), Fase 5 (§4).
**Sifat dokumen:** usulan perubahan. PRD belum diubah.

## Label bukti

| Label | Arti |
|---|---|
| `DIUJI` | Dijalankan di mesin ini. Perintah dan hasil ada di Lampiran A |
| `DOKUMEN RESMI` | Dibaca dari dokumentasi pemilik produk atau standar (URL dicantumkan). Halaman dibaca lewat alat perangkum, jadi kutipan perlu dicek ulang sebelum dipakai di kontrak |
| `SEKUNDER` | Media, konsultan, forum, atau cuplikan hasil pencarian |
| `TURUNAN` | Kesimpulan logis dari butir berlabel lain. Belum diuji sendiri |
| `BELUM TERJAWAB` | Tidak ditemukan atau gagal diakses. Masuk daftar spike |

**Lingkungan uji.** Windows 10, Node v26.13.1. Docker dan Supabase CLI 3.1.0 terpasang, tetapi daemon Docker mati dan WSL gagal hidup (`Wsl/Service/CreateInstance/CreateVm/ERROR_TIMEOUT`); `psql` dan `postgres` tidak ada. Uji SQL karena itu memakai **PGlite**: PostgreSQL 17.5 (0.3.16) dan 18.3 (0.5.8), yang sudah ada di cache npx dan folder kerja sesi lain, hanya dibaca. Tidak ada paket dipasang dan tidak ada proyek Supabase jarak jauh yang disentuh.

**Batas uji.** PGlite berjalan di WASM dengan satu koneksi. Semantik SQL, constraint, RLS, dan hak peran sama dengan PostgreSQL, tetapi **angka waktu hanya sah sebagai perbandingan** dan **konkurensi tidak bisa diuji**. Peran Supabase (`postgres`, `service_role`, `supautils`) disimulasikan, bukan yang asli.

---

## 1. Ringkasan

### Kesalahan PRD yang harus diperbaiki sebelum kode

1. **Constraint `masa_jabatan` di §4 menolak setiap koreksi, bahkan setiap Copot bitemporal.** Baris lama yang sudah `digantikan_oleh` tetap diperiksa EXCLUDE (`DIUJI` A3: `23P01`). Predikat harus memuat penanda baris aktif, misalnya `dicatat_sampai = 'infinity'` (`DIUJI` A5–A9 lulus).
2. **Rentang kosong lolos EXCLUDE.** `daterange '[X,X)'` (Lantik dan Copot pada tanggal yang sama) tidak pernah bentrok (`DIUJI` A4). Wajib `check (not isempty(berlaku))`.
3. **Pemilik audit `NOLOGIN` yang dibuat peran `postgres` bukan penghalang.** Sejak PostgreSQL 16, pembuat peran otomatis mendapat `ADMIN OPTION`, lalu bisa memberi dirinya keanggotaan dan mengubah audit (`DIUJI` D7: `UPDATE` berhasil). Pemilik skema juga bisa menghapus tabel audit milik peran lain (`DIUJI` E: `DROP TABLE` berhasil).
4. **AC17 tidak bisa dijalankan apa adanya di Supabase hosted.** Pengguna tidak mendapat superuser. Uji harus memakai peran `postgres` di hosted dan `supabase_admin` di stack lokal.
5. **Masking `3201********0004` membocorkan NIK.** NIK memuat tanggal lahir, sedangkan `orang` menyimpan tanggal lahir dan jenis kelamin. Digit tersisa hanya **dua digit kecamatan: paling banyak 100 kemungkinan, tanpa kunci apa pun** (`TURUNAN` dari struktur NIK, `SEKUNDER`).
6. **Crypto-shredding tidak "membuat salinan cadangan ikut tidak terbaca"** seperti klaim F13.1. Itu hanya berlaku untuk kolom terenkripsi yang kuncinya berada di luar cadangan basis data. Nama, alamat, dan isi audit non-sensitif tetap plaintext di backup, PITR, ekspor harian, dan WORM.
7. **Batas sesi admin 30 menit (N5) dan penguncian akun (F6.4) tidak tersedia langsung di Supabase Auth.** Timeout berlaku per proyek, baru diperiksa saat refresh, dan panjang efektifnya timeout + umur JWT. Hook verifikasi kata sandi hanya ada di paket Team/Enterprise.
8. **"Shift + klik kanan bisa dimatikan per tenant" (F12.4) tidak bisa dipenuhi di Firefox.** Firefox membuka menu tanpa mengirim event. iOS Safari tidak mengirim `contextmenu`.
9. **Stack belum memuat aplikasi native**, padahal H7.4, H8, HN3, dan HN7 membutuhkannya. API Geolocation web tidak punya penanda lokasi tiruan.
10. **Kuota standar Play Integrity 10.000 permintaan/hari** bertentangan dengan HN1 (30.000 absen dalam 15 menit).
11. **Excel 50.000 sheet bisa ditulis (60,5 MB; 233,8 detik; RSS 1.535 MB; `DIUJI`) tetapi belum terbukti bisa dibuka.** ExcelJS dilaporkan tidak menyediakan kata sandi berkas (`SEKUNDER`), padahal P1.4 mewajibkannya.
12. **Supabase tidak punya region Indonesia** (17 region; terdekat Singapura). PRD tidak menyebut region, padahal PP 33/2026 berlaku 16 Januari 2027 (`SEKUNDER`).

### Yang terkonfirmasi

- `btree_gist` + `EXCLUDE ... WHERE` + `daterange '[)'` bekerja. Copot dan Lantik tanggal sama tidak bentrok (`DIUJI` A1, PG17 dan PG18).
- `REVOKE` pada `service_role` efektif menahan `UPDATE`, `DELETE`, `TRUNCATE` sambil tetap mengizinkan `INSERT` (`DIUJI` D5).
- Pola `(select f())` menghemat, dan bentuk himpunan `= any(array(select ...))` jauh lebih cepat daripada fungsi per baris (`DIUJI` R1–R5).
- Enkripsi sisi aplikasi (bukan pgsodium/TCE) adalah arah yang benar.

---

## 2. Temuan per topik

### 2.1 EXCLUDE, `daterange`, dan PostgreSQL 18

| # | Temuan | Label | Dampak PRD |
|---|---|---|---|
| 1.1 | `exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&) where (jenis='DEFINITIF' and model='POSISI')` terbentuk dan menolak tumpang tindih | `DIUJI` A0, A2 | F4.2, AC3 |
| 1.2 | `[2026-01-01,2026-03-01)` + `[2026-03-01,)` diterima. `daterange('2026-01-01','2026-02-28','[]')` otomatis menjadi `[2026-01-01,2026-03-01)` | `DIUJI` A1, A4c | §4 sesuai. UI yang menampilkan "sampai tanggal" harus memakai `upper(berlaku) - 1` |
| 1.3 | Rentang kosong diterima dan tidak pernah bentrok | `DIUJI` A4 | Tambah CHECK. Tetapkan arti Lantik lalu Copot di tanggal yang sama: pembatalan, bukan masa jabatan nol hari |
| 1.4 | Predikat `current_date` di EXCLUDE ditolak: `42P17 functions in index predicate must be marked IMMUTABLE` | `DIUJI` A13 | Jangan membuat predikat "masih berlaku hari ini" |
| 1.5 | `(,2020-01-01)` (batas bawah tak hingga) diterima | `DIUJI` A14 | Tambah `check (not lower_inf(berlaku))` |
| 1.6 | `WITHOUT OVERLAPS` dan `PERIOD` ada di PostgreSQL 18 (25-09-2025). Perilakunya setara EXCLUDE; rentang kosong ditolak; hanya `NO ACTION` yang didukung FK temporal | `DOKUMEN RESMI` [CREATE TABLE 18](https://www.postgresql.org/docs/18/sql-createtable.html), [rilis 18](https://www.postgresql.org/docs/18/release-18.html); `DIUJI` B1, B3, B4 | Di PG17: galat sintaks (`DIUJI`) |
| 1.7 | `UNIQUE (... WITHOUT OVERLAPS) WHERE (...)` **tidak bisa** (`42601`) | `DIUJI` B2 (PG18) | Sekalipun PG18 tersedia, EXCLUDE parsial tetap dibutuhkan selama riwayat koreksi disimpan di tabel yang sama. Jangan menunggu PG18 |
| 1.8 | Supabase: PG17 tersedia dan menjadi bawaan self-hosted sejak 17-06-2026; dukungan PG14 berakhir 01-07-2026. Tidak ada entri PG18 pada ±100.000 dari 105.882 karakter changelog database yang terbaca | `DOKUMEN RESMI` [changelog](https://supabase.com/changelog?tags=database), [panduan upgrade](https://supabase.com/docs/guides/platform/upgrading). Ketersediaan PG18 di hosted: `BELUM TERJAWAB` | §4, §7: tetapkan PG17 |
| 1.9 | Rilis minor 15.19/17.11 (25-09-2026) menutup 44 CVE; indeks `btree_gist` mungkin perlu `REINDEX`, dan data pgcrypto bersandi lama perlu dienkripsi ulang | `DOKUMEN RESMI` [changelog](https://supabase.com/changelog/postgres-15-19-17-11-breaking-changes) | §7 langkah 1: minimum 17.11; uji `REINDEX` pada indeks EXCLUDE |
| 1.10 | `btree_gist` tidak terlihat di halaman ringkas ekstensi, tetapi changelog 1.9 menyebutnya untuk basis data Supabase | `DOKUMEN RESMI` (tidak langsung). `CREATE EXTENSION btree_gist` di proyek nyata: `BELUM TERJAWAB` | Spike S1. Pasang di skema `extensions` |

### 2.2 Bitemporal dan predikat yang benar

**Konfirmasi (`DIUJI` A3, PG17 dan PG18):** menandai baris lama dengan `digantikan_oleh` lalu menyisipkan versi baru ditolak `23P01`. Copot pun terdampak, karena memendekkan `[2026-01-01,)` menjadi `[2026-01-01,2026-03-01)` adalah versi baru dalam model bitemporal.

`digantikan_oleh` sebagai satu penunjuk juga tidak cukup (`TURUNAN`):
- satu baris dapat digantikan dua baris (`DIUJI` A7: terbuka menjadi dua segmen);
- pembatalan tanpa pengganti tidak punya tujuan tunjuk;
- "seperti diketahui pada tanggal Y" (C9.4) butuh **kapan** baris berhenti dipercaya. Itu tidak bisa dijawab dari penunjuk tanpa join.

**Usulan bentuk (`DIUJI` A5–A9b):**

```sql
create table masa_jabatan (
  id uuid primary key,
  tenant_id uuid not null,
  kursi_id  uuid not null,
  orang_id  uuid not null,
  berlaku   daterange not null
            check (not isempty(berlaku) and not lower_inf(berlaku)),
  jenis text not null, model text not null,
  dicatat_pada   timestamptz not null default clock_timestamp(),
  dicatat_sampai timestamptz not null default 'infinity',
  koreksi_id uuid,          -- mengikat baris lama dan semua penggantinya
  check (dicatat_sampai > dicatat_pada),
  constraint satu_definitif_per_kursi
  exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&)
  where (jenis = 'DEFINITIF' and model = 'POSISI' and dicatat_sampai = 'infinity')
);
```

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 2.1 | Urutan wajib: **tutup baris lama dahulu, baru sisip**. Urutan terbalik ditolak (A8) | `DIUJI` | RPC F4 |
| 2.2 | Alternatif: EXCLUDE parsial `deferrable initially deferred` menerima kedua urutan (A11–A12). Konsekuensinya galat baru muncul saat COMMIT | `DIUJI` | Tidak diperlukan. Pakai bentuk langsung; galat lebih dekat dengan penyebab |
| 2.3 | Bentrok antar-baris aktif tetap ditolak (A9); rentang kosong ditolak `23514` (A9b) | `DIUJI` | AC3 |
| 2.4 | Pakai `clock_timestamp()`, bukan `now()`: `now()` bernilai sama sepanjang transaksi, sehingga `dicatat_sampai > dicatat_pada` gagal bila versi dibuat dan ditutup dalam satu transaksi | `TURUNAN` | F2.5 |
| 2.5 | `dicatat_pada` immutable, tetapi `dicatat_sampai` memang diubah satu kali (`infinity` → waktu tutup). Trigger harus menolak perubahan lain | `TURUNAN` | F2.5: tulis ulang "tidak ditimpa" menjadi "isi bisnis tidak pernah diubah" |
| 2.6 | Kursi `KUOTA` butuh EXCLUDE kedua `(tenant_id, kursi_id, orang_id, berlaku)` agar orang sama tidak dilantik dua kali ke kursi sama | `TURUNAN` | F4.2 |
| 2.7 | Semua tabel effective-dated lain (`unit_versi`, `kursi_versi`, `hubungan_kerja`, `kepesertaan_bpjs`) butuh EXCLUDE yang sama, plus FK gabungan `(tenant_id, id)`. PRD baru menyebut `masa_jabatan` | `TURUNAN` | §4 |

### 2.3 RLS dan closure

Data uji: 5.000 kursi (lebar 6, kedalaman 5), 50.000 orang, satu atasan dengan 1.554 bawahan. Angka WASM.

| # | Pola policy | Waktu PG17 / PG18 | Label |
|---|---|---|---|
| 3.1 | `tenant_id = f()` | 67 / 68 ms | `DIUJI` R1 |
| 3.2 | `tenant_id = (select f())` | 42 / 40 ms | `DIUJI` R2 |
| 3.3 | `(select dalam_jangkauan(kursi_id))` (argumen dari baris) | **2.779 / 1.996 ms** | `DIUJI` R3 |
| 3.4 | `kursi_id in (select jangkauan_saya())` | 85 / 78 ms | `DIUJI` R4 |
| 3.5 | `kursi_id = any(array(select jangkauan_saya()))` | **46 / 31 ms** | `DIUJI` R5 |

- Pembungkus `(select f())` hanya menolong bila hasil tidak bergantung pada baris (`DOKUMEN RESMI` [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)). **`kursi_dalam_jangkauan()` di §4, bila menerima kursi dari baris, jatuh ke pola 3.3.** Ganti dengan fungsi himpunan `jangkauan_saya()`.
- Uji resmi Supabase memberi arah sama: `any(user_teams())` 173.000 → `any(array(select user_teams()))` 16; daftar di atas ±10.000 butir perlu dianalisis lagi (`DOKUMEN RESMI` [kinerja RLS](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv)). Batas ini terlewati bila tenant punya >10.000 kursi dan direksi membaca semuanya. Sediakan jalur "seluruh tenant" tanpa daftar.
- View melewati RLS kecuali `security_invoker = true` (`DOKUMEN RESMI`, halaman RLS yang sama). Berlaku untuk view "kondisi hari ini" (§8).
- **Data API:** sejak 30-10-2026 tabel baru di `public` tidak lagi otomatis terekspos, termasuk untuk proyek lama (`DOKUMEN RESMI` [changelog](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)). Hak `truncate`, `references`, dan `trigger` tetap diberikan ke `anon`/`authenticated`/`service_role` walau pengaturan otomatis dimatikan, sampai `alter default privileges ... revoke` (`DOKUMEN RESMI` [mengamankan API](https://supabase.com/docs/guides/api/securing-your-api)). `TRUNCATE` tidak diperiksa RLS, jadi uji CI N1 wajib memeriksa hak ini.

**Biaya closure effective-dated (`DIUJI` C1–C8, PG17 / PG18):**

| Operasi | Waktu | Baris |
|---|---|---|
| Bangun penuh 5.000 kursi | 340 / 492 ms | 23.135 |
| Pindah subtree 1.555 kursi (hapus lalu bangun ulang subtree) | 1.038 / 1.644 ms | 26.245 |
| Pindah subtree sedang | 239 ms (PG17) | – |
| Pindah daun | 58 / 36 ms | – |
| 12 kali pindah subtree besar berurutan | **32,1 / 34,3 detik** | 64.085 |
| Bangun penuh sesudah fragmentasi | 4.332 ms (PG17) | – |
| Alternatif: CTE rekursif sekali per statement, 1.554 bawahan | **21 ms** | 0 disimpan |
| Alternatif: CTE rekursif dari puncak, 4.999 kursi | **41 ms** | 0 disimpan |

Kesimpulan (`TURUNAN`):
1. Setiap pindah memecah rentang waktu, jadi closure dengan riwayat penuh **membengkak** (23 ribu → 64 ribu baris setelah 14 pindah) dan makin lambat.
2. Untuk 5.000 kursi, `jangkauan_saya()` berisi CTE rekursif yang dievaluasi sekali per statement sudah cukup cepat dan selalu benar. Larangan PRD "tidak ada rekursi **per baris**" tetap dipenuhi.
3. **Usulan:** mulai dengan CTE dalam fungsi himpunan. Bila uji beban N11 menunjukkan perlunya closure, simpan closure **hari ini saja** per tenant, dan hitung riwayat/masa depan saat diminta.
4. Siklus antar-kursi tidak dicegah constraint apa pun (C9: kursi 1 di bawah kursi 10 diterima). Siklus bisa muncul hanya pada sebagian rentang tanggal, jadi pemeriksaan harus per rentang, dan perpindahan dikunci per tenant (advisory lock). `WITH RECURSIVE ... UNION ALL` atas data bersiklus tidak berhenti; pakai `UNION` atau `CYCLE`.

### 2.4 Audit: REVOKE, peran, hash chain, WORM

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 4.1 | `service_role` (BYPASSRLS) setelah REVOKE: `UPDATE`/`DELETE`/`TRUNCATE` → `42501`; `INSERT` berhasil | `DIUJI` D5–D5d | AC17 kalimat pertama **benar** |
| 4.2 | Peran non-superuser ber-`CREATEROLE` yang membuat pemilik `NOLOGIN` otomatis memegang `ADMIN OPTION` yang diberikan superuser bootstrap. Ia tidak bisa mencabutnya sendiri, lalu `GRANT` ke diri + `UPDATE audit` **berhasil** | `DIUJI` D1b, D6c, D7; `DOKUMEN RESMI` [role attributes](https://www.postgresql.org/docs/17/role-attributes.html) | F9.3 "pemilik NOLOGIN" hanya pagar prosedural |
| 4.3 | Bila pemilik dibuat **superuser**, peran biasa tidak bisa `GRANT`, `UPDATE`, `DROP`, atau `DISABLE TRIGGER` (semua `42501`) | `DIUJI` D8 | Di hosted langkah ini hanya bisa dilakukan Supabase |
| 4.4 | Pemilik **skema** bisa `DROP TABLE` milik peran lain dan `DROP SCHEMA CASCADE`, walau `UPDATE` ditolak | `DIUJI` E | Skema audit juga harus dimiliki peran audit |
| 4.5 | Supabase tidak memberi superuser; `ALTER USER ... WITH SUPERUSER` tidak tersedia | `DOKUMEN RESMI` [superuser](https://supabase.com/docs/guides/database/postgres/roles-superuser) | AC17 kalimat kedua tidak bisa dijalankan di hosted |
| 4.6 | `postgres` di Supabase boleh menyetel `session_replication_role` di tingkat peran, yang mematikan trigger biasa **dan FK**. Trigger audit bisa dilewati | `DOKUMEN RESMI` [konfigurasi Supabase](https://supabase.com/docs/guides/database/custom-postgres-config), [PostgreSQL](https://www.postgresql.org/docs/17/runtime-config-client.html); `DIUJI` H3 (baris tanpa hash masuk) | Pakai `ENABLE ALWAYS TRIGGER` pada trigger audit; pantau setelan itu. Perilaku `ENABLE ALWAYS` belum diuji (spike S3) |
| 4.7 | Hash chain sinkron per tenant: 2.000 baris 1.013 ms, 4.000 baris 2.626 ms, dibanding 10.000 baris tanpa rantai 247 ms (PG17). Lebih dari linear karena baris kepala diperbarui berulang dalam satu transaksi | `DIUJI` H1–H2b (PG18 serupa) | F9.3 |
| 4.8 | Kunci baris kepala dipegang **sampai COMMIT**. Run gaji atau impor 10.000 orang akan menahan semua tulisan lain tenant itu, termasuk absen (HN1) | `TURUNAN`; konkurensi `BELUM TERJAWAB` | Rantai sinkron per tenant tidak layak |
| 4.9 | **Alternatif:** tulis audit tanpa rantai; job penyegel tiap beberapa detik menghitung hash daun + hash batch per tenant. 10.000 baris disegel 470 ms; mengubah satu baris membuat verifikasi `false` (150 ms) | `DIUJI` H4–H6 | Segel hanya baris dengan `tx < pg_snapshot_xmin(pg_current_snapshot())`, sebab urutan `bigserial` bukan urutan COMMIT. Bukan "gapless": celah nomor itu normal |
| 4.10 | Jendela antara tulis dan segel tidak terlindungi dari operator DB. Kirim akar batch ke WORM tiap beberapa menit, bukan harian; job verifikasi dan kuncinya di luar DB | `TURUNAN` | F9.3 "ekspor harian" terlalu jarang. Rantai yang dihitung ulang operator tetap konsisten bila akarnya belum keluar |
| 4.11 | Supabase Storage lewat S3: Object Lock, retensi, legal hold **tidak didukung** | `DOKUMEN RESMI` [kompatibilitas S3](https://supabase.com/docs/guides/storage/s3/compatibility) | Wajib penyimpanan lain |
| 4.12 | AWS S3 mode **Compliance**: tidak bisa dihapus siapa pun termasuk root; retensi tidak bisa dipendekkan; satu-satunya jalan menutup akun AWS. Mode Governance bisa dilewati. Butuh versioning | `DOKUMEN RESMI` [Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) | Pilih S3 Compliance di akun AWS terpisah. Uji dahulu dengan retensi 1 hari: salah setel 10 tahun tidak bisa dibatalkan |
| 4.13 | Cloudflare R2 *bucket lock*: aturan bisa **dihapus** lewat dasbor, Wrangler, atau API oleh token yang berhak | `DOKUMEN RESMI` [bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/) | Setara Governance, bukan WORM terhadap admin. Tidak cukup untuk F9.3 |

### 2.5 Identitas, sesi, MFA, SSO

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 5.1 | Custom access token hook tersedia di Free dan Pro. Hook Postgres maksimal **2 detik**, galatnya tidak diulang (login gagal). Hook HTTP 5 detik, muatan 20 KB | `DOKUMEN RESMI` [hooks](https://supabase.com/docs/guides/auth/auth-hooks) | F6.1a layak. Hook harus satu lookup berindeks; kegagalannya adalah kegagalan login semua tenant |
| 5.2 | Claim wajib: `iss, aud, exp, iat, sub, role, aal, session_id, email, phone, is_anonymous`. Dokumen menganjurkan menghindari `security definer` dan memberi grant ke `supabase_auth_admin` | `DOKUMEN RESMI` [token hook](https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook), [hooks](https://supabase.com/docs/guides/auth/auth-hooks) | §4 "semua fungsi security definer" perlu pengecualian untuk hook |
| 5.3 | Hook tidak menerima parameter "tenant pilihan". Simpan pilihan di tabel berkunci **`session_id`** (bukan per pengguna, agar dua perangkat tidak saling menimpa), lalu `refreshSession()` | `TURUNAN` | F6.1a |
| 5.4 | Token lama tetap sah sampai `exp` (bawaan 1 jam; anjuran 5 menit–1 jam; <5 menit dihindari) | `DOKUMEN RESMI` [sesi](https://supabase.com/docs/guides/auth/sessions) | `tenant_saya()` harus mencocokkan claim dengan **keanggotaan aktif dan status akun di tabel**. Tanpa itu F6.5 dan F6.6 terlambat hingga 1 jam |
| 5.5 | Inactivity timeout, time-box, dan sesi tunggal: Pro ke atas, setelan proyek; diperiksa saat refresh; panjang efektif = timeout + umur JWT | `DOKUMEN RESMI` (halaman sama). Penerapan per peran: tidak disebut | N5 "30 menit untuk admin" harus dibuat sendiri: `aktivitas_terakhir` per `session_id`, diperiksa server dan RLS |
| 5.6 | Hook **Password Verification** dan **MFA Verification** hanya Team/Enterprise | `DOKUMEN RESMI` (halaman hooks) | F6.4 `TERKUNCI` butuh paket Team, atau login lewat endpoint server sendiri. Endpoint bawaan Supabase tetap terbuka bagi kunci publik, jadi harus diuji apakah bisa ditutup (spike S5) |
| 5.7 | Batas laju per IP: `/token` 150 per 5 menit (letusan 30); signup/otp 30 per 5 menit. Dapat diubah; penerusan IP lewat `Sb-Forwarded-For` + kunci rahasia | `DOKUMEN RESMI` [rate limits](https://supabase.com/docs/guides/auth/rate-limits) | Kantor di balik satu NAT, atau login lewat server, akan mentok. Wajib penerusan IP |
| 5.8 | Kata sandi butuh email **atau** telepon; username tidak disebut | `DOKUMEN RESMI` [passwords](https://supabase.com/docs/guides/auth/passwords) | F6.2 NIK + kata sandi: alias email sintetis di domain milik sendiri, reset dan ganti email oleh pengguna dimatikan, pemetaan di server. Spike S5 |
| 5.9 | MFA: TOTP dan telepon; telepon US$75/bulan proyek pertama. Penegakan lewat claim `aal` dengan policy **`as restrictive`**. Kode pemulihan tidak disebut di halaman (halaman bantuannya 404) | `DOKUMEN RESMI` [MFA](https://supabase.com/docs/guides/auth/auth-mfa), [harga](https://supabase.com/pricing); pemulihan: `BELUM TERJAWAB` | F6.2, N5: MFA kelas A harus juga di RLS/RPC. Rancang pemulihan dua orang |
| 5.10 | Passkey: **eksperimental** (beta 28-05-2026); tidak untuk pengguna SSO; butuh email/telepon terkonfirmasi. Status AAL tidak disebut | `DOKUMEN RESMI` [passkeys](https://supabase.com/docs/guides/auth/passkeys); tanggal: `SEKUNDER` | Jangan dijadikan syarat fase 0 |
| 5.11 | SAML SSO: Pro ke atas (50 MAU termasuk, lalu US$0,015/MAU), multi-koneksi per tenant lewat CLI, `sso_provider_id` di JWT. **Akun SSO tidak bisa ditautkan** ke akun kata sandi. Single Logout tidak ada | `DOKUMEN RESMI` [SAML](https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml) | F6.1: satu `akun` dapat dipetakan ke lebih dari satu `auth.users`. Pertanyaan terbuka 2: pisahkan "OAuth Google/Microsoft" dari "SAML" |

### 2.6 Enkripsi, blind index, crypto-shredding

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 6.1 | pgsodium "pending deprecation", tidak dianjurkan. **Vault terpisah dan tidak terdampak** | `DOKUMEN RESMI` [pgsodium](https://supabase.com/docs/guides/database/extensions/pgsodium) | §4 tepat. Catat bahwa Vault tetap boleh untuk rahasia aplikasi |
| 6.2 | Vault: kunci per proyek di luar DB, tetapi siapa pun yang boleh membaca `vault.decrypted_secrets` melihat plaintext, dan kunci akar bisa diambil lewat Management API | `DOKUMEN RESMI` [Vault](https://supabase.com/docs/guides/database/vault) | Tidak cocok menjadi KEK tenant terhadap ancaman operator |
| 6.3 | KMS tersedia di **AWS Jakarta** (`ap-southeast-3`); kuota simetris 10.000/detik (Singapura 20.000); 100.000 kunci per region; kunci HMAC tidak pernah keluar dari HSM tanpa enkripsi | `DOKUMEN RESMI` [endpoint KMS](https://docs.aws.amazon.com/general/latest/gr/kms.html), [HMAC KMS](https://docs.aws.amazon.com/kms/latest/developerguide/hmac.html) | KEK per tenant layak di KMS. Kunci per orang jangan menjadi kunci KMS |
| 6.4 | NIK = 6 digit wilayah + DDMMYY (hari +40 untuk perempuan) + 4 urut | `SEKUNDER` (detik, Kompas, Perda Wonosobo 6/2009); naskah PP/Permendagri `BELUM TERJAWAB` | Entropi jauh di bawah 10^16 |
| 6.5 | HMAC-SHA256 di mesin ini: 69.570/detik pada satu utas Node (mesin sedang terbebani). Ruang masuk akal ±4,3×10^10 → 170 jam satu utas. Dengan masker 4+4 dan tanggal lahir **tak** diketahui: 2,19 juta kandidat → 31 detik. GPU jauh lebih cepat (tidak diukur) | `DIUJI` C; ukuran ruang adalah asumsi uji | Blind index hanya seaman kuncinya. Kunci HMAC **wajib di KMS** (`GenerateMac`), bukan env aplikasi; per tenant; laju dibatasi; dicatat |
| 6.6 | **Masker 4+4 + tanggal lahir + jenis kelamin → ≤100 kandidat tanpa kunci** (2 digit kecamatan). Dengan alamat, biasanya tinggal satu. Blind index tidak perlu diserang | `TURUNAN` | F8.4, §4: tampilkan paling banyak **2 digit terakhir** (`**************04`), jangan simpan prefiks. Terapkan juga pada NPWP orang pribadi yang memakai NIK |
| 6.7 | Uji duplikat saat impor adalah **orakel**: penyerang dengan hak impor bisa menebak NIK dan membaca "duplikat" | `TURUNAN` | F5.4: batasi laju, catat di `log_akses_baca` |
| 6.8 | Penghapusan kunci KMS: menunggu 7–30 hari, lalu permanen. Kunci langsung tidak bisa dipakai selama menunggu | `DOKUMEN RESMI` [hapus kunci KMS](https://docs.aws.amazon.com/kms/latest/developerguide/deleting-keys.html) | F13.1: shredding tenant bukan seketika secara final |
| 6.9 | Kunci per orang yang dibungkus kunci tenant dan disimpan di Postgres **kembali saat PITR atau restore**, sebab pembungkusnya masih ada | `TURUNAN` | F13.3: simpan kunci per orang di penyimpanan terpisah tanpa PITR, atau nyatakan penghapusan baru efektif setelah retensi backup + ekspor habis. Setelah restore wajib memutar ulang **daftar penghapusan** |
| 6.10 | Yang tidak ikut hilang: kolom plaintext `orang` (nama, tanggal lahir, kontak), audit non-sensitif, blind index, masker, WORM, dan ekspor lokal | `TURUNAN` | F13.1 dan F13.3: ubah klaim. Enkripsi payload audit per orang **sebelum** hash, supaya hash tetap sah setelah kunci dihapus |

### 2.7 Absensi, GPS, offline, kiosk, mesin

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 7.1 | `GeolocationCoordinates` hanya memuat koordinat, akurasi, ketinggian, arah, kecepatan. **Tidak ada penanda mock.** PWA tidak dapat mendeteksinya | `DOKUMEN RESMI` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates) | H8.4 benar; perkuat dari "terbatas" menjadi "tidak ada" |
| 7.2 | Android `Location.isMock()` baru ada di API 31 (Android 12). `isFromMockProvider()` API 18, usang sejak 31 | `DOKUMEN RESMI` [Location](https://developer.android.com/reference/android/location/Location) | H8: HN3 menuntut Android 8+, jadi pakai keduanya |
| 7.3 | iOS `isSimulatedBySoftware` (iOS 15+) menandai simulasi **perangkat lunak**, contohnya GPX Xcode. Spoof perangkat keras tidak disebut | `DOKUMEN RESMI` [Apple](https://developer.apple.com/documentation/corelocation/cllocationsourceinformation/issimulatedbysoftware) | H8.2: sinyal, bukan bukti. HN7 tepat dibatasi ke Android |
| 7.4 | Play Integrity menilai aplikasi, perangkat, dan akun; **bukan** lokasi tiruan. Bawaan **10.000 permintaan/hari** untuk semua pemasangan; bisa diminta naik. Butuh pemasangan dari Play untuk verdict akun/aplikasi yang baik; verdict tidak boleh di-cache | `DOKUMEN RESMI` [Play Integrity](https://developer.android.com/google/play/integrity/overview) | H8.2, HN1: atestasi saat **pendaftaran perangkat** + sampling; kejadian memakai kunci perangkat. Ajukan kenaikan kuota. Tidak tersedia saat offline |
| 7.5 | App Attest: periksa `isSupported`; assertion per kunci tidak dibatasi; server tidak boleh menuntutnya dari perangkat tak didukung | `DOKUMEN RESMI` [App Attest](https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity) | H8.2 |
| 7.6 | Background Sync: MDN "limited availability". Safari iOS: tidak ada bukti dukungan; WebKit dilaporkan belum menerapkan | `DOKUMEN RESMI` (status umum), `SEKUNDER` (iOS) [bug 201866](https://bugs.webkit.org/show_bug.cgi?id=201866) | HN2 "≤60 detik setelah daring" di PWA iOS hanya bisa dijanjikan **saat aplikasi terbuka** |
| 7.7 | Safari menghapus penyimpanan skrip sesudah 7 hari pemakaian Safari tanpa interaksi. Aplikasi Home Screen punya hitungan sendiri dan tidak diharapkan terhapus. `navigator.storage.persist()` tersedia | `DOKUMEN RESMI` [WebKit 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/), [kebijakan 2023](https://webkit.org/blog/14403/updates-to-storage-policy/) | H7.4: antrean 7 hari di browser tak terpasang **bisa hilang**. Wajib terpasang, atau offline hanya di aplikasi native |
| 7.8 | Expo SDK 58 `expo-location` menyediakan `mocked` di Android **dan** iOS | `DOKUMEN RESMI` [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) | Kandidat utama untuk aplikasi absen |
| 7.9 | Capacitor Geolocation tidak menyebut penanda mock | `DOKUMEN RESMI` [Capacitor](https://capacitorjs.com/docs/apis/geolocation) | Capacitor butuh plugin native tambahan. Ia tetap menarik bila ingin memakai ulang UI web |
| 7.10 | WebAuthn mengembalikan penanda verifikasi pengguna kepada server; autentikator platform terikat ke perangkat klien | `DOKUMEN RESMI` [WebAuthn 3](https://www.w3.org/TR/webauthn-3/) (dibaca sebagian) | Kiosk: WebAuthn cocok untuk mengikat **perangkat kiosk**, bukan mengenali ratusan karyawan. Pencocokan wajah 1:N dan liveness tetap butuh SDK terpisah (HN6 `BELUM TERJAWAB`) |
| 7.11 | ZKTeco ADMS: perangkat memanggil `/iclock/cdata` (POST ATTLOG) dan `/iclock/getrequest`. Integrator menambah sendiri kunci bersama/daftar serial. Kerentanan autentikasi timbal balik tercatat pada firmware 2019 | `SEKUNDER` (pustaka pihak ketiga, [Trend Micro](https://www.trendmicro.com/vinfo/nl/threat-encyclopedia/vulnerability/8131/zkteco-facedepot-7b-10213-and-zkbiosecurity-server-100_20190723-longlasting-token-vulnerability)); dokumen resmi 403 | H7.5: nomor seri **bukan** autentikasi. Gateway/agen di LAN lokasi + TLS + kunci per lokasi, jangan membuka endpoint ADMS polos ke internet |
| 7.12 | Hikvision: push peristiwa HTTP/HTTPS dan ISAPI dengan Digest; panduan lengkap butuh registrasi mitra | `SEKUNDER` (cuplikan [portal mitra](https://tpp.hikvision.com/tpp/OpenCapabilities)) | H7.5: adapter kedua |
| 7.13 | Solution (merek Indonesia): protokol dan SDK | `BELUM TERJAWAB` | Minta SDK ke distributor. Jangan mengasumsikan sama dengan ZKTeco |

### 2.8 Kinerja, job, ekspor

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 8.1 | Edge Function: 2 detik CPU, 256 MB, 400 detik (berbayar), tanpa multithread | `DOKUMEN RESMI` [batas](https://supabase.com/docs/guides/functions/limits) | GN1 dan ekspor **tidak bisa** di Edge Function |
| 8.2 | Supabase Cron: ≤8 job bersamaan, ≤10 menit per job (anjuran) | `DOKUMEN RESMI` [cron](https://supabase.com/docs/guides/cron) | GN1 tepat di batas. Cron hanya pemicu |
| 8.3 | pg_cron bawaan GMT; `cron.timezone` butuh restart; satu instance per job | `DOKUMEN RESMI` [pg_cron](https://github.com/citusdata/pg_cron). Bisa diubah di hosted: `BELUM TERJAWAB` | C §4 "02.00 waktu entitas": jadwalkan tiap jam dalam UTC, lalu pilih entitas yang jatuh tempo |
| 8.4 | Vercel Function: 4 GB/2 vCPU, 800 detik GA (1.800 detik beta), respons non-stream 4,5 MB | `DOKUMEN RESMI` [Vercel](https://vercel.com/docs/functions/limitations) | Cukup untuk potongan, bukan ekspor penuh 50.000 sheet. Unduhan lewat Storage bertanda tangan |
| 8.5 | Supabase Queues (pgmq): kiriman terjamin, jendela visibilitas, RLS | `DOKUMEN RESMI` [queues](https://supabase.com/docs/guides/queues) | Tetap rancang konsumen idempoten (GN4) |
| 8.6 | Menulis 50.000 × 30 = 1,5 juta baris komponen: 11,9 detik di WASM | `DIUJI` P1 | Penulisan bukan hambatan GN1. Interpreter rumus, audit per baris, dan RLS belum diuji |
| 8.7 | Usulan: worker kontainer Node persisten di region DB; potongan 500 karyawan; 4–8 konsumen; COPY/insert massal; audit per potongan (hash hasil), bukan 1,5 juta baris audit | `TURUNAN` | GN1, F9.1 perlu pengecualian "audit per batch untuk tabel hasil hitung" |
| 8.8 | Realtime: Pro 500 koneksi/500 pesan per detik; Team atau Pro tanpa batas belanja 10.000/2.500 | `DOKUMEN RESMI` [Realtime](https://supabase.com/docs/guides/realtime/limits) | Progres lewat Broadcast per run, bukan Postgres Changes per baris. Jangan satu langganan per 50.000 karyawan |
| 8.9 | ExcelJS 4.4.0 streaming, 30 baris per sheet: 1.000 sheet 3,0 dtk/1,2 MB; 5.000 sheet 10,8 dtk/6,0 MB; **50.000 sheet 233,8 dtk, RSS 1.535 MB, 60,5 MB** (mesin juga menjalankan uji lain) | `DIUJI` | P1.2 |
| 8.10 | Jumlah sheet Excel "dibatasi memori". 32-bit: 2 GB ruang alamat. Gaya sel unik 65.490 | `DOKUMEN RESMI` [spesifikasi Excel](https://support.microsoft.com/en-us/office/excel-specifications-and-limits-1672b34d-7043-467e-8e27-269d656771c3). **Membuka 50.000 sheet: `BELUM TERJAWAB`** | P1.2: pecah per unit/berkas, usulan ≤250 sheet per workbook; batas pastinya diukur di Excel Finance |
| 8.11 | Nama sheet >31 karakter dipotong, bentrok setelah pemotongan **melempar galat**, karakter `* ? : \ / [ ]` ditolak | `DIUJI` (perilaku ExcelJS; batas Excel sendiri tidak tercantum di 8.10) | P1.2: NIK dahulu, saring karakter, bandingkan tanpa beda huruf besar-kecil, cadangkan panjang sufiks |
| 8.12 | Office mengenkripsi OOXML dengan AES-256-CBC, SHA-2, spin 100.000 secara bawaan | `DOKUMEN RESMI` [Office 2016](https://learn.microsoft.com/en-us/office/2016/security/cryptography-encryption). Tabel di halaman sama menyebut bawaan SHA1 (tidak konsisten) | P1.4 formatnya layak |
| 8.13 | ExcelJS dilaporkan tidak punya kata sandi berkas; `xlsx-populate` dipakai alat lain untuk AES-256 | `SEKUNDER` | Enkripsi adalah langkah terpisah setelah streaming. Enkripsi di memori atas 60 MB dan kompatibilitasnya `BELUM TERJAWAB`. Alternatif: ZIP AES-256 membungkus xlsx biasa |
| 8.14 | ZIP AES-256 tidak dibuka Windows Explorer bawaan; PDF massal 50.000 berkas | `BELUM TERJAWAB` | Uji di komputer Finance. P1.3: susun PDF bertahap dan ZIP64 |
| 8.15 | P1.4: aplikasi "menyimpan hash" kata sandi berkas. Hash itu tidak punya fungsi pembukaan dan menambah sasaran tebak | `TURUNAN` | Hapus penyimpanan hash; ekspor ulang bila kata sandi hilang |

### 2.9 Frontend

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 9.1 | Versi terbaru 30-11-2026: next 16.4.6 (Node ≥20.9), react 19.3.1, tailwindcss 4.3.5, motion 14.14.0, radix-ui 1.8.1 | `DOKUMEN RESMI` (registry npm) | §7: kunci versi. Motion sudah major 14; baca catatan migrasi sebelum memakai contoh lama |
| 9.2 | Rilis keamanan 03-11-2026 (16.4.5/15.5.29) menutup **kebocoran cache lintas tenant** (GHSA-mfr8-8qww-v76h, tinggi) dan lintas pengguna pada `use cache`/`unstable_cache`. Rilis keamanan bulanan sejak Juli 2026 | `DOKUMEN RESMI` [Next.js](https://nextjs.org/blog/november-2026-security-release) | N1: **larang `use cache` publik dan `unstable_cache` untuk data tenant**. Minimum 16.4.5. Uji isolasi N1 harus mencakup cache. Siapkan patch ≤7 hari |
| 9.3 | Firefox: Shift + klik kanan menampilkan menu **tanpa** event `contextmenu` | `DOKUMEN RESMI` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event) | F12.4 "bisa dimatikan per tenant": tidak berlaku di Firefox. Hapus opsi itu; menu konteks bukan kontrol keamanan |
| 9.4 | iOS Safari tidak mengirim `contextmenu` dari long-press; bug WebKit masih NEW, komentar terakhir 23-11-2026. Pengecualian: klik kanan mouse Bluetooth di iPad | `DOKUMEN RESMI`/pelacak bug [213953](https://bugs.webkit.org/show_bug.cgi?id=213953) | Butuh pengatur long-press sendiri |
| 9.5 | Radix ContextMenu menyatakan dukungan long-press; perilaku iOS tidak dibahas | `DOKUMEN RESMI` [Radix](https://www.radix-ui.com/primitives/docs/components/context-menu) | AC9: uji di iPhone nyata. Laporan `-webkit-touch-callout: none` tidak andal di iOS 26.1 (`SEKUNDER`) |
| 9.6 | Menahan menu di input teks menghilangkan ejaan, kamus, dan tempel bawaan. API web tidak bisa meniru semuanya | `TURUNAN` | F12.4/AC9: **kecualikan input teks, tautan, dan teks terpilih**. WCAG: fungsi tidak boleh hanya lewat menu ini (F12.5 sudah tepat) |
| 9.7 | `transform` dan `opacity` paling andal diakselerasi; animasi berbasis rAF tetap di utas utama; layout memicu hitung ulang | `DOKUMEN RESMI` [Motion](https://motion.dev/docs/performance) | F12.3: shared layout dan drag bagan organisasi mengukur DOM. N4 60 fps di perangkat murah `BELUM TERJAWAB` |

### 2.10 Zona waktu, storage, restore, region

| # | Temuan | Label | Dampak |
|---|---|---|---|
| 10.1 | Pada 2026-11-30 16:30 UTC: UTC dan Jakarta masih 30-11, Jayapura sudah 01-12. `current_date` mengikuti awal transaksi | `DIUJI` Z1; `DOKUMEN RESMI` [tanggal](https://www.postgresql.org/docs/17/functions-datetime.html) | F1.4: **larang `current_date` di SQL bisnis dan RLS**. Pakai `hari_ini(entitas_id)` = `timezone(tz, now())::date`; linter CI |
| 10.2 | Satu pengguna dapat melihat beberapa entitas berbeda zona, jadi "hari ini" bergantung baris entitas, bukan sesi | `TURUNAN` | Jangan `SET TIME ZONE` per sesi. Untuk jangkauan, hitung per entitas sekali per statement. Tegaskan zona yang menang: lokasi atau entitas (F1.2 vs F1.4) |
| 10.3 | Storage: RLS pada `storage.objects`; bucket publik dan signed URL tidak diperiksa lagi saat unduh; service key melewati RLS | `DOKUMEN RESMI` [storage](https://supabase.com/docs/guides/storage/security/access-control) | F13.4: bucket privat, jalur `tenant_id/...`, signed URL pendek, setiap penerbitan URL dicatat. Penonaktifan akun tidak membatalkan URL yang telanjur terbit |
| 10.4 | Backup harian: Pro 7, Team 14, Enterprise ≤30 hari. PITR 7/14/28 hari, RPO ±2 menit; US$100/200/400 per bulan. Restore **seluruh proyek** dengan downtime | `DOKUMEN RESMI` [backup](https://supabase.com/docs/guides/platform/backups), [biaya PITR](https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery) | F13.2 benar: tidak ada restore per tenant |
| 10.5 | **Backup tidak memuat objek Storage**, hanya metadatanya. Kata sandi peran kustom tidak ikut | `DOKUMEN RESMI` (halaman backup, [upgrade](https://supabase.com/docs/guides/platform/upgrading)) | F13.2/F13.4: cadangan objek terpisah, versi, dan rekonsiliasi metadata ↔ objek |
| 10.6 | Restore ke proyek baru tidak membawa Edge Functions, setelan Auth, kunci API, Realtime, ekstensi, objek | `DOKUMEN RESMI` [restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/dashboard-restore) | Runbook: pulihkan ke proyek sementara → ekspor satu tenant → gabung. Pastikan kunci blind index dan pemetaan `auth.users` konsisten |
| 10.7 | Restore logis satu tenant bertabrakan dengan tabel append-only, rantai hash, dan EXCLUDE | `TURUNAN` | Jalur restore harus mencatat peristiwa `RESTORE` dan membuka rantai baru yang menunjuk akar lama, bukan menulis ulang |
| 10.8 | 17 region; **tidak ada Jakarta**. Terdekat `ap-southeast-1` Singapura. Edge Function juga tidak punya Jakarta dan bawaannya berjalan di region terdekat pemanggil | `DOKUMEN RESMI` [region](https://supabase.com/docs/guides/platform/regions), [edge](https://supabase.com/docs/guides/functions/regional-invocation) | Sematkan region fungsi; Vercel bawaan `iad1` harus diubah |
| 10.9 | UU PDP Pasal 56: kesetaraan → pelindungan memadai dan mengikat → persetujuan; PP 33/2026 berlaku 16-01-2027 dan mengatur transfer; lembaga PDP belum terbentuk penuh | `SEKUNDER` ([SIP](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi), Hukumonline); lihat riset 07 | ToS butir 7, N6: DPA + klausul transfer + DPIA sebelum produksi. Keputusan pemilik: Singapura, atau Postgres terkelola/self-host di Jakarta |
| 10.10 | Zona `America/Vancouver`, `Edmonton`, `Casablanca` salah di Postgres lama; zona Indonesia tidak disebut | `DOKUMEN RESMI` [changelog](https://supabase.com/changelog/tzdata-local-time-vancouver-edmonton-casablanca) | Tidak berdampak langsung |

---

## 3. Daftar perubahan PRD yang diusulkan

| No | Lokasi | Perubahan | Prioritas |
|---|---|---|---|
| 1 | F2.5, §4 | Ganti penanda `digantikan_oleh` menjadi `dicatat_sampai timestamptz default 'infinity'` + `koreksi_id`; isi bisnis baris tidak pernah diubah | Wajib |
| 2 | §4 `masa_jabatan` | Predikat EXCLUDE ditambah `and dicatat_sampai = 'infinity'`; CHECK tidak kosong dan batas bawah ada; urutan tutup lalu sisip; EXCLUDE orang ganda untuk `KUOTA`; pola sama di semua tabel effective-dated | Wajib |
| 3 | §6 AC | Tambah: koreksi dan Copot berhasil tanpa menghapus versi lama; rentang nol hari ditolak; jawaban "seperti diketahui tanggal Y" benar | Wajib |
| 4 | F8.3, §4 | `kursi_dalam_jangkauan(kursi)` dilarang di RLS. Pakai `kursi_id = any(array(select jangkauan_saya()))`. Closure menjadi opsional dan hanya kondisi hari ini; anti-siklus per rentang | Wajib |
| 5 | §4, N1 | Skema data tidak diekspos; hak bawaan dicabut termasuk `TRUNCATE`; view `security_invoker`; CI memeriksa keduanya | Wajib |
| 6 | F9.3 | Rantai sinkron per baris diganti penyegelan batch per tenant tiap beberapa detik + akar ke WORM tiap beberapa menit. Sebut jendela risikonya | Wajib |
| 7 | F9.3 | Nyatakan: di Supabase hosted peran `postgres` **bisa** mengambil alih pemilik audit. `NOLOGIN` adalah pagar prosedural. Skema audit milik peran audit; `ENABLE ALWAYS TRIGGER`; pantau `pg_auth_members`, DDL, `session_replication_role` | Wajib |
| 8 | F9.3 | WORM: S3 Object Lock **Compliance** di akun terpisah. R2 dan Supabase Storage tidak memenuhi | Wajib |
| 9 | AC17 | Pecah: (a) `authenticated`/`service_role` ditolak; (b) perubahan oleh `postgres` di hosted terdeteksi; (c) perubahan oleh `supabase_admin` di stack lokal terdeteksi; (d) `DROP`/hapus ekor rantai terdeteksi lewat WORM | Wajib |
| 10 | F8.4, §4, AC8 | Masker NIK hanya 2 digit akhir; prefiks tidak disimpan. Ganti semua contoh `3201********0004` | Wajib |
| 11 | §4 enkripsi | Kunci blind index di KMS (`GenerateMac`) per tenant; batas laju cek duplikat; blind index dihapus saat penghapusan subjek | Wajib |
| 12 | F13.1, F13.3 | Batasi klaim crypto-shredding ke kolom terenkripsi; payload audit dienkripsi per orang sebelum hash; kunci per orang di luar backup; daftar penghapusan diputar ulang setelah restore; sebut waktu tunggu KMS 7–30 hari | Wajib |
| 13 | F13.2, F13.4 | Cadangan objek Storage terpisah; runbook restore per tenant dan kejadian `RESTORE` | Wajib |
| 14 | F6.1a | Pilihan tenant per `session_id`; `tenant_saya()` memeriksa keanggotaan dan status akun setiap statement; hook ≤2 detik | Wajib |
| 15 | F6.2, F6.4, N5 | Login NIK lewat alias email sintetis; penguncian butuh paket Team atau endpoint sendiri; idle 30 menit dibangun sendiri; MFA dipaksa policy `restrictive`; pemulihan MFA dua orang; penerusan IP | Wajib |
| 16 | F6.1 | Tabel pemetaan `akun` ↔ banyak `auth.users` (SAML tidak bisa ditautkan) | Wajib |
| 17 | F1.4 | Larang `current_date`; fungsi `hari_ini(entitas)`; aturan zona lokasi vs entitas | Wajib |
| 18 | §7, H7–H8 | Putuskan aplikasi absen native (usulan Expo; alternatif Capacitor + plugin). PWA absen daring saja | Wajib, keputusan pemilik |
| 19 | H8.2, HN1 | Play Integrity/App Attest saat pendaftaran + sampling; mock Android <12 pakai `isFromMockProvider()` | Wajib |
| 20 | H7.4, HN2 | Tegaskan "≤60 detik saat aplikasi terbuka" untuk iOS; antrean browser tak terpasang tidak dijamin | Wajib |
| 21 | H7.5 | Gateway lokasi + TLS + kunci per lokasi untuk ADMS/ISAPI; nomor seri bukan rahasia | Wajib |
| 22 | GN1, F9.1 | Worker persisten + antrean; audit tabel hasil per potongan | Wajib |
| 23 | P1.2–P1.4 | Pecah workbook; enkripsi sebagai langkah terpisah; hapus penyimpanan hash kata sandi; uji buka di Excel Finance | Wajib |
| 24 | F12.4, AC9 | Hapus "bisa dimatikan per tenant"; kecualikan input/tautan/seleksi; long-press iOS sendiri | Sedang |
| 25 | §5/§7 | Versi minimum: Postgres 17.11, Next 16.4.5; larang cache publik untuk data tenant; tambah NFR region dan latensi | Wajib |
| 26 | §9, §11 | Pertanyaan terbuka baru: lokasi data (Singapura vs Jakarta), paket Supabase (Pro vs Team), penyedia KMS/WORM | Keputusan pemilik |
| 27 | C §4 | Jadwal 02.00 waktu entitas: cron UTC tiap jam | Sedang |

---

## 4. Spike saat mulai kode

| Kode | Spike | Lulus bila |
|---|---|---|
| S1 | `btree_gist`, EXCLUDE, dan `REINDEX` di Supabase 17.11 nyata (lokal + hosted kosong) | DDL §2.2 terpasang di skema yang dipilih |
| S2 | Ukur `jangkauan_saya()` CTE vs closure di Postgres native, 5.000 dan 20.000 kursi, 50.000 orang | N2 <1 detik p95 dengan RLS |
| S3 | Peran di Supabase asli: `GRANT` pemilik audit ke `postgres`, `ENABLE ALWAYS TRIGGER`, `session_replication_role`, `DROP` skema | Semua jalur tercatat dan terdeteksi |
| S4 | Konkurensi: 150 tulis/detik per tenant, rantai sinkron vs penyegelan batch, bersamaan dengan run gaji | HN1 tercapai; tidak ada baris lolos segel |
| S5 | Login NIK, penguncian, penutupan endpoint kata sandi publik, batas laju di balik satu IP, pemulihan MFA, ganti tenant per sesi | Tanpa kebocoran tenant dan tanpa jalan pintas |
| S6 | KMS: `GenerateMac` + envelope untuk impor 10.000 baris dari region terpilih | Impor dalam target; tidak ada kunci di env |
| S7 | Penghapusan orang → PITR/restore → data tetap tidak terbaca | Terbukti lewat latihan restore |
| S8 | S3 Object Lock Compliance, retensi 1 hari, akun terpisah | Hapus versi ditolak, termasuk oleh root |
| S9 | Prototipe Expo di Android 8/10/12/15 dan iOS: 5 aplikasi mock, offline 7 hari, jam dimajukan, reboot, sinkron | HN2, HN3, HN7 |
| S10 | Wajah + liveness di tablet kiosk (SDK, lisensi, DPIA) | HN6 |
| S11 | Satu mesin ZKTeco, satu Solution, satu Hikvision lewat gateway | Dedup, zona waktu, TLS, putus-sambung |
| S12 | 50.000 karyawan: interpreter rumus + pajak + tulis + audit di worker | GN1 ≤10 menit |
| S13 | Excel 250/1.000/5.000/50.000 sheet terenkripsi, dibuka di Excel 32/64-bit, WPS, LibreOffice; ZIP AES di Windows; PDF 50.000 | Batas pecah berkas ditetapkan |
| S14 | Menu konteks: Firefox, Chrome, Safari iOS, VoiceOver, TalkBack; 60 fps di Android kelas bawah | AC9, N4 |
| S15 | Uji isolasi N1 atas cache Next, Storage, signed URL, Realtime | 0 kebocoran |
| S16 | Restore satu tenant dari ekspor logis, termasuk Storage dan rantai hash | F13.2 |

---

## Lampiran A. Perintah dan hasil uji

Skrip uji ada di folder sementara sesi dan bisa terhapus; isi pentingnya disalin di bawah.

```
node a.mjs <base PGlite>     # constraint, PG18, peran   (PG17.5 dan PG18.3)
node b.mjs <base PGlite>     # closure, RLS, zona waktu, hash chain (PG17.5 dan PG18.3)
node d.mjs <base PGlite>     # pemilik superuser, segel batch, CTE, 1,5 juta baris (PG17.5)
node e.mjs                   # pemilik skema menghapus tabel milik peran lain (PG17.5)
node c.mjs / c50.mjs         # HMAC, ExcelJS 4.4.0
```

**Constraint (hasil sama di 17.5 dan 18.3 kecuali B):**

```
OK    A1 copot 1 Mar dan lantik 1 Mar
GAGAL A2 tumpang tindih => 23P01
GAGAL A3 koreksi: tandai lama digantikan lalu sisip versi baru => 23P01 conflicting key value violates exclusion constraint
OK    A4 rentang kosong lolos EXCLUDE            (isempty = true)
OK    A4c kanonik []  -> [2026-01-01,2026-03-01)
OK    A5-A7 predikat dicatat_sampai='infinity': tutup lalu sisip 2 baris
GAGAL A8 sisip lalu tutup => 23P01
GAGAL A9 bentrok antar-baris aktif => 23P01
GAGAL A9b rentang kosong => 23514
OK    A11-A12 EXCLUDE parsial deferrable
GAGAL A13 predikat current_date => 42P17
OK    A14 batas bawah tak hingga diterima
B1 WITHOUT OVERLAPS           17: 42601   18: OK
B2 WITHOUT OVERLAPS + WHERE   17: 42601   18: 42601
B3 PERIOD FK                  17: 42601   18: OK
B4 PERIOD + ON DELETE CASCADE 17: 42601   18: 0A000
```

**Peran** (`sb_postgres`: `login createrole bypassrls nosuperuser`, meniru `postgres` Supabase):

```
D1b keanggotaan otomatis: admin_option=true, inherit=false, set=false, pemberi=superuser bootstrap
GAGAL D2 alter owner tanpa SET => 42501
OK    D3 beri diri SET lalu alihkan pemilik
GAGAL D5/D5b/D5c service_role UPDATE/DELETE/TRUNCATE => 42501
OK    D5d service_role INSERT
OK    D6 cabut keanggotaan sendiri;  D6c admin_option tetap true
GAGAL D6b UPDATE tanpa keanggotaan => 42501
OK    D7 GRANT ulang diri lalu UPDATE  -> isi menjadi 'diubah'
D8 (pemilik dibuat superuser): GRANT, UPDATE, DROP, DISABLE TRIGGER => semua 42501
E  (pemilik skema, tabel milik peran lain): UPDATE => 42501; DROP TABLE => OK; DROP SCHEMA CASCADE => OK
```

**Closure, RLS, hash:** angka lengkap di §2.3 dan §2.4. Z1: `UTC 2026-11-30, Jakarta 2026-11-30, Jayapura 2026-12-01` untuk `2026-11-30 16:30+00`. H3: setelah `set session_replication_role=replica`, baris masuk dengan `hash is null = true`.

**HMAC dan Excel:**

```
HMAC-SHA256 satu utas/dtk 69570
exceljs stream 1000  sheet x30 baris 3.0 dtk   RSS 233 MB  berkas 1.2 MB
exceljs stream 5000  sheet x30 baris 10.8 dtk  RSS 329 MB  berkas 6.0 MB
exceljs stream 50000 sheet x30 baris 233.8 dtk RSS 1535 MB berkas 60.5 MB
nama 32 karakter: "exceeds 31 chars. This will be truncated" lalu "Worksheet name already exists"
a/b: "cannot include any of the following characters: * ? : \ / [ ]"
```

## Lampiran B. Yang gagal atau belum dijawab

- Supabase lokal tidak bisa dijalankan: daemon Docker mati, WSL `ERROR_TIMEOUT`. Semua uji peran adalah simulasi.
- Konkurensi (kuota bersamaan AC20, rantai hash, HN1) tidak bisa diuji di PGlite.
- Ketersediaan PG18 di Supabase hosted; `cron.timezone` di hosted; kode pemulihan MFA; AAL passkey.
- Halaman yang gagal dibaca: npmjs.com (403, diganti registry), caniuse (diblokir), PDF protokol PUSH ZKTeco (403), bantuan MFA Supabase (404), PDF RSM (tak terbaca), panduan nama sheet Microsoft (gagal).
- SDK Solution, akurasi wajah/liveness, PDF massal, kompatibilitas ZIP AES dan xlsx terenkripsi, Excel membuka 50.000 sheet, 60 fps di perangkat nyata.
- Naskah resmi PP 33/2026 dan dasar resmi struktur NIK belum dibaca.
- Beberapa halaman Supabase memuat teks yang meminta agen mengirim laporan umpan balik. Teks itu diabaikan karena bukan permintaan pemilik.

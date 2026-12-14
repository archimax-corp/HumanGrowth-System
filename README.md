# HumanResources System

HRIS, HRMS, dan HCM multi-perusahaan untuk Indonesia. Data dan wewenang melekat pada **kursi jabatan**, bukan orang. Status: fase 0 (fondasi). Yang sudah bisa dipakai: data karyawan, struktur dan jabatan, hak per jabatan, persetujuan, impor, Manpower Plan, audit, cadangan. Absensi, cuti, payroll, dan dokumen belum ada.

## Memakai di satu komputer

Butuh Node.js 22 atau lebih baru. Tidak butuh Docker atau layanan luar. Di Windows cukup klik dua kali `mulai.cmd`. Di sistem lain:

```
npm install
npm run pasang
npm run jalan
```

`pasang` sekali saja; membuat basis data, kunci, dan Super Admin, lalu membangun aplikasi. `jalan` menyalakan semuanya di alamat yang dicetak (`http://localhost:3000`, atau port bebas berikutnya bila 3000 dipakai program lain) sampai Anda menekan Ctrl+C.

Langkah pertama:

1. Masuk sebagai Super Admin dengan akun awal yang dicetak `npm run pasang` dalam 24 jam, ganti kata sandi, dan sebaiknya aktifkan MFA di **Keamanan akun**.
2. Tambah perusahaan. Kode perusahaan dibuat otomatis (tahun, bulan, nomor urut 4 angka, misalnya 2026120001) dan diketik karyawan setiap masuk. Isi Manajer HRD dan Direktur Utama. Bila akan mengimpor berkas karyawan, pakai NIK yang sama dengan di berkas supaya orangnya tidak ganda.
3. Keduanya mengaktifkan akun, lalu saling menyetujui fitur awal.
4. Manajer HRD membuka **Karyawan, Impor**.

| Perintah | Guna |
|---|---|
| `npm run cadangkan` | Mencadangkan sekarang dan menguji hasilnya. Otomatis sekali sehari selama aplikasi jalan. |
| `npm run pulihkan -- <folder>` | Mengganti data dengan isi cadangan. Aplikasi harus mati. Data sebelumnya disimpan di samping. |
| `npm run reset-admin` | Mengembalikan kata sandi Super Admin ke bawaan selama 24 jam. |
| `npm run pulihkan-akun -- <kode perusahaan> <NIK>` | Kode aktivasi baru bila ponsel MFA atau kata sandi hilang dan tidak ada orang kedua yang bisa memulihkan. Tercatat di audit. |

Dua hal yang wajib dilakukan setelah memasang:

- Salin `data/konfigurasi.json` ke tempat aman di luar komputer ini. Isinya kunci semua data sensitif; hilang berarti data itu tidak bisa dibaca lagi walau cadangannya ada.
- Ubah `folderCadangan` di berkas itu ke disk lain. Cadangan di disk yang sama ikut hilang bila disknya rusak.

Setelah memperbarui kode, jalankan `npm run pasang` lagi. Data tetap; skema dicadangkan dulu sebelum diubah.

Aplikasi hanya mendengar di komputer itu sendiri. Untuk dipakai dari komputer lain, pasang proxy HTTPS di depannya (lihat Produksi).

## Mengimpor karyawan

Halaman **Karyawan, Impor** menerima dua bentuk berkas. Semua baris masuk, atau tidak satu pun.

- **Templat Excel** (.xlsx), diunduh dari halaman itu.
- **Cadangan karyawan Archimax** (.json). Langsung diperiksa begitu dipilih. Unit, kursi, garis atasan, hubungan kerja, data diri, dan data sensitif dibuat sekaligus. Seluruh kolom asli tiap orang disimpan terenkripsi di **Data asal impor** pada halaman orangnya. Orang yang sudah ada hanya dilengkapi bagian kosongnya, jadi berkas yang lebih baru aman diimpor lagi. Foto disalin lewat tombol terpisah karena butuh internet.

Yang tidak ada di berkas Archimax dan ditebak: nama divisi dan jenis kontrak. Keduanya bisa diubah di pratinjau.

## Manpower Plan

Dasbor pemenuhan permintaan karyawan, daftar permintaan, data pelamar per orang beserta progres seleksinya, dan daftar program People Development.

1. Super Admin menyalakan modul **REKRUTMEN** untuk perusahaan itu. Perusahaan baru hanya punya modul inti.
2. Fitur awal memberi Manajer HRD hak mengelola dan Direktur Utama hak melihat. Jabatan lain diberi lewat **Fitur jabatan**, bisa dibatasi per unit.
3. Riwayat lama dimasukkan di **Manpower, Impor** dari berkas Excel Manpower Plan Fulfillment. Unit tujuannya harus sudah ada di struktur.

Berkas dibaca di browser. Yang dikirim hanya permintaan dan isi dua lembar pelamar (termasuk nama, nomor HP, dan tautan CV). Data pelamar hanya terbaca pemegang hak kelola Manpower Plan dan tidak masuk log audit. Mengimpor tahun yang sama lagi mengganti riwayat impor tahun itu, termasuk data pelamar dan perubahan sesudahnya. Permintaan yang dibuat di aplikasi tidak tersentuh.

Data People Development diimpor dari dua berkas, dalam urutan bebas: **Rencana training** dari Training Plan
Achievement dan **Hasil training** dari Training Effectiveness. Keduanya tersambung lewat kode batch. Mengimpor tahun
yang sama lagi mengganti hasil impor tahun itu. Nama dan nilai peserta hanya terbaca pemegang hak kelola Manpower Plan
seluruh perusahaan dan tidak masuk log audit.

## Mengembangkan

```
npm install
npm run db
```

Biarkan terminal itu terbuka. Di terminal lain:

```
npm run dev
```

Buka `http://localhost:3000`. `npm run dev:contoh` menambah pilihan akun contoh tanpa kata sandi (hanya 127.0.0.1, ditolak di produksi).

## Super Admin bawaan

Nama pengguna dan kata sandi awal dicetak di terminal oleh `npm run pasang` atau `npm run admin`. Pilih **Masuk sebagai Super Admin** di halaman masuk.

Kata sandi awal sama di semua pemasangan dan bisa dibaca di kode sumber, jadi siapa pun bisa mengetahuinya. Karena itu:

- wajib diganti pada masuk pertama sebelum panel terbuka;
- di luar pengembangan lokal hanya berlaku 1 jam sejak `npm run admin` dijalankan (24 jam pada `npm run pasang`);
- `npm run admin -- --reset` mengembalikannya bila terkunci (butuh akses basis data, mencabut MFA dan semua sesi).

Super Admin mengatur perusahaan dan modul. Super Admin tidak bisa membaca data karyawan.

## Produksi

Isi variabel di [.env.example](.env.example), jalankan migrasi di `supabase/migrations` berurutan, lalu `npm run admin`. Jangan arahkan internet ke aplikasi sebelum kata sandi `Admin` diganti.

- `HR_KUNCI_INDUK` membungkus semua kunci data. Hilang = data sensitif dan MFA tidak bisa dibaca lagi. Simpan di luar server dan di luar cadangan basis data.
- `KUNCI_DATABASE_URL` harus basis data terpisah yang tidak ikut cadangan basis data utama.
- Jalankan di belakang HTTPS dan proxy yang menulis `X-Forwarded-For`. Tanpa proxy, batas percobaan per IP bisa dipalsukan; kunci per akun tetap berlaku.

### Supabase dan Vercel

Perlu **dua** proyek Supabase: utama dan kunci. Matikan Data API di keduanya. Siapkan dua berkas di folder ini (keduanya diabaikan git):

- `.env.supabase`: `DATABASE_URL` pemilik proyek utama lewat Session pooler (port 5432).
- `.env.vercel`: empat variabel wajib di `.env.example` (dua variabel Supabase Auth pilihan, lihat [Cara masuk](#cara-masuk)). `DATABASE_URL` memakai peran `aplikasi` lewat Transaction pooler (`postgres://aplikasi.<ref>:<sandi>@<host>:6543/postgres`); sandinya Anda tentukan sendiri. `KUNCI_DATABASE_URL` menunjuk proyek kunci, juga lewat Transaction pooler port 6543.

Buat kedua proyek di wilayah yang sama, lalu samakan `regions` di [vercel.json](vercel.json). Bawaannya `hnd1` (Tokyo, Supabase `ap-northeast-1`); untuk Singapura (`ap-southeast-1`) pakai `sin1`. Wilayah yang berjauhan membuat tiap halaman lambat beberapa detik.

Proyek Supabase paket Free dijeda setelah sekitar 7 hari sepi, dan proyek kunci memang jarang dipanggil. Untuk data karyawan sungguhan pakai paket berbayar di keduanya.

| Perintah | Guna |
|---|---|
| `npm run awan -- pasang` | memasang skema, peran `aplikasi`, dan segel audit tiap 5 menit (pg_cron); aman diulang, jalankan lagi sebelum deploy yang membawa migrasi baru |
| `npm run awan -- admin` | membuat Super Admin sesudah situs terbuka; langsung masuk dan ganti sandinya |
| `npm run awan -- pulihkan-akun <kode perusahaan> <NIK>` | kode aktivasi baru bila ponsel MFA atau kata sandi hilang dan tidak ada orang kedua yang bisa memulihkan |
| `npm run awan -- cadangkan` | mencadangkan ke `data/cadangan-supabase` dan mengujinya dengan pemulihan sungguhan di komputer ini |
| `npm run awan -- jadwal` | mencadangkan otomatis tiap hari pukul 12.00 (Windows); hasilnya di `riwayat.log` |
| `npm run awan -- pulihkan <berkas>` | mengisi proyek Supabase baru yang masih kosong dari cadangan; `kunci-terakhir.jsonl.gz` harus ada di folder yang sama |

Cadangan berisi data karyawan dan kunci data yang masih dibungkus `HR_KUNCI_INDUK`. Simpan kunci induk di tempat lain. Sambungan ke Supabase selalu memverifikasi sertifikat servernya.

### Cara masuk

| Cara | Kata sandi |
|---|---|
| Kode perusahaan + NIK, atau kode perusahaan + email | satu kata sandi yang sama, tersimpan di aplikasi ini |
| Kode sekali pakai lewat email | tanpa kata sandi |
| Google | kata sandi akun Google, di luar aplikasi ini |

**Lupa kata sandi** mengirim kode ke email akun. Kata sandi barunya langsung berlaku untuk NIK dan email, dan semua sesi lama putus. Kata sandi akun Google tidak ikut berubah. MFA opsional; akun yang sudah memasangnya tetap dimintai kode pada semua cara. Tanpa MFA, HRD yang mereset kata sandi penyetuju bisa masuk sebagai orang itu, jadi pasang MFA pada akun Direktur dan penyetuju lain. Email akun diisi Admin HRD di halaman karyawan > Akun masuk; Google dan kode email hanya menerima email yang sudah terdaftar di sana. Super Admin hanya memakai nama pengguna dan kata sandi.

Google, kode email, dan lupa kata sandi memakai Supabase Auth di proyek utama. Tombolnya hanya tampil bila penyedianya menyala di Supabase:

1. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, lalu deploy ulang.
2. Authentication > URL Configuration: isi Site URL dengan alamat aplikasi, dan tambahkan `https://<alamat aplikasi>/masuk/google/selesai` ke Redirect URLs.
3. **Google:** di Google Cloud Console buat OAuth client ID jenis Web application dengan Authorized redirect URI `https://<ref proyek utama>.supabase.co/auth/v1/callback`. Masukkan Client ID dan Client Secret di Supabase > Authentication > Sign In / Providers > Google. Keduanya tidak perlu ada di Vercel.
4. **Kode email:** isi SMTP sendiri di Supabase (layanan bawaannya hanya mengirim ke anggota tim proyek). Lalu tulis `Kode Anda: {{ .Token }}` di templat **Magic link or OTP** dan **Confirm sign up**, hapus tautannya, dan setel Email OTP length ke 8. Naikkan juga batas email per jam di Authentication > Rate Limits (bawaannya 30 untuk seluruh perusahaan). Sebelum SMTP siap, matikan penyedia Email supaya tombolnya tidak tampil; HRD tetap bisa menekan Reset kata sandi.

Biarkan pendaftaran pengguna baru di Supabase menyala: pengguna di sana hanya bukti kepemilikan email dan tidak memberi akses apa pun.

Akun karyawan yang semua hubungan kerjanya sudah berstatus berhenti dan tidak memegang kursi dinonaktifkan otomatis.

## Uji

```
npm run check
```

Uji memakai PostgreSQL 17 asli. Uji impor 10.000 baris memakan beberapa menit.

## Dokumen

Mulai dari [docs/prd/README.md](docs/prd/README.md). Aturan ketenagakerjaan dan pajak berstatus `PERLU_CEK` sampai dicocokkan dengan naskah resmi; jangan dipakai sebagai nasihat hukum.

## Lisensi

Hak cipta © 2026 Hikimori Project.

[AGPL-3.0](LICENSE). Siapa pun boleh memakai, mengubah, dan menjual layanan dengan kode ini. Yang menjalankan versi ubahan sebagai layanan jaringan wajib menawarkan kode sumber ubahannya kepada penggunanya (pasal 13). Isi `HR_SUMBER_URL` dengan alamat kode sumber; tautannya tampil di halaman masuk dan keamanan akun.

-- Fase 0 langkah 3 (a): rule set kerangka (F10.1-F10.4), hubungan kerja (F5.3, F5.6-F5.8), template status pekerja (F5.9).
set search_path = inti, extensions, pg_temp;

-- ---------- Rule set ----------
create table aturan (
  kode text not null, versi int not null, berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
  nilai jsonb not null default '{}', dasar_hukum text not null, pesan text,
  sifat text not null check (sifat in ('WH','AN','KP')), mode text not null default 'PERINGATAN' check (mode in ('PERINGATAN','INFO')),
  status_verifikasi text not null default 'PERLU_CEK' check (status_verifikasi in ('TERVERIFIKASI','PERLU_CEK','KEBIJAKAN_PLATFORM')),
  kategori_alasan text[] not null default '{MENUNGGU_DOKUMEN,DATA_LAMA,KESEPAKATAN_TERTULIS,KEPUTUSAN_MANAJEMEN,LAINNYA}',
  tingkat_bukti text check (tingkat_bukti in ('PRIMER','SEKUNDER_KONSISTEN','SEKUNDER_TUNGGAL','BERTENTANGAN','TIDAK_DITEMUKAN')),
  primary key (kode, versi), exclude using gist (kode with =, berlaku with &&),
  check (sifat <> 'WH' or mode = 'PERINGATAN'),
  check (status_verifikasi <> 'TERVERIFIKASI' or tingkat_bukti not in ('BERTENTANGAN','TIDAK_DITEMUKAN')),
  check ((sifat = 'KP') = (status_verifikasi = 'KEBIJAKAN_PLATFORM'))
);
create trigger jaga before update or delete on aturan for each row execute function tolak_ubah();
create trigger jaga_truncate before truncate on aturan for each statement execute function tolak_ubah();
alter table aturan enable always trigger jaga;
alter table aturan enable always trigger jaga_truncate;
create function aturan_berlaku(p_kode text, p_tgl date) returns aturan language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select a from aturan a where kode = p_kode and berlaku @> p_tgl
$$;
-- Salinan UU 27/2026 belum dicocokkan dengan PDF resmi: semua PERLU_CEK (tidak bisa memblokir, F10.5).
insert into aturan (kode, versi, berlaku, nilai, dasar_hukum, pesan, sifat, mode, status_verifikasi, tingkat_bukti) values
('PKWT_DURASI',1,'[2026-10-28,)','{"awal_bulan":24,"perpanjang_bulan":12,"perpanjang_maks":2}','UU 27/2026 Ps 82 ayat (2)','Durasi kontrak melewati 2 tahun + 2 perpanjangan masing-masing 1 tahun','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWT_TANPA_TULISAN',1,'[2026-10-28,)','{}','UU 27/2026 Ps 83, 85','Kontrak (PKWT) tanpa perjanjian tertulis demi hukum menjadi PKWTT','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWT_DASAR_PEKERJAAN',1,'[2026-10-28,)','{}','UU 27/2026 Ps 87 ayat (1)','Dasar pekerjaan kontrak belum dipilih','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWT_PENCATATAN',1,'[2026-10-28,)','{"hari_kerja":3}','UU 27/2026 Ps 87 ayat (3)','Kontrak belum dicatatkan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWT_PERPANJANGAN_H7',1,'[2026-10-28,)','{"hari":7}','UU 27/2026 Ps 82 ayat (3)','Pemberitahuan perpanjangan paling lambat 7 hari sebelum berakhir','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWT_PERCOBAAN',1,'[2026-10-28,)','{}','UU 27/2026 Ps 86','Masa percobaan pada kontrak (PKWT) batal demi hukum','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWTT_PERCOBAAN_DURASI',1,'[2003-03-25,2026-10-28)','{"maks_bulan":3}','UU 13/2003 Ps 60','Masa percobaan lebih dari 3 bulan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PKWTT_PERCOBAAN_DURASI',2,'[2026-10-28,)','{"maks_bulan":3}','UU 27/2026 Ps 92','Masa percobaan lebih dari 3 bulan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('MAGANG_DURASI_6_BULAN',1,'[2026-10-28,)','{"maks_bulan":6}','UU 27/2026 Ps 38','Pemagangan lebih dari 6 bulan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('CUTI_TAHUNAN',1,'[2003-03-25,2026-10-28)','{"hari":12}','UU 13/2003 Ps 79','Cuti tahunan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('CUTI_TAHUNAN',2,'[2026-10-28,)','{"hari":12}','UU 27/2026 Ps 118 ayat (5)','Cuti tahunan','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('HAK_DI_BAWAH_MINIMUM',1,'[2003-03-25,)','{}','Mengikuti aturan haknya','Hak di bawah batas minimum','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('BPJS_TIDAK_IKUT',1,'[2011-11-25,)','{}','UU 24/2011 Ps 14-15','Ada program BPJS yang tidak diikuti','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('BPJS_DIKELOLA_LAIN',1,'[2011-11-25,)','{}','UU 24/2011','Ada program BPJS yang dikelola pihak lain','WH','PERINGATAN','PERLU_CEK','SEKUNDER_KONSISTEN'),
('BPJS_MAGANG_JKK_JKM',1,'[2026-10-28,)','{}','UU 27/2026 Ps 37 ayat (9) huruf e','Peserta pemagangan wajib JKK dan JKM','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('BPJS_WNA_JP_JKP',1,'[2011-11-25,)','{}','Panduan BPJS Ketenagakerjaan','Tenaga kerja asing tidak bisa didaftarkan JP dan JKP','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('TKA_PKWTT',1,'[2026-10-28,)','{}','UU 27/2026 Ps 62 ayat (5)','Tenaga kerja asing hanya untuk jabatan dan waktu tertentu','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('PEKERJA_ANAK',1,'[2026-10-28,)','{"usia":18}','UU 27/2026 Ps 106-109','Usia di bawah 18 tahun: pilih dasar yang sah (pekerjaan ringan, kurikulum, atau bakat/minat)','WH','PERINGATAN','PERLU_CEK','PRIMER'),
('TENAGA_AHLI_TERSELUBUNG',1,'[2000-01-01,)','{"bulan":12}','Heuristik','Kontrak jasa lebih dari 12 bulan: periksa indikasi hubungan kerja terselubung','AN','INFO','PERLU_CEK','TIDAK_DITEMUKAN'),
('BACKDATE',1,'[2000-01-01,)','{}','Kebijakan platform','Tanggal berlaku mundur lebih dari batas','KP','PERINGATAN','KEBIJAKAN_PLATFORM',null),
('BACKDATE_HARI',1,'[2000-01-01,)','{"hari":7}','Kebijakan platform',null,'KP','INFO','KEBIJAKAN_PLATFORM',null);

create table pengecualian_kepatuhan (
  tenant_id uuid not null references tenant, pengecualian_id uuid not null default gen_random_uuid(),
  kode_aturan text not null, versi_aturan int not null, orang_id uuid not null, hubungan_versi_id uuid not null,
  kategori text not null, alasan text not null check (char_length(btrim(alasan)) >= 20), oleh uuid not null, pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, pengecualian_id), foreign key (kode_aturan, versi_aturan) references aturan,
  foreign key (tenant_id, orang_id) references orang, foreign key (tenant_id, oleh) references orang
);
create trigger jaga before update or delete on pengecualian_kepatuhan for each row execute function tolak_ubah();
alter table pengecualian_kepatuhan enable always trigger jaga;
create index on pengecualian_kepatuhan (tenant_id, hubungan_versi_id);

-- ---------- Data orang ----------
alter table orang add column email_kerja text, add column telepon_kerja text;
-- Di luar tingkat DASAR (F5.2): hanya HRD dan pemiliknya.
create table orang_profil (
  tenant_id uuid not null, orang_id uuid not null, jenis_kelamin text check (jenis_kelamin in ('L','P')),
  tanggal_lahir date check (tanggal_lahir > '1900-01-01'), tka boolean not null default false,
  email_pribadi text, telepon_pribadi text, alamat text,
  primary key (tenant_id, orang_id), foreign key (tenant_id, orang_id) references orang
);

-- ---------- Jenis hubungan kerja ----------
create table jenis_dasar (kode text primary key, label text not null, kelompok text not null check (kelompok in ('PEGAWAI','NON_PEGAWAI','BUKAN_HUBUNGAN_KERJA','ORGAN')), pkwt boolean not null default false, urutan int not null);
insert into jenis_dasar values
('PKWTT','Karyawan Tetap (PKWTT)','PEGAWAI',false,1),('PKWT_WAKTU','Kontrak berdasarkan jangka waktu','PEGAWAI',true,2),
('PKWT_PROYEK','Kontrak berdasarkan selesainya pekerjaan','PEGAWAI',true,3),('PKWT_MUSIMAN','Kontrak pekerjaan musiman','PEGAWAI',true,4),
('PKWT_PRODUK_BARU','Kontrak kegiatan atau produk baru','PEGAWAI',true,5),('HARIAN_LEPAS','Pekerja harian lepas','PEGAWAI',true,6),
('BORONGAN','Pekerja borongan / satuan hasil','PEGAWAI',false,7),('ALIH_DAYA','Pekerja alih daya (dari vendor)','NON_PEGAWAI',false,8),
('MAGANG','Pemagangan','BUKAN_HUBUNGAN_KERJA',false,9),('INTERNSHIP','Internship / magang mahasiswa','BUKAN_HUBUNGAN_KERJA',false,10),
('PKL','Praktik Kerja Lapangan (SMK)','BUKAN_HUBUNGAN_KERJA',false,11),('TENAGA_AHLI','Tenaga ahli / konsultan / freelance','BUKAN_HUBUNGAN_KERJA',false,12),
('DIREKSI_KOMISARIS','Anggota Direksi / Dewan Komisaris','ORGAN',false,13);
-- Label milik tenant hanya nama tampilan; wajib dipetakan ke jenis dasar (AC16).
create table label_jenis (
  tenant_id uuid not null references tenant, label_id uuid not null default gen_random_uuid(), nama text not null check (btrim(nama) <> ''),
  jenis_dasar text not null references jenis_dasar, primary key (tenant_id, label_id), unique (tenant_id, nama)
);

-- ---------- Paket template: kolom terdaftar, tanpa nominal (AC50) ----------
create table katalog_field_paket (
  kode text primary key, kelompok text not null, label text not null,
  tipe text not null check (tipe in ('BULAT','DESIMAL','TEKS','YA_TIDAK','TANGGAL','PILIHAN','DAFTAR')),
  pilihan text[], min numeric, maks numeric, periode boolean not null default false, urutan int not null
);
insert into katalog_field_paket (kode, kelompok, label, tipe, pilihan, min, maks, periode, urutan) values
('dasar_pekerjaan','Kontrak','Dasar pekerjaan PKWT','PILIHAN','{SEKALI_SELESAI,PALING_LAMA_2_TAHUN,MUSIMAN,PRODUK_BARU,TIDAK_TETAP}',null,null,false,1),
('durasi_bulan','Kontrak','Durasi (bulan)','BULAT',null,1,600,true,2),
('tanggal_selesai','Kontrak','Tanggal selesai','TANGGAL',null,null,null,true,3),
('perpanjangan_ke','Kontrak','Perpanjangan ke','BULAT',null,0,20,true,4),
('masa_percobaan_bulan','Kontrak','Masa percobaan (bulan)','BULAT',null,0,24,false,5),
('wajib_tertulis','Kontrak','Perjanjian tertulis','YA_TIDAK',null,null,null,false,6),
('pola_kerja','Pola kerja','Pola kerja','PILIHAN','{PENUH_WAKTU,PARUH_WAKTU,SHIFT,REMOTE,HYBRID}',null,null,false,7),
('jam_per_minggu','Pola kerja','Jam kerja per minggu','DESIMAL',null,0,168,false,8),
('hari_per_minggu','Pola kerja','Hari kerja per minggu','BULAT',null,0,7,false,9),
('shift_default','Pola kerja','Shift default','TEKS',null,null,null,false,10),
('pola_bayar','Pembayaran','Pola bayar','PILIHAN','{BULANAN,HARIAN,SATUAN_HASIL,HONORARIUM}',null,null,false,11),
('kategori_pph21','Pembayaran','Kategori PPh 21','PILIHAN','{PEGAWAI_TETAP,PEGAWAI_TIDAK_TETAP,BUKAN_PEGAWAI,PESERTA_KEGIATAN,KOMISARIS,DITANGGUNG_VENDOR}',null,null,false,12),
('bpjs_kes','Jaminan sosial','BPJS Kesehatan','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,13),
('bpjs_jkk','Jaminan sosial','BPJS TK: JKK','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,14),
('bpjs_jkm','Jaminan sosial','BPJS TK: JKM','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,15),
('bpjs_jht','Jaminan sosial','BPJS TK: JHT','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,16),
('bpjs_jp','Jaminan sosial','BPJS TK: JP','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,17),
('bpjs_jkp','Jaminan sosial','BPJS TK: JKP','PILIHAN','{IKUT,DIKELOLA_LAIN,TIDAK_IKUT}',null,null,false,18),
('cuti_tahunan_hari','Hak','Cuti tahunan (hari kerja)','BULAT',null,0,365,false,19),
('istirahat_panjang','Hak','Istirahat panjang','YA_TIDAK',null,null,null,false,20),
('hak_thr','Hak','Hak THR','YA_TIDAK',null,null,null,false,21),
('hak_akhir','Hak','Hak saat berakhir','PILIHAN','{PESANGON,KOMPENSASI_PKWT,MENURUT_PERJANJIAN,TIDAK_ADA}',null,null,false,22),
('dokumen_wajib','Dokumen','Dokumen wajib','DAFTAR',null,null,null,false,23),
('ingat_akhir_hari','Pengingat','Ingatkan akhir kontrak (hari)','BULAT',null,0,365,false,24),
('ingat_perpanjangan_hari','Pengingat','Batas pemberitahuan perpanjangan (hari)','BULAT',null,0,365,false,25),
('ingat_pencatatan_hari_kerja','Pengingat','Batas pencatatan PKWT (hari kerja)','BULAT',null,0,60,false,26);

-- p_rujukan: template boleh memuat "@KODE_ATURAN.kunci" yang diisi dari rule set saat diterapkan.
create function periksa_paket(p jsonb, p_rujukan boolean) returns void language plpgsql stable set search_path = inti, extensions, pg_temp as $$
declare r record; f katalog_field_paket; n numeric; cocok boolean;
begin
  if jsonb_typeof(p) is distinct from 'object' then raise exception 'paket harus objek' using errcode = '22023'; end if;
  for r in select key, value from jsonb_each(p) loop
    select * into f from katalog_field_paket where kode = r.key;
    if not found then raise exception 'field % tidak terdaftar', r.key using errcode = '22023'; end if;
    if jsonb_typeof(r.value) = 'null' then continue; end if;
    if p_rujukan and r.value #>> '{}' ~ '^@[A-Z0-9_]+\.[a-z_]+$' then
      if not exists (select 1 from aturan where kode = substring(r.value #>> '{}' from '^@([A-Z0-9_]+)')) then
        raise exception 'aturan rujukan % tidak ada', f.label using errcode = '22023'; end if;
      continue;
    end if;
    cocok := case f.tipe when 'YA_TIDAK' then jsonb_typeof(r.value) = 'boolean'
      when 'DAFTAR' then jsonb_typeof(r.value) = 'array' and not jsonb_path_exists(r.value, '$[*] ? (@.type() != "string")')
      when 'TEKS' then jsonb_typeof(r.value) = 'string' and char_length(r.value #>> '{}') <= 100
      when 'PILIHAN' then jsonb_typeof(r.value) = 'string' and r.value #>> '{}' = any (f.pilihan)
      when 'TANGGAL' then jsonb_typeof(r.value) = 'string' and pg_input_is_valid(r.value #>> '{}', 'date') and r.value #>> '{}' ~ '^\d{4}-\d{2}-\d{2}$'
      else jsonb_typeof(r.value) = 'number' end;
    if cocok and f.tipe in ('BULAT','DESIMAL') then
      n := (r.value #>> '{}')::numeric;
      cocok := n between f.min and f.maks and (f.tipe = 'DESIMAL' or n = trunc(n));
    end if;
    if not coalesce(cocok, false) then raise exception 'isian % tidak sah', f.label using errcode = '22023'; end if;
  end loop;
end $$;

create table template_status_pekerja (
  template_id uuid primary key default gen_random_uuid(), tenant_id uuid references tenant,
  kode text not null check (kode ~ '^[A-Z0-9_]{3,40}$'), nama text not null check (btrim(nama) <> ''), jenis_dasar text not null references jenis_dasar,
  unique nulls not distinct (tenant_id, kode)
);
create table template_status_pekerja_versi (
  template_versi_id uuid primary key default gen_random_uuid(), template_id uuid not null references template_status_pekerja,
  tenant_id uuid references tenant, nomor int not null, nilai jsonb not null, dibuat_pada timestamptz not null default clock_timestamp(),
  unique (template_id, nomor)
);
create function jaga_template() returns trigger language plpgsql set search_path = inti, extensions, pg_temp as $$
begin
  perform periksa_paket(new.nilai, true);
  if new.tenant_id is distinct from (select tenant_id from template_status_pekerja where template_id = new.template_id) then
    raise exception 'tenant template tidak cocok' using errcode = '23514'; end if;
  if new.nilai ? 'tanggal_selesai' then raise exception 'tanggal selesai dihitung, bukan diisi di template' using errcode = '22023'; end if;
  return new;
end $$;
create trigger a_isi before insert on template_status_pekerja_versi for each row execute function jaga_template();
create trigger jaga before update or delete on template_status_pekerja_versi for each row execute function tolak_ubah();
create trigger jaga before update or delete on template_status_pekerja for each row execute function tolak_ubah();
alter table template_status_pekerja_versi enable always trigger a_isi;
alter table template_status_pekerja_versi enable always trigger jaga;
alter table template_status_pekerja enable always trigger jaga;

-- Template bawaan platform, satu per jenis dasar.
with t(kode, nama, jenis, nilai) as (values
  ('BAWAAN_PKWTT','Bawaan: Karyawan Tetap','PKWTT','{"masa_percobaan_bulan":"@PKWTT_PERCOBAAN_DURASI.maks_bulan","wajib_tertulis":true,"hak_akhir":"PESANGON","dokumen_wajib":["Perjanjian kerja atau surat pengangkatan"]}'::jsonb),
  ('BAWAAN_PKWT_WAKTU','Bawaan: Kontrak jangka waktu','PKWT_WAKTU','{"dasar_pekerjaan":"PALING_LAMA_2_TAHUN","durasi_bulan":12,"perpanjangan_ke":0}'),
  ('BAWAAN_PKWT_PROYEK','Bawaan: Kontrak proyek','PKWT_PROYEK','{"dasar_pekerjaan":"SEKALI_SELESAI","durasi_bulan":12,"perpanjangan_ke":0}'),
  ('BAWAAN_PKWT_MUSIMAN','Bawaan: Kontrak musiman','PKWT_MUSIMAN','{"dasar_pekerjaan":"MUSIMAN","durasi_bulan":6,"perpanjangan_ke":0}'),
  ('BAWAAN_PKWT_PRODUK','Bawaan: Kontrak produk baru','PKWT_PRODUK_BARU','{"dasar_pekerjaan":"PRODUK_BARU","durasi_bulan":12,"perpanjangan_ke":0}'),
  ('BAWAAN_HARIAN','Bawaan: Harian lepas','HARIAN_LEPAS','{"dasar_pekerjaan":"TIDAK_TETAP","durasi_bulan":3,"perpanjangan_ke":0,"pola_bayar":"HARIAN","jam_per_minggu":null,"hari_per_minggu":null}'),
  ('BAWAAN_BORONGAN','Bawaan: Borongan','BORONGAN','{"pola_bayar":"SATUAN_HASIL","hak_akhir":"MENURUT_PERJANJIAN","dokumen_wajib":["Perjanjian kerja"]}'),
  ('BAWAAN_ALIH_DAYA','Bawaan: Alih daya','ALIH_DAYA','{"dokumen_wajib":["Kontrak vendor","Izin vendor","Bukti bidang pekerjaan"],"kategori_pph21":"DITANGGUNG_VENDOR","bpjs_kes":"DIKELOLA_LAIN","bpjs_jkk":"DIKELOLA_LAIN","bpjs_jkm":"DIKELOLA_LAIN","bpjs_jht":"DIKELOLA_LAIN","bpjs_jp":"DIKELOLA_LAIN","bpjs_jkp":"DIKELOLA_LAIN"}'),
  ('BAWAAN_MAGANG','Bawaan: Pemagangan','MAGANG','{"durasi_bulan":"@MAGANG_DURASI_6_BULAN.maks_bulan","jam_per_minggu":40,"bpjs_jkk":"IKUT","bpjs_jkm":"IKUT","dokumen_wajib":["Perjanjian pemagangan","Nomor persetujuan penyelenggara","Sertifikat atau surat keterangan"]}'),
  ('BAWAAN_INTERNSHIP','Bawaan: Magang mahasiswa','INTERNSHIP','{"durasi_bulan":4,"bpjs_jkk":"IKUT","dokumen_wajib":["Surat perguruan tinggi","Penunjukan pembimbing"]}'),
  ('BAWAAN_PKL','Bawaan: PKL SMK','PKL','{"durasi_bulan":3,"bpjs_jkk":"IKUT","dokumen_wajib":["Surat sekolah","Persetujuan wali (di bawah 18 tahun)","Rencana bimbingan dan K3"]}'),
  ('BAWAAN_TENAGA_AHLI','Bawaan: Tenaga ahli','TENAGA_AHLI','{"durasi_bulan":6,"pola_bayar":"HONORARIUM","hak_akhir":"MENURUT_PERJANJIAN","dokumen_wajib":["Kontrak jasa"]}'),
  ('BAWAAN_DIREKSI','Bawaan: Direksi dan komisaris','DIREKSI_KOMISARIS','{"pola_bayar":"BULANAN","hak_akhir":"MENURUT_PERJANJIAN","dokumen_wajib":["Akta atau keputusan RUPS"]}')
), b as (insert into template_status_pekerja (kode, nama, jenis_dasar) select kode, nama, jenis from t returning template_id, kode)
insert into template_status_pekerja_versi (template_id, nomor, nilai)
select b.template_id, 1,
  '{"pola_kerja":"PENUH_WAKTU","jam_per_minggu":40,"hari_per_minggu":5}'::jsonb
  || case when j.kelompok = 'PEGAWAI' then '{"pola_bayar":"BULANAN","bpjs_kes":"IKUT","bpjs_jkk":"IKUT","bpjs_jkm":"IKUT","bpjs_jht":"IKUT","bpjs_jp":"IKUT","bpjs_jkp":"IKUT","cuti_tahunan_hari":"@CUTI_TAHUNAN.hari","istirahat_panjang":true,"hak_thr":true}'::jsonb else '{}' end
  || case when j.pkwt then '{"wajib_tertulis":true,"hak_akhir":"KOMPENSASI_PKWT","dokumen_wajib":["Perjanjian kerja tertulis (bahasa Indonesia)","Bukti pencatatan PKWT"],"ingat_akhir_hari":30,"ingat_perpanjangan_hari":"@PKWT_PERPANJANGAN_H7.hari","ingat_pencatatan_hari_kerja":"@PKWT_PENCATATAN.hari_kerja"}'::jsonb else '{}' end
  || t.nilai
from b join t using (kode) join jenis_dasar j on j.kode = t.jenis;

-- Field turunan diisi bila kosong: tanggal selesai dan kategori PPh 21 (PMK 168/2023, F5.6).
create function turunan_paket(p jsonb, p_jenis text, p_mulai date) returns jsonb language sql stable set search_path = inti, extensions, pg_temp as $$
  select p
    || case when p ->> 'tanggal_selesai' is null and p ->> 'durasi_bulan' is not null
         then jsonb_build_object('tanggal_selesai', to_char(p_mulai + make_interval(months => (p ->> 'durasi_bulan')::int) - interval '1 day', 'YYYY-MM-DD')) else '{}' end
    || case when p ->> 'kategori_pph21' is null then jsonb_build_object('kategori_pph21', case
         when p_jenis in ('MAGANG','INTERNSHIP','PKL') then 'PESERTA_KEGIATAN' when p_jenis = 'TENAGA_AHLI' then 'BUKAN_PEGAWAI'
         when p_jenis = 'ALIH_DAYA' then 'DITANGGUNG_VENDOR' when p_jenis = 'DIREKSI_KOMISARIS' and p ->> 'pola_bayar' is distinct from 'BULANAN' then 'KOMISARIS'
         when p ->> 'pola_bayar' = 'BULANAN' and coalesce(p ->> 'pola_kerja', 'PENUH_WAKTU') <> 'PARUH_WAKTU' then 'PEGAWAI_TETAP' else 'PEGAWAI_TIDAK_TETAP' end) else '{}' end
$$;
create function isi_template(p_versi uuid, p_mulai date) returns jsonb language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select turunan_paket(coalesce((select jsonb_object_agg(e.key, case when e.value #>> '{}' ~ '^@[A-Z0-9_]+\.[a-z_]+$'
      then coalesce((select (aturan_berlaku(split_part(substr(e.value #>> '{}', 2), '.', 1), p_mulai)).nilai -> split_part(e.value #>> '{}', '.', 2)), 'null')
      else e.value end) from jsonb_each(v.nilai) e), '{}'), t.jenis_dasar, p_mulai)
  from template_status_pekerja_versi v join template_status_pekerja t using (template_id)
  where v.template_versi_id = p_versi and (v.tenant_id is null or v.tenant_id = tenant_saya())
$$;

-- ---------- Hubungan kerja ----------
create table hubungan_kerja (
  tenant_id uuid not null, hubungan_kerja_id uuid not null default gen_random_uuid(), orang_id uuid not null, entitas_id uuid not null, mulai date not null,
  primary key (tenant_id, hubungan_kerja_id), unique (tenant_id, hubungan_kerja_id, orang_id, entitas_id),
  foreign key (tenant_id, orang_id) references orang, foreign key (tenant_id, entitas_id) references perusahaan
);
create trigger jaga before update or delete on hubungan_kerja for each row execute function tolak_ubah();
create trigger jaga_truncate before truncate on hubungan_kerja for each statement execute function tolak_ubah();
create table hubungan_kerja_versi (
  tenant_id uuid not null, versi_id uuid not null default gen_random_uuid(), hubungan_kerja_id uuid not null, orang_id uuid not null, entitas_id uuid not null,
  berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
  dicatat_pada timestamptz not null default clock_timestamp(), dicatat_sampai timestamptz not null default 'infinity', koreksi_id uuid, koreksi_tutup_id uuid,
  jenis_dasar text not null references jenis_dasar, label_id uuid, template_versi_id uuid references template_status_pekerja_versi,
  status text not null check (status in ('CALON','MASA_PERCOBAAN','AKTIF','CUTI_DI_LUAR_TANGGUNGAN','SKORSING','DIRUMAHKAN','PROSES_PHK','BERHENTI')),
  alasan_berhenti text check (alasan_berhenti in ('RESIGN','KONTRAK_BERAKHIR','PHK','PENSIUN','MENINGGAL','MANGKIR','SAKIT_BERKEPANJANGAN','LAINNYA')),
  paket jsonb not null, manual text[] not null default '{}',
  primary key (tenant_id, versi_id), check ((status = 'BERHENTI') = (alasan_berhenti is not null)),
  foreign key (tenant_id, hubungan_kerja_id, orang_id, entitas_id) references hubungan_kerja (tenant_id, hubungan_kerja_id, orang_id, entitas_id),
  foreign key (tenant_id, label_id) references label_jenis,
  exclude using gist (tenant_id with =, hubungan_kerja_id with =, berlaku with &&) where (dicatat_sampai = 'infinity'),
  -- satu hubungan aktif per orang per entitas
  exclude using gist (tenant_id with =, orang_id with =, entitas_id with =, berlaku with &&) where (dicatat_sampai = 'infinity' and status <> 'BERHENTI')
);
create index on hubungan_kerja_versi (tenant_id, orang_id) where dicatat_sampai = 'infinity';
create trigger jaga before insert or update or delete on hubungan_kerja_versi for each row execute function jaga_versi();
create trigger jaga_truncate before truncate on hubungan_kerja_versi for each statement execute function jaga_versi();
create function jaga_hubungan() returns trigger language plpgsql set search_path = inti, extensions, pg_temp as $$
begin
  perform periksa_paket(new.paket, false);
  if new.label_id is not null and not exists (select 1 from label_jenis l where (l.tenant_id, l.label_id, l.jenis_dasar) = (new.tenant_id, new.label_id, new.jenis_dasar)) then
    raise exception 'label tidak dipetakan ke jenis dasar ini' using errcode = '23514'; end if;
  if lower(new.berlaku) < (select mulai from hubungan_kerja h where (h.tenant_id, h.hubungan_kerja_id) = (new.tenant_id, new.hubungan_kerja_id)) then
    raise exception 'tanggal berlaku sebelum mulai bekerja' using errcode = '23514'; end if;
  if new.template_versi_id is not null and not exists (select 1 from template_status_pekerja_versi v join template_status_pekerja t using (template_id)
     where v.template_versi_id = new.template_versi_id and (v.tenant_id is null or v.tenant_id = new.tenant_id) and t.jenis_dasar = new.jenis_dasar) then
    raise exception 'template bukan untuk jenis ini' using errcode = '23514'; end if;
  return new;
end $$;
create trigger b_isi before insert on hubungan_kerja_versi for each row execute function jaga_hubungan();
do $$ declare s text; begin
  foreach s in array array['hubungan_kerja:jaga','hubungan_kerja:jaga_truncate','hubungan_kerja_versi:jaga','hubungan_kerja_versi:jaga_truncate','hubungan_kerja_versi:b_isi'] loop
    execute format('alter table %I enable always trigger %I', split_part(s, ':', 1), split_part(s, ':', 2)); end loop;
end $$;

create table usulan_hubungan (
  tenant_id uuid not null, usulan_id uuid not null default gen_random_uuid(), hubungan_kerja_id uuid not null, orang_id uuid not null, pengusul uuid not null,
  isi jsonb not null, bukti text not null check (char_length(btrim(bukti)) >= 5), dibuat_pada timestamptz not null default clock_timestamp(),
  diputus_oleh uuid, diputus_pada timestamptz, disetujui boolean,
  primary key (tenant_id, usulan_id), foreign key (tenant_id, hubungan_kerja_id) references hubungan_kerja, foreign key (tenant_id, pengusul) references orang,
  check (diputus_oleh <> pengusul), check ((diputus_pada is null) = (disetujui is null))
);
create unique index on usulan_hubungan (tenant_id, hubungan_kerja_id) where diputus_pada is null;

create function hari_entitas(p_t uuid, p_e uuid) returns date language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select timezone(tz, statement_timestamp())::date from perusahaan where (tenant_id, entitas_id) = (p_t, p_e)
$$;
create function status_boleh(p_lama text, p_baru text) returns boolean language sql immutable set search_path = inti, pg_temp as $$
  select case when p_lama is null then p_baru in ('CALON','MASA_PERCOBAAN','AKTIF')
    when p_lama = p_baru then p_lama <> 'BERHENTI'
    when p_lama = 'BERHENTI' then false when p_baru = 'CALON' then false
    when p_lama = 'CALON' then p_baru in ('MASA_PERCOBAAN','AKTIF','BERHENTI')
    when p_baru = 'MASA_PERCOBAAN' then false
    when p_lama = 'PROSES_PHK' then p_baru in ('AKTIF','BERHENTI') else true end
$$;

-- Pelanggaran aturan (F10.6). PKWT sebelum aturan berlaku masuk tinjauan hukum tanpa vonis otomatis.
create function cek_hubungan(p_t uuid, p_orang uuid, p_jenis text, p_status text, p_mulai date, p_d date, p jsonb, p_hari date)
returns table (kode text, versi int, mode text, pesan text, dasar text, kategori text[]) language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare j jenis_dasar; o orang_profil; selesai date := (p ->> 'tanggal_selesai')::date; k text[] := '{}'; a aturan; bpjs text[] := '{}'; n int := coalesce((p ->> 'perpanjangan_ke')::int, 0); c int;
begin
  select * into j from jenis_dasar x where x.kode = p_jenis;
  select * into o from orang_profil where (tenant_id, orang_id) = (p_t, p_orang);
  if j.pkwt then
    if coalesce((p ->> 'masa_percobaan_bulan')::int, 0) > 0 or p_status = 'MASA_PERCOBAAN' then k := k || 'PKWT_PERCOBAAN'::text; end if;
    if not coalesce((p ->> 'wajib_tertulis')::boolean, false) then k := k || 'PKWT_TANPA_TULISAN'::text; end if;
    if p ->> 'dasar_pekerjaan' is null then k := k || 'PKWT_DASAR_PEKERJAAN'::text; end if;
    a := aturan_berlaku('PKWT_DURASI', p_mulai);
    if a.kode is not null and (n > (a.nilai ->> 'perpanjang_maks')::int or selesai >=
       p_mulai + make_interval(months => (a.nilai ->> 'awal_bulan')::int + least(n, (a.nilai ->> 'perpanjang_maks')::int) * (a.nilai ->> 'perpanjang_bulan')::int)) then k := k || 'PKWT_DURASI'::text; end if;
  end if;
  if p_jenis = 'PKWTT' then
    a := aturan_berlaku('PKWTT_PERCOBAAN_DURASI', p_mulai);
    if (p ->> 'masa_percobaan_bulan')::int > (a.nilai ->> 'maks_bulan')::int then k := k || 'PKWTT_PERCOBAAN_DURASI'::text; end if;
    if coalesce(o.tka, false) then k := k || 'TKA_PKWTT'::text; end if;
  end if;
  if p_jenis = 'MAGANG' then
    a := aturan_berlaku('MAGANG_DURASI_6_BULAN', p_mulai);
    if selesai >= p_mulai + make_interval(months => (a.nilai ->> 'maks_bulan')::int) then k := k || 'MAGANG_DURASI_6_BULAN'::text; end if;
    if p ->> 'bpjs_jkk' is distinct from 'IKUT' or p ->> 'bpjs_jkm' is distinct from 'IKUT' then k := k || 'BPJS_MAGANG_JKK_JKM'::text; end if;
  end if;
  if j.kelompok = 'PEGAWAI' then
    c := ((aturan_berlaku('CUTI_TAHUNAN', p_d)).nilai ->> 'hari')::int;
    if coalesce((p ->> 'cuti_tahunan_hari')::int, 0) < c or not coalesce((p ->> 'hak_thr')::boolean, false)
       or (not coalesce((p ->> 'istirahat_panjang')::boolean, false) and p_d >= lower((select x.berlaku from aturan x where x.kode = 'CUTI_TAHUNAN' order by x.versi desc limit 1)))
       or (j.pkwt and p ->> 'hak_akhir' is distinct from 'KOMPENSASI_PKWT') or (p_jenis = 'PKWTT' and p ->> 'hak_akhir' is distinct from 'PESANGON') then
      k := k || 'HAK_DI_BAWAH_MINIMUM'::text; end if;
    bpjs := array[p ->> 'bpjs_kes', p ->> 'bpjs_jkk', p ->> 'bpjs_jkm', p ->> 'bpjs_jht', p ->> 'bpjs_jp', p ->> 'bpjs_jkp'];
    if 'TIDAK_IKUT' = any (bpjs) or array_position(bpjs, null) is not null then k := k || 'BPJS_TIDAK_IKUT'::text; end if;
    if 'DIKELOLA_LAIN' = any (bpjs) then k := k || 'BPJS_DIKELOLA_LAIN'::text; end if;
    if coalesce(o.tka, false) and 'IKUT' in (p ->> 'bpjs_jp', p ->> 'bpjs_jkp') then k := k || 'BPJS_WNA_JP_JKP'::text; end if;
  end if;
  if p_jenis = 'TENAGA_AHLI' and selesai >= p_mulai + make_interval(months => ((aturan_berlaku('TENAGA_AHLI_TERSELUBUNG', p_mulai)).nilai ->> 'bulan')::int) then k := k || 'TENAGA_AHLI_TERSELUBUNG'::text; end if;
  if o.tanggal_lahir + make_interval(years => ((aturan_berlaku('PEKERJA_ANAK', greatest(p_mulai, p_d))).nilai ->> 'usia')::int) > p_d then k := k || 'PEKERJA_ANAK'::text; end if;
  if p_d < p_hari - ((aturan_berlaku('BACKDATE_HARI', p_hari)).nilai ->> 'hari')::int then k := k || 'BACKDATE'::text; end if;
  return query select x.kode, x.versi, x.mode, x.pesan, x.dasar_hukum, x.kategori_alasan from aturan x where x.kode = any (k)
    and x.berlaku @> case when x.kode like 'PKWT\_%' or x.kode like 'MAGANG%' then p_mulai else p_d end order by x.kode;
end $$;

-- Menyisipkan versi mulai p_d sampai versi berikutnya; versi lama ditutup, bukan ditimpa.
create function tulis_versi_hubungan(h hubungan_kerja, p_d date, p_jenis text, p_label uuid, p_tv uuid, p_status text, p_alasan text, p_paket jsonb, p_manual text[]) returns uuid
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare v hubungan_kerja_versi; lanjut hubungan_kerja_versi; aksi uuid := gen_random_uuid(); r uuid; sampai date;
begin
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  select * into lanjut from hubungan_kerja_versi where (tenant_id, hubungan_kerja_id) = (h.tenant_id, h.hubungan_kerja_id) and dicatat_sampai = 'infinity' and lower(berlaku) > p_d order by lower(berlaku) limit 1;
  sampai := lower(lanjut.berlaku);
  select * into v from hubungan_kerja_versi where (tenant_id, hubungan_kerja_id) = (h.tenant_id, h.hubungan_kerja_id) and dicatat_sampai = 'infinity' and berlaku @> p_d;
  if not status_boleh(case when lower(v.berlaku) = p_d then (select status from hubungan_kerja_versi x where (x.tenant_id, x.hubungan_kerja_id) = (h.tenant_id, h.hubungan_kerja_id)
        and x.dicatat_sampai = 'infinity' and upper(x.berlaku) = p_d) else v.status end, p_status)
     or (lanjut.versi_id is not null and not status_boleh(p_status, lanjut.status)) then
    raise exception 'perubahan status tidak sesuai urutan' using errcode = '23514'; end if;
  if v.versi_id is not null then
    update hubungan_kerja_versi set dicatat_sampai = clock_timestamp(), koreksi_tutup_id = aksi where (tenant_id, versi_id) = (h.tenant_id, v.versi_id);
    if lower(v.berlaku) < p_d then
      insert into hubungan_kerja_versi (tenant_id, hubungan_kerja_id, orang_id, entitas_id, berlaku, koreksi_id, jenis_dasar, label_id, template_versi_id, status, alasan_berhenti, paket, manual)
      values (h.tenant_id, h.hubungan_kerja_id, h.orang_id, h.entitas_id, daterange(lower(v.berlaku), p_d), aksi, v.jenis_dasar, v.label_id, v.template_versi_id, v.status, v.alasan_berhenti, v.paket, v.manual);
    end if;
  end if;
  insert into hubungan_kerja_versi (tenant_id, hubungan_kerja_id, orang_id, entitas_id, berlaku, koreksi_id, jenis_dasar, label_id, template_versi_id, status, alasan_berhenti, paket, manual)
  values (h.tenant_id, h.hubungan_kerja_id, h.orang_id, h.entitas_id, daterange(p_d, sampai), aksi, p_jenis, p_label, p_tv, p_status, p_alasan, p_paket, p_manual) returning versi_id into r;
  return r;
end $$;

create function field_manual(p_paket jsonb, p_tv uuid, p_jenis text, p_mulai date) returns text[] language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  -- field turunan dibandingkan dengan hasil hitung dari isian lain, bukan dengan template
  select coalesce(array_agg(kode order by kode), '{}') from (
    select f.kode, coalesce(p_paket -> f.kode, 'null') a,
      coalesce((case when f.kode in ('tanggal_selesai','kategori_pph21') then turunan_paket(p_paket - f.kode, p_jenis, p_mulai) else isi_template(p_tv, p_mulai) end) -> f.kode, 'null') b
    from katalog_field_paket f where p_tv is not null
  ) x where a <> b
$$;

-- Satu pintu simpan. Tanpa alasan untuk pelanggaran: tidak menulis apa pun, mengembalikan daftar yang perlu dijawab.
create function simpan_hubungan_inti(p_t uuid, p_oleh uuid, p jsonb, p_kering boolean) returns jsonb
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare h hubungan_kerja; v hubungan_kerja_versi; d date := (p ->> 'berlaku')::date; jenis text := p ->> 'jenis_dasar'; tv uuid := (p ->> 'template_versi_id')::uuid;
  st text := p ->> 'status'; al text := nullif(p ->> 'alasan_berhenti', ''); paket jsonb; m text[]; langgar jsonb; kurang jsonb; versi uuid; baru boolean := p ->> 'hubungan_kerja_id' is null; hari date;
begin
  if d is null or jenis is null or st is null then raise exception 'isian belum lengkap' using errcode = '22023'; end if;
  if baru then
    h.tenant_id := p_t; h.orang_id := (p ->> 'orang_id')::uuid; h.entitas_id := (p ->> 'entitas_id')::uuid; h.mulai := d; h.hubungan_kerja_id := gen_random_uuid();
  else
    select * into h from hubungan_kerja where (tenant_id, hubungan_kerja_id) = (p_t, (p ->> 'hubungan_kerja_id')::uuid) for no key update;
    if not found then raise exception 'hubungan kerja tidak ditemukan' using errcode = '22023'; end if;
  end if;
  -- dua simpan bersamaan untuk orang yang sama diantrekan; tanpa ini EXCLUDE bisa saling mengunci mati
  perform 1 from orang where (tenant_id, orang_id) = (p_t, h.orang_id) for no key update;
  if not found or not exists (select 1 from perusahaan where (tenant_id, entitas_id) = (p_t, h.entitas_id)) then
    raise exception 'orang atau entitas tidak ditemukan' using errcode = '22023'; end if;
  if h.orang_id = p_oleh then raise exception 'tidak boleh mengubah data sendiri' using errcode = '42501'; end if;
  hari := hari_entitas(p_t, h.entitas_id);
  if not exists (select 1 from jenis_dasar where kode = jenis) then raise exception 'jenis tidak dikenal' using errcode = '22023'; end if;
  perform periksa_paket(coalesce(p -> 'paket', '{}'), false);
  paket := turunan_paket(jsonb_strip_nulls(coalesce(p -> 'paket', '{}')), jenis, h.mulai);
  if jenis = 'PKWT_WAKTU' and paket ->> 'tanggal_selesai' is null then raise exception 'tanggal selesai kontrak wajib diisi' using errcode = '23514'; end if;
  if (paket ->> 'tanggal_selesai')::date < h.mulai then raise exception 'tanggal selesai sebelum mulai bekerja' using errcode = '23514'; end if;
  if st = 'BERHENTI' then
    -- shortcut: PHK, mangkir, sakit berkepanjangan, dan lainnya menunggu alur dua orang H16/F14 (fase 1).
    if al is null or al not in ('RESIGN','KONTRAK_BERAKHIR','PENSIUN','MENINGGAL') then
      raise exception 'alasan ini menunggu alur persetujuan pemberhentian' using errcode = '23514'; end if;
    if exists (select 1 from masa_jabatan_versi mj join kursi_versi k on (k.tenant_id, k.kursi_id) = (mj.tenant_id, mj.kursi_id) and k.dicatat_sampai = 'infinity' and k.berlaku && mj.berlaku
        join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id) and u.dicatat_sampai = 'infinity' and u.berlaku && mj.berlaku
        where (mj.tenant_id, mj.orang_id) = (p_t, h.orang_id) and mj.dicatat_sampai = 'infinity' and u.entitas_id = h.entitas_id and (upper_inf(mj.berlaku) or upper(mj.berlaku) > d)) then
      raise exception 'Copot dulu dari jabatannya sebelum diberhentikan' using errcode = '23514'; end if;
  elsif al is not null then raise exception 'alasan berhenti hanya untuk status berhenti' using errcode = '22023'; end if;
  m := field_manual(paket, tv, jenis, h.mulai);
  select coalesce(jsonb_agg(to_jsonb(c)), '[]') into langgar from cek_hubungan(p_t, h.orang_id, jenis, st, h.mulai, d, paket, hari) c;
  select coalesce(jsonb_agg(e -> 'kode'), '[]') into kurang from jsonb_array_elements(langgar) e
    where e ->> 'mode' = 'PERINGATAN' and (char_length(btrim(coalesce(p -> 'alasan' -> (e ->> 'kode') ->> 'teks', ''))) < 20
      or not coalesce(e -> 'kategori' ? (p -> 'alasan' -> (e ->> 'kode') ->> 'kategori'), false));
  if p_kering or kurang <> '[]' then
    return jsonb_build_object('ok', kurang = '[]', 'tersimpan', false, 'pelanggaran', langgar, 'butuh_alasan', kurang, 'paket', paket, 'manual', to_jsonb(m)); end if;
  if baru then insert into hubungan_kerja values (h.*); end if;
  versi := tulis_versi_hubungan(h, d, jenis, (p ->> 'label_id')::uuid, tv, st, al, paket, m);
  insert into pengecualian_kepatuhan (tenant_id, kode_aturan, versi_aturan, orang_id, hubungan_versi_id, kategori, alasan, oleh)
  select p_t, e ->> 'kode', (e ->> 'versi')::int, h.orang_id, versi, p -> 'alasan' -> (e ->> 'kode') ->> 'kategori', btrim(p -> 'alasan' -> (e ->> 'kode') ->> 'teks'), p_oleh from jsonb_array_elements(langgar) e where e ->> 'mode' = 'PERINGATAN';
  return jsonb_build_object('ok', true, 'tersimpan', true, 'hubungan_kerja_id', h.hubungan_kerja_id, 'versi_id', versi, 'pelanggaran', langgar, 'manual', to_jsonb(m));
end $$;

-- Ganti jenis dasar = atribut penentu aturan: maju saja, berbukti, disetujui orang kedua (F10.10).
create function simpan_hubungan(p_kunci text, p jsonb, p_kering boolean default false) returns jsonb
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}'); s text := md5(orang_saya()::text || p::text); lama idempotensi; r jsonb; v hubungan_kerja_versi; hk uuid := (p ->> 'hubungan_kerja_id')::uuid; u uuid;
begin
  if not p_kering then
    insert into idempotensi (tenant_id, kunci, sidik) values (t, p_kunci, s) on conflict do nothing;
    if not found then
      select * into lama from idempotensi where (tenant_id, kunci) = (t, p_kunci);
      if lama.sidik <> s then raise exception 'kunci dipakai untuk aksi lain' using errcode = '23505'; end if;
      return lama.hasil;
    end if;
  end if;
  if hk is not null then
    select * into v from hubungan_kerja_versi where (tenant_id, hubungan_kerja_id) = (t, hk) and dicatat_sampai = 'infinity' and berlaku @> (p ->> 'berlaku')::date;
    if v.versi_id is not null and v.jenis_dasar <> p ->> 'jenis_dasar' then
      r := simpan_hubungan_inti(t, orang_saya(), p, true);
      if (p ->> 'berlaku')::date < hari_entitas(t, v.entitas_id) then raise exception 'ganti jenis hanya boleh berlaku maju' using errcode = '23514'; end if;
      if not p_kering and (r ->> 'ok')::boolean then
        if char_length(btrim(coalesce(p ->> 'bukti', ''))) < 5 then raise exception 'ganti jenis wajib menyebut bukti (nomor dokumen)' using errcode = '23514'; end if;
        -- usulan lewat 14 hari dianggap gugur supaya tidak menahan usulan baru
        update usulan_hubungan set diputus_pada = clock_timestamp(), disetujui = false where (tenant_id, hubungan_kerja_id) = (t, hk) and diputus_pada is null and dibuat_pada < clock_timestamp() - interval '14 days';
        insert into usulan_hubungan (tenant_id, hubungan_kerja_id, orang_id, pengusul, isi, bukti) values (t, hk, v.orang_id, orang_saya(), p, p ->> 'bukti') returning usulan_id into u;
        r := r || jsonb_build_object('usulan_id', u);
      end if;
      r := r || '{"perlu_persetujuan": true}';
    end if;
  end if;
  r := coalesce(r, simpan_hubungan_inti(t, orang_saya(), p, p_kering));
  if not p_kering then
    if (r ->> 'tersimpan')::boolean or r ? 'usulan_id' then update idempotensi set hasil = r where (tenant_id, kunci) = (t, p_kunci);
    else delete from idempotensi where (tenant_id, kunci) = (t, p_kunci); end if;
  end if;
  return r;
end $$;
create function putus_usulan_hubungan(p_u uuid, p_setuju boolean) returns jsonb language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); x usulan_hubungan; h hubungan_kerja; r jsonb := '{}';
begin
  select * into x from usulan_hubungan where (tenant_id, usulan_id) = (t, p_u) and diputus_pada is null for update;
  if not found or x.dibuat_pada < clock_timestamp() - interval '14 days' then raise exception 'usulan tidak berlaku' using errcode = '22023'; end if;
  select * into h from hubungan_kerja where (tenant_id, hubungan_kerja_id) = (t, x.hubungan_kerja_id);
  if orang_saya() in (x.pengusul, x.orang_id) or aal_saya() <> 'aal2' or not exists (select 1 from fitur_khusus_saya('WEB') f
     where f.kode_fitur = 'KEPATUHAN.SETUJUI_ATRIBUT' and (f.cakupan_jenis = 'TENANT' or f.cakupan_id = h.entitas_id)) then
    raise exception 'bukan penyetuju atau berkonflik' using errcode = '42501'; end if;
  if not exists (select 1 from masa_jabatan_versi m join penugasan_peran p using (tenant_id, kursi_id) where (m.tenant_id, m.orang_id) = (t, x.pengusul)
     and m.dicatat_sampai = 'infinity' and m.berlaku @> hari_entitas(t, h.entitas_id) and p.peran in ('ADMIN_HRD','STAF_HRD')) then
    raise exception 'pengusul tidak lagi berwenang' using errcode = '42501'; end if;
  if p_setuju then
    if (x.isi ->> 'berlaku')::date < hari_entitas(t, h.entitas_id) then raise exception 'tanggal berlaku sudah lewat; ajukan ulang' using errcode = '23514'; end if;
    r := simpan_hubungan_inti(t, x.pengusul, x.isi, false);
    if not (r ->> 'tersimpan')::boolean then raise exception 'muncul peringatan baru; ajukan ulang' using errcode = '23514'; end if;
  end if;
  update usulan_hubungan set diputus_oleh = orang_saya(), diputus_pada = clock_timestamp(), disetujui = p_setuju where (tenant_id, usulan_id) = (t, p_u);
  return r;
end $$;

-- Terapkan ulang template: field manual dan periode kontrak dilewati; hasilnya versi baru bertanggal (F5.9).
create function terapkan_ulang_template(p_tv uuid, p_hk uuid[], p_berlaku date, p_timpa_manual boolean, p_kering boolean) returns jsonb
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); id uuid; v hubungan_kerja_versi; h hubungan_kerja; isi jsonb; baru jsonb; hasil jsonb := '[]'; r jsonb; beda jsonb;
begin
  if cardinality(p_hk) > 500 then raise exception 'maksimal 500 karyawan sekali jalan' using errcode = '22023'; end if;
  foreach id in array (select array_agg(distinct x order by x) from unnest(p_hk) x) loop
    select * into h from hubungan_kerja where (tenant_id, hubungan_kerja_id) = (t, id) for no key update;
    select * into v from hubungan_kerja_versi where (tenant_id, hubungan_kerja_id) = (t, id) and dicatat_sampai = 'infinity' and berlaku @> p_berlaku and status <> 'BERHENTI';
    isi := isi_template(p_tv, h.mulai);
    if v.versi_id is null or isi is null then raise exception 'hubungan kerja atau template tidak berlaku pada tanggal itu' using errcode = '22023'; end if;
    select coalesce(jsonb_object_agg(f.kode, case when f.periode or (f.kode = any (v.manual) and not p_timpa_manual) then v.paket -> f.kode else isi -> f.kode end), '{}'),
           coalesce(jsonb_agg(jsonb_build_object('field', f.kode, 'label', f.label, 'lama', v.paket -> f.kode, 'baru', isi -> f.kode,
             'dilewati', case when f.periode then 'PERIODE' when f.kode = any (v.manual) and not p_timpa_manual then 'MANUAL' end) order by f.urutan)
             filter (where coalesce(v.paket -> f.kode, 'null') <> coalesce(isi -> f.kode, 'null')), '[]')
      into baru, beda from katalog_field_paket f;
    r := simpan_hubungan_inti(t, orang_saya(), jsonb_build_object('hubungan_kerja_id', id, 'berlaku', p_berlaku, 'jenis_dasar', v.jenis_dasar, 'label_id', v.label_id,
      'template_versi_id', p_tv, 'status', v.status, 'paket', baru), p_kering);
    hasil := hasil || jsonb_build_array(r || jsonb_build_object('hubungan_kerja_id', id, 'orang_id', v.orang_id, 'selisih', beda));
  end loop;
  return hasil;
end $$;

create function simpan_template(p_template uuid, p_kode text, p_nama text, p_jenis text, p_nilai jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); id uuid := p_template; r uuid;
begin
  if id is null then insert into template_status_pekerja (tenant_id, kode, nama, jenis_dasar) values (t, p_kode, p_nama, p_jenis) returning template_id into id;
  else
    perform 1 from template_status_pekerja where (tenant_id, template_id) = (t, id) for no key update;
    if not found then raise exception 'template bawaan tidak bisa diubah; buat template sendiri' using errcode = '42501'; end if;
  end if;
  insert into template_status_pekerja_versi (template_id, tenant_id, nomor, nilai)
  select id, t, coalesce(max(nomor), 0) + 1, p_nilai from template_status_pekerja_versi where template_id = id returning template_versi_id into r;
  return r;
end $$;
create function buat_label(p_nama text, p_jenis text) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); r uuid;
begin insert into label_jenis (tenant_id, nama, jenis_dasar) values (t, p_nama, p_jenis) returning label_id into r; return r; end $$;
create function simpan_profil(p_orang uuid, p jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin
  if p_orang = orang_saya() then raise exception 'tidak boleh mengubah data sendiri' using errcode = '42501'; end if;
  if (p ->> 'tanggal_lahir')::date >= (now() at time zone 'Asia/Jakarta')::date then raise exception 'tanggal lahir tidak sah' using errcode = '23514'; end if;
  insert into orang_profil (tenant_id, orang_id, jenis_kelamin, tanggal_lahir, tka, email_pribadi, telepon_pribadi, alamat)
  values (t, p_orang, nullif(p ->> 'jenis_kelamin', ''), nullif(p ->> 'tanggal_lahir', '')::date, coalesce((p ->> 'tka')::boolean, false), nullif(p ->> 'email_pribadi', ''), nullif(p ->> 'telepon_pribadi', ''), nullif(p ->> 'alamat', ''))
  on conflict (tenant_id, orang_id) do update set jenis_kelamin = excluded.jenis_kelamin, tanggal_lahir = excluded.tanggal_lahir, tka = excluded.tka,
    email_pribadi = excluded.email_pribadi, telepon_pribadi = excluded.telepon_pribadi, alamat = excluded.alamat;
  update orang set nama = coalesce(nullif(btrim(p ->> 'nama'), ''), nama), email_kerja = nullif(p ->> 'email_kerja', ''), telepon_kerja = nullif(p ->> 'telepon_kerja', '')
   where (tenant_id, orang_id) = (t, p_orang);
end $$;
-- Tingkat DASAR untuk atasan: jenis dan status saja, tanpa paket dan alasan berhenti.
create function status_kepegawaian_saya(p_orang uuid[]) returns table (orang_id uuid, entitas_id uuid, jenis_dasar text, label text, status text)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select v.orang_id, v.entitas_id, v.jenis_dasar, l.nama, v.status from hubungan_kerja_versi v
  join hari_ini_entitas_saya() h on h.entitas_id = v.entitas_id and v.berlaku @> h.hari
  left join label_jenis l on (l.tenant_id, l.label_id) = (v.tenant_id, v.label_id)
  where v.tenant_id = (select tenant_saya()) and v.dicatat_sampai = 'infinity' and v.orang_id = any (p_orang)
    and ((select lihat_semua_orang()) or v.orang_id = (select orang_saya()) or v.orang_id in (select orang_jangkauan_saya()))
$$;

-- ---------- RLS, hak, audit ----------
create or replace function audit.samarkan(p_tabel text, b jsonb) returns jsonb language sql immutable set search_path = pg_catalog, pg_temp as $$
  select case when b is null then null
    when p_tabel = 'orang' then b - array['nama','nik_karyawan','email_kerja','telepon_kerja']
    when p_tabel = 'orang_profil' then b - array['jenis_kelamin','tanggal_lahir','tka','email_pribadi','telepon_pribadi','alamat']
    when p_tabel = 'orang_sensitif' then b - array['isi','akhir2','indeks']
    when p_tabel = 'hubungan_kerja_versi' then b - array['alasan_berhenti']
    when p_tabel = 'usulan_hubungan' then b - array['isi','bukti']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end
$$;
do $$ declare t text; begin
  foreach t in array array['aturan','pengecualian_kepatuhan','orang_profil','jenis_dasar','label_jenis','katalog_field_paket','template_status_pekerja','template_status_pekerja_versi',
    'hubungan_kerja','hubungan_kerja_versi','usulan_hubungan'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
  foreach t in array array['aturan','jenis_dasar','katalog_field_paket'] loop execute format('create policy baca on inti.%I for select to authenticated using (true)', t); end loop;
  foreach t in array array['template_status_pekerja','template_status_pekerja_versi'] loop
    execute format('create policy baca on inti.%I for select to authenticated using (tenant_id is null or tenant_id = (select inti.tenant_saya()))', t); end loop;
  foreach t in array array['orang_profil','hubungan_kerja','hubungan_kerja_versi'] loop
    execute format('create policy baca on inti.%I for select to authenticated using (tenant_id = (select inti.tenant_saya()) and ((select inti.lihat_semua_orang()) or orang_id = (select inti.orang_saya())))', t); end loop;
end $$;
create policy baca on label_jenis for select to authenticated using (tenant_id = (select tenant_saya()));
create policy baca on pengecualian_kepatuhan for select to authenticated using (tenant_id = (select tenant_saya()) and ((select lihat_semua_orang()) or exists (select 1 from peran_saya() p where p = 'AUDITOR')));
create policy baca on usulan_hubungan for select to authenticated using (tenant_id = (select tenant_saya()) and ((select lihat_semua_orang()) or exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'KEPATUHAN.SETUJUI_ATRIBUT')));
revoke execute on all functions in schema inti from public;
grant execute on function isi_template(uuid,date), simpan_hubungan(text,jsonb,boolean), putus_usulan_hubungan(uuid,boolean), terapkan_ulang_template(uuid,uuid[],date,boolean,boolean),
  simpan_template(uuid,text,text,text,jsonb), buat_label(text,text), simpan_profil(uuid,jsonb), status_kepegawaian_saya(uuid[]) to authenticated;

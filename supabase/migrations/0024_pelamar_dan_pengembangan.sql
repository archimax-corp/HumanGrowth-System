-- Data pelamar per orang dan program People Development (permintaan pemilik 14 Desember 2026; menggantikan aturan 0017 bahwa pelamar hanya berupa angka).
-- Nama, nomor HP, dan tautan CV hanya terbaca pemegang MPP.KELOLA atas unit itu. Pemegang MPP.LIHAT tetap hanya melihat angka.
set search_path = inti, extensions, pg_temp;

create table mpp_orang (
  tenant_id uuid not null, pelamar_id uuid not null default gen_random_uuid(), permintaan_id uuid not null,
  bulan date not null check (extract(day from bulan) = 1), nama text not null check (char_length(btrim(nama)) between 1 and 200), hp text check (char_length(hp) <= 60),
  posisi text check (char_length(posisi) <= 200), sumber text check (char_length(sumber) <= 100),
  undangan text not null default 'BELUM' check (undangan in ('BELUM','PERLU','DIUNDANG','TIDAK')),
  administrasi text not null default 'PROSES' check (administrasi in ('PROSES','LOLOS','TIDAK_LOLOS','LUAR_KOTA')),
  wawancara1 text not null default 'BELUM' check (wawancara1 in ('BELUM','PROSES','LOLOS','TIDAK_LOLOS','REVIEW','TIDAK_HADIR','JADWAL_ULANG','MUNDUR')),
  wawancara2 text not null default 'BELUM' check (wawancara2 in ('BELUM','PROSES','LOLOS','TIDAK_LOLOS','REVIEW','TIDAK_HADIR','JADWAL_ULANG','MUNDUR')),
  hasil text not null default 'PROSES' check (hasil in ('PROSES','DITERIMA','PELATIHAN','MUNDUR','TIDAK_LOLOS')),
  bulan_gabung date check (extract(day from bulan_gabung) = 1), cv text check (char_length(cv) <= 2000), catatan text check (char_length(catatan) <= 2000),
  diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, pelamar_id), foreign key (tenant_id, permintaan_id) references mpp_permintaan on delete cascade
);
create index on mpp_orang (tenant_id, permintaan_id);

create table mpp_program (
  tenant_id uuid not null references tenant, program_id uuid not null default gen_random_uuid(),
  nama text not null check (char_length(btrim(nama)) between 1 and 200), kategori text check (char_length(kategori) <= 100),
  jenis text not null check (jenis in ('RENCANA','TAMBAHAN')), unit_id uuid, -- kosong = semua unit
  sasaran text check (char_length(sasaran) <= 200), penyelenggara text check (char_length(penyelenggara) <= 100),
  persetujuan text not null check (persetujuan in ('DISETUJUI','MENUNGGU','DITOLAK')),
  pelaksanaan text not null check (pelaksanaan in ('TERJADWAL','PROSES','TERLAKSANA','TERLAKSANA_MUNDUR','DITUNDA','DIBATALKAN','TIDAK_TERLAKSANA')),
  tanggal_rencana date not null, tanggal_realisasi date,
  target_peserta int not null default 0 check (target_peserta between 0 and 100000), hadir int check (hadir between 0 and 100000),
  bukti text check (char_length(bukti) <= 2000), catatan text check (char_length(catatan) <= 2000), diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, program_id), foreign key (tenant_id, unit_id) references unit_organisasi
);
create index on mpp_program (tenant_id, tanggal_rencana);
create index on mpp_program (tenant_id, unit_id);

-- Satu sumber angka: jumlah per tahap dihitung ulang dari data orangnya. Aturannya sama dengan tahapPelamar() di src/lib/mpp.ts; tahap sesudah berhenti tidak dihitung.
create function mpp_hitung(t uuid, p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  delete from mpp_pelamar where (tenant_id, permintaan_id) = (t, p_id);
  insert into mpp_pelamar
  with a as (select o.*, undangan <> 'TIDAK' s0 from mpp_orang o where (tenant_id, permintaan_id) = (t, p_id)),
    b as (select a.*, s0 and administrasi <> 'TIDAK_LOLOS' s1 from a),
    c as (select b.*, s1 and wawancara1 not in ('TIDAK_LOLOS','TIDAK_HADIR','MUNDUR') s2 from b),
    d as (select c.*, s2 and wawancara2 not in ('TIDAK_LOLOS','TIDAK_HADIR','MUNDUR') s3 from c),
    e as (select d.*, s3 and hasil in ('DITERIMA','PELATIHAN') terima from d)
  select t, p_id, x.bulan, sum(x.masuk), sum(x.dipanggil), sum(x.adm), sum(x.w1), sum(x.w2), sum(x.terima), sum(x.gabung) from (
    select bulan, 1 masuk, (undangan = 'DIUNDANG')::int dipanggil, (s0 and administrasi = 'LOLOS')::int adm, (s1 and wawancara1 = 'LOLOS')::int w1, (s2 and wawancara2 = 'LOLOS')::int w2, terima::int terima, 0 gabung from e
    union all select bulan_gabung, 0, 0, 0, 0, 0, 0, 1 from e where terima and bulan_gabung is not null) x group by x.bulan;
end $$;

create function mpp_orang_simpan(p_id uuid, p_versi timestamptz, p jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false); r mpp_orang; tujuan uuid := (p ->> 'permintaan')::uuid;
begin
  if p_id is not null then
    select * into r from mpp_orang where (tenant_id, pelamar_id) = (t, p_id) for update;
    if not found then raise exception 'pelamar tidak ditemukan' using errcode = '23514'; end if;
    perform mpp_tiket(t, r.permintaan_id);
    if r.diubah_pada is distinct from p_versi then raise exception 'data sudah diubah orang lain, muat ulang halaman lalu ulangi' using errcode = '23514'; end if;
  end if;
  perform mpp_tiket(t, tujuan);
  if not exists (select 1 from mpp_orang where (tenant_id, permintaan_id) = (t, tujuan)) and exists (select 1 from mpp_pelamar where (tenant_id, permintaan_id) = (t, tujuan)) then
    raise exception 'permintaan ini sudah berisi jumlah pelamar tanpa nama. Impor ulang berkas Excel-nya, atau nolkan dulu catatan per bulannya' using errcode = '23514'; end if;
  if p_id is null then
    insert into mpp_orang (tenant_id, permintaan_id, bulan, nama) values (t, tujuan, (p ->> 'bulan')::date, p ->> 'nama') returning pelamar_id into p_id;
  end if;
  update mpp_orang set permintaan_id = tujuan, bulan = (p ->> 'bulan')::date, nama = btrim(p ->> 'nama'), hp = nullif(btrim(p ->> 'hp'), ''), posisi = nullif(btrim(p ->> 'posisi'), ''), sumber = nullif(btrim(p ->> 'sumber'), ''),
    undangan = p ->> 'undangan', administrasi = p ->> 'administrasi', wawancara1 = p ->> 'wawancara1', wawancara2 = p ->> 'wawancara2', hasil = p ->> 'hasil', bulan_gabung = (p ->> 'bulan_gabung')::date,
    cv = nullif(btrim(p ->> 'cv'), ''), catatan = nullif(btrim(p ->> 'catatan'), ''), diubah_pada = clock_timestamp() where (tenant_id, pelamar_id) = (t, p_id);
  perform mpp_hitung(t, tujuan);
  if r.permintaan_id <> tujuan then perform mpp_hitung(t, r.permintaan_id); end if;
  return p_id;
end $$;
create function mpp_orang_hapus(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false); i uuid;
begin
  select permintaan_id into i from mpp_orang where (tenant_id, pelamar_id) = (t, p_id) for update;
  if not found then raise exception 'pelamar tidak ditemukan' using errcode = '23514'; end if;
  perform mpp_tiket(t, i);
  delete from mpp_orang where (tenant_id, pelamar_id) = (t, p_id);
  perform mpp_hitung(t, i);
end $$;

-- Sama dengan 0017, ditambah penolakan bila angkanya sudah dihitung dari data orang.
create or replace function mpp_catat(p_id uuid, p_bulan date, p jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false);
begin
  perform mpp_tiket(t, p_id);
  if exists (select 1 from mpp_orang where (tenant_id, permintaan_id) = (t, p_id)) then raise exception 'jumlah pelamar permintaan ini dihitung dari Data Pelamar, ubah di sana' using errcode = '23514'; end if;
  delete from mpp_pelamar where (tenant_id, permintaan_id, bulan) = (t, p_id, p_bulan);
  if (p ->> 'masuk')::int <> 0 or (p ->> 'bergabung')::int <> 0 then
    insert into mpp_pelamar values (t, p_id, p_bulan, (p ->> 'masuk')::int, (p ->> 'dipanggil')::int, (p ->> 'lolos_admin')::int, (p ->> 'lolos_int1')::int, (p ->> 'lolos_int2')::int, (p ->> 'diterima')::int, (p ->> 'bergabung')::int);
  end if;
  if (select sum(bergabung) > sum(diterima) from mpp_pelamar where (tenant_id, permintaan_id) = (t, p_id)) then raise exception 'yang bergabung lebih banyak daripada yang diterima' using errcode = '23514'; end if;
end $$;
-- Sama dengan 0017, ditambah kunci "orang" per permintaan. Bila ada, angkanya dihitung dari situ; bila tidak, angka dari "pelamar" dipakai seperti semula.
create or replace function mpp_impor(p_tahun int, p jsonb) returns int language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); r jsonb; i uuid; n int := 0;
begin
  if p_tahun not between 2000 and 2100 or jsonb_array_length(p -> 'permintaan') not between 1 and 5000 then raise exception 'berkas tidak berisi permintaan yang sah' using errcode = '23514'; end if;
  perform pg_advisory_xact_lock(hashtextextended(t::text || ':mpp', 0));
  delete from mpp_permintaan where tenant_id = t and asal = 'IMPOR' and extract(year from bulan) = p_tahun;
  for r in select * from jsonb_array_elements(p -> 'permintaan') loop
    if extract(year from (r ->> 'bulan')::date) <> p_tahun then raise exception 'bulan permintaan di luar tahun yang dipilih' using errcode = '23514'; end if;
    if not exists (select 1 from unit_organisasi u where (u.tenant_id, u.unit_id) = (t, (r ->> 'unit')::uuid)) then raise exception 'unit tujuan tidak ditemukan' using errcode = '23514'; end if;
    insert into mpp_permintaan (tenant_id, tiket, asal, bulan, bulan_target, bulan_selesai, unit_id, kelompok, jabatan, tingkat, lokasi, alasan, sumber, jumlah, status, target, realisasi_manual, catatan)
    values (t, r ->> 'tiket', 'IMPOR', (r ->> 'bulan')::date, (r ->> 'bulan_target')::date, (r ->> 'bulan_selesai')::date, (r ->> 'unit')::uuid, r ->> 'kelompok', r ->> 'jabatan', r ->> 'tingkat', r ->> 'lokasi', r ->> 'alasan', r ->> 'sumber',
      (r ->> 'jumlah')::int, r ->> 'status', (r ->> 'target')::int, (r ->> 'realisasi_manual')::int, r ->> 'catatan') on conflict do nothing returning permintaan_id into i;
    if not found then raise exception 'tiket % sudah dipakai permintaan lain', left(r ->> 'tiket', 40) using errcode = '23514'; end if;
    if jsonb_array_length(coalesce(r -> 'orang', '[]')) > 0 then
      insert into mpp_orang (tenant_id, permintaan_id, bulan, nama, hp, posisi, sumber, undangan, administrasi, wawancara1, wawancara2, hasil, bulan_gabung, cv, catatan)
      select t, i, (x ->> 'bulan')::date, x ->> 'nama', x ->> 'hp', x ->> 'posisi', x ->> 'sumber', x ->> 'undangan', x ->> 'administrasi', x ->> 'wawancara1', x ->> 'wawancara2', x ->> 'hasil', (x ->> 'bulan_gabung')::date, x ->> 'cv', x ->> 'catatan'
        from jsonb_array_elements(r -> 'orang') x;
      perform mpp_hitung(t, i);
    else
      insert into mpp_pelamar select t, i, (x ->> 'bulan')::date, (x ->> 'masuk')::int, (x ->> 'dipanggil')::int, (x ->> 'lolos_admin')::int, (x ->> 'lolos_int1')::int, (x ->> 'lolos_int2')::int, (x ->> 'diterima')::int, (x ->> 'bergabung')::int
        from jsonb_array_elements(r -> 'pelamar') x;
    end if;
    n := n + 1;
  end loop;
  if p ->> 'target_kpi' is not null then perform mpp_atur_target((p ->> 'target_kpi')::numeric); end if;
  return n;
end $$;

-- Program untuk semua unit hanya boleh diurus pemegang hak seluruh perusahaan.
create function mpp_program_boleh(p_unit uuid) returns void language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin
  perform mpp_wajib(p_unit is null);
  if p_unit is not null and p_unit not in (select mpp_unit_saya('MPP.KELOLA')) then raise exception 'unit tidak ditemukan' using errcode = '23514'; end if;
end $$;
create function mpp_program_simpan(p_id uuid, p_versi timestamptz, p jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false); r mpp_program; u uuid := (p ->> 'unit')::uuid;
begin
  if p_id is not null then
    select * into r from mpp_program where (tenant_id, program_id) = (t, p_id) for update;
    if not found then raise exception 'program tidak ditemukan' using errcode = '23514'; end if;
    perform mpp_program_boleh(r.unit_id);
    if r.diubah_pada is distinct from p_versi then raise exception 'data sudah diubah orang lain, muat ulang halaman lalu ulangi' using errcode = '23514'; end if;
  end if;
  perform mpp_program_boleh(u);
  if p_id is null then
    insert into mpp_program (tenant_id, nama, jenis, persetujuan, pelaksanaan, tanggal_rencana) values (t, p ->> 'nama', p ->> 'jenis', p ->> 'persetujuan', p ->> 'pelaksanaan', (p ->> 'tanggal_rencana')::date) returning program_id into p_id;
  end if;
  update mpp_program set nama = btrim(p ->> 'nama'), kategori = nullif(btrim(p ->> 'kategori'), ''), jenis = p ->> 'jenis', unit_id = u, sasaran = nullif(btrim(p ->> 'sasaran'), ''), penyelenggara = nullif(btrim(p ->> 'penyelenggara'), ''),
    persetujuan = p ->> 'persetujuan', pelaksanaan = p ->> 'pelaksanaan', tanggal_rencana = (p ->> 'tanggal_rencana')::date, tanggal_realisasi = (p ->> 'tanggal_realisasi')::date, target_peserta = (p ->> 'target_peserta')::int, hadir = (p ->> 'hadir')::int,
    bukti = nullif(btrim(p ->> 'bukti'), ''), catatan = nullif(btrim(p ->> 'catatan'), ''), diubah_pada = clock_timestamp() where (tenant_id, program_id) = (t, p_id);
  return p_id;
end $$;
create function mpp_program_hapus(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false); r mpp_program;
begin
  select * into r from mpp_program where (tenant_id, program_id) = (t, p_id) for update;
  if not found then raise exception 'program tidak ditemukan' using errcode = '23514'; end if;
  perform mpp_program_boleh(r.unit_id);
  delete from mpp_program where (tenant_id, program_id) = (t, p_id);
end $$;

-- Sama dengan 0019, ditambah dua tabel baru. Pelamar memakai daftar putih: kolom baru tidak bocor ke audit karena lupa didaftarkan.
create or replace function audit.samarkan(p_tabel text, b jsonb) returns jsonb language plpgsql immutable set search_path = pg_catalog, pg_temp as $$
begin
  return case when b is null then null
    when p_tabel = 'orang' then b - array['nama','nik_karyawan','email_kerja','telepon_kerja']
    when p_tabel = 'akun' then b - array['email']
    when p_tabel = 'orang_profil' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id')
    when p_tabel = 'orang_foto' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id', 'tipe', b -> 'tipe')
    when p_tabel = 'orang_sensitif' then b - array['isi','akhir2','indeks']
    when p_tabel = 'hubungan_kerja_versi' then b - array['alasan_berhenti']
    when p_tabel = 'usulan_hubungan' then b - array['isi','bukti']
    when p_tabel = 'mpp_permintaan' then b - array['catatan']
    when p_tabel = 'mpp_orang' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'pelamar_id', b -> 'pelamar_id', 'permintaan_id', b -> 'permintaan_id', 'undangan', b -> 'undangan', 'administrasi', b -> 'administrasi',
      'wawancara1', b -> 'wawancara1', 'wawancara2', b -> 'wawancara2', 'hasil', b -> 'hasil')
    when p_tabel = 'mpp_program' then b - array['catatan','bukti']
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;
do $$ declare t text; begin
  foreach t in array array['mpp_orang','mpp_program'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
end $$;
create policy baca on mpp_orang for select to authenticated using (tenant_id = (select tenant_saya()) and permintaan_id in (select p.permintaan_id from mpp_permintaan p where p.unit_id in (select mpp_unit_saya('MPP.KELOLA'))));
create policy baca on mpp_program for select to authenticated using (tenant_id = (select tenant_saya()) and (unit_id in (select mpp_unit_saya('MPP.LIHAT')) or unit_id in (select mpp_unit_saya('MPP.KELOLA'))
  or (unit_id is null and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur in ('MPP.LIHAT','MPP.KELOLA')))));
revoke execute on all functions in schema inti from public;
grant execute on function mpp_orang_simpan(uuid,timestamptz,jsonb), mpp_orang_hapus(uuid), mpp_program_simpan(uuid,timestamptz,jsonb), mpp_program_hapus(uuid) to authenticated;

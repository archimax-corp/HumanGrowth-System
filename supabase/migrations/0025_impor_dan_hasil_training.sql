-- Impor rencana training (Training Plan Achievement) dan hasilnya (Training Effectiveness), permintaan pemilik 14 Desember 2026.
-- Rencana dan hasil disambung lewat kode batch, bukan kunci asing: kedua berkas boleh diimpor dalam urutan apa pun dan diimpor ulang sendiri-sendiri.
set search_path = inti, extensions, pg_temp;

alter table mpp_program add column asal text not null default 'APLIKASI' check (asal in ('IMPOR','APLIKASI')), add column kode_batch text check (char_length(kode_batch) between 1 and 40);

-- Rumus berkas Training Effectiveness. Sama dengan skor(), jenjang(), dan lulus() di src/lib/mpp.ts.
create function mpp_skor(n numeric[]) returns numeric language sql immutable set search_path = pg_catalog, pg_temp as $$ select round(n[1] * 0.2 + n[2] * 0.2 + n[3] * 0.2 + n[4] * 0.25 + n[5] * 0.15, 1) $$;
create function mpp_lulus(pre numeric[], post numeric[]) returns boolean language sql immutable set search_path = pg_catalog, pg_temp as $$
  select s.b >= 75 and width_bucket(s.b, array[70,80,90]::numeric[]) > width_bucket(s.a, array[70,80,90]::numeric[]) from (select inti.mpp_skor(pre) a, inti.mpp_skor(post) b) s $$;
create function mpp_nilai(j jsonb) returns numeric[] language sql immutable set search_path = pg_catalog, pg_temp as $$
  select case when jsonb_typeof(j) = 'array' then array(select x::numeric from jsonb_array_elements_text(j) with ordinality e(x, i) order by i) end $$;

create table mpp_batch (
  tenant_id uuid not null references tenant, batch_id uuid not null default gen_random_uuid(), asal text not null default 'APLIKASI' check (asal in ('IMPOR','APLIKASI')),
  kode text not null check (char_length(kode) between 1 and 40), bulan date not null check (extract(day from bulan) = 1), nama text not null check (char_length(btrim(nama)) between 1 and 200),
  kloter text check (char_length(kloter) <= 100), kategori text check (char_length(kategori) <= 100), tanggal text check (char_length(tanggal) <= 100), penyelenggara text check (char_length(penyelenggara) <= 100), lokasi text check (char_length(lokasi) <= 200),
  tujuan text check (char_length(tujuan) <= 2000), standar text check (char_length(standar) <= 2000), dokumen text check (char_length(dokumen) <= 100), target numeric check (target between 0 and 1),
  peserta int not null default 0, dinilai int not null default 0, lulus int not null default 0, diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, batch_id), unique (tenant_id, kode)
);
create table mpp_peserta (
  tenant_id uuid not null, peserta_id uuid not null default gen_random_uuid(), batch_id uuid not null,
  nama text not null check (char_length(btrim(nama)) between 1 and 200), unit text check (char_length(unit) <= 200), jabatan text check (char_length(jabatan) <= 200),
  pre numeric[] check (cardinality(pre) = 5 and array_position(pre, null) is null and 0 <= all (pre) and 100 >= all (pre)),
  post numeric[] check (cardinality(post) = 5 and array_position(post, null) is null and 0 <= all (post) and 100 >= all (post)),
  reaksi text check (char_length(reaksi) <= 200), perilaku text check (char_length(perilaku) <= 200), dampak text check (char_length(dampak) <= 200), catatan text check (char_length(catatan) <= 2000),
  diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, peserta_id), foreign key (tenant_id, batch_id) references mpp_batch on delete cascade
);
create index on mpp_peserta (tenant_id, batch_id);
create index on mpp_program (tenant_id, kode_batch);

create function mpp_batch_hitung(t uuid, p_id uuid) returns void language sql security definer set search_path = inti, extensions, pg_temp as $$
  update mpp_batch b set (peserta, dinilai, lulus) = (select count(*), count(*) filter (where pre is not null and post is not null), count(*) filter (where mpp_lulus(pre, post)) from mpp_peserta where (tenant_id, batch_id) = (t, p_id)) where (tenant_id, batch_id) = (t, p_id) $$;

-- Hasil training memuat nilai orang dari semua unit, jadi semua penulisan menuntut hak seluruh perusahaan.
create function mpp_batch_simpan(p_id uuid, p_versi timestamptz, p jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); r mpp_batch; b date := (p ->> 'bulan')::date; k text; pr uuid := (p ->> 'program')::uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(t::text || ':mpp', 0));
  if pr is not null and not exists (select 1 from mpp_program where (tenant_id, program_id) = (t, pr)) then raise exception 'program tidak ditemukan' using errcode = '23514'; end if;
  if p_id is null then
    if b is null then raise exception 'bulan pelaksanaan wajib diisi' using errcode = '23514'; end if;
    select 'TDU' || to_char(b, 'MMYYYY') || lpad((coalesce(max(substr(kode, 10)::int), 0) + 1)::text, 2, '0') into k from mpp_batch where tenant_id = t and kode ~ ('^TDU' || to_char(b, 'MMYYYY') || '\d{2,6}$');
    insert into mpp_batch (tenant_id, kode, bulan, nama) values (t, k, b, p ->> 'nama') returning * into r;
    p_id := r.batch_id;
  else
    select * into r from mpp_batch where (tenant_id, batch_id) = (t, p_id) for update;
    if not found then raise exception 'batch tidak ditemukan' using errcode = '23514'; end if;
    if r.diubah_pada is distinct from p_versi then raise exception 'data sudah diubah orang lain, muat ulang halaman lalu ulangi' using errcode = '23514'; end if;
  end if;
  update mpp_batch set bulan = b, nama = btrim(p ->> 'nama'), kloter = nullif(btrim(p ->> 'kloter'), ''), kategori = nullif(btrim(p ->> 'kategori'), ''), tanggal = nullif(btrim(p ->> 'tanggal'), ''), penyelenggara = nullif(btrim(p ->> 'penyelenggara'), ''),
    lokasi = nullif(btrim(p ->> 'lokasi'), ''), tujuan = nullif(btrim(p ->> 'tujuan'), ''), standar = nullif(btrim(p ->> 'standar'), ''), dokumen = nullif(btrim(p ->> 'dokumen'), ''), target = (p ->> 'target')::numeric, diubah_pada = clock_timestamp()
    where (tenant_id, batch_id) = (t, p_id);
  update mpp_program set kode_batch = case when program_id = pr then r.kode end, diubah_pada = clock_timestamp() where tenant_id = t and (program_id = pr or kode_batch = r.kode) and (program_id = pr) is distinct from (kode_batch = r.kode);
  return p_id;
end $$;
create function mpp_batch_hapus(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); k text;
begin
  delete from mpp_batch where (tenant_id, batch_id) = (t, p_id) returning kode into k;
  if not found then raise exception 'batch tidak ditemukan' using errcode = '23514'; end if;
  update mpp_program set kode_batch = null, diubah_pada = clock_timestamp() where (tenant_id, kode_batch) = (t, k);
end $$;
create function mpp_peserta_simpan(p_batch uuid, p_id uuid, p_versi timestamptz, p jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); r mpp_peserta;
begin
  perform 1 from mpp_batch where (tenant_id, batch_id) = (t, p_batch) for update;
  if not found then raise exception 'batch tidak ditemukan' using errcode = '23514'; end if;
  if p_id is null then
    insert into mpp_peserta (tenant_id, batch_id, nama) values (t, p_batch, p ->> 'nama') returning peserta_id into p_id;
  else
    select * into r from mpp_peserta where (tenant_id, batch_id, peserta_id) = (t, p_batch, p_id) for update;
    if not found then raise exception 'peserta tidak ditemukan' using errcode = '23514'; end if;
    if r.diubah_pada is distinct from p_versi then raise exception 'data sudah diubah orang lain, muat ulang halaman lalu ulangi' using errcode = '23514'; end if;
  end if;
  update mpp_peserta set nama = btrim(p ->> 'nama'), unit = nullif(btrim(p ->> 'unit'), ''), jabatan = nullif(btrim(p ->> 'jabatan'), ''), pre = mpp_nilai(p -> 'pre'), post = mpp_nilai(p -> 'post'), reaksi = nullif(btrim(p ->> 'reaksi'), ''),
    perilaku = nullif(btrim(p ->> 'perilaku'), ''), dampak = nullif(btrim(p ->> 'dampak'), ''), catatan = nullif(btrim(p ->> 'catatan'), ''), diubah_pada = clock_timestamp() where (tenant_id, peserta_id) = (t, p_id);
  perform mpp_batch_hitung(t, p_batch);
  return p_id;
end $$;
create function mpp_peserta_hapus(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); b uuid;
begin
  select batch_id into b from mpp_peserta where (tenant_id, peserta_id) = (t, p_id);
  perform 1 from mpp_batch where (tenant_id, batch_id) = (t, b) for update;
  delete from mpp_peserta where (tenant_id, peserta_id) = (t, p_id);
  if not found then raise exception 'peserta tidak ditemukan' using errcode = '23514'; end if;
  perform mpp_batch_hitung(t, b);
end $$;

-- Impor ulang mengganti hasil impor pada tahun-tahun yang ada di berkas. Yang dibuat di aplikasi tidak tersentuh.
create function mpp_program_impor(p jsonb) returns int language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); n int;
begin
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 5000 then raise exception 'berkas tidak berisi program yang sah' using errcode = '23514'; end if;
  if exists (select 1 from jsonb_array_elements(p) x where x ->> 'unit' is not null and not exists (select 1 from unit_organisasi u where (u.tenant_id, u.unit_id) = (t, (x ->> 'unit')::uuid))) then
    raise exception 'unit tujuan tidak ditemukan' using errcode = '23514'; end if;
  perform pg_advisory_xact_lock(hashtextextended(t::text || ':mpp', 0));
  delete from mpp_program where tenant_id = t and asal = 'IMPOR' and extract(year from tanggal_rencana) in (select extract(year from (x ->> 'tanggal_rencana')::date) from jsonb_array_elements(p) x);
  insert into mpp_program (tenant_id, asal, nama, kategori, jenis, unit_id, sasaran, penyelenggara, persetujuan, pelaksanaan, tanggal_rencana, tanggal_realisasi, target_peserta, hadir, bukti, catatan, kode_batch)
  select t, 'IMPOR', x ->> 'nama', x ->> 'kategori', x ->> 'jenis', (x ->> 'unit')::uuid, x ->> 'sasaran', x ->> 'penyelenggara', x ->> 'persetujuan', x ->> 'pelaksanaan', (x ->> 'tanggal_rencana')::date, (x ->> 'tanggal_realisasi')::date,
    (x ->> 'target_peserta')::int, (x ->> 'hadir')::int, x ->> 'bukti', x ->> 'catatan', x ->> 'kode_batch' from jsonb_array_elements(p) x;
  get diagnostics n = row_count;
  return n;
end $$;
create function mpp_hasil_impor(p jsonb) returns int language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true); r jsonb; i uuid; n int := 0;
begin
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) not between 1 and 2000 then raise exception 'berkas tidak berisi hasil training yang sah' using errcode = '23514'; end if;
  perform pg_advisory_xact_lock(hashtextextended(t::text || ':mpp', 0));
  delete from mpp_batch where tenant_id = t and asal = 'IMPOR' and extract(year from bulan) in (select extract(year from (x ->> 'bulan')::date) from jsonb_array_elements(p) x);
  for r in select * from jsonb_array_elements(p) loop
    insert into mpp_batch (tenant_id, asal, kode, bulan, nama, kloter, kategori, tanggal, penyelenggara, lokasi, tujuan, standar, dokumen, target)
    values (t, 'IMPOR', r ->> 'kode', (r ->> 'bulan')::date, r ->> 'nama', r ->> 'kloter', r ->> 'kategori', r ->> 'tanggal', r ->> 'penyelenggara', r ->> 'lokasi', r ->> 'tujuan', r ->> 'standar', r ->> 'dokumen', (r ->> 'target')::numeric)
      on conflict do nothing returning batch_id into i;
    if not found then raise exception 'kode batch % sudah dipakai batch lain', left(r ->> 'kode', 40) using errcode = '23514'; end if;
    insert into mpp_peserta (tenant_id, batch_id, nama, unit, jabatan, pre, post, reaksi, perilaku, dampak, catatan)
    select t, i, x ->> 'nama', x ->> 'unit', x ->> 'jabatan', mpp_nilai(x -> 'pre'), mpp_nilai(x -> 'post'), x ->> 'reaksi', x ->> 'perilaku', x ->> 'dampak', x ->> 'catatan' from jsonb_array_elements(coalesce(r -> 'peserta', '[]')) x;
    perform mpp_batch_hitung(t, i);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Sama dengan 0024, ditambah mpp_peserta (daftar putih: nama dan nilai tidak masuk audit).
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
    when p_tabel = 'mpp_peserta' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'peserta_id', b -> 'peserta_id', 'batch_id', b -> 'batch_id')
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;
do $$ declare t text; begin
  foreach t in array array['mpp_batch','mpp_peserta'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
end $$;
-- Batch (hanya jumlah) terbaca hak lihat atau kelola seluruh perusahaan. Nama dan nilai peserta hanya untuk hak kelola seluruh perusahaan.
create policy baca on mpp_batch for select to authenticated using (tenant_id = (select tenant_saya()) and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur in ('MPP.LIHAT','MPP.KELOLA') and f.cakupan_jenis = 'TENANT'));
create policy baca on mpp_peserta for select to authenticated using (tenant_id = (select tenant_saya()) and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'MPP.KELOLA' and f.cakupan_jenis = 'TENANT'));
revoke execute on all functions in schema inti from public;
grant execute on function mpp_batch_simpan(uuid,timestamptz,jsonb), mpp_batch_hapus(uuid), mpp_peserta_simpan(uuid,uuid,timestamptz,jsonb), mpp_peserta_hapus(uuid), mpp_program_impor(jsonb), mpp_hasil_impor(jsonb) to authenticated;

-- Manpower Plan: permintaan karyawan, target, realisasi, dan jumlah pelamar per tahap. Pelamar hanya berupa ANGKA; nama dan nomor HP tidak pernah disimpan.
set search_path = inti, extensions, pg_temp;

insert into katalog_fitur (kode,modul,golongan,kelas,hak_hukum,kritis,wajib_mfa,tidak_untuk_plt,kanal,jenis_sub,mode_wajib,min_kursi_efektif,perlu_pengganti_konflik,tahap_maks,syarat_akun) values
('MPP.LIHAT','REKRUTMEN','KHUSUS_JABATAN','BIASA',false,false,false,false,'{WEB}',null,'BERSAMA',1,false,3,'WAJIB'),
('MPP.KELOLA','REKRUTMEN','KHUSUS_JABATAN','BIASA',false,false,false,false,'{WEB}',null,'EKSKLUSIF',1,false,2,'WAJIB');
insert into katalog_fitur_aksi values ('MPP.LIHAT','JALANKAN'), ('MPP.KELOLA','JALANKAN');
insert into wizard_hibah_awal (kode_fitur, aksi, kursi, mode) values ('MPP.KELOLA','JALANKAN','HRD','EKSKLUSIF'), ('MPP.LIHAT','JALANKAN','DIREKSI','BERSAMA');

create table mpp_target (
  tenant_id uuid primary key references tenant, target numeric(5,4) not null check (target > 0 and target <= 1)
);
create table mpp_permintaan (
  tenant_id uuid not null, permintaan_id uuid not null default gen_random_uuid(),
  tiket text not null check (tiket = btrim(tiket) and char_length(tiket) between 1 and 40),
  asal text not null check (asal in ('IMPOR','APLIKASI')),
  bulan date not null check (extract(day from bulan) = 1), bulan_target date check (extract(day from bulan_target) = 1), bulan_selesai date check (extract(day from bulan_selesai) = 1),
  unit_id uuid not null, kursi_id uuid, kelompok text not null check (kelompok in ('DEPARTEMEN','BISNIS_UNIT')),
  jabatan text not null check (char_length(btrim(jabatan)) between 1 and 200),
  tingkat text check (char_length(tingkat) <= 100), lokasi text check (char_length(lokasi) <= 100), alasan text check (char_length(alasan) <= 100), sumber text check (char_length(sumber) <= 100),
  jumlah int not null check (jumlah between 0 and 100000), status text not null check (status in ('DISETUJUI','MENUNGGU','DITOLAK')),
  target int not null check (target between 0 and 100000), realisasi_manual int check (realisasi_manual between 0 and 100000),
  catatan text check (char_length(catatan) <= 2000), diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, permintaan_id), foreign key (tenant_id, unit_id) references unit_organisasi, foreign key (tenant_id, kursi_id) references kursi,
  check (asal = 'IMPOR' or kursi_id is not null) -- hanya riwayat impor yang boleh tanpa kursi
);
create unique index on mpp_permintaan (tenant_id, upper(tiket));
create index on mpp_permintaan (tenant_id, bulan);
create index on mpp_permintaan (tenant_id, unit_id);
create index on mpp_permintaan (tenant_id, kursi_id);
-- Satu baris per tiket per bulan. Tahap dihitung pada bulan lamaran masuk, bergabung pada bulan mulai bekerja.
create table mpp_pelamar (
  tenant_id uuid not null, permintaan_id uuid not null, bulan date not null check (extract(day from bulan) = 1),
  masuk int not null default 0, dipanggil int not null default 0, lolos_admin int not null default 0, lolos_int1 int not null default 0, lolos_int2 int not null default 0, diterima int not null default 0,
  bergabung int not null default 0 check (bergabung between 0 and 100000),
  primary key (tenant_id, permintaan_id, bulan), foreign key (tenant_id, permintaan_id) references mpp_permintaan on delete cascade,
  check (masuk between 0 and 100000 and least(dipanggil, lolos_admin, lolos_int1, lolos_int2, diterima) >= 0 and greatest(dipanggil, lolos_admin, lolos_int1, lolos_int2, diterima) <= masuk)
);

-- Unit yang boleh dilihat atau diisi. Hibah seluruh tenant mencakup unit yang sudah ditutup, supaya riwayat tidak hilang.
create function mpp_unit_saya(p_kode text) returns setof uuid language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select u.unit_id from unit_organisasi u where u.tenant_id = tenant_saya() and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = p_kode and f.cakupan_jenis = 'TENANT')
  union select unit_fitur_saya(p_kode, 'JALANKAN', 'WEB')
$$;
create function mpp_wajib(p_seluruh boolean) returns uuid language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin
  if not exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'MPP.KELOLA' and (not p_seluruh or f.cakupan_jenis = 'TENANT')) then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  return tenant_saya();
end $$;
-- Baris dikunci lebih dulu, lalu dicek: ada, dan unitnya dalam cakupan pengguna.
create function mpp_tiket(t uuid, p_id uuid) returns mpp_permintaan language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare r mpp_permintaan;
begin
  select * into r from mpp_permintaan where (tenant_id, permintaan_id) = (t, p_id) for update;
  if not found or r.unit_id not in (select mpp_unit_saya('MPP.KELOLA')) then raise exception 'permintaan tidak ditemukan' using errcode = '23514'; end if;
  return r;
end $$;

create function mpp_simpan(p_id uuid, p_versi timestamptz, p jsonb) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false); r mpp_permintaan; k uuid := (p ->> 'kursi')::uuid; u uuid; n text;
begin
  if p_id is not null then
    r := mpp_tiket(t, p_id);
    if r.diubah_pada is distinct from p_versi then raise exception 'data sudah diubah orang lain, muat ulang halaman lalu ulangi' using errcode = '23514'; end if;
  end if;
  if k is null then
    if r.asal is distinct from 'IMPOR' then raise exception 'pilih kursi jabatan' using errcode = '23514'; end if;
    u := r.unit_id; n := coalesce(nullif(btrim(p ->> 'jabatan'), ''), r.jabatan);
  elsif k = r.kursi_id then u := r.unit_id; n := r.jabatan; -- kursi lama boleh sudah ditutup
  else
    select v.unit_id, x.nama into u, n from kursi x join kursi_versi v on (v.tenant_id, v.kursi_id) = (x.tenant_id, x.kursi_id) and v.dicatat_sampai = 'infinity'
      join unit_organisasi_versi o on (o.tenant_id, o.unit_id) = (v.tenant_id, v.unit_id) and o.dicatat_sampai = 'infinity'
      where (x.tenant_id, x.kursi_id) = (t, k) and v.berlaku @> hari_entitas(t, o.entitas_id) and o.berlaku @> hari_entitas(t, o.entitas_id);
    if u is null or u not in (select mpp_unit_saya('MPP.KELOLA')) then raise exception 'kursi tidak ditemukan atau sudah ditutup' using errcode = '23514'; end if;
  end if;
  if p_id is null then
    p_id := gen_random_uuid();
    insert into mpp_permintaan (tenant_id, permintaan_id, tiket, asal, bulan, unit_id, kursi_id, kelompok, jabatan, jumlah, status, target)
    values (t, p_id, 'MPP-' || upper(left(replace(p_id::text, '-', ''), 8)), 'APLIKASI', (p ->> 'bulan')::date, u, k, p ->> 'kelompok', n, 0, 'MENUNGGU', 0) on conflict do nothing;
    if not found then raise exception 'nomor tiket bentrok, coba lagi' using errcode = '23514'; end if;
  end if;
  update mpp_permintaan set bulan = (p ->> 'bulan')::date, bulan_target = (p ->> 'bulan_target')::date, bulan_selesai = (p ->> 'bulan_selesai')::date, unit_id = u, kursi_id = k, kelompok = p ->> 'kelompok', jabatan = n,
    tingkat = nullif(btrim(p ->> 'tingkat'), ''), lokasi = nullif(btrim(p ->> 'lokasi'), ''), alasan = nullif(btrim(p ->> 'alasan'), ''), jumlah = (p ->> 'jumlah')::int, status = p ->> 'status', target = (p ->> 'target')::int,
    realisasi_manual = (p ->> 'realisasi_manual')::int, catatan = nullif(btrim(p ->> 'catatan'), ''), diubah_pada = clock_timestamp()
    where (tenant_id, permintaan_id) = (t, p_id);
  return p_id;
end $$;
create function mpp_hapus(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false);
begin
  perform mpp_tiket(t, p_id);
  if exists (select 1 from mpp_pelamar where (tenant_id, permintaan_id) = (t, p_id)) then raise exception 'permintaan ini sudah punya catatan pelamar, nolkan dulu catatannya' using errcode = '23514'; end if;
  delete from mpp_permintaan where (tenant_id, permintaan_id) = (t, p_id);
end $$;
-- Semua nol = catatan bulan itu dihapus.
create function mpp_catat(p_id uuid, p_bulan date, p jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(false);
begin
  perform mpp_tiket(t, p_id);
  delete from mpp_pelamar where (tenant_id, permintaan_id, bulan) = (t, p_id, p_bulan);
  if (p ->> 'masuk')::int <> 0 or (p ->> 'bergabung')::int <> 0 then
    insert into mpp_pelamar values (t, p_id, p_bulan, (p ->> 'masuk')::int, (p ->> 'dipanggil')::int, (p ->> 'lolos_admin')::int, (p ->> 'lolos_int1')::int, (p ->> 'lolos_int2')::int, (p ->> 'diterima')::int, (p ->> 'bergabung')::int);
  end if;
  if (select sum(bergabung) > sum(diterima) from mpp_pelamar where (tenant_id, permintaan_id) = (t, p_id)) then raise exception 'yang bergabung lebih banyak daripada yang diterima' using errcode = '23514'; end if;
end $$;
create function mpp_atur_target(p_target numeric) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := mpp_wajib(true);
begin insert into mpp_target values (t, p_target) on conflict (tenant_id) do update set target = excluded.target; end $$;

-- Impor riwayat satu tahun: semua masuk atau tidak sama sekali, dan mengganti riwayat impor tahun itu. Permintaan yang dibuat di aplikasi tidak disentuh.
create function mpp_impor(p_tahun int, p jsonb) returns int language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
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
    insert into mpp_pelamar select t, i, (x ->> 'bulan')::date, (x ->> 'masuk')::int, (x ->> 'dipanggil')::int, (x ->> 'lolos_admin')::int, (x ->> 'lolos_int1')::int, (x ->> 'lolos_int2')::int, (x ->> 'diterima')::int, (x ->> 'bergabung')::int
      from jsonb_array_elements(r -> 'pelamar') x;
    n := n + 1;
  end loop;
  if p ->> 'target_kpi' is not null then perform mpp_atur_target((p ->> 'target_kpi')::numeric); end if;
  return n;
end $$;

-- Sama dengan 0003, ditambah alasan untuk fitur yang dipegang bersama.
create or replace function wizard_setujui() returns boolean
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; w wizard_tenant; g record; r uuid;
begin
  select s.tenant_id, a.orang_id into saya from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
   where s.session_id = session_saya() and s.jenis = 'BIASA' and a.status = 'AKTIF' and a.mfa_terdaftar and aal_saya() = 'aal2';
  select * into w from wizard_tenant where tenant_id = saya.tenant_id for update;
  if not found or w.selesai is not null or clock_timestamp() > w.kedaluwarsa or saya.orang_id not in (w.orang_hrd, w.orang_direksi) then
    raise exception 'wizard tidak berlaku' using errcode = '42501'; end if;
  -- masing-masing menyetujui hibah kursi milik yang lain
  update wizard_tenant set setuju_hrd = setuju_hrd or saya.orang_id = orang_direksi,
                           setuju_direksi = setuju_direksi or saya.orang_id = orang_hrd
   where tenant_id = w.tenant_id returning * into w;
  if not (w.setuju_hrd and w.setuju_direksi) then return false; end if;
  if w.orang_hrd not in (select pemegang_kursi(w.tenant_id, w.kursi_hrd, clock_timestamp(), true, true))
     or w.orang_direksi not in (select pemegang_kursi(w.tenant_id, w.kursi_direksi, clock_timestamp(), true, true)) then
    raise exception 'kedua orang belum efektif' using errcode = '42501'; end if;
  if exists (select 1 from wizard_hibah_awal a join wizard_hibah_awal b using (kursi)
             where a.kode_fitur = 'JABATAN.LANTIK' and b.kode_fitur = 'FITUR_KURSI.SETUJUI') then
    raise exception 'pemegang Lantik tidak boleh menyetujui hibah' using errcode = '23514'; end if;
  for g in select * from wizard_hibah_awal order by (mode = 'CADANGAN'), kode_fitur loop
    r := gen_random_uuid();
    insert into fitur_kursi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi)
    values (w.tenant_id, r, case g.kursi when 'HRD' then w.kursi_hrd else w.kursi_direksi end, g.kode_fitur, g.aksi);
    insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,alasan_bersama,cakupan_jenis,cakupan_id,berlaku)
    values (w.tenant_id, r, case g.kursi when 'HRD' then w.kursi_hrd else w.kursi_direksi end, g.kode_fitur, g.aksi, g.mode, case when g.mode = 'BERSAMA' then 'Hibah awal dari wizard perusahaan baru' end,
            'TENANT', w.tenant_id, daterange(timezone((select tz from tenant where tenant_id = w.tenant_id), clock_timestamp())::date, null));
  end loop;
  update wizard_tenant set selesai = clock_timestamp() where tenant_id = w.tenant_id;
  return true;
end $$;
create or replace function audit.samarkan(p_tabel text, b jsonb) returns jsonb language plpgsql immutable set search_path = pg_catalog, pg_temp as $$
begin
  return case when b is null then null
    when p_tabel = 'orang' then b - array['nama','nik_karyawan','email_kerja','telepon_kerja']
    -- daftar putih: kolom profil baru tidak pernah bocor ke audit karena lupa didaftarkan
    when p_tabel = 'orang_profil' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id')
    when p_tabel = 'orang_foto' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id', 'tipe', b -> 'tipe')
    when p_tabel = 'orang_sensitif' then b - array['isi','akhir2','indeks']
    when p_tabel = 'hubungan_kerja_versi' then b - array['alasan_berhenti']
    when p_tabel = 'usulan_hubungan' then b - array['isi','bukti']
    when p_tabel = 'mpp_permintaan' then b - array['catatan']
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;
do $$ declare t text; begin
  foreach t in array array['mpp_target','mpp_permintaan','mpp_pelamar'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
end $$;
create policy baca on mpp_permintaan for select to authenticated using (tenant_id = (select tenant_saya()) and (unit_id in (select mpp_unit_saya('MPP.LIHAT')) or unit_id in (select mpp_unit_saya('MPP.KELOLA'))));
create policy baca on mpp_pelamar for select to authenticated using (tenant_id = (select tenant_saya()) and permintaan_id in (select p.permintaan_id from mpp_permintaan p));
create policy baca on mpp_target for select to authenticated using (tenant_id = (select tenant_saya()) and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur in ('MPP.LIHAT','MPP.KELOLA')));
revoke execute on all functions in schema inti from public;
grant execute on function mpp_unit_saya(text), mpp_simpan(uuid,timestamptz,jsonb), mpp_hapus(uuid), mpp_catat(uuid,date,jsonb), mpp_atur_target(numeric), mpp_impor(int,jsonb) to authenticated;

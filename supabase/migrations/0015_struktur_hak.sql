-- Melengkapi yang dibutuhkan perusahaan baru: PT, ubah unit dan kursi, tutup kursi, serta usulan hak fitur dan peran lewat dua orang.
set search_path = inti, extensions, pg_temp;

create function buat_perusahaan(p_nama text, p_tz text) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); r uuid;
begin insert into perusahaan (tenant_id, nama, tz) values (t, btrim(p_nama), p_tz) returning entitas_id into r; return r; end $$;

-- Ubah unit bertanggal (F2.3): versi lama ditutup, bukan ditimpa.
create function ubah_unit(p_unit uuid, p_nama text, p_induk uuid, p_wajib_akun boolean, p_mulai date) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare v unit_organisasi_versi; t uuid := wajib_peran('{ADMIN_HRD}');
begin
  perform kunci_fitur(t);
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  select * into v from unit_organisasi_versi where (tenant_id, unit_id) = (t, p_unit) and dicatat_sampai = 'infinity' and berlaku @> p_mulai;
  if not found then raise exception 'unit tidak berlaku pada tanggal itu' using errcode = '23514'; end if;
  if p_mulai < hari_entitas(t, v.entitas_id) then raise exception 'perubahan unit berlaku mulai hari ini atau sesudahnya' using errcode = '23514'; end if;
  update unit_organisasi_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (t, v.versi_id);
  if lower(v.berlaku) < p_mulai then
    insert into unit_organisasi_versi (tenant_id, unit_id, induk_id, entitas_id, nama, wajib_akun, berlaku) values (t, p_unit, v.induk_id, v.entitas_id, v.nama, v.wajib_akun, daterange(lower(v.berlaku), p_mulai)); end if;
  insert into unit_organisasi_versi (tenant_id, unit_id, induk_id, entitas_id, nama, wajib_akun, berlaku) values (t, p_unit, p_induk, v.entitas_id, btrim(p_nama), p_wajib_akun, daterange(p_mulai, upper(v.berlaku)));
end $$;
create function ubah_kursi(p_kursi uuid, p_nama text, p_unit uuid, p_atasan uuid, p_kuota int, p_mulai date) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare v kursi_versi; t uuid := wajib_peran('{ADMIN_HRD}'); e uuid;
begin
  perform kunci_fitur(t);
  update kursi set nama = btrim(p_nama) where (tenant_id, kursi_id) = (t, p_kursi) and nama <> btrim(p_nama);
  select * into v from kursi_versi where (tenant_id, kursi_id) = (t, p_kursi) and dicatat_sampai = 'infinity' and berlaku @> p_mulai;
  if not found then raise exception 'kursi tidak berlaku pada tanggal itu' using errcode = '23514'; end if;
  if (v.unit_id, v.kuota) = (p_unit, p_kuota) and v.kursi_atasan_id is not distinct from p_atasan then return; end if;
  select entitas_id into e from unit_organisasi_versi where (tenant_id, unit_id) = (t, v.unit_id) and dicatat_sampai = 'infinity' and berlaku @> p_mulai;
  if p_mulai < hari_entitas(t, e) then raise exception 'perubahan kursi berlaku mulai hari ini atau sesudahnya' using errcode = '23514'; end if;
  -- model melekat di masa jabatan; pindah POSISI <-> KUOTA hanya saat kursi kosong
  if (v.kuota > 1) <> (p_kuota > 1) and exists (select 1 from masa_jabatan_versi m where (m.tenant_id, m.kursi_id) = (t, p_kursi) and m.dicatat_sampai = 'infinity' and (upper_inf(m.berlaku) or upper(m.berlaku) > p_mulai)) then
    raise exception 'ubah kuota dari atau ke satu orang hanya saat kursi kosong' using errcode = '23514'; end if;
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  update kursi_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (t, v.versi_id);
  if lower(v.berlaku) < p_mulai then
    insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku) values (t, p_kursi, v.unit_id, v.kursi_atasan_id, v.model, v.kuota, daterange(lower(v.berlaku), p_mulai)); end if;
  insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku)
  values (t, p_kursi, p_unit, p_atasan, (case when p_kuota > 1 then 'KUOTA' else 'POSISI' end)::model_staffing, p_kuota, daterange(p_mulai, upper(v.berlaku)));
end $$;
-- Menutup kursi: tidak boleh ada pemangku, bawahan, atau fitur yang masih melekat (F15.9).
create function tutup_kursi(p_kursi uuid, p_mulai date) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare v kursi_versi; t uuid := wajib_peran('{ADMIN_HRD}'); e uuid;
begin
  perform kunci_fitur(t);
  perform 1 from kursi where (tenant_id, kursi_id) = (t, p_kursi) for no key update;
  select * into v from kursi_versi where (tenant_id, kursi_id) = (t, p_kursi) and dicatat_sampai = 'infinity' and berlaku @> p_mulai;
  if not found then raise exception 'kursi tidak berlaku pada tanggal itu' using errcode = '23514'; end if;
  select entitas_id into e from unit_organisasi_versi where (tenant_id, unit_id) = (t, v.unit_id) and dicatat_sampai = 'infinity' and berlaku @> p_mulai;
  if p_mulai < hari_entitas(t, e) then raise exception 'kursi ditutup mulai hari ini atau sesudahnya' using errcode = '23514'; end if;
  if exists (select 1 from masa_jabatan_versi m where (m.tenant_id, m.kursi_id) = (t, p_kursi) and m.dicatat_sampai = 'infinity' and (upper_inf(m.berlaku) or upper(m.berlaku) > p_mulai)) then
    raise exception 'Copot pemangkunya dulu' using errcode = '23514'; end if;
  if exists (select 1 from kursi_versi k where k.tenant_id = t and k.kursi_atasan_id = p_kursi and k.dicatat_sampai = 'infinity' and (upper_inf(k.berlaku) or upper(k.berlaku) > p_mulai)) then
    raise exception 'pindahkan dulu kursi bawahannya' using errcode = '23514'; end if;
  if exists (select 1 from fitur_kursi_versi f where (f.tenant_id, f.kursi_id) = (t, p_kursi) and f.dicatat_sampai = 'infinity' and (upper_inf(f.berlaku) or upper(f.berlaku) > p_mulai))
     or exists (select 1 from penugasan_peran p where (p.tenant_id, p.kursi_id) = (t, p_kursi)) then
    raise exception 'kursi ini masih memegang fitur atau peran' using errcode = '23514'; end if;
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  update kursi_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (t, v.versi_id);
  -- ditutup pada tanggal bukanya = pembatalan: versi ditutup tanpa pengganti (F2.5)
  if lower(v.berlaku) < p_mulai then
    insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku) values (t, p_kursi, v.unit_id, v.kursi_atasan_id, v.model, v.kuota, daterange(lower(v.berlaku), p_mulai)); end if;
end $$;

-- ---------- Peran kursi lewat dua orang ----------
create table usulan_peran (
  tenant_id uuid not null, usulan_id uuid not null default gen_random_uuid(), kursi_id uuid not null, peran text not null check (peran in ('ADMIN_HRD','STAF_HRD','AUDITOR','DATA_SENSITIF')),
  beri boolean not null, pengusul uuid not null, dibuat_pada timestamptz not null default clock_timestamp(), diputus_oleh uuid, diputus_pada timestamptz, disetujui boolean,
  primary key (tenant_id, usulan_id), foreign key (tenant_id, kursi_id) references kursi, foreign key (tenant_id, pengusul) references orang, check (diputus_oleh <> pengusul), check ((diputus_pada is null) = (disetujui is null))
);
create unique index on usulan_peran (tenant_id, kursi_id, peran) where diputus_pada is null;
alter table usulan_fitur_kursi add column ditolak_pada timestamptz;

create function usul_peran(p_kursi uuid, p_peran text, p_beri boolean) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); r uuid;
begin
  if not exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'FITUR_KURSI.USUL') then raise exception 'bukan pengusul hak' using errcode = '42501'; end if;
  if orang_saya() = any (pemangku_kini_terjadwal(t, p_kursi)) then raise exception 'tidak boleh mengubah hak kursi sendiri' using errcode = '42501'; end if;
  if p_beri = exists (select 1 from penugasan_peran p where (p.tenant_id, p.kursi_id, p.peran) = (t, p_kursi, p_peran)) then raise exception 'peran kursi sudah seperti itu' using errcode = '23514'; end if;
  update usulan_peran set diputus_pada = clock_timestamp(), disetujui = false where (tenant_id, kursi_id, peran) = (t, p_kursi, p_peran) and diputus_pada is null and dibuat_pada < clock_timestamp() - interval '14 days';
  insert into usulan_peran (tenant_id, kursi_id, peran, beri, pengusul) values (t, p_kursi, p_peran, p_beri, orang_saya()) returning usulan_id into r;
  return r;
end $$;
create function penyetuju_hak(p_kursi uuid, p_pengusul uuid) returns boolean language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select aal_saya() = 'aal2' and orang_saya() <> p_pengusul and orang_saya() <> all (pemangku_kini_terjadwal(tenant_saya(), p_kursi))
    and exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'FITUR_KURSI.SETUJUI')
$$;
create function putus_usulan_peran(p_u uuid, p_setuju boolean) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); x usulan_peran;
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  select * into x from usulan_peran where (tenant_id, usulan_id) = (t, p_u) and diputus_pada is null and dibuat_pada > clock_timestamp() - interval '14 days' for update;
  if not found then raise exception 'usulan tidak berlaku' using errcode = '22023'; end if;
  if not penyetuju_hak(x.kursi_id, x.pengusul) then raise exception 'bukan penyetuju atau berkonflik' using errcode = '42501'; end if;
  if p_setuju then
    if x.pengusul = any (pemangku_kini_terjadwal(t, x.kursi_id)) then raise exception 'pengusul memangku kursi tujuan' using errcode = '42501'; end if;
    if not exists (select 1 from masa_jabatan_versi m join penugasan_peran p using (tenant_id, kursi_id) join perusahaan e on e.tenant_id = m.tenant_id where (m.tenant_id, m.orang_id) = (t, x.pengusul) and m.dicatat_sampai = 'infinity'
        and m.berlaku @> hari_entitas(t, e.entitas_id) and p.peran = 'ADMIN_HRD') then raise exception 'pengusul tidak lagi berwenang' using errcode = '42501'; end if;
    if x.beri then insert into penugasan_peran (tenant_id, kursi_id, peran) values (t, x.kursi_id, x.peran) on conflict do nothing;
    else
      delete from penugasan_peran where (tenant_id, kursi_id, peran) = (t, x.kursi_id, x.peran);
      -- perusahaan tidak boleh kehilangan Admin HRD terakhir
      if x.peran = 'ADMIN_HRD' and not exists (select 1 from penugasan_peran where tenant_id = t and peran = 'ADMIN_HRD') then raise exception 'ini Admin HRD terakhir' using errcode = '23514'; end if;
    end if;
  end if;
  update usulan_peran set diputus_oleh = orang_saya(), diputus_pada = clock_timestamp(), disetujui = p_setuju where (tenant_id, usulan_id) = (t, p_u);
end $$;
create function putus_usulan_fitur(p_u uuid, p_setuju boolean) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); x usulan_fitur_kursi;
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  select * into x from usulan_fitur_kursi where usulan_id = p_u and tenant_id = t and disetujui_pada is null and ditolak_pada is null for update;
  if not found then raise exception 'usulan tidak berlaku' using errcode = '22023'; end if;
  if p_setuju then
    -- usulan yang menunggu semalam tetap bisa disetujui: mulai digeser ke hari ini, tidak pernah mundur
    update usulan_fitur_kursi set mulai = greatest(mulai, timezone(cakupan_tz(t, x.cakupan_jenis, x.cakupan_id, clock_timestamp()), clock_timestamp())::date) where usulan_id = p_u;
    perform setujui_fitur_kursi(p_u);
  else
    if not penyetuju_hak(x.kursi_id, x.pengusul) then raise exception 'bukan penyetuju atau berkonflik' using errcode = '42501'; end if;
    update usulan_fitur_kursi set ditolak_pada = clock_timestamp(), penyetuju = orang_saya() where usulan_id = p_u;
  end if;
end $$;
-- Mencabut fitur kursi: berakhir hari ini, riwayatnya tetap ada.
create table usulan_cabut_fitur (
  tenant_id uuid not null, usulan_id uuid not null default gen_random_uuid(), fitur_versi_id uuid not null, kursi_id uuid not null, pengusul uuid not null,
  dibuat_pada timestamptz not null default clock_timestamp(), diputus_oleh uuid, diputus_pada timestamptz, disetujui boolean,
  primary key (tenant_id, usulan_id), foreign key (tenant_id, kursi_id) references kursi, foreign key (tenant_id, pengusul) references orang, check (diputus_oleh <> pengusul)
);
create function usul_cabut_fitur(p_versi uuid) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); v fitur_kursi_versi; r uuid;
begin
  select * into v from fitur_kursi_versi where (tenant_id, versi_id) = (t, p_versi) and dicatat_sampai = 'infinity' and upper_inf(berlaku);
  if not found then raise exception 'fitur ini sudah berakhir' using errcode = '22023'; end if;
  if not boleh_cakupan('FITUR_KURSI.USUL', 'USUL', v.cakupan_jenis, v.cakupan_id, v.kursi_id, timezone(cakupan_tz(t, v.cakupan_jenis, v.cakupan_id, clock_timestamp()), clock_timestamp())::date, pemangku_kini_terjadwal(t, v.kursi_id)) then
    raise exception 'bukan pengusul, di luar cakupan, atau berkonflik' using errcode = '42501'; end if;
  if exists (select 1 from usulan_cabut_fitur u where (u.tenant_id, u.fitur_versi_id) = (t, p_versi) and u.diputus_pada is null and u.dibuat_pada > clock_timestamp() - interval '14 days') then raise exception 'pencabutan sudah diusulkan' using errcode = '23514'; end if;
  insert into usulan_cabut_fitur (tenant_id, fitur_versi_id, kursi_id, pengusul) values (t, p_versi, v.kursi_id, orang_saya()) returning usulan_id into r;
  return r;
end $$;
create function putus_cabut_fitur(p_u uuid, p_setuju boolean) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); x usulan_cabut_fitur; v fitur_kursi_versi; d date;
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  perform kunci_fitur(t);
  select * into x from usulan_cabut_fitur where (tenant_id, usulan_id) = (t, p_u) and diputus_pada is null and dibuat_pada > clock_timestamp() - interval '14 days' for update;
  if not found then raise exception 'usulan tidak berlaku' using errcode = '22023'; end if;
  if not penyetuju_hak(x.kursi_id, x.pengusul) then raise exception 'bukan penyetuju atau berkonflik' using errcode = '42501'; end if;
  if p_setuju then
    select * into v from fitur_kursi_versi where (tenant_id, versi_id) = (t, x.fitur_versi_id) and dicatat_sampai = 'infinity' and upper_inf(berlaku);
    if not found then raise exception 'fitur ini sudah berakhir' using errcode = '22023'; end if;
    d := timezone(cakupan_tz(t, v.cakupan_jenis, v.cakupan_id, clock_timestamp()), clock_timestamp())::date;
    perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
    update fitur_kursi_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (t, v.versi_id);
    if lower(v.berlaku) < d then
      insert into fitur_kursi_versi (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi, mode, alasan_bersama, cakupan_jenis, cakupan_id, subcakupan, berlaku)
      values (t, v.fitur_kursi_id, v.kursi_id, v.kode_fitur, v.aksi, v.mode, v.alasan_bersama, v.cakupan_jenis, v.cakupan_id, v.subcakupan, daterange(lower(v.berlaku), d)); end if;
  end if;
  update usulan_cabut_fitur set diputus_oleh = orang_saya(), diputus_pada = clock_timestamp(), disetujui = p_setuju where (tenant_id, usulan_id) = (t, p_u);
end $$;

create function daftar_usulan_hak() returns table (id uuid, jenis text, kursi text, isi text, pengusul text, boleh boolean) language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with x as (
    select u.usulan_id id, 'PERAN' jenis, u.kursi_id k, case when u.beri then 'Beri peran ' else 'Cabut peran ' end || u.peran isi, u.pengusul p, u.dibuat_pada d
      from usulan_peran u where u.tenant_id = tenant_saya() and u.diputus_pada is null
    union all
    select u.usulan_id, 'FITUR', u.kursi_id, 'Beri fitur ' || u.kode_fitur || ' (' || lower(u.mode::text) || ', cakupan ' || lower(u.cakupan_jenis::text) || ')', u.pengusul, u.dibuat_pada
      from usulan_fitur_kursi u where u.tenant_id = tenant_saya() and u.disetujui_pada is null and u.ditolak_pada is null
    union all
    select u.usulan_id, 'CABUT', u.kursi_id, 'Cabut fitur ' || v.kode_fitur, u.pengusul, u.dibuat_pada
      from usulan_cabut_fitur u join fitur_kursi_versi v on (v.tenant_id, v.versi_id) = (u.tenant_id, u.fitur_versi_id) where u.tenant_id = tenant_saya() and u.diputus_pada is null
  )
  select x.id, x.jenis, k.nama, x.isi, o.nama, penyetuju_hak(x.k, x.p) from x join kursi k on (k.tenant_id, k.kursi_id) = (tenant_saya(), x.k) join orang o on (o.tenant_id, o.orang_id) = (tenant_saya(), x.p)
  where x.d > clock_timestamp() - interval '14 days' and (x.p = orang_saya() or penyetuju_hak(x.k, x.p) or lihat_semua_orang()) order by x.d
$$;
-- Pilihan untuk formulir; fitur bersubcakupan dan yang menunggu DPIA belum bisa diusulkan dari layar.
create function pilihan_fitur() returns table (kode text, aksi text, mode text, kelas text, modul text) language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select f.kode, a.aksi, f.mode_wajib::text, f.kelas::text, f.modul from katalog_fitur f join katalog_fitur_aksi a on a.kode = f.kode join modul_tenant m on m.tenant_id = tenant_saya() and m.modul = f.modul and m.aktif
  where f.golongan = 'KHUSUS_JABATAN' and f.jenis_sub is null and not f.wajib_dpia order by f.kode, a.aksi
$$;
create function peran_kursi() returns table (kursi_id uuid, peran text) language sql stable security definer set search_path = inti, pg_temp as $$
  select p.kursi_id, p.peran from penugasan_peran p where p.tenant_id = tenant_saya() and (lihat_semua_orang() or exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'FITUR_KURSI.SETUJUI'))
$$;
-- Wizard baru ikut memberi Direktur hak menyetujui ganti jenis hubungan kerja, dan HRD hak impor; tanpa itu perusahaan dengan dua orang buntu.
insert into wizard_hibah_awal (kode_fitur, aksi, kursi, mode) values ('KEPATUHAN.SETUJUI_ATRIBUT','JALANKAN','DIREKSI','EKSKLUSIF'), ('IMPOR.JALANKAN','JALANKAN','HRD','EKSKLUSIF');

do $$ declare t text; begin
  foreach t in array array['usulan_peran','usulan_cabut_fitur'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;
revoke execute on all functions in schema inti from public;
revoke execute on function setujui_fitur_kursi(uuid) from authenticated; -- hanya lewat putus_usulan_fitur, supaya yang ditolak tidak bisa dihidupkan
grant execute on function buat_perusahaan(text,text), ubah_unit(uuid,text,uuid,boolean,date), ubah_kursi(uuid,text,uuid,uuid,int,date), tutup_kursi(uuid,date), usul_peran(uuid,text,boolean), putus_usulan_peran(uuid,boolean),
  putus_usulan_fitur(uuid,boolean), usul_cabut_fitur(uuid), putus_cabut_fitur(uuid,boolean), daftar_usulan_hak(), pilihan_fitur(), peran_kursi() to authenticated;

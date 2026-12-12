-- Fase 0 langkah 2-3: tenant, entitas, orang, akun, sesi. Skema `inti` tidak diekspos ke Data API.
create schema if not exists extensions;
create schema inti;
create extension if not exists btree_gist with schema extensions;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
end $$;
grant usage on schema inti, extensions to authenticated;
alter default privileges revoke execute on functions from public;
set search_path = inti, extensions, pg_temp;

create domain zona_id as text check (value in ('Asia/Jakarta','Asia/Makassar','Asia/Jayapura'));

create table tenant (
  tenant_id uuid primary key default gen_random_uuid(),
  kode text not null unique check (kode ~ '^[a-z0-9-]{3,32}$'),
  nama text not null check (btrim(nama) <> ''),
  tz zona_id not null default 'Asia/Jakarta',
  tahap int not null default 0 check (tahap between 0 and 3),   -- penangguhan bertahap F19.5
  kontak_kepatuhan text not null default ''
);
create table perusahaan (
  tenant_id uuid not null references tenant, entitas_id uuid not null default gen_random_uuid(),
  nama text not null check (btrim(nama) <> ''), tz zona_id not null default 'Asia/Jakarta',
  skala_usaha text not null default 'BESAR' check (skala_usaha in ('MIKRO','KECIL','MENENGAH','BESAR')),
  jenis_badan text not null default 'SWASTA' check (jenis_badan in ('SWASTA','BUMN','BUMD')),
  risiko_k3 boolean not null default false,
  primary key (tenant_id, entitas_id)
);
create table unit_organisasi (
  tenant_id uuid not null references tenant, unit_id uuid not null default gen_random_uuid(),
  primary key (tenant_id, unit_id)
);
create table kursi (
  tenant_id uuid not null references tenant, kursi_id uuid not null default gen_random_uuid(),
  kode text not null check (btrim(kode) <> ''), nama text not null check (btrim(nama) <> ''),
  direksi boolean not null default false, fungsi_sdm boolean not null default false,
  pekerjaan_berbahaya boolean not null default false, wajib_akun boolean not null default false,
  primary key (tenant_id, kursi_id), unique (tenant_id, kode)
);
create table orang (
  tenant_id uuid not null references tenant, orang_id uuid not null default gen_random_uuid(),
  nama text not null check (btrim(nama) <> ''), nik_karyawan text not null check (btrim(nik_karyawan) <> ''),
  primary key (tenant_id, orang_id), unique (tenant_id, nik_karyawan)
);
create table akun (
  tenant_id uuid not null, akun_id uuid not null default gen_random_uuid(), orang_id uuid not null,
  status text not null default 'AKTIF' check (status in ('AKTIF','NONAKTIF','TERKUNCI')),
  mfa_terdaftar boolean not null default false,
  primary key (tenant_id, akun_id), unique (tenant_id, orang_id),
  foreign key (tenant_id, orang_id) references orang
);
create table akun_identitas (
  auth_user_id uuid not null, tenant_id uuid not null, akun_id uuid not null,
  primary key (auth_user_id, tenant_id), foreign key (tenant_id, akun_id) references akun
);
create table sesi_tenant (
  session_id uuid primary key, auth_user_id uuid not null,
  tenant_id uuid not null, akun_id uuid not null, kursi_aktif_id uuid,
  jenis text not null default 'BIASA' check (jenis in ('BIASA','SUPPORT')),
  aktivitas_terakhir timestamptz not null default clock_timestamp(),
  foreign key (tenant_id, akun_id) references akun,
  foreign key (tenant_id, kursi_aktif_id) references kursi
);
create table modul_tenant (
  tenant_id uuid not null references tenant, modul text not null,
  aktif boolean not null default false, produksi boolean not null default false,
  primary key (tenant_id, modul)
);
create table toggle_fitur (
  tenant_id uuid not null, unit_id uuid not null, kode_fitur text not null, aktif boolean not null,
  primary key (tenant_id, unit_id, kode_fitur), foreign key (tenant_id, unit_id) references unit_organisasi
);
create table register_dpia (
  dpia_id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenant,
  kode_fitur text not null, entitas_id uuid, disetujui boolean not null default false,
  foreign key (tenant_id, entitas_id) references perusahaan
);
create table ketidakhadiran (
  tenant_id uuid not null, orang_id uuid not null, berlaku daterange not null check (not isempty(berlaku)),
  foreign key (tenant_id, orang_id) references orang
);
create index on ketidakhadiran (tenant_id, orang_id);
create index on sesi_tenant (tenant_id, akun_id);

-- Claim JWT. Supabase mengisi request.jwt.claims; server aplikasi mengisinya dengan cara yang sama.
create function klaim(p text) returns text language sql stable set search_path = inti, pg_temp as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> p
$$;
create function aal_saya() returns text language sql stable security definer set search_path = inti, pg_temp as $$
  select coalesce(klaim('aal'), 'aal1')
$$;
-- Sesi sah = milik pengguna di claim dan belum menganggur 30 menit (N5). Claim saja tidak dipercaya.
create function session_saya() returns uuid language sql stable security definer set search_path = inti, pg_temp as $$
  select s.session_id from sesi_tenant s
  where s.session_id = klaim('session_id')::uuid and s.auth_user_id = klaim('sub')::uuid
    and s.aktivitas_terakhir > statement_timestamp() - interval '30 minutes'
$$;
create function saya() returns table (tenant_id uuid, akun_id uuid, orang_id uuid, kursi_aktif_id uuid)
language sql stable security definer set search_path = inti, pg_temp as $$
  select s.tenant_id, s.akun_id, a.orang_id, s.kursi_aktif_id from sesi_tenant s join akun a using (tenant_id, akun_id)
  where s.session_id = session_saya() and s.jenis = 'BIASA' and a.status in ('AKTIF','TERKUNCI')
$$;
create function tenant_saya() returns uuid language sql stable security definer set search_path = inti, pg_temp as $$ select tenant_id from saya() $$;
create function orang_saya() returns uuid language sql stable security definer set search_path = inti, pg_temp as $$ select orang_id from saya() $$;

create function masuk_tenant(p_kode text) returns uuid language plpgsql volatile security definer set search_path = inti, pg_temp as $$
declare i record;
begin
  select ai.tenant_id, ai.akun_id into i from akun_identitas ai join tenant t using (tenant_id) join akun a using (tenant_id, akun_id)
   where ai.auth_user_id = klaim('sub')::uuid and t.kode = p_kode and a.status = 'AKTIF';
  if not found then raise exception 'akun tidak tersedia di tenant ini' using errcode = '42501'; end if;
  insert into sesi_tenant (session_id, auth_user_id, tenant_id, akun_id)
  values (klaim('session_id')::uuid, klaim('sub')::uuid, i.tenant_id, i.akun_id)
  on conflict (session_id) do update set tenant_id = excluded.tenant_id, akun_id = excluded.akun_id,
    kursi_aktif_id = null, aktivitas_terakhir = clock_timestamp()
  where sesi_tenant.auth_user_id = excluded.auth_user_id;
  if not found then raise exception 'sesi milik pengguna lain' using errcode = '42501'; end if;
  return i.tenant_id;
end $$;
create function sentuh_sesi() returns boolean language plpgsql volatile security definer set search_path = inti, pg_temp as $$
begin
  update sesi_tenant set aktivitas_terakhir = clock_timestamp() where session_id = session_saya();
  return found;
end $$;

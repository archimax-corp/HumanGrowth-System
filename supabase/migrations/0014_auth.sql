-- Fase 0 langkah 5: login bawaan (F6) tanpa layanan luar. Peran `masuk` hanya boleh menjalankan fungsi di skema ini;
-- tabelnya tidak bisa dibaca peran aplikasi mana pun.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'masuk') then create role masuk nologin; end if;
end $$;
grant masuk to current_user;
create schema auth_lokal;
revoke all on schema auth_lokal from public;
grant usage on schema auth_lokal to masuk;
set search_path = auth_lokal, inti, extensions, pg_temp;

create table identitas (
  auth_user_id uuid primary key default gen_random_uuid(), jenis text not null check (jenis in ('TENANT','PLATFORM')),
  nama_pengguna text check ((jenis = 'PLATFORM') = (nama_pengguna is not null)),
  sandi text, wajib_ganti boolean not null default false, sandi_sampai timestamptz not null default 'infinity',
  aktif boolean not null default true, gagal int not null default 0, kunci_sampai timestamptz not null default '-infinity',
  mfa_rahasia bytea, mfa_aktif boolean not null default false, mfa_langkah bigint not null default 0,
  mfa_gagal int not null default 0, mfa_kunci timestamptz not null default '-infinity',
  check (not mfa_aktif or mfa_rahasia is not null)
);
create unique index on identitas (lower(nama_pengguna)) where jenis = 'PLATFORM';
create table sesi (
  session_id uuid primary key default gen_random_uuid(), auth_user_id uuid not null references identitas, token_hash bytea not null unique check (octet_length(token_hash) = 32),
  aal text not null default 'aal1' check (aal in ('aal1','aal2')), dibuat timestamptz not null default clock_timestamp(),
  kedaluwarsa timestamptz not null default clock_timestamp() + interval '12 hours', terakhir timestamptz not null default clock_timestamp(),
  dicabut boolean not null default false, ip text, agen text
);
create index on sesi (auth_user_id) where not dicabut;
create table token_sekali (
  token_hash bytea primary key check (octet_length(token_hash) = 32), auth_user_id uuid not null references identitas,
  kedaluwarsa timestamptz not null default clock_timestamp() + interval '72 hours', dipakai boolean not null default false
);
create table upaya (ip text not null, pada timestamptz not null default clock_timestamp());
create index on upaya (ip, pada);
create table pulih_mfa (
  pulih_id uuid primary key default gen_random_uuid(), tenant_id uuid not null, orang_id uuid not null, pengusul uuid not null, alasan text not null check (char_length(btrim(alasan)) >= 20),
  dibuat timestamptz not null default clock_timestamp(), penyetuju uuid, diputus timestamptz, setuju boolean,
  check (pengusul <> orang_id), check (penyetuju is null or penyetuju not in (pengusul, orang_id))
);
create unique index on pulih_mfa (tenant_id, orang_id) where diputus is null;
alter table inti.akun add column email text check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create unique index akun_email on inti.akun (tenant_id, email);

create function catat(p_aksi text, p_user uuid, p_rincian jsonb default '{}') returns void language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
begin
  insert into audit.log (tenant_id, tabel, aksi, kunci, sesudah, akun_id, kanal, ip)
  select a.tenant_id, 'auth', p_aksi, jsonb_build_object('auth_user_id', p_user), p_rincian, a.akun_id, nullif(current_setting('app.kanal', true), ''), nullif(current_setting('app.ip', true), '')
  from (select 1) x left join akun_identitas a on a.auth_user_id = p_user;
end $$;

-- Upaya dihitung SEBELUM sandi diperiksa, dengan baris terkunci: permintaan paralel tidak bisa melewati batas.
create function mulai(p_kode text, p_nama text, p_ip text) returns table (hasil text, auth_user_id uuid, sandi text) language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare i identitas; u uuid;
begin
  delete from upaya where pada < clock_timestamp() - interval '1 day';
  perform pg_advisory_xact_lock(hashtextextended('upaya:' || p_ip, 0));
  if (select count(*) from upaya where ip = p_ip and pada > clock_timestamp() - interval '15 minutes') >= 100 then return query select 'BATAS', null::uuid, null::text; return; end if;
  insert into upaya (ip) values (p_ip);
  if coalesce(p_kode, '') = '' then select x.auth_user_id into u from identitas x where x.jenis = 'PLATFORM' and lower(x.nama_pengguna) = lower(p_nama);
  else
    select k.auth_user_id into u from tenant t join akun a on a.tenant_id = t.tenant_id and a.status = 'AKTIF' join orang o on (o.tenant_id, o.orang_id) = (a.tenant_id, a.orang_id)
      join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id)
      where t.kode = lower(p_kode) and (lower(o.nik_karyawan) = lower(p_nama) or a.email = lower(p_nama)) order by (a.email is not distinct from lower(p_nama)) desc limit 1;
  end if;
  select * into i from identitas x where x.auth_user_id = u and x.aktif for update;
  if not found or i.sandi is null or i.sandi_sampai < clock_timestamp() then return query select 'SALAH', null::uuid, null::text; return; end if;
  if i.kunci_sampai > clock_timestamp() then return query select 'TERKUNCI', null::uuid, null::text; return; end if;
  update identitas x set gagal = x.gagal + 1,
    kunci_sampai = case when x.gagal + 1 >= 5 then clock_timestamp() + least(interval '15 minutes', interval '1 minute' * power(2, least(x.gagal + 1 - 5, 10))) else x.kunci_sampai end
    where x.auth_user_id = u;
  if i.gagal + 1 = 5 then perform catat('TERKUNCI', u); end if;
  return query select 'PERIKSA', u, i.sandi;
end $$;
-- Dipanggil hanya sesudah sandi cocok; p_sandi = hash yang diperiksa, supaya reset di tengah jalan menang.
create function buka(p_user uuid, p_sandi text, p_token bytea, p_ip text, p_agen text) returns uuid language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare r uuid;
begin
  update identitas set gagal = 0, kunci_sampai = '-infinity' where auth_user_id = p_user and sandi = p_sandi and aktif;
  if not found then raise exception 'masuk ditolak' using errcode = '42501'; end if;
  insert into sesi (auth_user_id, token_hash, ip, agen) values (p_user, p_token, p_ip, left(p_agen, 200)) returning session_id into r;
  perform catat('MASUK', p_user);
  return r;
end $$;
create function lihat(p_token bytea) returns table (session_id uuid, auth_user_id uuid, aal text, jenis text, wajib_ganti boolean, mfa_aktif boolean, nama text, tenant_kode text)
language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
begin
  -- menganggur 30 menit juga berlaku untuk platform; pembaruan ditulis paling sering tiap 30 detik
  update sesi s set terakhir = clock_timestamp() where s.token_hash = p_token and not s.dicabut and s.kedaluwarsa > clock_timestamp() and s.terakhir between clock_timestamp() - interval '30 minutes' and clock_timestamp() - interval '30 seconds';
  return query select s.session_id, s.auth_user_id, s.aal, i.jenis, i.wajib_ganti, i.mfa_aktif, coalesce(i.nama_pengguna, o.nama), t.kode
    from sesi s join identitas i on i.auth_user_id = s.auth_user_id and i.aktif
    left join akun_identitas k on k.auth_user_id = i.auth_user_id left join akun a on (a.tenant_id, a.akun_id) = (k.tenant_id, k.akun_id)
    left join orang o on (o.tenant_id, o.orang_id) = (a.tenant_id, a.orang_id) left join tenant t on t.tenant_id = k.tenant_id
    where s.token_hash = p_token and not s.dicabut and s.kedaluwarsa > clock_timestamp() and s.terakhir > clock_timestamp() - interval '30 minutes' limit 1;
end $$;
create function tutup(p_token bytea) returns void language sql security definer set search_path = auth_lokal, pg_temp as $$ update sesi set dicabut = true where token_hash = p_token $$;
create function cabut_lain(p_user uuid, p_kecuali uuid) returns void language sql security definer set search_path = auth_lokal, pg_temp as $$
  update sesi set dicabut = true where auth_user_id = p_user and session_id is distinct from p_kecuali and not dicabut $$;
-- Pengguna sesi; aal2 wajib bila MFA sudah aktif, kecuali untuk langkah MFA sendiri.
create function pemilik(p_token bytea, p_mfa boolean) returns sesi language plpgsql stable security definer set search_path = auth_lokal, pg_temp as $$
declare s sesi;
begin
  select x.* into s from sesi x join identitas i on i.auth_user_id = x.auth_user_id and i.aktif
    where x.token_hash = p_token and not x.dicabut and x.kedaluwarsa > clock_timestamp() and x.terakhir > clock_timestamp() - interval '30 minutes' and (not p_mfa or x.aal = 'aal2' or not i.mfa_aktif);
  if s.session_id is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  return s;
end $$;

create function sandi_saya(p_token bytea) returns text language plpgsql security definer set search_path = auth_lokal, pg_temp as $$
declare s sesi := pemilik(p_token, true); r text;
begin
  -- menebak sandi lama dari sesi curian memakai batas yang sama dengan login
  update identitas set gagal = gagal + 1, kunci_sampai = case when gagal + 1 >= 5 then clock_timestamp() + interval '15 minutes' else kunci_sampai end
    where auth_user_id = s.auth_user_id and kunci_sampai < clock_timestamp() returning sandi into r;
  return r;
end $$;
create function ganti_sandi(p_token bytea, p_lama text, p_baru text, p_token_baru bytea) returns void language plpgsql security definer set search_path = auth_lokal, pg_temp as $$
declare s sesi := pemilik(p_token, true);
begin
  update identitas set sandi = p_baru, wajib_ganti = false, sandi_sampai = 'infinity', gagal = 0, kunci_sampai = '-infinity' where auth_user_id = s.auth_user_id and sandi = p_lama;
  if not found then raise exception 'sandi berubah' using errcode = '42501'; end if;
  perform cabut_lain(s.auth_user_id, s.session_id);
  update sesi set token_hash = p_token_baru where session_id = s.session_id;
  update token_sekali set dipakai = true where auth_user_id = s.auth_user_id;
  perform catat('GANTI_SANDI', s.auth_user_id);
end $$;

create function mfa_calon(p_token bytea, p_rahasia bytea) returns void language plpgsql security definer set search_path = auth_lokal, pg_temp as $$
declare s sesi := pemilik(p_token, true);
begin
  update identitas set mfa_rahasia = p_rahasia, mfa_langkah = 0 where auth_user_id = s.auth_user_id and not mfa_aktif and not wajib_ganti;
  if not found then raise exception 'MFA sudah aktif' using errcode = '23514'; end if;
end $$;
create function mfa_lihat(p_token bytea) returns table (hasil text, auth_user_id uuid, rahasia bytea, aktif boolean, langkah bigint) language plpgsql security definer set search_path = auth_lokal, pg_temp as $$
declare s sesi := pemilik(p_token, false); i identitas;
begin
  select * into i from identitas x where x.auth_user_id = s.auth_user_id for update;
  if i.mfa_rahasia is null then return query select 'BELUM', null::uuid, null::bytea, false, 0::bigint; return; end if;
  if i.mfa_kunci > clock_timestamp() then return query select 'TERKUNCI', null::uuid, null::bytea, false, 0::bigint; return; end if;
  update identitas x set mfa_gagal = x.mfa_gagal + 1, mfa_kunci = case when x.mfa_gagal + 1 >= 5 then clock_timestamp() + least(interval '15 minutes', interval '1 minute' * power(2, least(x.mfa_gagal + 1 - 5, 10))) else x.mfa_kunci end where x.auth_user_id = s.auth_user_id;
  return query select 'PERIKSA', s.auth_user_id, i.mfa_rahasia, i.mfa_aktif, i.mfa_langkah;
end $$;
-- Kode yang sama tidak bisa dipakai dua kali (langkah waktu harus maju); token sesi dirotasi saat naik ke aal2.
create function mfa_sah(p_token bytea, p_rahasia bytea, p_langkah bigint, p_token_baru bytea) returns void language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare s sesi := pemilik(p_token, false); i identitas;
begin
  select * into i from identitas where auth_user_id = s.auth_user_id for update;
  if i.mfa_rahasia is distinct from p_rahasia or p_langkah <= i.mfa_langkah then raise exception 'kode sudah dipakai' using errcode = '42501'; end if;
  update identitas set mfa_langkah = p_langkah, mfa_gagal = 0, mfa_kunci = '-infinity', mfa_aktif = true where auth_user_id = s.auth_user_id;
  update sesi set aal = 'aal2', token_hash = p_token_baru where session_id = s.session_id;
  if not i.mfa_aktif then
    update akun a set mfa_terdaftar = true from akun_identitas k where k.auth_user_id = s.auth_user_id and (a.tenant_id, a.akun_id) = (k.tenant_id, k.akun_id);
    perform cabut_lain(s.auth_user_id, s.session_id);
    perform catat('MFA_AKTIF', s.auth_user_id);
  end if;
end $$;

create function token_info(p_hash bytea) returns table (nama text, nik text, tenant_kode text, tenant_nama text) language sql stable security definer set search_path = auth_lokal, inti, pg_temp as $$
  select o.nama, o.nik_karyawan, t.kode, t.nama from token_sekali z join akun_identitas k using (auth_user_id) join akun a on (a.tenant_id, a.akun_id) = (k.tenant_id, k.akun_id) and a.status = 'AKTIF'
  join orang o on (o.tenant_id, o.orang_id) = (a.tenant_id, a.orang_id) join tenant t on t.tenant_id = a.tenant_id
  where z.token_hash = p_hash and not z.dipakai and z.kedaluwarsa > clock_timestamp()
$$;
create function aktivasi(p_hash bytea, p_sandi text) returns void language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare u uuid;
begin
  if not exists (select 1 from token_info(p_hash)) then raise exception 'token tidak berlaku' using errcode = '22023'; end if;
  update token_sekali set dipakai = true where token_hash = p_hash and not dipakai and kedaluwarsa > clock_timestamp() returning auth_user_id into u;
  if u is null then raise exception 'token tidak berlaku' using errcode = '22023'; end if;
  update identitas set sandi = p_sandi, wajib_ganti = false, sandi_sampai = 'infinity', gagal = 0, kunci_sampai = '-infinity' where auth_user_id = u;
  update token_sekali set dipakai = true where auth_user_id = u;
  perform cabut_lain(u, null);
  perform catat('AKTIVASI', u);
end $$;
create function terbit_token(p_user uuid, p_hash bytea) returns void language plpgsql security definer set search_path = auth_lokal, pg_temp as $$
begin
  update token_sekali set dipakai = true where auth_user_id = p_user and not dipakai;
  insert into token_sekali (token_hash, auth_user_id) values (p_hash, p_user);
end $$;

-- ---------- Akun oleh HRD (F6.3-F6.5) ----------
set search_path = inti, extensions, pg_temp;
create function akun_orang(p_orang uuid) returns akun language sql stable security definer set search_path = inti, pg_temp as $$ select a from akun a where (a.tenant_id, a.orang_id) = (tenant_saya(), p_orang) $$;
create function buat_akun(p_orang uuid, p_email text, p_token bytea) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a uuid; u uuid;
begin
  if not exists (select 1 from orang where (tenant_id, orang_id) = (t, p_orang)) then raise exception 'orang tidak ditemukan' using errcode = '22023'; end if;
  insert into akun (tenant_id, orang_id, email) values (t, p_orang, nullif(lower(btrim(p_email)), '')) returning akun_id into a;
  insert into auth_lokal.identitas (jenis) values ('TENANT') returning auth_user_id into u;
  insert into akun_identitas (auth_user_id, tenant_id, akun_id) values (u, t, a);
  perform auth_lokal.terbit_token(u, p_token);
  perform auth_lokal.catat('BUAT_AKUN', u, jsonb_build_object('oleh', orang_saya()));
end $$;
create function reset_sandi(p_orang uuid, p_token bytea) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'pakai ganti sandi untuk akun sendiri' using errcode = '42501'; end if;
  if a.status is distinct from 'AKTIF' then raise exception 'akun tidak aktif' using errcode = '23514'; end if;
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  if not exists (select 1 from auth_lokal.identitas where auth_user_id = u) then raise exception 'akun ini tidak memakai sandi bawaan' using errcode = '23514'; end if;
  perform auth_lokal.terbit_token(u, p_token);
  perform auth_lokal.catat('RESET_SANDI', u, jsonb_build_object('oleh', orang_saya()));
end $$;
create function ubah_status_akun(p_orang uuid, p_aktif boolean, p_alasan text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'tidak untuk akun sendiri' using errcode = '42501'; end if;
  if a.akun_id is null then raise exception 'belum punya akun' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p_alasan, ''))) < 10 then raise exception 'alasan minimal 10 karakter' using errcode = '23514'; end if;
  update akun set status = case when p_aktif then 'AKTIF' else 'NONAKTIF' end where (tenant_id, akun_id) = (t, a.akun_id);
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  if not p_aktif then perform auth_lokal.cabut_lain(u, null); end if;
  perform auth_lokal.catat(case when p_aktif then 'AKTIFKAN' else 'NONAKTIFKAN' end, u, jsonb_build_object('oleh', orang_saya(), 'alasan', p_alasan));
end $$;
create function buka_kunci(p_orang uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'tidak untuk akun sendiri' using errcode = '42501'; end if;
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  update auth_lokal.identitas set gagal = 0, kunci_sampai = '-infinity' where auth_user_id = u;
  perform auth_lokal.catat('BUKA_KUNCI', u, jsonb_build_object('oleh', orang_saya()));
end $$;
create function keadaan_akun(p_orang uuid) returns table (status text, email text, mfa boolean, terkunci boolean, belum_aktivasi boolean, pulih_menunggu boolean) language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin
  if p_orang <> orang_saya() then perform wajib_peran('{ADMIN_HRD}'); end if;
  return query select a.status, a.email, a.mfa_terdaftar, coalesce(i.kunci_sampai > clock_timestamp(), false), coalesce(i.sandi is null, false),
    exists (select 1 from auth_lokal.pulih_mfa p where (p.tenant_id, p.orang_id) = (a.tenant_id, a.orang_id) and p.diputus is null and p.dibuat > clock_timestamp() - interval '3 days')
  from akun a left join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id) left join auth_lokal.identitas i using (auth_user_id)
  where (a.tenant_id, a.orang_id) = (tenant_saya(), p_orang) limit 1;
end $$;
-- Pemulihan MFA: dua orang, bukan pemilik akun (F6.2, AC35).
create function ajukan_pulih_mfa(p_orang uuid, p_alasan text) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); r uuid;
begin
  if not coalesce((akun_orang(p_orang)).mfa_terdaftar, false) then raise exception 'akun ini belum memakai MFA' using errcode = '23514'; end if;
  if p_orang = orang_saya() then raise exception 'tidak untuk akun sendiri' using errcode = '42501'; end if;
  update auth_lokal.pulih_mfa set diputus = clock_timestamp(), setuju = false where (tenant_id, orang_id) = (t, p_orang) and diputus is null and dibuat < clock_timestamp() - interval '3 days';
  insert into auth_lokal.pulih_mfa (tenant_id, orang_id, pengusul, alasan) values (t, p_orang, orang_saya(), p_alasan) returning pulih_id into r;
  return r;
end $$;
create function boleh_putus_pulih() returns boolean language sql stable security definer set search_path = inti, pg_temp as $$
  select aal_saya() = 'aal2' and (exists (select 1 from peran_saya() p where p = 'ADMIN_HRD') or exists (select 1 from kursi_aktif_saya() k join kursi q on (q.tenant_id, q.kursi_id) = (k.tenant_id, k.kursi_id) where q.direksi))
$$;
create function daftar_pulih_mfa() returns table (id uuid, nama text, pengusul text, alasan text, boleh boolean) language sql stable security definer set search_path = inti, pg_temp as $$
  select p.pulih_id, o.nama, q.nama, p.alasan, orang_saya() not in (p.orang_id, p.pengusul) from auth_lokal.pulih_mfa p
  join orang o on (o.tenant_id, o.orang_id) = (p.tenant_id, p.orang_id) join orang q on (q.tenant_id, q.orang_id) = (p.tenant_id, p.pengusul)
  where p.tenant_id = tenant_saya() and p.diputus is null and p.dibuat > clock_timestamp() - interval '3 days' and boleh_putus_pulih()
$$;
create function putus_pulih_mfa(p_id uuid, p_setuju boolean) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare p auth_lokal.pulih_mfa; u uuid; t uuid := tenant_saya();
begin
  select * into p from auth_lokal.pulih_mfa where pulih_id = p_id and tenant_id = t and diputus is null and dibuat > clock_timestamp() - interval '3 days' for update;
  if not found then raise exception 'permintaan tidak berlaku' using errcode = '22023'; end if;
  if not boleh_putus_pulih() or orang_saya() in (p.orang_id, p.pengusul) then raise exception 'perlu orang kedua' using errcode = '42501'; end if;
  update auth_lokal.pulih_mfa set penyetuju = orang_saya(), diputus = clock_timestamp(), setuju = p_setuju where pulih_id = p_id;
  if p_setuju then
    update akun set mfa_terdaftar = false where (tenant_id, orang_id) = (t, p.orang_id);
    for u in select k.auth_user_id from akun_identitas k join akun a on (a.tenant_id, a.akun_id) = (k.tenant_id, k.akun_id) where (a.tenant_id, a.orang_id) = (t, p.orang_id) loop
      update auth_lokal.identitas set mfa_aktif = false, mfa_rahasia = null, mfa_langkah = 0, mfa_gagal = 0, mfa_kunci = '-infinity' where auth_user_id = u;
      perform auth_lokal.cabut_lain(u, null);
      perform auth_lokal.catat('PULIH_MFA', u, jsonb_build_object('pengusul', p.pengusul, 'penyetuju', orang_saya()));
    end loop;
  end if;
end $$;

-- Kelas A (memangku kursi ber-peran, berfitur wajib MFA, direksi, atau wajib akun) wajib MFA (F6.2, F6.7).
create function wajib_mfa_saya() returns boolean language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin
  return exists (select 1 from masa_jabatan_versi m join kursi q on (q.tenant_id, q.kursi_id) = (m.tenant_id, m.kursi_id) join kursi_versi v on (v.tenant_id, v.kursi_id) = (m.tenant_id, m.kursi_id) and v.dicatat_sampai = 'infinity'
    join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (v.tenant_id, v.unit_id) and u.dicatat_sampai = 'infinity'
    join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and m.berlaku @> h.hari and v.berlaku @> h.hari and u.berlaku @> h.hari
    where m.tenant_id = tenant_saya() and m.orang_id = orang_saya() and m.dicatat_sampai = 'infinity'
      and (q.direksi or q.wajib_akun or u.wajib_akun or exists (select 1 from penugasan_peran p where (p.tenant_id, p.kursi_id) = (m.tenant_id, m.kursi_id))
        or exists (select 1 from fitur_kursi_versi f join katalog_fitur c on c.kode = f.kode_fitur where (f.tenant_id, f.kursi_id) = (m.tenant_id, m.kursi_id) and f.dicatat_sampai = 'infinity' and c.wajib_mfa)));
end $$;
-- Akun ber-MFA tidak punya sesi apa pun di basis data sebelum aal2; peran kursi juga baru berlaku di aal2.
create or replace function session_saya() returns uuid language plpgsql stable security definer set search_path = inti, pg_temp as $$
declare j jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb; r uuid;
begin
  select s.session_id into r from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
    where s.session_id = (j ->> 'session_id')::uuid and s.auth_user_id = (j ->> 'sub')::uuid and (a.status in ('AKTIF','TERKUNCI')) and (not a.mfa_terdaftar or j ->> 'aal' = 'aal2')
      and s.aktivitas_terakhir > statement_timestamp() - interval '30 minutes';
  return r;
end $$;
create or replace function peran_saya() returns setof text language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select p.peran from kursi_aktif_saya() k join penugasan_peran p using (tenant_id, kursi_id) where aal_saya() = 'aal2'
$$;
create or replace function putus_usulan_hubungan(p_u uuid, p_setuju boolean) returns jsonb language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); x usulan_hubungan; h hubungan_kerja; r jsonb := '{}';
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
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

-- ---------- Panel Super Admin (F1.1, F1.5, F7.2): tidak bisa membaca data karyawan ----------
create schema platform;
grant usage on schema platform to authenticated;
set search_path = platform, inti, extensions, pg_temp;
create function wajib() returns uuid language plpgsql stable security definer set search_path = platform, inti, pg_temp as $$
declare j jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb; r uuid;
begin
  select i.auth_user_id into r from auth_lokal.identitas i join auth_lokal.sesi s using (auth_user_id)
    where i.auth_user_id = (j ->> 'sub')::uuid and s.session_id = (j ->> 'session_id')::uuid and i.jenis = 'PLATFORM' and i.aktif and i.mfa_aktif and not i.wajib_ganti
      and s.aal = 'aal2' and not s.dicabut and s.kedaluwarsa > clock_timestamp();
  if r is null then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  return r;
end $$;
create function daftar_tenant() returns table (tenant_id uuid, kode text, nama text, modul text[], akun_aktif int, wizard text, undangan jsonb) language plpgsql stable security definer set search_path = platform, inti, pg_temp as $$
begin
  perform wajib();
  return query select t.tenant_id, t.kode, t.nama, array(select m.modul from modul_tenant m where m.tenant_id = t.tenant_id and m.aktif order by 1),
    (select count(*)::int from akun a where a.tenant_id = t.tenant_id and a.status = 'AKTIF'),
    case when w.tenant_id is null then 'TANPA' when w.selesai is not null then 'SELESAI' when w.kedaluwarsa < clock_timestamp() then 'KEDALUWARSA' else 'BERJALAN' end,
    -- hanya dua orang undangan yang dimasukkan Super Admin sendiri, selama wizard belum selesai
    case when w.selesai is null and w.tenant_id is not null then (select jsonb_agg(jsonb_build_object('orang_id', o.orang_id, 'nama', o.nama, 'aktif', i.sandi is not null, 'mfa', a.mfa_terdaftar) order by o.nama)
      from orang o join akun a on (a.tenant_id, a.orang_id) = (o.tenant_id, o.orang_id) join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id) join auth_lokal.identitas i using (auth_user_id)
      where o.tenant_id = t.tenant_id and o.orang_id in (w.orang_hrd, w.orang_direksi)) end
  from tenant t left join wizard_tenant w on w.tenant_id = t.tenant_id order by t.nama;
end $$;
create function daftar_modul() returns setof text language plpgsql stable security definer set search_path = platform, inti, pg_temp as $$ begin perform wajib(); return query select modul from katalog_modul order by 1; end $$;
create function atur_modul(p_t uuid, p_modul text, p_aktif boolean) returns void language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib();
begin
  if p_modul = 'INTI' and not p_aktif then raise exception 'modul INTI selalu aktif' using errcode = '23514'; end if;
  if not exists (select 1 from katalog_modul where modul = p_modul) then raise exception 'modul tidak dikenal' using errcode = '22023'; end if;
  insert into modul_tenant (tenant_id, modul, aktif) values (p_t, p_modul, p_aktif) on conflict (tenant_id, modul) do update set aktif = excluded.aktif;
  perform auth_lokal.catat('PLATFORM_MODUL', u, jsonb_build_object('tenant_id', p_t, 'modul', p_modul, 'aktif', p_aktif));
end $$;
-- p: {kode,nama,kontak,perusahaan,hrd:{nama,nik,email},direksi:{nama,nik,email}}
create function buat_tenant(p jsonb, p_token_hrd bytea, p_token_direksi bytea) returns uuid language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib(); t uuid; e uuid; pusat uuid := gen_random_uuid(); hrd uuid := gen_random_uuid(); kd uuid; kh uuid; o uuid[] := '{}'; x jsonb; a uuid; i uuid; mj uuid; h date; n int := 0;
begin
  if lower(btrim(p #>> '{hrd,nik}')) = lower(btrim(p #>> '{direksi,nik}')) or (nullif(p #>> '{hrd,email}', '') is not null and lower(p #>> '{hrd,email}') = lower(p #>> '{direksi,email}')) then
    raise exception 'dua undangan harus untuk dua orang berbeda' using errcode = '23514'; end if;
  insert into tenant (kode, nama, kontak_kepatuhan) values (lower(p ->> 'kode'), p ->> 'nama', coalesce(p ->> 'kontak', '')) returning tenant_id into t;
  insert into perusahaan (tenant_id, nama) values (t, p ->> 'perusahaan') returning entitas_id into e;
  h := hari_entitas(t, e);
  insert into modul_tenant (tenant_id, modul, aktif) values (t, 'INTI', true);
  insert into unit_organisasi (tenant_id, unit_id) values (t, pusat), (t, hrd);
  insert into unit_organisasi_versi (tenant_id, unit_id, induk_id, entitas_id, nama, wajib_akun, berlaku) values (t, pusat, null, e, 'Kantor Pusat', false, daterange(h, null));
  insert into unit_organisasi_versi (tenant_id, unit_id, induk_id, entitas_id, nama, wajib_akun, berlaku) values (t, hrd, pusat, e, 'Divisi HRD', true, daterange(h, null));
  insert into kursi (tenant_id, kode, nama, direksi) values (t, 'DIR-01', 'Direktur Utama', true) returning kursi_id into kd;
  insert into kursi (tenant_id, kode, nama) values (t, 'HRD-01', 'Manajer HRD') returning kursi_id into kh;
  insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku) values (t, kd, pusat, null, 'POSISI', 1, daterange(h, null));
  insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku) values (t, kh, hrd, kd, 'POSISI', 1, daterange(h, null));
  insert into penugasan_peran values (t, kh, 'ADMIN_HRD'), (t, kh, 'DATA_SENSITIF');
  foreach x in array array[p -> 'hrd', p -> 'direksi'] loop
    n := n + 1;
    insert into orang (tenant_id, nama, nik_karyawan) values (t, btrim(x ->> 'nama'), btrim(x ->> 'nik')) returning orang_id into a;
    o := o || a;
    insert into akun (tenant_id, orang_id, email) values (t, a, nullif(lower(btrim(x ->> 'email')), '')) returning akun_id into mj;
    insert into auth_lokal.identitas (jenis) values ('TENANT') returning auth_user_id into i;
    insert into akun_identitas (auth_user_id, tenant_id, akun_id) values (i, t, mj);
    perform auth_lokal.terbit_token(i, case n when 1 then p_token_hrd else p_token_direksi end);
    insert into masa_jabatan (tenant_id, kursi_id, orang_id) values (t, case n when 1 then kh else kd end, a) returning masa_jabatan_id into mj;
    insert into masa_jabatan_versi (tenant_id, masa_jabatan_id, kursi_id, orang_id, berlaku, jenis, model) values (t, mj, case n when 1 then kh else kd end, a, daterange(h, null), 'DEFINITIF', 'POSISI');
  end loop;
  insert into wizard_tenant (tenant_id, kursi_hrd, kursi_direksi, orang_hrd, orang_direksi, kedaluwarsa) values (t, kh, kd, o[1], o[2], clock_timestamp() + interval '14 days');
  perform auth_lokal.catat('PLATFORM_TENANT', u, jsonb_build_object('tenant_id', t));
  return t;
end $$;
-- Undangan ulang hanya untuk dua orang wizard yang belum pernah mengaktifkan akun.
create function undang_ulang(p_t uuid, p_orang uuid, p_token bytea) returns void language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib(); i uuid;
begin
  select d.auth_user_id into i from wizard_tenant w join akun a on a.tenant_id = w.tenant_id and a.orang_id = p_orang join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id)
    join auth_lokal.identitas d using (auth_user_id) where w.tenant_id = p_t and p_orang in (w.orang_hrd, w.orang_direksi) and w.selesai is null and w.kedaluwarsa > clock_timestamp() and d.sandi is null;
  if i is null then raise exception 'undangan tidak bisa diterbitkan ulang' using errcode = '23514'; end if;
  perform auth_lokal.terbit_token(i, p_token);
  perform auth_lokal.catat('PLATFORM_UNDANG', u, jsonb_build_object('tenant_id', p_t));
end $$;
set search_path = inti, extensions, pg_temp;
create function wizard_saya() returns table (berjalan boolean, sudah boolean, kedaluwarsa timestamptz) language sql stable security definer set search_path = inti, pg_temp as $$
  select w.selesai is null and w.kedaluwarsa > clock_timestamp(), case when orang_saya() = w.orang_hrd then w.setuju_direksi else w.setuju_hrd end, w.kedaluwarsa
  from wizard_tenant w where w.tenant_id = tenant_saya() and orang_saya() in (w.orang_hrd, w.orang_direksi)
$$;

-- ---------- Hak ----------
grant usage on schema audit to current_user;
grant insert on audit.log to current_user;
revoke execute on all functions in schema inti, auth_lokal, platform from public;
grant execute on function auth_lokal.mulai(text,text,text), auth_lokal.buka(uuid,text,bytea,text,text), auth_lokal.lihat(bytea), auth_lokal.tutup(bytea), auth_lokal.sandi_saya(bytea),
  auth_lokal.ganti_sandi(bytea,text,text,bytea), auth_lokal.mfa_calon(bytea,bytea), auth_lokal.mfa_lihat(bytea), auth_lokal.mfa_sah(bytea,bytea,bigint,bytea), auth_lokal.token_info(bytea), auth_lokal.aktivasi(bytea,text) to masuk;
grant execute on function platform.daftar_tenant(), platform.daftar_modul(), platform.atur_modul(uuid,text,boolean), platform.buat_tenant(jsonb,bytea,bytea), platform.undang_ulang(uuid,uuid,bytea) to authenticated;
grant execute on function buat_akun(uuid,text,bytea), reset_sandi(uuid,bytea), ubah_status_akun(uuid,boolean,text), buka_kunci(uuid), keadaan_akun(uuid), ajukan_pulih_mfa(uuid,text), daftar_pulih_mfa(),
  putus_pulih_mfa(uuid,boolean), wajib_mfa_saya(), wizard_saya(), wizard_setujui() to authenticated;
do $$ declare t text; begin
  foreach t in array array['identitas','sesi','token_sekali','upaya','pulih_mfa'] loop execute format('alter table auth_lokal.%I enable row level security', t); execute format('revoke all on auth_lokal.%I from public, anon, authenticated, service_role, masuk', t); end loop;
end $$;

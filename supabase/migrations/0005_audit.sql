-- Fase 0 langkah 7 (inti): audit append-only dengan segel batch per tenant (F9).
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'audit_pemilik') then create role audit_pemilik nologin; end if;
end $$;
create schema audit;
set search_path = audit, pg_temp;

create table log (
  id bigint generated always as identity primary key, tenant_id uuid, tabel text not null, aksi text not null,
  kunci jsonb not null, sebelum jsonb, sesudah jsonb,
  akun_id uuid, orang_id uuid, kursi_id uuid, kanal text, ip text,
  pada timestamptz not null default clock_timestamp(),
  tx xid8 not null default pg_current_xact_id(), epoch_kluster int not null default 1
);
create index on log (tenant_id, id);
create table segel (
  tenant_id uuid not null, nomor bigint not null, jumlah int not null, akar bytea not null, akar_sebelum bytea not null,
  pada timestamptz not null default clock_timestamp(), primary key (tenant_id, nomor)
);
create table segel_anggota (
  log_id bigint primary key, tenant_id uuid not null, nomor bigint not null,
  foreign key (tenant_id, nomor) references segel deferrable initially deferred
);
create index on segel_anggota (tenant_id, nomor);

create function tolak() returns trigger language plpgsql as $$ begin
  raise exception 'audit hanya bisa ditambah' using errcode = '23001';
end $$;
do $$ declare t text; begin
  foreach t in array array['log','segel','segel_anggota'] loop
    execute format('create trigger tolak before update or delete on audit.%I for each row execute function audit.tolak()', t);
    execute format('create trigger tolak_truncate before truncate on audit.%I for each statement execute function audit.tolak()', t);
    execute format('alter table audit.%I enable always trigger tolak', t);
    execute format('alter table audit.%I enable always trigger tolak_truncate', t);
  end loop;
end $$;

-- shortcut: kolom pribadi hanya dicatat "berubah" (tanpa nilai) sampai enkripsi per orang (§4) tersedia.
create function samarkan(p_tabel text, b jsonb) returns jsonb language sql immutable set search_path = pg_catalog, pg_temp as $$
  select case when b is null then null
    when p_tabel = 'orang' then b - 'nama' - 'nik_karyawan' else b end
$$;
create function catat() returns trigger language plpgsql security definer set search_path = audit, inti, pg_temp as $$
declare l jsonb; b jsonb; s record; k jsonb; kolom text[];
begin
  if tg_op <> 'INSERT' then l := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then b := to_jsonb(new); end if;
  select * into s from inti.saya();
  select jsonb_object_agg(a.attname, coalesce(b, l) -> a.attname) into k
    from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indrelid = tg_relid and i.indisprimary;
  if tg_op = 'UPDATE' then
    if l = b then return null; end if;
    select array_agg(e.key) into kolom from jsonb_each(b) e where e.value is distinct from l -> e.key;
    l := samarkan(tg_table_name, l); b := samarkan(tg_table_name, b) || jsonb_build_object('_berubah', to_jsonb(kolom));
  else l := samarkan(tg_table_name, l); b := samarkan(tg_table_name, b); end if;
  insert into audit.log (tenant_id, tabel, aksi, kunci, sebelum, sesudah, akun_id, orang_id, kursi_id, kanal, ip)
  values ((coalesce(to_jsonb(new), to_jsonb(old)) ->> 'tenant_id')::uuid, tg_table_name, tg_op, coalesce(k, '{}'), l, b,
          s.akun_id, s.orang_id, s.kursi_aktif_id,
          nullif(current_setting('app.kanal', true), ''), nullif(current_setting('app.ip', true), ''));
  return null;
end $$;

create function daun(x log) returns bytea language sql stable set search_path = pg_catalog, pg_temp as $$
  select sha256(convert_to(concat_ws('|', x.id, x.tenant_id, x.tabel, x.aksi, x.kunci, x.sebelum, x.sesudah, x.akun_id, x.orang_id,
    x.kursi_id, x.kanal, x.ip, extract(epoch from x.pada), x.tx, x.epoch_kluster), 'UTF8'))
$$;
-- Hanya baris dari transaksi yang sudah selesai yang disegel; satu penyegel per tenant.
create function segel_batch(p_t uuid) returns int language plpgsql security definer set search_path = audit, pg_temp as $$
declare n bigint; akar_lama bytea; akar_baru bytea; ids bigint[];
begin
  perform pg_advisory_xact_lock(hashtextextended(p_t::text || ':segel', 0));
  select nomor, akar into n, akar_lama from segel where tenant_id = p_t order by nomor desc limit 1;
  n := coalesce(n, 0) + 1; akar_lama := coalesce(akar_lama, '\x00');
  select array_agg(x.id order by x.id), sha256(akar_lama || coalesce(string_agg(daun(x), '' order by x.id), '')) into ids, akar_baru
    from log x where x.tenant_id = p_t and x.tx < pg_snapshot_xmin(pg_current_snapshot())
     and not exists (select 1 from segel_anggota a where a.log_id = x.id);
  if ids is null then return 0; end if;
  insert into segel (tenant_id, nomor, jumlah, akar, akar_sebelum) values (p_t, n, cardinality(ids), akar_baru, akar_lama);
  insert into segel_anggota (log_id, tenant_id, nomor) select unnest(ids), p_t, n;
  return cardinality(ids);
end $$;
-- Nomor segel pertama yang tidak cocok, atau NULL bila utuh. Dijalankan juga oleh pemeriksa di luar database.
create function periksa_segel(p_t uuid) returns bigint language plpgsql stable security definer set search_path = audit, pg_temp as $$
declare s segel; akar_lama bytea := '\x00'; harap bigint := 1; n int; a bytea;
begin
  for s in select * from segel where tenant_id = p_t order by nomor loop
    select count(x.id), sha256(akar_lama || coalesce(string_agg(daun(x), '' order by x.id), '')) into n, a
      from segel_anggota g left join log x on x.id = g.log_id where (g.tenant_id, g.nomor) = (p_t, s.nomor);
    if s.nomor <> harap or s.akar_sebelum <> akar_lama or n <> s.jumlah or a <> s.akar then return s.nomor; end if;
    akar_lama := s.akar; harap := harap + 1;
  end loop;
  return null;
end $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'inti' and tablename not in ('sesi_tenant') loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
  end loop;
end $$;

-- Pemilik terpisah (pagar; yang dijamin adalah deteksi lewat segel, F9.3).
grant audit_pemilik to current_user;
grant usage on schema inti to audit_pemilik;
grant create on schema audit to audit_pemilik; -- wajib bila pemasang bukan superuser (Supabase)
grant execute on function inti.saya() to audit_pemilik;
do $$ declare t text; begin
  foreach t in array array['log','segel','segel_anggota'] loop execute format('alter table audit.%I owner to audit_pemilik', t); end loop;
  foreach t in array array['tolak()','samarkan(text,jsonb)','catat()','daun(audit.log)','segel_batch(uuid)','periksa_segel(uuid)'] loop
    execute format('alter function audit.%s owner to audit_pemilik', t); end loop;
end $$;
alter schema audit owner to audit_pemilik;
revoke all on all tables in schema audit from public, authenticated, service_role, anon;

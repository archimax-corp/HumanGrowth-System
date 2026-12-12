-- Fase 0 langkah 4: atribut unit dan kursi, anti-siklus, kuota, wajib akun, jangkauan.
set search_path = inti, extensions, pg_temp;

alter table unit_organisasi_versi
  add column nama text not null check (btrim(nama) <> ''),
  add column wajib_akun boolean not null default false;
alter table kursi_versi add column kursi_atasan_id uuid,
  add foreign key (tenant_id, kursi_atasan_id) references kursi (tenant_id, kursi_id);
create index on kursi_versi (tenant_id, kursi_atasan_id) where dicatat_sampai = 'infinity';
create index on kursi_versi (tenant_id, unit_id) where dicatat_sampai = 'infinity';
create index on unit_organisasi_versi (tenant_id, induk_id) where dicatat_sampai = 'infinity';
create index on masa_jabatan_versi (tenant_id, orang_id) where dicatat_sampai = 'infinity';
create index on fitur_kursi_versi (tenant_id, kursi_id) where dicatat_sampai = 'infinity';

-- Siklus dinilai per rentang tanggal: jalan ke atas hanya lewat segmen yang beririsan.
create function tolak_siklus_kursi() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  perform kunci_fitur(new.tenant_id);
  if new.kursi_atasan_id is not null and exists (
    with recursive atas(id, r) as (
      select new.kursi_atasan_id, new.berlaku
      union
      select v.kursi_atasan_id, atas.r * v.berlaku from atas join kursi_versi v
        on v.tenant_id = new.tenant_id and v.kursi_id = atas.id and v.dicatat_sampai = 'infinity' and v.berlaku && atas.r
       where v.kursi_atasan_id is not null and atas.id <> new.kursi_id
    ) select 1 from atas where id = new.kursi_id) then
    raise exception 'garis atasan melingkar' using errcode = '23514';
  end if;
  return null;
end $$;
create trigger z_siklus after insert on kursi_versi for each row execute function tolak_siklus_kursi();
alter table kursi_versi enable always trigger z_siklus;

create function tolak_siklus_unit() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  perform kunci_fitur(new.tenant_id);
  if new.induk_id is not null and exists (
    with recursive atas(id, r) as (
      select new.induk_id, new.berlaku
      union
      select v.induk_id, atas.r * v.berlaku from atas join unit_organisasi_versi v
        on v.tenant_id = new.tenant_id and v.unit_id = atas.id and v.dicatat_sampai = 'infinity' and v.berlaku && atas.r
       where v.induk_id is not null and atas.id <> new.unit_id
    ) select 1 from atas where id = new.unit_id) then
    raise exception 'pohon unit melingkar' using errcode = '23514';
  end if;
  return null;
end $$;
create trigger a_siklus after insert on unit_organisasi_versi for each row execute function tolak_siklus_unit();
alter table unit_organisasi_versi enable always trigger a_siklus;

-- Kuota: jumlah pemangku definitif pada setiap titik waktu <= kuota kursi (F4.2). Kunci baris kursi mencegah balapan.
create function kuota_terlampaui(p_t uuid, p_k uuid) returns boolean
language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (
    select 1 from masa_jabatan_versi a
    join kursi_versi k on (k.tenant_id, k.kursi_id) = (p_t, p_k) and k.dicatat_sampai = 'infinity' and k.berlaku && a.berlaku
    cross join lateral (values (lower(a.berlaku)), (lower(k.berlaku))) titik(d)
    where (a.tenant_id, a.kursi_id) = (p_t, p_k) and a.jenis = 'DEFINITIF' and a.dicatat_sampai = 'infinity'
      and a.berlaku @> titik.d and k.berlaku @> titik.d
      and (select count(*) from masa_jabatan_versi b where (b.tenant_id, b.kursi_id) = (p_t, p_k) and b.jenis = 'DEFINITIF'
           and b.dicatat_sampai = 'infinity' and b.berlaku @> titik.d) > k.kuota)
$$;
create function jaga_kuota() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  -- NO KEY UPDATE: tidak bentrok dengan KEY SHARE milik FK, jadi dua transaksi tidak saling mengunci mati
  perform 1 from kursi where (tenant_id, kursi_id) = (new.tenant_id, new.kursi_id) for no key update;
  if kuota_terlampaui(new.tenant_id, new.kursi_id) then
    raise exception 'kuota kursi terlampaui' using errcode = '23514';
  end if;
  return null;
end $$;
create trigger z_kuota after insert on masa_jabatan_versi for each row execute function jaga_kuota();
create trigger z_kuota after insert on kursi_versi for each row execute function jaga_kuota();
alter table masa_jabatan_versi enable always trigger z_kuota;
alter table kursi_versi enable always trigger z_kuota;

-- Wajib akun (F4.5): dijaga database untuk semua jalur, bukan hanya RPC.
create function kursi_wajib_akun(p_t uuid, p_k uuid, p_r daterange) returns boolean
language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from kursi where (tenant_id, kursi_id) = (p_t, p_k) and wajib_akun)
      or exists (select 1 from kursi_versi k join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id)
                 and u.dicatat_sampai = 'infinity' and u.berlaku && k.berlaku
                 where (k.tenant_id, k.kursi_id) = (p_t, p_k) and k.dicatat_sampai = 'infinity' and k.berlaku && p_r
                   and u.berlaku && p_r and u.wajib_akun)
      or exists (select 1 from fitur_kursi_versi f where (f.tenant_id, f.kursi_id) = (p_t, p_k)
                 and f.dicatat_sampai = 'infinity' and f.berlaku && p_r)
$$;
create function pemangku_tanpa_akun(p_t uuid, p_k uuid) returns boolean
language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from masa_jabatan_versi m
    where (m.tenant_id, m.kursi_id) = (p_t, p_k) and m.dicatat_sampai = 'infinity'
      -- masa jabatan yang sudah berakhir tidak diperiksa ulang
      and (upper_inf(m.berlaku) or upper(m.berlaku) > timezone((select tz from tenant where tenant_id = p_t), clock_timestamp())::date)
      and not exists (select 1 from akun a where (a.tenant_id, a.orang_id) = (m.tenant_id, m.orang_id) and a.status = 'AKTIF')
      and kursi_wajib_akun(p_t, p_k, m.berlaku))
$$;
create function jaga_wajib_akun() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare k uuid;
begin
  if tg_table_name = 'unit_organisasi_versi' then
    for k in select v.kursi_id from kursi_versi v where (v.tenant_id, v.unit_id) = (new.tenant_id, new.unit_id) and v.dicatat_sampai = 'infinity' loop
      if pemangku_tanpa_akun(new.tenant_id, k) then raise exception 'Buat akun dulu: pemangku kursi ini belum punya akun aktif' using errcode = '23514'; end if;
    end loop;
  elsif tg_table_name = 'masa_jabatan_versi' then
    -- Copot (segmen yang sudah atau akan berakhir) tidak boleh terhalang akun yang nonaktif
    if not exists (select 1 from masa_jabatan_versi l where (l.tenant_id, l.masa_jabatan_id) = (new.tenant_id, new.masa_jabatan_id)
                   and l.versi_id <> new.versi_id)
       and not exists (select 1 from akun a where (a.tenant_id, a.orang_id) = (new.tenant_id, new.orang_id) and a.status = 'AKTIF')
       and kursi_wajib_akun(new.tenant_id, new.kursi_id, new.berlaku) then
      raise exception 'Buat akun dulu: kursi ini wajib akun' using errcode = '23514';
    end if;
  elsif pemangku_tanpa_akun(new.tenant_id, new.kursi_id) then
    raise exception 'Buat akun dulu: pemangku kursi ini belum punya akun aktif' using errcode = '23514';
  end if;
  return null;
end $$;
create trigger z_wajib_akun after insert on masa_jabatan_versi for each row execute function jaga_wajib_akun();
create trigger z_wajib_akun after insert on kursi_versi for each row execute function jaga_wajib_akun();
create trigger z_wajib_akun after insert on unit_organisasi_versi for each row execute function jaga_wajib_akun();
create trigger z_wajib_akun after insert on fitur_kursi_versi for each row execute function jaga_wajib_akun();
create trigger z_wajib_akun after update of wajib_akun on kursi for each row execute function jaga_wajib_akun();
alter table masa_jabatan_versi enable always trigger z_wajib_akun;
alter table kursi_versi enable always trigger z_wajib_akun;
alter table unit_organisasi_versi enable always trigger z_wajib_akun;
alter table fitur_kursi_versi enable always trigger z_wajib_akun;
alter table kursi enable always trigger z_wajib_akun;

-- "Hari ini" per entitas (F1.4), sekali per statement.
create function hari_ini_entitas_saya() returns table (entitas_id uuid, hari date)
language sql stable security definer set search_path = inti, pg_temp as $$
  select p.entitas_id, timezone(p.tz, statement_timestamp())::date from perusahaan p where p.tenant_id = (select tenant_saya())
$$;
-- Semua kursi di bawah kursi aktif, menurut hari ini di zona entitas masing-masing (F8.3).
create function jangkauan_saya() returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with recursive kini as materialized (
    select k.kursi_id, k.kursi_atasan_id from kursi_versi k
    join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id) and u.dicatat_sampai = 'infinity'
    join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and k.berlaku @> h.hari and u.berlaku @> h.hari
    where k.tenant_id = (select tenant_saya()) and k.dicatat_sampai = 'infinity'
  ), t(id) as (
    select kursi_id from kursi_aktif_saya()
    union
    select kini.kursi_id from t join kini on kini.kursi_atasan_id = t.id
  ) select id from t
$$;
-- Penjaga urutan gabung: perkiraan selektivitas daterange buruk, jadi tiap langkah dimaterialkan (N2, 50.000 orang).
create function orang_jangkauan_saya() returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with j as materialized (select k from jangkauan_saya() k),
  kini as materialized (
    select k.kursi_id, h.hari from kursi_versi k
    join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id) and u.dicatat_sampai = 'infinity'
    join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and k.berlaku @> h.hari and u.berlaku @> h.hari
    where k.tenant_id = (select tenant_saya()) and k.dicatat_sampai = 'infinity' and k.kursi_id in (select j.k from j)
  ), mj as materialized (
    select m.kursi_id, m.orang_id, m.berlaku from masa_jabatan_versi m
    where m.tenant_id = (select tenant_saya()) and m.dicatat_sampai = 'infinity'
  )
  select distinct mj.orang_id from mj join kini on kini.kursi_id = mj.kursi_id and mj.berlaku @> kini.hari
$$;

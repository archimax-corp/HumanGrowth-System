-- Fase 0: peran per kursi, RPC jabatan (idempotensi, dry_run, Berita Acara), RLS dan hak.
set search_path = inti, extensions, pg_temp;

-- Peran melekat ke kursi (F8.2). shortcut: cakupan baru TENANT; tambah ENTITAS/UNIT saat layar RBAC dibangun.
create table penugasan_peran (
  tenant_id uuid not null, kursi_id uuid not null, peran text not null check (peran in ('ADMIN_HRD','STAF_HRD','AUDITOR')),
  primary key (tenant_id, kursi_id, peran), foreign key (tenant_id, kursi_id) references kursi
);
create function peran_saya() returns setof text language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select p.peran from kursi_aktif_saya() k join penugasan_peran p using (tenant_id, kursi_id)
$$;
-- `in (select f())` = hashed subplan sekali per statement; `= any(array)` linear dan terlalu mahal untuk puluhan ribu butir.
create function lihat_semua_orang() returns boolean language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from peran_saya() p where p in ('ADMIN_HRD','STAF_HRD'))
$$;
create function wajib_peran(p text[]) returns uuid language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin
  if not exists (select 1 from peran_saya() x where x = any (p)) or aal_saya() <> 'aal2' then
    raise exception 'tidak berwenang' using errcode = '42501';
  end if;
  return tenant_saya();
end $$;

-- Berita Acara Serah Terima: potret saat aksi berlaku, tidak bisa diubah (F4.4).
create table berita_acara (
  tenant_id uuid not null, berita_acara_id uuid not null default gen_random_uuid(), usulan_id uuid not null unique,
  aksi text not null, kursi_id uuid not null, orang_id uuid not null,
  tanggal_berlaku date not null, dibuat_pada timestamptz not null default clock_timestamp(),
  nomor_sk text, catatan text, potret jsonb not null,
  primary key (tenant_id, berita_acara_id),
  foreign key (tenant_id, kursi_id) references kursi, foreign key (tenant_id, orang_id) references orang
);
create table konfirmasi_berita_acara (
  tenant_id uuid not null, berita_acara_id uuid not null, orang_id uuid not null,
  pada timestamptz not null default clock_timestamp(), dikonfirmasi_via text not null default 'AKUN',
  primary key (tenant_id, berita_acara_id, orang_id), foreign key (tenant_id, berita_acara_id) references berita_acara
);
create trigger jaga before update or delete on berita_acara for each row execute function tolak_ubah();
create trigger jaga before update or delete on konfirmasi_berita_acara for each row execute function tolak_ubah();
alter table berita_acara enable always trigger jaga;
alter table konfirmasi_berita_acara enable always trigger jaga;

create table idempotensi (
  tenant_id uuid not null, kunci text not null check (char_length(kunci) between 8 and 100), sidik text not null,
  hasil jsonb, dibuat_pada timestamptz not null default clock_timestamp(), primary key (tenant_id, kunci)
);
alter table usulan_jabatan add column nomor_sk text, add column catatan text;

create function isi_usulan() returns trigger language plpgsql set search_path = inti, extensions, pg_temp as $$
begin
  new.nomor_sk := nullif(current_setting('app.nomor_sk', true), '');
  new.catatan := nullif(current_setting('app.catatan', true), '');
  return new;
end $$;
create trigger a_isi before insert on usulan_jabatan for each row execute function isi_usulan();
create function terbit_berita_acara() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  if new.disetujui_pada is null or (tg_op = 'UPDATE' and old.disetujui_pada is not null) then return null; end if;
  insert into berita_acara (tenant_id, usulan_id, aksi, kursi_id, orang_id, tanggal_berlaku, nomor_sk, catatan, potret)
  select new.tenant_id, new.usulan_id, new.aksi, new.kursi_id, new.orang_id, new.mulai, new.nomor_sk, new.catatan,
    jsonb_build_object('kursi', jsonb_build_object('kode', k.kode, 'nama', k.nama), 'fitur', coalesce((
      select jsonb_agg(jsonb_build_object('kode', v.kode_fitur, 'aksi', v.aksi, 'mode', v.mode, 'cakupan', v.cakupan_jenis,
               'cakupan_id', v.cakupan_id, 'sub', v.subcakupan, 'tidak_untuk_plt', f.tidak_untuk_plt) order by v.kode_fitur)
      from fitur_kursi_versi v join katalog_fitur f on f.kode = v.kode_fitur
      where (v.tenant_id, v.kursi_id) = (new.tenant_id, new.kursi_id) and v.dicatat_sampai = 'infinity' and v.berlaku @> new.mulai), '[]'))
  from kursi k where (k.tenant_id, k.kursi_id) = (new.tenant_id, new.kursi_id);
  return null;
end $$;
create trigger z_berita after insert or update on usulan_jabatan for each row execute function terbit_berita_acara();

-- Satu pintu aksi jabatan. Klik ganda mengembalikan hasil pertama; dry_run dibatalkan lewat exception pembawa hasil.
create function aksi_jabatan(p_kunci text, p_aksi text, p_kursi uuid, p_orang uuid, p_mulai date, p_sampai date default null,
  p_pengganti uuid default null, p_nomor_sk text default null, p_catatan text default null, p_dry_run boolean default false)
returns jsonb language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya(); s text; lama idempotensi; h jsonb; langsung boolean; pesan text; sejak timestamptz := clock_timestamp();
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  if p_aksi not in ('LANTIK','COPOT','PLT','PLH','RESHUFFLE') or p_mulai is null
     or (p_aksi = 'RESHUFFLE') <> (p_pengganti is not null) or p_pengganti = p_orang then
    raise exception 'isian aksi tidak lengkap' using errcode = '22023'; end if;
  s := md5(concat_ws('|', orang_saya(), p_aksi, p_kursi, p_orang, p_mulai, p_sampai, p_pengganti, p_nomor_sk, p_catatan));
  if not p_dry_run then
    insert into idempotensi (tenant_id, kunci, sidik) values (t, p_kunci, s) on conflict do nothing;
    if not found then
      select * into lama from idempotensi where (tenant_id, kunci) = (t, p_kunci);
      if lama.sidik <> s then raise exception 'kunci dipakai untuk aksi lain' using errcode = '23505'; end if;
      return lama.hasil;
    end if;
  end if;
  perform set_config('app.nomor_sk', coalesce(p_nomor_sk, ''), true), set_config('app.catatan', coalesce(p_catatan, ''), true);
  begin
    if p_aksi = 'RESHUFFLE' then
      -- shortcut: reshuffle kursi kritis perlu satu usulan gabungan; tambah saat alur JABATAN_UBAH_KRITIS punya layar.
      if kursi_kritis(t, p_kursi, p_mulai) then
        raise exception 'reshuffle kursi kritis belum didukung; ajukan Copot lalu Lantik' using errcode = '0A000'; end if;
      perform jalankan_jabatan('COPOT', p_kursi, p_orang, p_mulai, null);
      langsung := jalankan_jabatan('LANTIK', p_kursi, p_pengganti, p_mulai, p_sampai);
      if not langsung then raise exception 'pengganti butuh persetujuan kedua' using errcode = '42501'; end if;
    else
      langsung := jalankan_jabatan(p_aksi, p_kursi, p_orang, p_mulai, p_sampai);
    end if;
    h := jsonb_build_object('langsung', langsung, 'usulan', (select jsonb_agg(usulan_id) from usulan_jabatan
          where tenant_id = t and kursi_id = p_kursi and dibuat_pada >= sejak and pengusul = orang_saya()));
    if p_dry_run then raise exception 'DRY' using errcode = 'DRY01', detail = h::text; end if;
  exception when sqlstate 'DRY01' then
    get stacked diagnostics pesan = pg_exception_detail;
    return pesan::jsonb || '{"dry_run": true}';
  end;
  update idempotensi set hasil = h where (tenant_id, kunci) = (t, p_kunci);
  return h;
end $$;

create function konfirmasi_ba(p_id uuid) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  insert into konfirmasi_berita_acara (tenant_id, berita_acara_id, orang_id)
  select b.tenant_id, b.berita_acara_id, orang_saya() from berita_acara b
  where (b.tenant_id, b.berita_acara_id) = (tenant_saya(), p_id)
    and (b.orang_id = orang_saya() or exists (select 1 from kursi_aktif_saya() k where k.kursi_id = b.kursi_id))
  on conflict do nothing;
end $$;

-- RPC struktur untuk Admin HRD
create function buat_orang(p_nama text, p_nik text) returns uuid language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare r uuid; t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin insert into orang (tenant_id, nama, nik_karyawan) values (t, p_nama, p_nik) returning orang_id into r; return r; end $$;
create function buat_unit(p_nama text, p_entitas uuid, p_induk uuid, p_mulai date, p_wajib_akun boolean default false) returns uuid
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare r uuid; t uuid := wajib_peran('{ADMIN_HRD}');
begin
  insert into unit_organisasi (tenant_id) values (t) returning unit_id into r;
  insert into unit_organisasi_versi (tenant_id, unit_id, induk_id, entitas_id, nama, wajib_akun, berlaku)
  values (t, r, p_induk, p_entitas, p_nama, p_wajib_akun, daterange(p_mulai, null));
  return r;
end $$;
create function buat_kursi(p_kode text, p_nama text, p_unit uuid, p_atasan uuid, p_mulai date, p_kuota int default 1) returns uuid
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare r uuid; t uuid := wajib_peran('{ADMIN_HRD}');
begin
  insert into kursi (tenant_id, kode, nama) values (t, p_kode, p_nama) returning kursi_id into r;
  insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku)
  values (t, r, p_unit, p_atasan, (case when p_kuota > 1 then 'KUOTA' else 'POSISI' end)::model_staffing, p_kuota, daterange(p_mulai, null));
  return r;
end $$;
-- Pindah atasan/unit bertanggal efektif: tutup versi lama, sisip dua segmen (F2.3)
create function pindah_kursi(p_kursi uuid, p_unit uuid, p_atasan uuid, p_mulai date) returns void
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare v kursi_versi; t uuid := wajib_peran('{ADMIN_HRD}');
begin
  perform kunci_fitur(t);
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  select * into v from kursi_versi where (tenant_id, kursi_id) = (t, p_kursi) and dicatat_sampai = 'infinity' and berlaku @> p_mulai for update;
  if not found then raise exception 'kursi tidak berlaku pada tanggal itu' using errcode = '22023'; end if;
  update kursi_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (t, v.versi_id);
  if lower(v.berlaku) < p_mulai then
    insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku)
    values (t, p_kursi, v.unit_id, v.kursi_atasan_id, v.model, v.kuota, daterange(lower(v.berlaku), p_mulai));
  end if;
  insert into kursi_versi (tenant_id, kursi_id, unit_id, kursi_atasan_id, model, kuota, berlaku)
  values (t, p_kursi, p_unit, p_atasan, v.model, v.kuota, daterange(p_mulai, upper(v.berlaku)));
end $$;

-- Fungsi pemicu dari DDL kanonik dikunci search_path-nya agar tidak bergantung pada pemanggil.
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'inti' and not coalesce(p.proconfig::text like '%search_path%', false) loop
    execute format('alter function %s set search_path = inti, extensions, pg_temp', f);
  end loop;
end $$;

-- Audit untuk tabel baru
do $$ declare t text; begin
  foreach t in array array['penugasan_peran','berita_acara','konfirmasi_berita_acara'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
  end loop;
end $$;

-- RLS: semua tabel tertutup; authenticated hanya membaca, tulis lewat RPC.
do $$ declare t record; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'inti' and c.relkind = 'r' loop
    execute format('alter table inti.%I enable row level security', t.relname);
  end loop;
end $$;
revoke all on all tables in schema inti from public, anon, authenticated, service_role;
do $$ declare t text; begin
  foreach t in array array['perusahaan','unit_organisasi_versi','kursi','kursi_versi','modul_tenant','toggle_fitur','fitur_kursi_versi'] loop
    execute format('create policy baca on inti.%I for select to authenticated using (tenant_id = (select inti.tenant_saya()))', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
end $$;
grant select on katalog_fitur, katalog_modul, tenant, orang, masa_jabatan_versi, berita_acara, usulan_jabatan, konfirmasi_berita_acara to authenticated;
create policy baca on katalog_fitur for select to authenticated using (true);
create policy baca on katalog_modul for select to authenticated using (true);
create policy baca on tenant for select to authenticated using (tenant_id = (select tenant_saya()));
create policy baca on orang for select to authenticated using (tenant_id = (select tenant_saya()) and (
  (select lihat_semua_orang()) or orang_id = (select orang_saya()) or orang_id in (select orang_jangkauan_saya())));
create policy baca on masa_jabatan_versi for select to authenticated using (tenant_id = (select tenant_saya()) and (
  (select lihat_semua_orang()) or orang_id = (select orang_saya()) or kursi_id in (select jangkauan_saya())));
create policy baca on berita_acara for select to authenticated using (tenant_id = (select tenant_saya()) and (
  (select lihat_semua_orang()) or orang_id = (select orang_saya()) or kursi_id in (select jangkauan_saya())));
create policy baca on usulan_jabatan for select to authenticated using (tenant_id = (select tenant_saya()) and (
  pengusul = (select orang_saya()) or exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'JABATAN.SETUJUI_KRITIS')));
create policy baca on konfirmasi_berita_acara for select to authenticated using (tenant_id = (select tenant_saya()) and (
  (select lihat_semua_orang()) or orang_id = (select orang_saya())));

revoke execute on all functions in schema inti from public;
revoke execute on function jalankan_jabatan(text,uuid,uuid,date,date) from authenticated;   -- hanya lewat aksi_jabatan
grant execute on function klaim(text), aal_saya(), tenant_saya(), orang_saya(), masuk_tenant(text), sentuh_sesi(), peran_saya(), lihat_semua_orang(),
  jangkauan_saya(), orang_jangkauan_saya(), hari_ini_entitas_saya(), konfirmasi_ba(uuid), buat_orang(text,text),
  buat_unit(text,uuid,uuid,date,boolean), buat_kursi(text,text,uuid,uuid,date,int), pindah_kursi(uuid,uuid,uuid,date),
  aksi_jabatan(text,text,uuid,uuid,date,date,uuid,text,text,boolean) to authenticated;

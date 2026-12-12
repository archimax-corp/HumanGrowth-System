-- Fase 0 langkah 3 (b): data SPESIFIK terenkripsi (F5.2, F8.4, F9.2, F13.3). Database hanya menyimpan ciphertext;
-- kunci per orang ada di penyimpanan terpisah di luar cadangan basis data ini.
set search_path = inti, extensions, pg_temp;

alter table penugasan_peran drop constraint penugasan_peran_peran_check;
alter table penugasan_peran add constraint penugasan_peran_peran_check check (peran in ('ADMIN_HRD','STAF_HRD','AUDITOR','DATA_SENSITIF'));
insert into aturan (kode, versi, berlaku, nilai, dasar_hukum, sifat, mode, status_verifikasi) values
('BATAS_BUKA_SENSITIF_PER_JAM',1,'[2000-01-01,)','{"maks":60}','Kebijakan platform','KP','INFO','KEBIJAKAN_PLATFORM');

create table orang_sensitif (
  tenant_id uuid not null, orang_id uuid not null,
  jenis text not null check (jenis in ('NIK_KTP','NPWP','STATUS_PTKP','AGAMA','REKENING','DISABILITAS')),
  isi bytea not null check (octet_length(isi) between 30 and 4096), kunci_id uuid not null,
  akhir2 text check (akhir2 ~ '^\d{2}$'), indeks bytea check (octet_length(indeks) = 32), diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, orang_id, jenis), foreign key (tenant_id, orang_id) references orang,
  check (akhir2 is null or jenis in ('NIK_KTP','NPWP','REKENING')), check ((indeks is null) or jenis in ('NIK_KTP','NPWP'))
);
create unique index orang_sensitif_indeks on orang_sensitif (tenant_id, jenis, indeks);
create table daftar_penghapusan (
  tenant_id uuid not null, orang_id uuid not null, tujuan text not null check (tujuan in ('SENSITIF','KINERJA','BIOMETRIK')),
  alasan text not null check (char_length(btrim(alasan)) >= 10), pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, orang_id, tujuan, pada), foreign key (tenant_id, orang_id) references orang
);
create trigger jaga before update or delete on daftar_penghapusan for each row execute function tolak_ubah();
alter table daftar_penghapusan enable always trigger jaga;

-- Log akses baca ikut tabel audit yang append-only dan disegel (F9.2, F9.3).
create function audit.catat_baca(p_t uuid, p_tabel text, p_kunci jsonb, p_rincian jsonb) returns void language plpgsql security definer set search_path = audit, inti, pg_temp as $$
declare s record;
begin
  select * into s from inti.saya();
  insert into audit.log (tenant_id, tabel, aksi, kunci, sesudah, akun_id, orang_id, kursi_id, kanal, ip)
  values (p_t, p_tabel, 'BACA', p_kunci, p_rincian, s.akun_id, s.orang_id, s.kursi_aktif_id, nullif(current_setting('app.kanal', true), ''), nullif(current_setting('app.ip', true), ''));
end $$;
create function audit.jumlah_baca(p_t uuid, p_akun uuid, p_sejak timestamptz) returns int language sql stable security definer set search_path = audit, pg_temp as $$
  select count(*)::int from audit.log where tenant_id = p_t and akun_id = p_akun and aksi = 'BACA' and pada >= p_sejak
$$;
create index log_baca on audit.log (tenant_id, akun_id, pada) where aksi = 'BACA';
create view audit.log_akses_baca with (security_invoker = true) as select id, tenant_id, tabel, kunci, sesudah rincian, akun_id, orang_id, kursi_id, pada from audit.log where aksi = 'BACA';
alter function audit.catat_baca(uuid,text,jsonb,jsonb) owner to audit_pemilik;
alter function audit.jumlah_baca(uuid,uuid,timestamptz) owner to audit_pemilik;
alter view audit.log_akses_baca owner to audit_pemilik;
revoke all on audit.log_akses_baca from public, anon, authenticated, service_role;
revoke execute on function audit.catat_baca(uuid,text,jsonb,jsonb), audit.jumlah_baca(uuid,uuid,timestamptz) from public;

-- Catat lebih dulu, lalu batasi laju per akun. Kunci advisory membuat hitungan tidak bisa dilewati lewat permintaan paralel.
create function catat_dan_batasi(p_orang uuid, p_jenis text, p_untuk text, p_alasan text) returns boolean language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare s record; maks int := ((aturan_berlaku('BATAS_BUKA_SENSITIF_PER_JAM', statement_timestamp()::date)).nilai ->> 'maks')::int; lewat boolean;
begin
  select * into s from saya();
  perform pg_advisory_xact_lock(hashtextextended(s.akun_id::text || ':baca', 0));
  lewat := audit.jumlah_baca(s.tenant_id, s.akun_id, clock_timestamp() - interval '1 hour') >= maks;
  perform audit.catat_baca(s.tenant_id, 'orang_sensitif', jsonb_build_object('orang_id', p_orang, 'jenis', p_jenis), jsonb_build_object('untuk', p_untuk, 'alasan', p_alasan, 'ditolak', lewat));
  return not lewat;
end $$;
create function wajib_sensitif() returns uuid language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
begin return wajib_peran('{DATA_SENSITIF}'); end $$;

-- Galat tidak dilempar untuk duplikat dan batas laju: transaksi harus commit supaya catatannya tidak hilang.
create function simpan_sensitif(p_orang uuid, p_jenis text, p_isi bytea, p_kunci uuid, p_akhir2 text, p_indeks bytea) returns text
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_sensitif();
begin
  if p_orang = orang_saya() then raise exception 'tidak boleh mengubah data sendiri' using errcode = '42501'; end if;
  if not exists (select 1 from orang where (tenant_id, orang_id) = (t, p_orang)) then raise exception 'orang tidak ditemukan' using errcode = '22023'; end if;
  if p_indeks is not null and not catat_dan_batasi(p_orang, p_jenis, 'CEK_DUPLIKAT', null) then return 'BATAS_LAJU'; end if;
  begin
    insert into orang_sensitif (tenant_id, orang_id, jenis, isi, kunci_id, akhir2, indeks) values (t, p_orang, p_jenis, p_isi, p_kunci, p_akhir2, p_indeks)
    on conflict (tenant_id, orang_id, jenis) do update set isi = excluded.isi, kunci_id = excluded.kunci_id, akhir2 = excluded.akhir2, indeks = excluded.indeks, diubah_pada = clock_timestamp();
  exception when unique_violation then return 'DUPLIKAT';
  end;
  return 'OK';
end $$;
create function buka_sensitif(p_orang uuid, p_jenis text, p_alasan text) returns table (hasil text, isi bytea, kunci_id uuid)
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := tenant_saya();
begin
  if t is null then raise exception 'sesi tidak sah' using errcode = '42501'; end if;
  if p_orang <> orang_saya() then
    perform wajib_sensitif();
    if char_length(btrim(coalesce(p_alasan, ''))) < 10 then raise exception 'alasan membuka data minimal 10 karakter' using errcode = '23514'; end if;
  end if;
  if not catat_dan_batasi(p_orang, p_jenis, 'BUKA', p_alasan) then return query select 'BATAS_LAJU'::text, null::bytea, null::uuid; return; end if;
  return query select 'OK'::text, s.isi, s.kunci_id from orang_sensitif s where (s.tenant_id, s.orang_id, s.jenis) = (t, p_orang, p_jenis);
end $$;
create function sensitif_tersamar(p_orang uuid) returns table (jenis text, akhir2 text) language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select s.jenis, s.akhir2 from orang_sensitif s where s.tenant_id = (select tenant_saya()) and s.orang_id = p_orang
    and ((select lihat_semua_orang()) or p_orang = (select orang_saya()))
$$;
-- Dipanggil job platform sesudah kunci dimusnahkan di penyimpanan kunci; tidak diberikan ke pengguna (alur permintaan subjek data menyusul).
create function catat_penghapusan(p_t uuid, p_orang uuid, p_tujuan text, p_alasan text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  insert into daftar_penghapusan (tenant_id, orang_id, tujuan, alasan) values (p_t, p_orang, p_tujuan, p_alasan);
  if p_tujuan = 'SENSITIF' then update orang_sensitif set indeks = null, akhir2 = null where (tenant_id, orang_id) = (p_t, p_orang); end if;
end $$;

do $$ declare t text; begin
  foreach t in array array['orang_sensitif','daftar_penghapusan'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;
revoke execute on all functions in schema inti from public;
grant execute on function simpan_sensitif(uuid,text,bytea,uuid,text,bytea), buka_sensitif(uuid,text,text), sensitif_tersamar(uuid) to authenticated;

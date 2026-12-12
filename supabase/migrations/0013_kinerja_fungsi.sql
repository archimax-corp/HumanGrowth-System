-- Fungsi SQL ber-SET/SECURITY DEFINER tidak pernah di-inline dan direncanakan ulang pada SETIAP panggilan. Yang dipanggil per baris
-- (audit, impor) ditulis ulang sebagai plpgsql supaya rencananya tersimpan. Isi dan wewenangnya tidak berubah.
set search_path = inti, extensions, pg_temp;

create or replace function klaim(p text) returns text language plpgsql stable set search_path = inti, pg_temp as $$
begin return nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> p; end $$;
create or replace function session_saya() returns uuid language plpgsql stable security definer set search_path = inti, pg_temp as $$
declare j jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb; r uuid;
begin
  select s.session_id into r from sesi_tenant s where s.session_id = (j ->> 'session_id')::uuid and s.auth_user_id = (j ->> 'sub')::uuid
    and s.aktivitas_terakhir > statement_timestamp() - interval '30 minutes';
  return r;
end $$;
create or replace function saya() returns table (tenant_id uuid, akun_id uuid, orang_id uuid, kursi_aktif_id uuid)
language plpgsql stable security definer set search_path = inti, pg_temp as $$
declare v uuid := session_saya();
begin
  return query select s.tenant_id, s.akun_id, a.orang_id, s.kursi_aktif_id from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
    where s.session_id = v and s.jenis = 'BIASA' and a.status in ('AKTIF','TERKUNCI');
end $$;
create or replace function tenant_saya() returns uuid language plpgsql stable security definer set search_path = inti, pg_temp as $$
declare r uuid; begin select s.tenant_id into r from saya() s; return r; end $$;
create or replace function orang_saya() returns uuid language plpgsql stable security definer set search_path = inti, pg_temp as $$
declare r uuid; begin select s.orang_id into r from saya() s; return r; end $$;

create or replace function aturan_berlaku(p_kode text, p_tgl date) returns aturan language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare r aturan; begin select * into r from aturan a where a.kode = p_kode and a.berlaku @> p_tgl; return r; end $$;
create or replace function hari_entitas(p_t uuid, p_e uuid) returns date language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare r date; begin select timezone(tz, statement_timestamp())::date into r from perusahaan where (tenant_id, entitas_id) = (p_t, p_e); return r; end $$;
create or replace function turunan_paket(p jsonb, p_jenis text, p_mulai date) returns jsonb language plpgsql stable set search_path = inti, extensions, pg_temp as $$
begin
  if p ->> 'tanggal_selesai' is null and p ->> 'durasi_bulan' is not null then
    p := p || jsonb_build_object('tanggal_selesai', to_char(p_mulai + make_interval(months => (p ->> 'durasi_bulan')::int) - interval '1 day', 'YYYY-MM-DD')); end if;
  if p ->> 'kategori_pph21' is null then
    p := p || jsonb_build_object('kategori_pph21', case
      when p_jenis in ('MAGANG','INTERNSHIP','PKL') then 'PESERTA_KEGIATAN' when p_jenis = 'TENAGA_AHLI' then 'BUKAN_PEGAWAI'
      when p_jenis = 'ALIH_DAYA' then 'DITANGGUNG_VENDOR' when p_jenis = 'DIREKSI_KOMISARIS' and p ->> 'pola_bayar' is distinct from 'BULANAN' then 'KOMISARIS'
      when p ->> 'pola_bayar' = 'BULANAN' and coalesce(p ->> 'pola_kerja', 'PENUH_WAKTU') <> 'PARUH_WAKTU' then 'PEGAWAI_TETAP' else 'PEGAWAI_TIDAK_TETAP' end); end if;
  return p;
end $$;
create or replace function isi_template(p_versi uuid, p_mulai date) returns jsonb language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare t record; r jsonb;
begin
  select y.jenis_dasar, v.nilai into t from template_status_pekerja_versi v join template_status_pekerja y using (template_id)
    where v.template_versi_id = p_versi and (v.tenant_id is null or v.tenant_id = tenant_saya());
  if not found then return null; end if;
  select coalesce(jsonb_object_agg(e.key, case when e.value #>> '{}' ~ '^@[A-Z0-9_]+\.[a-z_]+$'
      then coalesce((aturan_berlaku(split_part(substr(e.value #>> '{}', 2), '.', 1), p_mulai)).nilai -> split_part(e.value #>> '{}', '.', 2), 'null')
      else e.value end), '{}') into r from jsonb_each(t.nilai) e;
  return turunan_paket(r, t.jenis_dasar, p_mulai);
end $$;
create or replace function field_manual(p_paket jsonb, p_tv uuid, p_jenis text, p_mulai date) returns text[] language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare acuan jsonb; hitung jsonb; r text[];
begin
  if p_tv is null then return '{}'; end if;
  -- field turunan dibandingkan dengan hasil hitung dari isian lain, bukan dengan template
  acuan := coalesce(isi_template(p_tv, p_mulai), '{}') - array['tanggal_selesai','kategori_pph21'];
  hitung := turunan_paket(p_paket - 'tanggal_selesai', p_jenis, p_mulai) -> 'tanggal_selesai';
  acuan := acuan || jsonb_build_object('tanggal_selesai', hitung, 'kategori_pph21', turunan_paket(p_paket - 'kategori_pph21', p_jenis, p_mulai) -> 'kategori_pph21');
  select coalesce(array_agg(f.kode order by f.kode), '{}') into r from katalog_field_paket f where coalesce(p_paket -> f.kode, 'null') <> coalesce(acuan -> f.kode, 'null');
  return r;
end $$;
create or replace function audit.samarkan(p_tabel text, b jsonb) returns jsonb language plpgsql immutable set search_path = pg_catalog, pg_temp as $$
begin
  return case when b is null then null
    when p_tabel = 'orang' then b - array['nama','nik_karyawan','email_kerja','telepon_kerja']
    when p_tabel = 'orang_profil' then b - array['jenis_kelamin','tanggal_lahir','tka','email_pribadi','telepon_pribadi','alamat']
    when p_tabel = 'orang_sensitif' then b - array['isi','akhir2','indeks']
    when p_tabel = 'hubungan_kerja_versi' then b - array['alasan_berhenti']
    when p_tabel = 'usulan_hubungan' then b - array['isi','bukti']
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;
revoke execute on all functions in schema inti from public;

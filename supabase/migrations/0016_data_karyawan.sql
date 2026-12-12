-- Data karyawan lengkap: profil diperluas, foto, dan jejak asal data dari aplikasi lain (impor JSON Archimax).
set search_path = inti, extensions, pg_temp;

alter table orang_profil add column nama_panggilan text, add column tempat_lahir text, add column kewarganegaraan text, add column status_perkawinan text check (status_perkawinan in ('BELUM_MENIKAH','MENIKAH','CERAI_HIDUP','CERAI_MATI')),
  add column jumlah_anak int check (jumlah_anak between 0 and 30), add column jumlah_pasangan int check (jumlah_pasangan between 0 and 4), add column alamat_domisili text,
  add column pendidikan_terakhir text, add column nama_institusi text, add column pengalaman_kerja text, add column golongan text,
  add column kontak_darurat_nama text, add column kontak_darurat_hp text, add column nik_lama text, add column id_mesin_absen text;
-- Golongan darah = data kesehatan; DATA_ASAL = baris asli dari aplikasi lama, utuh. Keduanya hanya ciphertext.
alter table orang_sensitif drop constraint orang_sensitif_jenis_check, drop constraint orang_sensitif_isi_check;
alter table orang_sensitif add constraint orang_sensitif_jenis_check check (jenis in ('NIK_KTP','NPWP','STATUS_PTKP','AGAMA','REKENING','DISABILITAS','GOLONGAN_DARAH','DATA_ASAL')),
  add constraint orang_sensitif_isi_check check (octet_length(isi) between 30 and case when jenis = 'DATA_ASAL' then 65536 else 4096 end);

create table orang_asal (
  tenant_id uuid not null, sumber text not null check (char_length(sumber) between 1 and 60), id_asal text not null check (char_length(id_asal) between 1 and 100), orang_id uuid not null,
  primary key (tenant_id, sumber, id_asal), unique (tenant_id, sumber, orang_id), foreign key (tenant_id, orang_id) references orang
);
create table orang_foto (
  tenant_id uuid not null, orang_id uuid not null, url_asal text check (url_asal ~ '^https://' and char_length(url_asal) <= 500), isi bytea check (octet_length(isi) <= 5242880),
  tipe text check (tipe in ('image/jpeg','image/png','image/webp')), gagal text, diubah_pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, orang_id), foreign key (tenant_id, orang_id) references orang, check ((isi is null) = (tipe is null))
);

-- hanya_kosong: melengkapi isian kosong tanpa menimpa yang sudah ada. Kunci yang tidak dikirim tidak disentuh.
create function tulis_profil(t uuid, o uuid, p jsonb, hanya_kosong boolean) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare k record; nilai text;
begin
  if (p ->> 'tanggal_lahir')::date >= (now() at time zone 'Asia/Jakarta')::date then raise exception 'tanggal lahir tidak sah' using errcode = '23514'; end if;
  insert into orang_profil (tenant_id, orang_id) values (t, o) on conflict do nothing;
  for k in select a.attname kolom, format_type(a.atttypid, a.atttypmod) tipe from pg_attribute a
    where a.attrelid = 'inti.orang_profil'::regclass and a.attnum > 0 and not a.attisdropped and a.attname not in ('tenant_id','orang_id') and p ? a.attname loop
    nilai := nullif(btrim(p ->> k.kolom), '');
    if k.kolom = 'tka' then nilai := coalesce(nilai, 'false'); if hanya_kosong then continue; end if; end if;
    execute format('update inti.orang_profil set %1$I = $3::%2$s where (tenant_id, orang_id) = ($1, $2)' || case when hanya_kosong then ' and %1$I is null' else '' end, k.kolom, k.tipe) using t, o, nilai;
  end loop;
end $$;
create function catat_asal(t uuid, o uuid, a jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  insert into orang_asal (tenant_id, sumber, id_asal, orang_id) values (t, a ->> 'sumber', a ->> 'id', o) on conflict do nothing;
  if not exists (select 1 from orang_asal where (tenant_id, sumber, id_asal, orang_id) = (t, a ->> 'sumber', a ->> 'id', o)) then raise exception 'data asal ini sudah terhubung ke orang lain' using errcode = '23514'; end if;
  if a ->> 'foto' is not null then insert into orang_foto (tenant_id, orang_id, url_asal) values (t, o, a ->> 'foto') on conflict do nothing; end if;
end $$;
create or replace function simpan_profil(p_orang uuid, p jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin
  if p_orang = orang_saya() then raise exception 'tidak boleh mengubah data sendiri' using errcode = '42501'; end if;
  if not exists (select 1 from orang where (tenant_id, orang_id) = (t, p_orang)) then raise exception 'orang tidak ditemukan' using errcode = '22023'; end if;
  perform tulis_profil(t, p_orang, p, false);
  update orang set nama = coalesce(nullif(btrim(p ->> 'nama'), ''), nama), email_kerja = case when p ? 'email_kerja' then nullif(p ->> 'email_kerja', '') else email_kerja end,
    telepon_kerja = case when p ? 'telepon_kerja' then nullif(p ->> 'telepon_kerja', '') else telepon_kerja end where (tenant_id, orang_id) = (t, p_orang);
end $$;
-- Orang yang sudah ada dan cocok dengan berkas: hanya isian kosong yang dilengkapi. Berlaku juga untuk pengimpor sendiri karena tidak ada yang ditimpa; hubungan kerja dan data sensitifnya tetap tertutup.
create function lengkapi_orang(p_orang uuid, p_profil jsonb, p_asal jsonb) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin
  if not exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'IMPOR.JALANKAN') then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  if not exists (select 1 from orang where (tenant_id, orang_id) = (t, p_orang)) then raise exception 'orang tidak ditemukan' using errcode = '22023'; end if;
  perform tulis_profil(t, p_orang, p_profil, true);
  update orang set email_kerja = coalesce(email_kerja, nullif(p_profil ->> 'email_kerja', '')), telepon_kerja = coalesce(telepon_kerja, nullif(p_profil ->> 'telepon_kerja', '')) where (tenant_id, orang_id) = (t, p_orang);
  perform catat_asal(t, p_orang, p_asal);
end $$;

create or replace function impor_karyawan(p_sidik text, p_berkas text, p_baris jsonb, p_alasan jsonb, p_kering boolean) returns jsonb
-- Rencana kueri dibuat saat tabel masih kecil lalu dipakai ulang untuk ribuan baris; tanpa ini tiap baris membaca seluruh tabel dan waktunya kuadratik.
language plpgsql security definer set search_path = inti, extensions, pg_temp set enable_seqscan = off set jit = off as $$
declare t uuid := tenant_saya(); saya uuid := orang_saya(); b jsonb; s jsonb; o uuid; e record; tp record; r jsonb; galat jsonb := '[]'; n int := 0; usulan int := 0; aturan_n jsonb := '{}';
  langgar jsonb := '{}'; kurang jsonb := '{}'; k uuid; x jsonb; kd text; ps text; bt text; batch uuid := gen_random_uuid(); boleh_s boolean; boleh_e uuid[]; jenis text; label uuid; hasil jsonb; maks jsonb; 
begin
  if t is null or aal_saya() <> 'aal2' then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  select coalesce(array_agg(p.entitas_id), '{}') into boleh_e from perusahaan p where p.tenant_id = t and exists (select 1 from fitur_khusus_saya('WEB') f
    where f.kode_fitur = 'IMPOR.JALANKAN' and (f.cakupan_jenis = 'TENANT' or f.cakupan_id = p.entitas_id));
  if boleh_e = '{}' then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  maks := (aturan_berlaku('BATAS_IMPOR_PER_JAM', statement_timestamp()::date)).nilai;
  if jsonb_typeof(p_baris) is distinct from 'array' or jsonb_array_length(p_baris) not between 1 and (maks ->> 'baris')::int then
    raise exception 'jumlah baris harus 1 sampai %', maks ->> 'baris' using errcode = '22023'; end if;
  boleh_s := exists (select 1 from peran_saya() p where p = 'DATA_SENSITIF');
  perform pg_advisory_xact_lock(hashtextextended(t::text || ':impor', 0));
  if exists (select 1 from batch_impor where (tenant_id, sidik) = (t, p_sidik)) then raise exception 'berkas ini sudah pernah diimpor' using errcode = '23514'; end if;

  begin
    insert into batch_impor (tenant_id, batch_id, sidik, berkas, jumlah, oleh) values (t, batch, p_sidik, left(p_berkas, 200), jsonb_array_length(p_baris), saya);
    for b in select value from jsonb_array_elements(p_baris) loop
      begin
        n := n + 1; o := (b ->> 'orang_id')::uuid;
        select p.entitas_id into e from perusahaan p where p.tenant_id = t and lower(p.nama) = lower(b ->> 'entitas');
        if not found then raise exception 'perusahaan "%" tidak dikenal', b ->> 'entitas' using errcode = '22023'; end if;
        if e.entitas_id <> all (boleh_e) then raise exception 'Anda tidak berwenang mengimpor ke perusahaan ini' using errcode = '42501'; end if;
        -- kolom jenis menerima kode jenis dasar, nama jenis dasar, atau label perusahaan
        jenis := null; label := null;
        if b ->> 'jenis' is not null then
          select j.kode into jenis from jenis_dasar j where lower(b ->> 'jenis') in (lower(j.kode), lower(j.label));
          if jenis is null then select l.jenis_dasar, l.label_id into jenis, label from label_jenis l where l.tenant_id = t and lower(l.nama) = lower(b ->> 'jenis'); end if;
          if jenis is null then raise exception 'jenis hubungan kerja "%" tidak dikenal', b ->> 'jenis' using errcode = '22023'; end if;
        end if;
        tp := null;
        if b ->> 'template' is not null then
          select v.template_versi_id tv, y.jenis_dasar into tp from template_status_pekerja y join template_status_pekerja_versi v using (template_id)
            where y.kode = upper(b ->> 'template') and (y.tenant_id = t or y.tenant_id is null) order by y.tenant_id nulls last, v.nomor desc limit 1;
          if not found then raise exception 'kode template "%" tidak dikenal', b ->> 'template' using errcode = '22023'; end if;
          if jenis is not null and jenis <> tp.jenis_dasar then raise exception 'template "%" bukan untuk jenis ini', b ->> 'template' using errcode = '22023'; end if;
          jenis := tp.jenis_dasar;
        elsif jenis is not null then
          select v.template_versi_id tv, y.jenis_dasar into tp from template_status_pekerja y join template_status_pekerja_versi v using (template_id)
            where y.tenant_id is null and y.jenis_dasar = jenis order by v.nomor desc limit 1;
        else raise exception 'isi jenis hubungan kerja atau kode template' using errcode = '22023'; end if;

        insert into orang (tenant_id, orang_id, nama, nik_karyawan, email_kerja, telepon_kerja)
        values (t, o, b ->> 'nama', b ->> 'nik', b -> 'profil' ->> 'email_kerja', b -> 'profil' ->> 'telepon_kerja');
        perform tulis_profil(t, o, coalesce(b -> 'profil', '{}'), false);
        if b -> 'asal' is not null then perform catat_asal(t, o, b -> 'asal'); end if;
        for s in select value from jsonb_array_elements(coalesce(b -> 'sensitif', '[]')) loop
          if not boleh_s then raise exception 'kolom data sensitif hanya untuk pemegang peran DATA_SENSITIF' using errcode = '42501'; end if;
          insert into orang_sensitif (tenant_id, orang_id, jenis, isi, kunci_id, akhir2, indeks)
          values (t, o, s ->> 'jenis', decode(s ->> 'isi', 'base64'), (s ->> 'kunci_id')::uuid, s ->> 'akhir2', decode(s ->> 'indeks', 'base64'));
        end loop;
        -- karyawan nonaktif dari aplikasi lama: orangnya tersimpan, tanpa hubungan kerja aktif dan jabatan
        if b -> 'tanpa_hubungan' = 'true' then insert into baris_impor values (t, batch, (b ->> 'baris')::int, o); continue; end if;
        r := simpan_hubungan_inti(t, saya, jsonb_build_object('orang_id', o, 'entitas_id', e.entitas_id, 'jenis_dasar', jenis, 'label_id', label, 'template_versi_id', tp.tv,
          'status', coalesce(b ->> 'status', 'AKTIF'), 'berlaku', b ->> 'mulai', 'alasan', coalesce(p_alasan, '{}'),
          -- kolom berkas mengalahkan template; tanggal selesai dihitung ulang bila hanya durasi yang diisi
          'paket', (isi_template(tp.tv, (b ->> 'mulai')::date) - case when b -> 'paket' ? 'durasi_bulan' then 'tanggal_selesai' else '' end
                     - case when b -> 'paket' ?| array['pola_bayar','pola_kerja'] then 'kategori_pph21' else '' end) || coalesce(b -> 'paket', '{}')), false);
        for x in select value from jsonb_array_elements(r -> 'pelanggaran') loop
          langgar := langgar || jsonb_build_object(x ->> 'kode', x); aturan_n := aturan_n || jsonb_build_object(x ->> 'kode', coalesce((aturan_n ->> (x ->> 'kode'))::int, 0) + 1);
        end loop;
        for x in select value from jsonb_array_elements(coalesce(r -> 'butuh_alasan', '[]')) loop kurang := kurang || jsonb_build_object(x #>> '{}', true); end loop;
        if b ->> 'kursi' is not null then
          select q.kursi_id into k from kursi q where q.tenant_id = t and lower(q.kode) = lower(b ->> 'kursi');
          if not found then raise exception 'kode kursi "%" tidak dikenal', b ->> 'kursi' using errcode = '22023'; end if;
          -- orang hasil impor belum punya akun (AC2); kursi berfitur khusus juga wajib akun
          if kursi_wajib_akun(t, k, daterange(coalesce((b ->> 'mulai_jabatan')::date, (b ->> 'mulai')::date), null)) then
            raise exception 'Buat akun dulu: kursi ini wajib akun' using errcode = '23514'; end if;
          if not jalankan_jabatan('LANTIK', k, o, coalesce((b ->> 'mulai_jabatan')::date, (b ->> 'mulai')::date), null) then usulan := usulan + 1; end if;
        end if;
        insert into baris_impor values (t, batch, (b ->> 'baris')::int, o);
      exception when others then
        get stacked diagnostics kd = returned_sqlstate, ps = message_text, bt = constraint_name;
        -- gangguan sementara bukan salah baris: seluruh batch diulang, jangan dilaporkan sebagai galat isian
        if kd like '40%' or kd like '53%' or kd like '57%' or kd like 'XX%' then raise; end if;
        galat := galat || jsonb_build_array(jsonb_build_object('baris', (b ->> 'baris')::int, 'nik', b ->> 'nik', 'pesan', pesan_impor(kd, ps, bt)));
      end;
    end loop;
    hasil := jsonb_build_object('jumlah', n, 'galat', galat, 'usulan', usulan, 'butuh_alasan', (select coalesce(jsonb_agg(z order by z), '[]') from jsonb_object_keys(kurang) z),
      'pelanggaran', (select coalesce(jsonb_agg(value || jsonb_build_object('jumlah', (aturan_n ->> key)::int) order by key), '[]') from jsonb_each(langgar)));
    if p_kering or galat <> '[]' or kurang <> '{}' then raise exception 'BATAL' using errcode = 'DRY01', detail = hasil::text; end if;
  exception when sqlstate 'DRY01' then
    get stacked diagnostics ps = pg_exception_detail;
    hasil := ps::jsonb || '{"tersimpan": false}';
  end;
  return coalesce('{"tersimpan": true}'::jsonb || hasil, hasil);
end $$;

-- ---------- Foto ----------
create function foto_menunggu(p_batas int) returns table (orang_id uuid, url text) language plpgsql stable security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin return query select f.orang_id, f.url_asal from orang_foto f where f.tenant_id = t and f.isi is null and f.gagal is null and f.url_asal is not null order by f.orang_id limit least(p_batas, 50); end $$;
create function simpan_foto(p_orang uuid, p_isi bytea, p_tipe text, p_gagal text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD,STAF_HRD}');
begin
  insert into orang_foto (tenant_id, orang_id, isi, tipe, gagal) values (t, p_orang, p_isi, p_tipe, left(p_gagal, 200))
  on conflict (tenant_id, orang_id) do update set isi = coalesce(excluded.isi, orang_foto.isi), tipe = coalesce(excluded.tipe, orang_foto.tipe), gagal = excluded.gagal, diubah_pada = clock_timestamp();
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
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;
do $$ declare t text; begin
  foreach t in array array['orang_asal','orang_foto'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
    execute format('grant select on inti.%I to authenticated', t);
  end loop;
end $$;
create policy baca on orang_asal for select to authenticated using (tenant_id = (select tenant_saya()) and (select lihat_semua_orang()));
create policy baca on orang_foto for select to authenticated using (tenant_id = (select tenant_saya()) and ((select lihat_semua_orang()) or orang_id = (select orang_saya()) or orang_id in (select orang_jangkauan_saya())));
revoke execute on all functions in schema inti from public;
grant execute on function lengkapi_orang(uuid,jsonb,jsonb), foto_menunggu(int), simpan_foto(uuid,bytea,text,text) to authenticated;

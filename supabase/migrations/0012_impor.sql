-- Fase 0: impor karyawan (F5.4). Semua masuk atau tidak sama sekali; galat dan peringatan dikembalikan per baris.
set search_path = inti, extensions, pg_temp;

insert into aturan (kode, versi, berlaku, nilai, dasar_hukum, sifat, mode, status_verifikasi) values
('BATAS_IMPOR_PER_JAM',1,'[2000-01-01,)','{"maks":20,"baris":10000}','Kebijakan platform','KP','INFO','KEBIJAKAN_PLATFORM');
create table batch_impor (
  tenant_id uuid not null references tenant, batch_id uuid not null default gen_random_uuid(), sidik text not null check (sidik ~ '^[0-9a-f]{64}$'),
  berkas text not null, jumlah int not null check (jumlah > 0), oleh uuid not null, pada timestamptz not null default clock_timestamp(),
  primary key (tenant_id, batch_id), unique (tenant_id, sidik), foreign key (tenant_id, oleh) references orang
);
create table baris_impor (
  tenant_id uuid not null, batch_id uuid not null, baris int not null, orang_id uuid not null,
  primary key (tenant_id, batch_id, baris), foreign key (tenant_id, batch_id) references batch_impor, foreign key (tenant_id, orang_id) references orang
);
create trigger jaga before update or delete on batch_impor for each row execute function tolak_ubah();
create trigger jaga before update or delete on baris_impor for each row execute function tolak_ubah();
alter table batch_impor enable always trigger jaga;
alter table baris_impor enable always trigger jaga;

create function pesan_impor(p_kode text, p_pesan text, p_batas text) returns text language sql immutable set search_path = inti, pg_temp as $$
  select case
    when p_batas like '%nik_karyawan%' then 'NIK karyawan sudah dipakai'
    when p_batas = 'orang_sensitif_indeks' then 'NIK KTP atau NPWP sudah tercatat pada orang lain'
    when p_kode = '23P01' then 'kursi sudah terisi pada tanggal itu'
    when p_kode in ('23514','22023','42501') then p_pesan
    when p_kode like '22%' or p_kode in ('23502','23503') then 'isian tidak sah'
    else 'tidak bisa diproses (' || p_kode || ')' end
$$;

-- p_baris: [{baris, orang_id, nik, nama, entitas, jenis, template, mulai, status, kursi, paket, profil, sensitif:[{jenis,isi,kunci_id,akhir2,indeks}]}]
-- Dipanggil sekali untuk pratinjau (p_kering) dan sekali untuk menjalankan. Baris diproses di subtransaksi supaya satu galat tidak menyembunyikan galat lain.
create function impor_karyawan(p_sidik text, p_berkas text, p_baris jsonb, p_alasan jsonb, p_kering boolean) returns jsonb
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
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
        insert into orang_profil (tenant_id, orang_id, jenis_kelamin, tanggal_lahir, tka, email_pribadi, telepon_pribadi, alamat)
        values (t, o, b -> 'profil' ->> 'jenis_kelamin', (b -> 'profil' ->> 'tanggal_lahir')::date, coalesce((b -> 'profil' ->> 'tka')::boolean, false),
                b -> 'profil' ->> 'email_pribadi', b -> 'profil' ->> 'telepon_pribadi', b -> 'profil' ->> 'alamat');
        for s in select value from jsonb_array_elements(coalesce(b -> 'sensitif', '[]')) loop
          if not boleh_s then raise exception 'kolom data sensitif hanya untuk pemegang peran DATA_SENSITIF' using errcode = '42501'; end if;
          insert into orang_sensitif (tenant_id, orang_id, jenis, isi, kunci_id, akhir2, indeks)
          values (t, o, s ->> 'jenis', decode(s ->> 'isi', 'base64'), (s ->> 'kunci_id')::uuid, s ->> 'akhir2', decode(s ->> 'indeks', 'base64'));
        end loop;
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
-- Dicatat di transaksi tersendiri sebelum impor dijalankan, supaya impor yang dibatalkan tetap terhitung.
create function catat_impor(p_sidik text, p_jumlah int, p_kering boolean) returns boolean language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare s record; maks int := ((aturan_berlaku('BATAS_IMPOR_PER_JAM', statement_timestamp()::date)).nilai ->> 'maks')::int; n int;
begin
  select * into s from saya();
  if s.tenant_id is null or aal_saya() <> 'aal2' or not exists (select 1 from fitur_khusus_saya('WEB') f where f.kode_fitur = 'IMPOR.JALANKAN') then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(s.akun_id::text || ':impor', 0));
  n := audit.jumlah_impor(s.tenant_id, s.akun_id, clock_timestamp() - interval '1 hour');
  perform audit.catat_baca(s.tenant_id, 'batch_impor', jsonb_build_object('sidik', p_sidik), jsonb_build_object('untuk', 'IMPOR', 'jumlah', p_jumlah, 'pratinjau', p_kering, 'ditolak', n >= maks));
  return n < maks;
end $$;
create function audit.jumlah_impor(p_t uuid, p_akun uuid, p_sejak timestamptz) returns int language sql stable security definer set search_path = audit, pg_temp as $$
  select count(*)::int from audit.log where tenant_id = p_t and akun_id = p_akun and aksi = 'BACA' and tabel = 'batch_impor' and pada >= p_sejak
$$;
-- Hitungan buka data sensitif tidak tercampur dengan impor.
create or replace function audit.jumlah_baca(p_t uuid, p_akun uuid, p_sejak timestamptz) returns int language sql stable security definer set search_path = audit, pg_temp as $$
  select count(*)::int from audit.log where tenant_id = p_t and akun_id = p_akun and aksi = 'BACA' and tabel = 'orang_sensitif' and pada >= p_sejak
$$;
alter function audit.jumlah_impor(uuid,uuid,timestamptz) owner to audit_pemilik;
revoke execute on function audit.jumlah_impor(uuid,uuid,timestamptz), audit.jumlah_baca(uuid,uuid,timestamptz) from public;

do $$ declare t text; begin
  foreach t in array array['batch_impor','baris_impor'] loop
    execute format('create trigger zz_audit after insert or update or delete on inti.%I for each row execute function audit.catat()', t);
    execute format('alter table inti.%I enable always trigger zz_audit', t);
    execute format('alter table inti.%I enable row level security', t);
    execute format('revoke all on inti.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;
grant select on batch_impor to authenticated;
create policy baca on batch_impor for select to authenticated using (tenant_id = (select tenant_saya()) and (select lihat_semua_orang()));
revoke execute on all functions in schema inti from public;
grant execute on function impor_karyawan(text,text,jsonb,jsonb,boolean), catat_impor(text,int,boolean) to authenticated;

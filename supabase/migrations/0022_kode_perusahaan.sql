-- Kode perusahaan dibuat otomatis: tahun, bulan, lalu nomor urut 4 angka yang mulai lagi dari 0001 tiap bulan, misalnya 2026120001
-- (permintaan pemilik 14 Desember 2026). Kode lama tetap berlaku. Sama dengan 0014 selain kodenya; isian "kode" diabaikan.
set search_path = platform, inti, extensions, pg_temp;
create or replace function platform.buat_tenant(p jsonb, p_token_hrd bytea, p_token_direksi bytea) returns uuid language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib(); t uuid; e uuid; pusat uuid := gen_random_uuid(); hrd uuid := gen_random_uuid(); kd uuid; kh uuid; o uuid[] := '{}'; x jsonb; a uuid; i uuid; mj uuid; h date; n int := 0;
  awalan text := to_char(clock_timestamp() at time zone 'Asia/Jakarta', 'YYYYMM'); nomor int;
begin
  if lower(btrim(p #>> '{hrd,nik}')) = lower(btrim(p #>> '{direksi,nik}')) or (nullif(p #>> '{hrd,email}', '') is not null and lower(p #>> '{hrd,email}') = lower(p #>> '{direksi,email}')) then
    raise exception 'dua undangan harus untuk dua orang berbeda' using errcode = '23514'; end if;
  -- Kunci ini membuat dua pendaftaran bersamaan mengantre, jadi nomornya tidak pernah kembar.
  perform pg_advisory_xact_lock(hashtext('platform.buat_tenant'));
  select coalesce(max(right(kode, 4)::int), 0) + 1 into nomor from tenant where kode ~ ('^' || awalan || '[0-9]{4}$');
  if nomor > 9999 then raise exception 'nomor urut bulan ini habis' using errcode = '54000'; end if;
  insert into tenant (kode, nama, kontak_kepatuhan) values (awalan || lpad(nomor::text, 4, '0'), p ->> 'nama', coalesce(p ->> 'kontak', '')) returning tenant_id into t;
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

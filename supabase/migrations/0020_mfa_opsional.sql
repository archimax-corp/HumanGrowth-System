-- MFA menjadi pilihan tiap orang (keputusan pemilik 14 Desember 2026). Akun tanpa MFA cukup memakai kata sandi.
-- Akun yang sudah memasang MFA tidak berubah: sebelum kodenya benar, sesinya tidak punya hak apa pun.
set search_path = inti, extensions, pg_temp;

-- 'aal2' berarti "semua langkah masuk yang dipasang orang ini sudah dilewati". Semua RPC dan RLS memeriksa lewat fungsi ini.
create or replace function aal_saya() returns text language plpgsql stable security definer set search_path = inti, pg_temp as $$
begin
  if klaim('aal') = 'aal2' or exists (select 1 from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
    where s.session_id = klaim('session_id')::uuid and s.auth_user_id = klaim('sub')::uuid and not a.mfa_terdaftar) then return 'aal2'; end if;
  return 'aal1';
end $$;
-- p_mfa tidak lagi menyaring pemegang kursi; parameternya tetap karena dipakai banyak fungsi.
create or replace function orang_efektif(p_t uuid, p_o uuid, p_d date, p_mfa boolean) returns boolean
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  -- TERKUNCI hanya menolak login baru, jadi tetap efektif (tidak menyalakan CADANGAN)
  select exists (select 1 from akun a where (a.tenant_id, a.orang_id) = (p_t, p_o) and a.status in ('AKTIF','TERKUNCI'))
     and not exists (select 1 from ketidakhadiran h where (h.tenant_id, h.orang_id) = (p_t, p_o) and h.berlaku @> p_d)
$$;
-- Hanya dipanggil versi aplikasi sebelum migrasi ini.
create or replace function wajib_mfa_saya() returns boolean language sql immutable as $$ select false $$;
-- Sama dengan 0017, tanpa syarat MFA terdaftar.
create or replace function wizard_setujui() returns boolean
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; w wizard_tenant; g record; r uuid;
begin
  select s.tenant_id, a.orang_id into saya from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
   where s.session_id = session_saya() and s.jenis = 'BIASA' and a.status = 'AKTIF' and aal_saya() = 'aal2';
  select * into w from wizard_tenant where tenant_id = saya.tenant_id for update;
  if not found or w.selesai is not null or clock_timestamp() > w.kedaluwarsa or saya.orang_id not in (w.orang_hrd, w.orang_direksi) then
    raise exception 'wizard tidak berlaku' using errcode = '42501'; end if;
  -- masing-masing menyetujui hibah kursi milik yang lain
  update wizard_tenant set setuju_hrd = setuju_hrd or saya.orang_id = orang_direksi,
                           setuju_direksi = setuju_direksi or saya.orang_id = orang_hrd
   where tenant_id = w.tenant_id returning * into w;
  if not (w.setuju_hrd and w.setuju_direksi) then return false; end if;
  if w.orang_hrd not in (select pemegang_kursi(w.tenant_id, w.kursi_hrd, clock_timestamp(), true, true))
     or w.orang_direksi not in (select pemegang_kursi(w.tenant_id, w.kursi_direksi, clock_timestamp(), true, true)) then
    raise exception 'kedua orang belum efektif' using errcode = '42501'; end if;
  if exists (select 1 from wizard_hibah_awal a join wizard_hibah_awal b using (kursi)
             where a.kode_fitur = 'JABATAN.LANTIK' and b.kode_fitur = 'FITUR_KURSI.SETUJUI') then
    raise exception 'pemegang Lantik tidak boleh menyetujui hibah' using errcode = '23514'; end if;
  for g in select * from wizard_hibah_awal order by (mode = 'CADANGAN'), kode_fitur loop
    r := gen_random_uuid();
    insert into fitur_kursi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi)
    values (w.tenant_id, r, case g.kursi when 'HRD' then w.kursi_hrd else w.kursi_direksi end, g.kode_fitur, g.aksi);
    insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,alasan_bersama,cakupan_jenis,cakupan_id,berlaku)
    values (w.tenant_id, r, case g.kursi when 'HRD' then w.kursi_hrd else w.kursi_direksi end, g.kode_fitur, g.aksi, g.mode, case when g.mode = 'BERSAMA' then 'Hibah awal dari wizard perusahaan baru' end,
            'TENANT', w.tenant_id, daterange(timezone((select tz from tenant where tenant_id = w.tenant_id), clock_timestamp())::date, null));
  end loop;
  update wizard_tenant set selesai = clock_timestamp() where tenant_id = w.tenant_id;
  return true;
end $$;
create or replace function platform.wajib() returns uuid language plpgsql stable security definer set search_path = platform, inti, pg_temp as $$
declare j jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb; r uuid;
begin
  select i.auth_user_id into r from auth_lokal.identitas i join auth_lokal.sesi s using (auth_user_id)
    where i.auth_user_id = (j ->> 'sub')::uuid and s.session_id = (j ->> 'session_id')::uuid and i.jenis = 'PLATFORM' and i.aktif and not i.wajib_ganti
      and (s.aal = 'aal2' or not i.mfa_aktif) and not s.dicabut and s.kedaluwarsa > clock_timestamp();
  if r is null then raise exception 'tidak berwenang' using errcode = '42501'; end if;
  return r;
end $$;

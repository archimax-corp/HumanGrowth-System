-- Hapus karyawan (permintaan pemilik 14 Desember 2026). Riwayat jabatan, kontrak, dan audit append-only dan wajib disimpan,
-- jadi barisnya ditandai dan disembunyikan dari semua daftar, bukan dibuang. Kueri baru yang tidak lewat RLS `orang` harus menyaring dihapus_pada.
set search_path = inti, extensions, pg_temp;
alter table orang add column dihapus_pada timestamptz;
drop policy baca on orang;
create policy baca on orang for select to authenticated using (tenant_id = (select tenant_saya()) and dihapus_pada is null and (
  (select lihat_semua_orang()) or orang_id = (select orang_saya()) or orang_id in (select orang_jangkauan_saya())));

-- Layar yang belum dimuat ulang atau usulan lama tidak boleh menempatkan orang yang sudah dihapus.
create function tolak_orang_dihapus() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  perform 1 from orang where (tenant_id, orang_id) = (new.tenant_id, new.orang_id) and dihapus_pada is null for key share;
  if not found then raise exception 'karyawan ini sudah dihapus' using errcode = '23514'; end if;
  return new;
end $$;
create trigger b_dihapus before insert on masa_jabatan for each row execute function tolak_orang_dihapus();
create trigger b_dihapus before insert on akun for each row execute function tolak_orang_dihapus();
alter table masa_jabatan enable always trigger b_dihapus;
alter table akun enable always trigger b_dihapus;

-- p_nik diketik pengguna sebagai penegasan. NIK, email masuk, dan data asal impor dilepas supaya orang yang sama bisa didaftarkan lagi.
create function hapus_orang(p_orang uuid, p_nik text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); o orang; m record; hari date;
begin
  if p_orang = orang_saya() then raise exception 'tidak boleh menghapus data sendiri' using errcode = '23514'; end if;
  select * into o from orang where (tenant_id, orang_id) = (t, p_orang) and dihapus_pada is null for update;
  if not found then raise exception 'karyawan tidak ditemukan atau sudah dihapus' using errcode = '23514'; end if;
  if lower(btrim(coalesce(p_nik, ''))) <> lower(btrim(o.nik_karyawan)) then raise exception 'NIK yang diketik tidak sama' using errcode = '23514'; end if;
  perform wajib_bukan_wizard(t, p_orang);
  select timezone(tz, clock_timestamp())::date into hari from tenant where tenant_id = t;
  for m in select v.kursi_id, greatest(hari, lower(v.berlaku)) mulai, k.nama from masa_jabatan_versi v join kursi k using (tenant_id, kursi_id)
    where (v.tenant_id, v.orang_id) = (t, p_orang) and v.dicatat_sampai = 'infinity' and (upper_inf(v.berlaku) or upper(v.berlaku) > hari) loop
    if kursi_kritis(t, m.kursi_id, m.mulai) then
      raise exception 'jabatan % memegang wewenang penting. Copot dulu lewat Bagan; sesudah disetujui, karyawan ini bisa dihapus', m.nama using errcode = '23514'; end if;
    perform jalankan_jabatan('COPOT', m.kursi_id, p_orang, m.mulai, null);
  end loop;
  if exists (select 1 from akun where (tenant_id, orang_id) = (t, p_orang)) then
    perform ubah_status_akun(p_orang, false, 'Karyawan dihapus');
    update akun set email = null where (tenant_id, orang_id) = (t, p_orang);
  end if;
  delete from usulan_jabatan where (tenant_id, orang_id) = (t, p_orang) and disetujui_pada is null;
  update usulan_hubungan set diputus_pada = clock_timestamp(), disetujui = false where (tenant_id, orang_id) = (t, p_orang) and diputus_pada is null;
  delete from orang_asal where (tenant_id, orang_id) = (t, p_orang);
  delete from orang_foto where (tenant_id, orang_id) = (t, p_orang);
  update orang_sensitif set indeks = null where (tenant_id, orang_id) = (t, p_orang) and indeks is not null;
  update orang set dihapus_pada = clock_timestamp(), nik_karyawan = nik_karyawan || ' #' || orang_id where (tenant_id, orang_id) = (t, p_orang);
end $$;
revoke execute on function tolak_orang_dihapus(), hapus_orang(uuid,text) from public;
grant execute on function hapus_orang(uuid,text) to authenticated;

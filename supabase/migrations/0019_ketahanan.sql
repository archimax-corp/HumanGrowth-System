-- Perbaikan sebelum dipakai umum: batas masuk per jaringan, penyiapan perusahaan oleh dua orang, dan akun mantan karyawan.
set search_path = auth_lokal, inti, extensions, pg_temp;

-- Batas 100 per IP ditujukan untuk tebakan. Masuk yang berhasil tidak dihitung, supaya satu kantor di belakang satu IP tidak terblokir saat jam masuk.
create function lepas_upaya(p_ip text, p_jumlah int) returns void language sql security definer set search_path = auth_lokal, pg_temp as $$
  delete from upaya where ctid = any(array(select ctid from upaya where ip = p_ip order by pada desc limit p_jumlah)) $$;
create or replace function buka(p_user uuid, p_sandi text, p_token bytea, p_ip text, p_agen text) returns uuid language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare r uuid;
begin
  update identitas set gagal = 0, kunci_sampai = '-infinity' where auth_user_id = p_user and sandi = p_sandi and aktif;
  if not found then raise exception 'masuk ditolak' using errcode = '42501'; end if;
  insert into sesi (auth_user_id, token_hash, ip, agen) values (p_user, p_token, p_ip, left(p_agen, 200)) returning session_id into r;
  perform lepas_upaya(p_ip, 1);
  perform catat('MASUK', p_user);
  return r;
end $$;
-- Sama dengan 0018, ditambah lepas_upaya. Kode email menghitung dua kali (kirim dan periksa); Google tidak menghitung sama sekali.
create or replace function email_terbukti(p_email text, p_kode text, p_cara text, p_token bytea, p_ip text, p_agen text) returns text language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare u uuid[];
begin
  if p_cara is null or p_cara not in ('GOOGLE', 'EMAIL', 'LUPA') then raise exception 'cara tidak dikenal' using errcode = '22023'; end if;
  select array_agg(d.auth_user_id) into u from akun a join tenant t on t.tenant_id = a.tenant_id join akun_identitas i on (i.tenant_id, i.akun_id) = (a.tenant_id, a.akun_id)
    join identitas d on d.auth_user_id = i.auth_user_id and d.aktif
    where a.status = 'AKTIF' and a.email = lower(p_email) and (coalesce(btrim(p_kode), '') = '' or t.kode = lower(btrim(p_kode)));
  if u is null then return 'BELUM'; end if;
  if cardinality(u) > 1 then return 'GANDA'; end if;
  if p_cara = 'LUPA' then
    perform terbit_token(u[1], p_token);
    update token_sekali set kedaluwarsa = clock_timestamp() + interval '30 minutes' where token_hash = p_token;
    perform catat('LUPA_SANDI', u[1]);
  else
    insert into sesi (auth_user_id, token_hash, ip, agen) values (u[1], p_token, p_ip, left(p_agen, 200));
    perform catat('MASUK', u[1], jsonb_build_object('cara', p_cara));
  end if;
  if p_cara <> 'GOOGLE' then perform lepas_upaya(p_ip, 2); end if;
  return 'OK';
end $$;

-- ---------- Penyiapan perusahaan harus tetap dua orang ----------
set search_path = inti, extensions, pg_temp;
-- Tanpa pagar ini Manajer HRD bisa mengambil alih akun Direktur yang belum ber-MFA, lalu menyetujui hak untuk dirinya sendiri.
create function wajib_bukan_wizard(p_t uuid, p_orang uuid) returns void language plpgsql stable security definer set search_path = inti, pg_temp as $$
begin
  if exists (select 1 from wizard_tenant w where w.tenant_id = p_t and w.selesai is null and p_orang in (w.orang_hrd, w.orang_direksi)) then
    raise exception 'penyiapan perusahaan belum selesai; kode dan email orang ini hanya bisa diurus Super Admin' using errcode = '23514'; end if;
end $$;
create or replace function reset_sandi(p_orang uuid, p_token bytea) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'pakai ganti sandi untuk akun sendiri' using errcode = '42501'; end if;
  perform wajib_bukan_wizard(t, p_orang);
  if a.status is distinct from 'AKTIF' then raise exception 'akun tidak aktif' using errcode = '23514'; end if;
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  if not exists (select 1 from auth_lokal.identitas where auth_user_id = u) then raise exception 'akun ini tidak memakai sandi bawaan' using errcode = '23514'; end if;
  perform auth_lokal.terbit_token(u, p_token);
  perform auth_lokal.catat('RESET_SANDI', u, jsonb_build_object('oleh', orang_saya()));
end $$;
create or replace function ubah_email_akun(p_orang uuid, p_email text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'tidak untuk akun sendiri' using errcode = '42501'; end if;
  perform wajib_bukan_wizard(t, p_orang);
  if a.akun_id is null then raise exception 'belum punya akun' using errcode = '22023'; end if;
  update akun set email = nullif(lower(btrim(p_email)), '') where (tenant_id, akun_id) = (t, a.akun_id);
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  perform auth_lokal.cabut_lain(u, null);
  update auth_lokal.token_sekali z set dipakai = true from auth_lokal.identitas i where z.auth_user_id = u and i.auth_user_id = u and i.sandi is not null and not z.dipakai;
  perform auth_lokal.catat('UBAH_EMAIL', u, jsonb_build_object('oleh', orang_saya()));
end $$;
-- Sebelum MFA aktif akun ini belum punya wewenang apa pun, jadi kode baru dari Super Admin tidak membuka data karyawan.
create or replace function platform.undang_ulang(p_t uuid, p_orang uuid, p_token bytea) returns void language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib(); i uuid;
begin
  select d.auth_user_id into i from wizard_tenant w join akun a on a.tenant_id = w.tenant_id and a.orang_id = p_orang join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id)
    join auth_lokal.identitas d using (auth_user_id) where w.tenant_id = p_t and p_orang in (w.orang_hrd, w.orang_direksi) and w.selesai is null and w.kedaluwarsa > clock_timestamp() and not d.mfa_aktif;
  if i is null then raise exception 'undangan tidak bisa diterbitkan ulang' using errcode = '23514'; end if;
  perform auth_lokal.terbit_token(i, p_token);
  perform auth_lokal.catat('PLATFORM_UNDANG', u, jsonb_build_object('tenant_id', p_t));
end $$;
create function platform.perpanjang_wizard(p_t uuid) returns void language plpgsql security definer set search_path = platform, inti, pg_temp as $$
declare u uuid := wajib();
begin
  update wizard_tenant set kedaluwarsa = clock_timestamp() + interval '14 days' where tenant_id = p_t and selesai is null;
  if not found then raise exception 'penyiapan perusahaan ini sudah selesai' using errcode = '23514'; end if;
  perform auth_lokal.catat('PLATFORM_PERPANJANG', u, jsonb_build_object('tenant_id', p_t));
end $$;

-- ---------- Akun mantan karyawan (F6.6) ----------
-- Dijalankan terjadwal, karena tanggal berhenti bisa diisi sebelum harinya. Menutup akun bila semua hubungan kerjanya sudah berhenti dan tidak ada kursi.
create function tutup_akun_berhenti() returns int language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare x record; n int := 0;
begin
  for x in select a.tenant_id, a.akun_id, k.auth_user_id from akun a left join akun_identitas k on (k.tenant_id, k.akun_id) = (a.tenant_id, a.akun_id)
    where a.status <> 'NONAKTIF'
      and exists (select 1 from hubungan_kerja_versi h where (h.tenant_id, h.orang_id) = (a.tenant_id, a.orang_id) and h.dicatat_sampai = 'infinity' and h.status = 'BERHENTI' and h.berlaku @> hari_entitas(h.tenant_id, h.entitas_id))
      and not exists (select 1 from hubungan_kerja_versi h where (h.tenant_id, h.orang_id) = (a.tenant_id, a.orang_id) and h.dicatat_sampai = 'infinity' and h.status <> 'BERHENTI' and (upper_inf(h.berlaku) or upper(h.berlaku) > hari_entitas(h.tenant_id, h.entitas_id)))
      and not exists (select 1 from masa_jabatan_versi m where (m.tenant_id, m.orang_id) = (a.tenant_id, a.orang_id) and m.dicatat_sampai = 'infinity' and (upper_inf(m.berlaku) or upper(m.berlaku) > (select max(hari_entitas(p.tenant_id, p.entitas_id)) from perusahaan p where p.tenant_id = a.tenant_id)))
  loop
    update akun set status = 'NONAKTIF' where (tenant_id, akun_id) = (x.tenant_id, x.akun_id);
    perform auth_lokal.cabut_lain(x.auth_user_id, null);
    perform auth_lokal.catat('NONAKTIF_BERHENTI', x.auth_user_id);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Email masuk adalah data pribadi: tidak disalin ke log audit yang tidak bisa dihapus.
create or replace function audit.samarkan(p_tabel text, b jsonb) returns jsonb language plpgsql immutable set search_path = pg_catalog, pg_temp as $$
begin
  return case when b is null then null
    when p_tabel = 'orang' then b - array['nama','nik_karyawan','email_kerja','telepon_kerja']
    when p_tabel = 'akun' then b - array['email']
    -- daftar putih: kolom profil baru tidak pernah bocor ke audit karena lupa didaftarkan
    when p_tabel = 'orang_profil' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id')
    when p_tabel = 'orang_foto' then jsonb_build_object('tenant_id', b -> 'tenant_id', 'orang_id', b -> 'orang_id', 'tipe', b -> 'tipe')
    when p_tabel = 'orang_sensitif' then b - array['isi','akhir2','indeks']
    when p_tabel = 'hubungan_kerja_versi' then b - array['alasan_berhenti']
    when p_tabel = 'usulan_hubungan' then b - array['isi','bukti']
    when p_tabel = 'mpp_permintaan' then b - array['catatan']
    when p_tabel = 'batch_impor' then b - array['berkas']
    when p_tabel = 'pengecualian_kepatuhan' then b - array['alasan'] else b end;
end $$;

revoke execute on function auth_lokal.lepas_upaya(text,int), wajib_bukan_wizard(uuid,uuid), tutup_akun_berhenti(), platform.perpanjang_wizard(uuid) from public;
grant execute on function platform.perpanjang_wizard(uuid) to authenticated;

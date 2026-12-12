-- Masuk dan lupa kata sandi lewat email yang sudah dibuktikan Supabase Auth (Google atau kode sekali pakai).
-- Kata sandi tetap satu dan hanya ada di auth_lokal.identitas; Supabase Auth tidak pernah menyimpannya.
set search_path = auth_lokal, inti, extensions, pg_temp;

-- Dihitung dan di-commit SEBELUM Supabase dihubungi: permintaan paralel tidak bisa melewati batas.
create function email_mulai(p_email text, p_ip text, p_kirim boolean) returns text language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
declare k text := case when p_kirim then 'kirim:' else 'periksa:' end || encode(sha256(convert_to(lower(p_email), 'utf8')), 'hex');
begin
  delete from upaya where pada < clock_timestamp() - interval '1 day';
  perform pg_advisory_xact_lock(hashtextextended('upaya:' || p_ip, 0));
  perform pg_advisory_xact_lock(hashtextextended('upaya:' || k, 0));
  if (select count(*) from upaya where ip = p_ip and pada > clock_timestamp() - interval '15 minutes') >= 100
    or (select count(*) from upaya where ip = k and pada > clock_timestamp() - interval '1 hour') >= (case when p_kirim then 5 else 10 end) then return 'BATAS'; end if;
  insert into upaya (ip) values (p_ip), (k);
  return case when exists (select 1 from akun a join akun_identitas i on (i.tenant_id, i.akun_id) = (a.tenant_id, a.akun_id) join identitas d on d.auth_user_id = i.auth_user_id and d.aktif
    where a.status = 'AKTIF' and a.email = lower(p_email)) then 'ADA' else 'TIDAK' end;
end $$;

-- Dipanggil hanya sesudah kepemilikan email terbukti. GOOGLE dan EMAIL membuka sesi aal1 (MFA tetap diminta); LUPA menerbitkan token ganti sandi 30 menit.
create function email_terbukti(p_email text, p_kode text, p_cara text, p_token bytea, p_ip text, p_agen text) returns text language plpgsql security definer set search_path = auth_lokal, inti, pg_temp as $$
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
  return 'OK';
end $$;

set search_path = inti, extensions, pg_temp;
-- Email adalah jalan masuk: mengubahnya memutus sesi dan token ganti sandi yang lahir dari email lama.
create function ubah_email_akun(p_orang uuid, p_email text) returns void language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare t uuid := wajib_peran('{ADMIN_HRD}'); a akun := akun_orang(p_orang); u uuid;
begin
  if p_orang = orang_saya() then raise exception 'tidak untuk akun sendiri' using errcode = '42501'; end if;
  if a.akun_id is null then raise exception 'belum punya akun' using errcode = '22023'; end if;
  update akun set email = nullif(lower(btrim(p_email)), '') where (tenant_id, akun_id) = (t, a.akun_id);
  select auth_user_id into u from akun_identitas where (tenant_id, akun_id) = (t, a.akun_id);
  perform auth_lokal.cabut_lain(u, null);
  update auth_lokal.token_sekali z set dipakai = true from auth_lokal.identitas i where z.auth_user_id = u and i.auth_user_id = u and i.sandi is not null and not z.dipakai;
  perform auth_lokal.catat('UBAH_EMAIL', u, jsonb_build_object('oleh', orang_saya()));
end $$;

revoke execute on function auth_lokal.email_mulai(text,text,boolean), auth_lokal.email_terbukti(text,text,text,bytea,text,text), ubah_email_akun(uuid,text) from public;
grant execute on function auth_lokal.email_mulai(text,text,boolean), auth_lokal.email_terbukti(text,text,text,bytea,text,text) to masuk;
grant execute on function ubah_email_akun(uuid,text) to authenticated;

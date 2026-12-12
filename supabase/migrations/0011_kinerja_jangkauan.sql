-- Daftar orang untuk jangkauan luas (N2, 50.000 orang). Perkiraan selektivitas daterange buruk, jadi nested loop dimatikan
-- di dalam fungsi; itu menggantikan CTE bermaterial dan DISTINCT (hashed subplan sudah membuang duplikat).
set search_path = inti, extensions, pg_temp;
create or replace function orang_jangkauan_saya() returns setof uuid
language sql stable security definer rows 5000 set search_path = inti, extensions, pg_temp set enable_nestloop = off set enable_mergejoin = off as $$
  with j as materialized (select k from jangkauan_saya() k),
  kini as materialized (
    select k.kursi_id, h.hari from kursi_versi k
    join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id) and u.dicatat_sampai = 'infinity'
    join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and k.berlaku @> h.hari and u.berlaku @> h.hari
    where k.tenant_id = (select tenant_saya()) and k.dicatat_sampai = 'infinity' and k.kursi_id in (select j.k from j)
  )
  select m.orang_id from masa_jabatan_versi m join kini on kini.kursi_id = m.kursi_id and m.berlaku @> kini.hari
  where m.tenant_id = (select tenant_saya()) and m.dicatat_sampai = 'infinity'
$$;
-- Halaman pertama berhenti lebih awal tanpa mengurutkan seluruh jangkauan.
create index orang_urut_nama on orang (tenant_id, nama, orang_id);

-- Dua Lantik bersamaan pada kursi yang sama diantrekan sebelum EXCLUDE diperiksa; tanpa ini keduanya bisa saling mengunci mati (40P01).
set search_path = inti, extensions, pg_temp;
create function antre_kursi() returns trigger language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
begin
  perform 1 from kursi where (tenant_id, kursi_id) = (new.tenant_id, new.kursi_id) for no key update;
  return new;
end $$;
create trigger a_antre before insert on masa_jabatan for each row execute function antre_kursi();
alter table masa_jabatan enable always trigger a_antre;
revoke execute on all functions in schema inti from public;

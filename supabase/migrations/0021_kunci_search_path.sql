-- Melengkapi 0020: setiap fungsi mengunci search_path.
alter function inti.wajib_mfa_saya() set search_path = inti, pg_temp;

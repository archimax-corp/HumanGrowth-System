-- Salinan DDL kanonik docs/riset/uji/ddl_fitur_kursi.sql. Ubah di sana, jalankan uji PRD, lalu salin ulang (tests/db/kanonik.test.ts menjaga kesamaan).
set search_path = inti, extensions, pg_temp;
-- F15 v0.9. Dimuat sesudah ddl.sql (memakai waktu_aksi(), jaga_versi(), masa_jabatan_versi).
-- Prasyarat (tabel fondasi lain): tenant(tz, tahap), perusahaan(tz), unit_organisasi, kursi, orang,
-- akun(status, mfa_terdaftar), sesi_tenant(jenis, kursi_aktif_id), modul_tenant(aktif, produksi), toggle_fitur,
-- register_dpia, ketidakhadiran; fungsi session_saya() dan aal_saya() (claim JWT).
create type golongan_fitur   as enum ('UMUM_KARYAWAN','PERAN','KHUSUS_JABATAN');
create type mode_fitur       as enum ('EKSKLUSIF','BERSAMA','CADANGAN');
create type jenis_cakupan    as enum ('TENANT','ENTITAS','UNIT');
create type jenis_subcakupan as enum ('REKENING_SUMBER','JENJANG','JENIS_INTEGRASI','JENIS_DOKUMEN','SIKLUS','LOKASI');
create type kelas_fitur      as enum ('BIASA','UANG','SPESIFIK','PENGATUR');

-- Pohon unit dan kursi bitemporal (F2, F3)
create table unit_organisasi_versi (
  tenant_id uuid not null, versi_id uuid not null default gen_random_uuid(),
  unit_id uuid not null, induk_id uuid, entitas_id uuid not null,
  berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
  dicatat_pada timestamptz not null, dicatat_sampai timestamptz not null,
  koreksi_id uuid, koreksi_tutup_id uuid,
  primary key (tenant_id, versi_id), check (dicatat_sampai > dicatat_pada),
  foreign key (tenant_id, unit_id)    references unit_organisasi (tenant_id, unit_id),
  foreign key (tenant_id, induk_id)   references unit_organisasi (tenant_id, unit_id),
  foreign key (tenant_id, entitas_id) references perusahaan (tenant_id, entitas_id),
  exclude using gist (tenant_id with =, unit_id with =, berlaku with &&) where (dicatat_sampai = 'infinity')
);
create table kursi_versi (
  tenant_id uuid not null, versi_id uuid not null default gen_random_uuid(),
  kursi_id uuid not null, unit_id uuid not null,
  model model_staffing not null, kuota int not null default 1 check (kuota >= 1),
  berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
  dicatat_pada timestamptz not null, dicatat_sampai timestamptz not null,
  koreksi_id uuid, koreksi_tutup_id uuid,
  primary key (tenant_id, versi_id), check (dicatat_sampai > dicatat_pada),
  check (model = 'KUOTA' or kuota = 1),
  foreign key (tenant_id, kursi_id) references kursi (tenant_id, kursi_id),
  foreign key (tenant_id, unit_id)  references unit_organisasi (tenant_id, unit_id),
  exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&) where (dicatat_sampai = 'infinity')
);

-- Modul uang butuh sedikitnya tiga orang efektif (K1 [P]); modul lain dua
create table katalog_modul (modul text primary key, min_orang_efektif int not null default 2 check (min_orang_efektif >= 2));
create table katalog_fitur (
  kode        text primary key check (kode ~ '^[A-Z0-9_]+\.[A-Z0-9_]+$'),
  modul       text not null,
  golongan    golongan_fitur not null,
  kelas       kelas_fitur not null default 'BIASA',
  hak_hukum   boolean not null default false,
  kritis      boolean not null default false,
  wajib_mfa   boolean not null default false,
  wajib_dpia  boolean not null default false,
  tidak_untuk_plt boolean not null default false,
  syarat_akun text not null default 'WAJIB' check (syarat_akun in ('WAJIB','OPSIONAL','TANPA_AKUN')),
  kanal       text[] not null default '{WEB}',
  jenis_sub   jenis_subcakupan,
  mode_wajib  mode_fitur not null default 'EKSKLUSIF' check (mode_wajib <> 'CADANGAN'),
  min_kursi_efektif       int not null default 1 check (min_kursi_efektif >= 1),
  check (min_kursi_efektif = 1 or mode_wajib = 'BERSAMA'),
  perlu_pengganti_konflik boolean not null default false,
  tahap_maks  int not null default 2 check (tahap_maks between 0 and 3), -- F19.5: 3 = tetap jalan di BACA_DAN_EKSPOR
  check (not hak_hukum or (golongan = 'UMUM_KARYAWAN' and tahap_maks = 3)),
  check (golongan <> 'KHUSUS_JABATAN' or (syarat_akun = 'WAJIB' and not kanal && '{PROXY,KIOSK,WHATSAPP,PUBLIK}')),
  check (golongan <> 'KHUSUS_JABATAN' or kelas = 'BIASA' or wajib_mfa),
  unique (kode, golongan)
);
create table katalog_fitur_aksi (
  kode text not null references katalog_fitur, aksi text not null, primary key (kode, aksi)
);
create function jaga_katalog() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' then raise exception 'katalog tidak dihapus' using errcode = '23001'; end if;
  if new.hak_hukum and exists (select 1 from toggle_fitur where kode_fitur = new.kode and not aktif) then
    raise exception 'masih ada toggle Off' using errcode = '23001';
  end if;
  if tg_op = 'INSERT' then return new; end if;
  if new.kode <> old.kode or new.golongan <> old.golongan or (old.hak_hukum and not new.hak_hukum) then
    raise exception 'kode, golongan, dan hak_hukum tidak boleh dicabut' using errcode = '23001';
  end if;
  if old.hak_hukum and (not new.kanal @> old.kanal or new.modul <> old.modul
     or array_position('{TANPA_AKUN,OPSIONAL,WAJIB}', new.syarat_akun) > array_position('{TANPA_AKUN,OPSIONAL,WAJIB}', old.syarat_akun)) then
    raise exception 'hak hukum tidak boleh dipersempit' using errcode = '23001';
  end if;
  if exists (select 1 from fitur_kursi_versi v where v.kode_fitur = old.kode and v.dicatat_sampai = 'infinity')
     and ((old.kelas <> 'BIASA' and new.kelas <> old.kelas) or (old.wajib_mfa and not new.wajib_mfa)
       or (old.kritis and not new.kritis) or new.min_kursi_efektif <> old.min_kursi_efektif
       or (old.perlu_pengganti_konflik and not new.perlu_pengganti_konflik)
       or (old.tidak_untuk_plt and not new.tidak_untuk_plt) or (old.wajib_dpia and not new.wajib_dpia)
       or new.mode_wajib <> old.mode_wajib or new.jenis_sub is distinct from old.jenis_sub
       or (new.kritis and not old.kritis and exists (select 1 from fitur_kursi_versi v join kursi_versi k
             on k.tenant_id = v.tenant_id and k.kursi_id = v.kursi_id and k.dicatat_sampai = 'infinity' and k.kuota > 1
            and k.berlaku && v.berlaku where v.kode_fitur = old.kode and v.dicatat_sampai = 'infinity'))) then
    raise exception 'penanda tidak boleh diturunkan selama ada hibah' using errcode = '23001';
  end if;
  return new;
end $$;
create function jaga_toggle() returns trigger language plpgsql as $$
begin
  if not new.aktif and exists (select 1 from katalog_fitur where kode = new.kode_fitur and hak_hukum) then
    raise exception 'hak hukum tidak bisa dimatikan' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger jaga before insert or update on toggle_fitur for each row execute function jaga_toggle();
alter table toggle_fitur enable always trigger jaga;

-- Nilai subcakupan terdaftar (FK), tanpa spasi tepi dan tanpa '*'
create table subcakupan_nilai (
  tenant_id uuid not null, jenis jenis_subcakupan not null,
  nilai text not null check (nilai = btrim(nilai) and nilai not in ('', '*')),
  primary key (tenant_id, jenis, nilai)
);

create table fitur_kursi (
  tenant_id uuid not null, fitur_kursi_id uuid not null default gen_random_uuid(),
  kursi_id uuid not null, kode_fitur text not null, aksi text not null,
  golongan golongan_fitur not null default 'KHUSUS_JABATAN' check (golongan = 'KHUSUS_JABATAN'),
  primary key (tenant_id, fitur_kursi_id),
  unique (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi),
  foreign key (tenant_id, kursi_id)  references kursi (tenant_id, kursi_id),
  foreign key (kode_fitur, golongan) references katalog_fitur (kode, golongan),
  foreign key (kode_fitur, aksi)     references katalog_fitur_aksi (kode, aksi)
);
create table fitur_kursi_versi (
  tenant_id uuid not null, versi_id uuid not null default gen_random_uuid(),
  fitur_kursi_id uuid not null, kursi_id uuid not null, kode_fitur text not null, aksi text not null,
  mode mode_fitur not null default 'EKSKLUSIF', alasan_bersama text,
  cakupan_jenis jenis_cakupan not null,
  cakupan_id    uuid not null,          -- TENANT memakai tenant_id, sehingga tidak pernah NULL
  subcakupan    text not null default '*' check (btrim(subcakupan) <> ''),
  jenis_sub jenis_subcakupan, sub_nilai text,
  entitas_id uuid, unit_id uuid,        -- keempatnya diisi trigger; bukan generated (NULL di BEFORE trigger)
  berlaku daterange not null check (not isempty(berlaku) and not lower_inf(berlaku)),
  dicatat_pada timestamptz not null, dicatat_sampai timestamptz not null,
  koreksi_id uuid, koreksi_tutup_id uuid,
  primary key (tenant_id, versi_id), check (dicatat_sampai > dicatat_pada),
  check (cakupan_jenis <> 'TENANT' or cakupan_id = tenant_id),
  check (entitas_id is not distinct from case when cakupan_jenis = 'ENTITAS' then cakupan_id end),
  check (unit_id    is not distinct from case when cakupan_jenis = 'UNIT'    then cakupan_id end),
  check ((jenis_sub is null) = (sub_nilai is null) and sub_nilai is not distinct from nullif(subcakupan, '*')),
  foreign key (tenant_id, jenis_sub, sub_nilai) references subcakupan_nilai (tenant_id, jenis, nilai),
  check (mode <> 'BERSAMA' or char_length(btrim(coalesce(alasan_bersama, ''))) >= 20),
  foreign key (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi)
    references fitur_kursi (tenant_id, fitur_kursi_id, kursi_id, kode_fitur, aksi),
  foreign key (tenant_id, entitas_id) references perusahaan (tenant_id, entitas_id),
  foreign key (tenant_id, unit_id)    references unit_organisasi (tenant_id, unit_id),
  constraint satu_segmen_per_fitur_kursi
    exclude using gist (tenant_id with =, fitur_kursi_id with =, berlaku with &&)
    where (dicatat_sampai = 'infinity'),
  constraint satu_kursi_eksklusif
    exclude using gist (tenant_id with =, kode_fitur with =, aksi with =, cakupan_jenis with =,
                        cakupan_id with =, subcakupan with =, berlaku with &&)
    where (mode = 'EKSKLUSIF' and dicatat_sampai = 'infinity'),
  constraint satu_cadangan
    exclude using gist (tenant_id with =, kode_fitur with =, aksi with =, cakupan_jenis with =,
                        cakupan_id with =, subcakupan with =, berlaku with &&)
    where (mode = 'CADANGAN' and dicatat_sampai = 'infinity'),
  constraint tidak_ganda_di_kursi
    exclude using gist (tenant_id with =, kursi_id with =, kode_fitur with =, aksi with =,
                        cakupan_jenis with =, cakupan_id with =, subcakupan with =, berlaku with &&)
    where (dicatat_sampai = 'infinity')
);

create function jaga_katalog_truncate() returns trigger language plpgsql as $$
begin raise exception 'katalog tidak dihapus' using errcode = '23001'; end $$;
create trigger jaga before insert or update or delete on katalog_fitur for each row execute function jaga_katalog();
create trigger jaga_truncate before truncate on katalog_fitur for each statement execute function jaga_katalog_truncate();
alter table katalog_fitur enable always trigger jaga;
alter table katalog_fitur enable always trigger jaga_truncate;

-- Kunci tenant: hanya READ COMMITTED melihat commit lain sesudah kunci didapat
create function kunci_fitur(p_t uuid) returns void language plpgsql as $$
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'wajib READ COMMITTED' using errcode = '25001';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_t::text || ':fitur_kursi', 0));
end $$;

-- Apakah dua cakupan bertumpuk pada suatu tanggal di p_r (pohon bitemporal)
create function cakupan_tumpuk(p_t uuid, a jenis_cakupan, a_id uuid, b jenis_cakupan, b_id uuid, p_r daterange)
returns boolean language sql volatile as $$
  with recursive naik(dari, id, r) as (
    select x.dari, x.id, p_r from (values ('a', a, a_id), ('b', b, b_id)) x(dari, j, id) where x.j = 'UNIT'
    union
    select n.dari, v.induk_id, n.r * v.berlaku from naik n
    join unit_organisasi_versi v on v.tenant_id = p_t and v.unit_id = n.id and v.dicatat_sampai = 'infinity'
     and v.induk_id is not null and v.berlaku && n.r
  )
  select case
    when a = 'TENANT' or b = 'TENANT' then true
    when a = 'ENTITAS' and b = 'ENTITAS' then a_id = b_id
    when a = 'UNIT' and b = 'UNIT' then exists (
      select 1 from naik where not isempty(r) and ((dari = 'a' and id = b_id) or (dari = 'b' and id = a_id)))
    else exists (
      select 1 from unit_organisasi_versi v where v.tenant_id = p_t and v.dicatat_sampai = 'infinity' and v.berlaku && p_r
       and v.unit_id    = case when a = 'UNIT' then a_id else b_id end
       and v.entitas_id = case when a = 'UNIT' then b_id else a_id end)
  end
$$;
create function mode_bentrok(a mode_fitur, b mode_fitur) returns boolean language sql immutable as $$
  select (a = 'CADANGAN' and b = 'CADANGAN')
      or (a <> 'CADANGAN' and b <> 'CADANGAN' and 'EKSKLUSIF' in (a, b))
$$;
create function sub_tumpuk(a text, b text) returns boolean language sql immutable as $$
  select a = '*' or b = '*' or a = b
$$;

create function isi_cakupan() returns trigger language plpgsql as $$
begin
  new.entitas_id := case when new.cakupan_jenis = 'ENTITAS' then new.cakupan_id end;
  new.unit_id    := case when new.cakupan_jenis = 'UNIT'    then new.cakupan_id end;
  new.sub_nilai  := nullif(new.subcakupan, '*');
  new.jenis_sub  := case when new.sub_nilai is not null then (select jenis_sub from katalog_fitur where kode = new.kode_fitur) end;
  if new.sub_nilai is not null and new.jenis_sub is null then
    raise exception 'fitur tanpa subcakupan' using errcode = '23514';
  end if;
  return new;
end $$;
-- Satu orang tidak boleh memangku utama dan cadangan untuk fitur yang sama pada tanggal yang sama
create function cadangan_orang_sama(p_t uuid, p_k uuid, p_r daterange) returns boolean language sql volatile as $$
  select exists (select 1 from fitur_kursi_versi u
    join fitur_kursi_versi c on c.tenant_id = u.tenant_id and c.mode = 'CADANGAN' and c.dicatat_sampai = 'infinity'
     and (c.kode_fitur, c.aksi, c.cakupan_jenis, c.cakupan_id, c.subcakupan)
       = (u.kode_fitur, u.aksi, u.cakupan_jenis, u.cakupan_id, u.subcakupan)
    join masa_jabatan_versi m1 on m1.tenant_id = u.tenant_id and m1.kursi_id = u.kursi_id and m1.dicatat_sampai = 'infinity'
    join masa_jabatan_versi m2 on m2.tenant_id = c.tenant_id and m2.kursi_id = c.kursi_id and m2.dicatat_sampai = 'infinity'
     and m2.orang_id = m1.orang_id
    where u.tenant_id = p_t and u.mode <> 'CADANGAN' and u.dicatat_sampai = 'infinity' and p_k in (u.kursi_id, c.kursi_id)
      and not isempty(u.berlaku * c.berlaku * m1.berlaku * m2.berlaku * p_r))
$$;
create function jaga_cakupan() returns trigger language plpgsql as $$
declare f katalog_fitur;
begin
  perform kunci_fitur(new.tenant_id);
  select * into f from katalog_fitur where kode = new.kode_fitur;
  if new.mode <> 'CADANGAN' and new.mode <> f.mode_wajib then
    raise exception 'mode tidak sesuai katalog' using errcode = '23514';
  end if;
  if exists (select 1 from fitur_kursi_versi v
     where v.tenant_id = new.tenant_id and v.kode_fitur = new.kode_fitur and v.aksi = new.aksi
       and v.versi_id <> new.versi_id and v.dicatat_sampai = 'infinity' and v.berlaku && new.berlaku
       and mode_bentrok(v.mode, new.mode) and sub_tumpuk(v.subcakupan, new.subcakupan)
       and cakupan_tumpuk(new.tenant_id, v.cakupan_jenis, v.cakupan_id, new.cakupan_jenis, new.cakupan_id,
                          v.berlaku * new.berlaku)) then
    raise exception 'cakupan bertumpuk' using errcode = '23P01';
  end if;
  if new.mode = 'CADANGAN' and not exists (select 1 from fitur_kursi_versi v
     where v.tenant_id = new.tenant_id and v.mode <> 'CADANGAN' and v.dicatat_sampai = 'infinity'
       and (v.kode_fitur, v.aksi, v.cakupan_jenis, v.cakupan_id, v.subcakupan)
         = (new.kode_fitur, new.aksi, new.cakupan_jenis, new.cakupan_id, new.subcakupan)
       and v.kursi_id <> new.kursi_id and v.berlaku && new.berlaku) then
    raise exception 'CADANGAN tanpa kursi utama lain' using errcode = '23514';
  end if;
  if cadangan_orang_sama(new.tenant_id, new.kursi_id, new.berlaku) then
    raise exception 'orang sama di utama dan cadangan' using errcode = '23514';
  end if;
  -- lintas entitas hanya TENANT eksplisit
  if new.cakupan_jenis <> 'TENANT' and exists (
     select 1 from kursi_versi k
     join unit_organisasi_versi ku on ku.tenant_id = k.tenant_id and ku.unit_id = k.unit_id
      and ku.dicatat_sampai = 'infinity' and ku.berlaku && k.berlaku and ku.berlaku && new.berlaku
     where k.tenant_id = new.tenant_id and k.kursi_id = new.kursi_id and k.dicatat_sampai = 'infinity'
       and k.berlaku && new.berlaku
       and not cakupan_tumpuk(new.tenant_id, 'ENTITAS', ku.entitas_id, new.cakupan_jenis, new.cakupan_id,
                              new.berlaku * k.berlaku * ku.berlaku)) then
    raise exception 'cakupan di luar entitas kursi' using errcode = '23514';
  end if;
  if not exists (select 1 from kursi_versi k where k.tenant_id = new.tenant_id and k.kursi_id = new.kursi_id
                 and k.dicatat_sampai = 'infinity' and k.berlaku && new.berlaku) then
    raise exception 'kursi tidak berlaku pada rentang itu' using errcode = '23514';
  end if;
  -- KUOTA > 1 atau lebih dari satu definitif tidak boleh memegang EKSKLUSIF/CADANGAN, dan fitur kritis dalam mode apa pun
  if (new.mode <> 'BERSAMA' or f.kritis) and (
     exists (select 1 from kursi_versi k where k.tenant_id = new.tenant_id and k.kursi_id = new.kursi_id
             and k.dicatat_sampai = 'infinity' and k.kuota > 1 and k.berlaku && new.berlaku)
     or exists (select 1 from masa_jabatan_versi m1 join masa_jabatan_versi m2
             on m1.tenant_id = m2.tenant_id and m1.kursi_id = m2.kursi_id and m1.orang_id <> m2.orang_id
             and m1.berlaku * m2.berlaku && new.berlaku
             where m1.tenant_id = new.tenant_id and m1.kursi_id = new.kursi_id
               and m1.jenis = 'DEFINITIF' and m2.jenis = 'DEFINITIF'
               and m1.dicatat_sampai = 'infinity' and m2.dicatat_sampai = 'infinity')) then
    raise exception 'kursi berpemangku lebih dari satu' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger isi  before insert on fitur_kursi_versi for each row execute function isi_cakupan();
create trigger jaga before insert or update or delete on fitur_kursi_versi for each row execute function jaga_versi();
create trigger jaga_truncate before truncate on fitur_kursi_versi for each statement execute function jaga_versi();
create trigger z_cakupan after insert on fitur_kursi_versi for each row execute function jaga_cakupan();
alter table fitur_kursi_versi enable always trigger isi;
alter table fitur_kursi_versi enable always trigger jaga;
alter table fitur_kursi_versi enable always trigger jaga_truncate;
alter table fitur_kursi_versi enable always trigger z_cakupan;

create function tolak_ubah() returns trigger language plpgsql as $$
begin raise exception 'induk identitas tidak boleh diubah' using errcode = '23001'; end $$;
create trigger jaga before update or delete on fitur_kursi for each row execute function tolak_ubah();
create trigger jaga_truncate before truncate on fitur_kursi for each statement execute function tolak_ubah();
alter table fitur_kursi enable always trigger jaga;
alter table fitur_kursi enable always trigger jaga_truncate;

-- Perubahan pohon unit atau kursi diperiksa ulang terhadap hibah yang ada
create function jaga_pohon() returns trigger language plpgsql as $$
begin
  perform kunci_fitur(new.tenant_id);
  -- unit dan induknya wajib satu entitas, dua arah, pada rentang yang beririsan
  if exists (select 1 from unit_organisasi_versi a join unit_organisasi_versi b
      on b.tenant_id = a.tenant_id and b.unit_id = a.induk_id and b.entitas_id <> a.entitas_id and a.berlaku && b.berlaku
     where a.tenant_id = new.tenant_id and a.dicatat_sampai = 'infinity' and b.dicatat_sampai = 'infinity'
       and not isempty(a.berlaku * b.berlaku * new.berlaku)) then
    raise exception 'unit anak beda entitas dari induk' using errcode = '23514';
  end if;
  if exists (select 1 from fitur_kursi_versi a join fitur_kursi_versi b
      on a.tenant_id = b.tenant_id and a.kode_fitur = b.kode_fitur and a.aksi = b.aksi and a.versi_id < b.versi_id
     and a.berlaku && b.berlaku and mode_bentrok(a.mode, b.mode) and sub_tumpuk(a.subcakupan, b.subcakupan)
     where a.tenant_id = new.tenant_id and a.dicatat_sampai = 'infinity' and b.dicatat_sampai = 'infinity'
       and a.berlaku * b.berlaku && new.berlaku
       and cakupan_tumpuk(new.tenant_id, a.cakupan_jenis, a.cakupan_id, b.cakupan_jenis, b.cakupan_id,
                          a.berlaku * b.berlaku * new.berlaku)) then
    raise exception 'perubahan pohon membuat cakupan bertumpuk' using errcode = '23P01';
  end if;
  if exists (select 1 from fitur_kursi_versi v
     join kursi_versi k on k.tenant_id = v.tenant_id and k.kursi_id = v.kursi_id
      and k.dicatat_sampai = 'infinity' and k.berlaku && v.berlaku
     join unit_organisasi_versi ku on ku.tenant_id = k.tenant_id and ku.unit_id = k.unit_id
      and ku.dicatat_sampai = 'infinity' and ku.berlaku && k.berlaku and ku.berlaku && v.berlaku
     where v.tenant_id = new.tenant_id and v.dicatat_sampai = 'infinity'
       and new.berlaku && (v.berlaku * k.berlaku * ku.berlaku)
       and ((v.cakupan_jenis <> 'TENANT' and not cakupan_tumpuk(v.tenant_id, 'ENTITAS', ku.entitas_id,
               v.cakupan_jenis, v.cakupan_id, v.berlaku * k.berlaku * ku.berlaku * new.berlaku))
            or ((v.mode <> 'BERSAMA' or (select kritis from katalog_fitur where kode = v.kode_fitur)) and k.kuota > 1))) then
    raise exception 'hibah kursi harus dipindah atau diakhiri dulu' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger jaga before insert or update or delete on unit_organisasi_versi for each row execute function jaga_versi();
create trigger jaga_truncate before truncate on unit_organisasi_versi for each statement execute function jaga_versi();
create trigger z_pohon after insert on unit_organisasi_versi for each row execute function jaga_pohon();
create trigger jaga before insert or update or delete on kursi_versi for each row execute function jaga_versi();
create trigger jaga_truncate before truncate on kursi_versi for each statement execute function jaga_versi();
create trigger z_pohon after insert on kursi_versi for each row execute function jaga_pohon();
alter table unit_organisasi_versi enable always trigger jaga;
alter table unit_organisasi_versi enable always trigger jaga_truncate;
alter table unit_organisasi_versi enable always trigger z_pohon;
alter table kursi_versi enable always trigger jaga;
alter table kursi_versi enable always trigger jaga_truncate;
alter table kursi_versi enable always trigger z_pohon;

create function jaga_pemangku() returns trigger language plpgsql as $$
begin
  perform kunci_fitur(new.tenant_id);
  if new.jenis = 'DEFINITIF' and exists (select 1 from masa_jabatan_versi m
      join fitur_kursi_versi v on v.tenant_id = m.tenant_id and v.kursi_id = m.kursi_id
       and (v.mode <> 'BERSAMA' or (select kritis from katalog_fitur where kode = v.kode_fitur))
       and v.dicatat_sampai = 'infinity' and v.berlaku && (m.berlaku * new.berlaku)
      where m.tenant_id = new.tenant_id and m.kursi_id = new.kursi_id and m.orang_id <> new.orang_id
        and m.jenis = 'DEFINITIF' and m.dicatat_sampai = 'infinity' and m.berlaku && new.berlaku) then
    raise exception 'kursi berfitur eksklusif hanya satu pemangku' using errcode = '23P01';
  end if;
  if cadangan_orang_sama(new.tenant_id, new.kursi_id, new.berlaku) then
    raise exception 'orang sama di utama dan cadangan' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger z_pemangku after insert on masa_jabatan_versi for each row execute function jaga_pemangku();
alter table masa_jabatan_versi enable always trigger z_pemangku;

-- Resolusi ------------------------------------------------------------------
create function cakupan_tz(p_t uuid, j jenis_cakupan, p_id uuid, p_w timestamptz) returns text
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select case j
    when 'TENANT'  then (select tz from tenant where tenant_id = p_t)
    when 'ENTITAS' then (select tz from perusahaan where (tenant_id, entitas_id) = (p_t, p_id))
    else (select p.tz from unit_organisasi_versi v join perusahaan p using (tenant_id, entitas_id)
          where (v.tenant_id, v.unit_id) = (p_t, p_id) and v.dicatat_sampai = 'infinity'
            and v.berlaku @> timezone(p.tz, p_w)::date limit 1) end
$$;
create function orang_efektif(p_t uuid, p_o uuid, p_d date, p_mfa boolean) returns boolean
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  -- TERKUNCI hanya menolak login baru, jadi tetap efektif (tidak menyalakan CADANGAN)
  select exists (select 1 from akun a where (a.tenant_id, a.orang_id) = (p_t, p_o)
                 and a.status in ('AKTIF','TERKUNCI') and (not p_mfa or a.mfa_terdaftar))
     and not exists (select 1 from ketidakhadiran h where (h.tenant_id, h.orang_id) = (p_t, p_o) and h.berlaku @> p_d)
$$;
create function pemegang_kursi(p_t uuid, p_k uuid, p_w timestamptz, p_mfa boolean, p_tanpa_plt boolean) returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with h as (
    select timezone(p.tz, p_w)::date d from kursi_versi k
    join unit_organisasi_versi u on (u.tenant_id, u.unit_id) = (k.tenant_id, k.unit_id) and u.dicatat_sampai = 'infinity'
    join perusahaan p on (p.tenant_id, p.entitas_id) = (u.tenant_id, u.entitas_id)
    where (k.tenant_id, k.kursi_id) = (p_t, p_k) and k.dicatat_sampai = 'infinity'
      and k.berlaku @> timezone(p.tz, p_w)::date and u.berlaku @> timezone(p.tz, p_w)::date limit 1
  ), mj as (
    select m.orang_id, m.jenis, orang_efektif(p_t, m.orang_id, h.d, p_mfa) ef
    from h join masa_jabatan_versi m on (m.tenant_id, m.kursi_id) = (p_t, p_k)
     and m.dicatat_sampai = 'infinity' and m.berlaku @> h.d
  )
  select orang_id from mj where ef and case jenis
    when 'PLT'       then not p_tanpa_plt
    when 'DEFINITIF' then not exists (select 1 from mj x where x.jenis = 'PLT' and x.ef)
    else not p_tanpa_plt and not exists (select 1 from mj x where x.ef and x.jenis in ('PLT','DEFINITIF')) end
$$;
create function kursi_aktif_saya() returns table (tenant_id uuid, orang_id uuid, kursi_id uuid)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select s.tenant_id, a.orang_id, s.kursi_aktif_id from sesi_tenant s
  join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
  where s.session_id = session_saya() and s.jenis = 'BIASA'   -- sesi support tidak punya kursi
    and a.orang_id in (select pemegang_kursi(s.tenant_id, s.kursi_aktif_id, statement_timestamp(), false, false))
$$;
create function unit_mati(p_t uuid, p_kode text, p_w timestamptz) returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with recursive m(id) as (
    select t.unit_id from toggle_fitur t where t.tenant_id = p_t and t.kode_fitur = p_kode and not t.aktif
    union
    select v.unit_id from m join unit_organisasi_versi v on v.tenant_id = p_t and v.induk_id = m.id
     and v.dicatat_sampai = 'infinity'
    join perusahaan p on (p.tenant_id, p.entitas_id) = (v.tenant_id, v.entitas_id)
     and v.berlaku @> timezone(p.tz, p_w)::date
  ) select id from m
$$;
-- Orang efektif pada hibah utama (bukan cadangan) dengan kunci yang sama
create function utama_efektif(p_t uuid, p_kode text, p_aksi text, p_cj jenis_cakupan, p_cid uuid, p_sub text, p_w timestamptz)
returns table (orang_id uuid, kursi_id uuid)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select distinct o, u.kursi_id from fitur_kursi_versi u join katalog_fitur f on f.kode = u.kode_fitur
  cross join lateral pemegang_kursi(u.tenant_id, u.kursi_id, p_w, f.wajib_mfa, f.tidak_untuk_plt) o
  where u.tenant_id = p_t and u.mode <> 'CADANGAN' and u.dicatat_sampai = 'infinity'
    and (u.kode_fitur, u.aksi, u.cakupan_jenis, u.cakupan_id, u.subcakupan) = (p_kode, p_aksi, p_cj, p_cid, p_sub)
    and u.berlaku @> timezone(cakupan_tz(p_t, p_cj, p_cid, p_w), p_w)::date
$$;
-- Cadangan menyala bila pemegang utama efektif tanpa konflik kurang dari min_kursi_efektif, dan hibah utamanya ada
create function cadangan_menyala(p_t uuid, p_kode text, p_aksi text, p_cj jenis_cakupan, p_cid uuid, p_sub text, p_w timestamptz, p_konflik uuid[])
returns boolean language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from fitur_kursi_versi u where u.tenant_id = p_t and u.mode <> 'CADANGAN' and u.dicatat_sampai = 'infinity'
     and (u.kode_fitur, u.aksi, u.cakupan_jenis, u.cakupan_id, u.subcakupan) = (p_kode, p_aksi, p_cj, p_cid, p_sub)
     and u.berlaku @> timezone(cakupan_tz(p_t, p_cj, p_cid, p_w), p_w)::date)
   and (select count(distinct x.orang_id) from utama_efektif(p_t, p_kode, p_aksi, p_cj, p_cid, p_sub, p_w) x
        where not x.orang_id = any(p_konflik))
     < (select min_kursi_efektif from katalog_fitur where kode = p_kode)
$$;
create function hibah_pada(p_kanal text, p_w timestamptz, p_paksa_cadangan boolean)
returns table (tenant_id uuid, orang_id uuid, kode_fitur text, aksi text, mode mode_fitur,
               cakupan_jenis jenis_cakupan, cakupan_id uuid, subcakupan text)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select ka.tenant_id, ka.orang_id, v.kode_fitur, v.aksi, v.mode, v.cakupan_jenis, v.cakupan_id, v.subcakupan
  from kursi_aktif_saya() ka
  join fitur_kursi_versi v on (v.tenant_id, v.kursi_id) = (ka.tenant_id, ka.kursi_id) and v.dicatat_sampai = 'infinity'
  join katalog_fitur f on f.kode = v.kode_fitur
  join tenant tn on tn.tenant_id = ka.tenant_id
  join modul_tenant mt on (mt.tenant_id, mt.modul) = (ka.tenant_id, f.modul) and mt.aktif             -- Tingkat 1
  cross join lateral (select timezone(cakupan_tz(v.tenant_id, v.cakupan_jenis, v.cakupan_id, p_w), p_w)::date d) z
  where v.berlaku @> z.d
    and p_kanal = any(f.kanal)
    and (not f.wajib_mfa or aal_saya() = 'aal2')
    and tn.tahap <= f.tahap_maks
    and (not f.wajib_dpia or exists (select 1 from register_dpia r where r.tenant_id = ka.tenant_id
         and r.kode_fitur = f.kode and r.disetujui and (r.entitas_id is null
           or cakupan_tumpuk(v.tenant_id, 'ENTITAS', r.entitas_id, v.cakupan_jenis, v.cakupan_id, daterange(z.d, z.d, '[]'))
              and v.cakupan_jenis <> 'TENANT')))
    and (v.cakupan_jenis <> 'UNIT' or v.cakupan_id not in (select unit_mati(v.tenant_id, v.kode_fitur, p_w))) -- Tingkat 2
    and ka.orang_id in (select pemegang_kursi(ka.tenant_id, ka.kursi_id, p_w, f.wajib_mfa, f.tidak_untuk_plt))
    and (v.mode <> 'CADANGAN' or p_paksa_cadangan
      or cadangan_menyala(v.tenant_id, v.kode_fitur, v.aksi, v.cakupan_jenis, v.cakupan_id, v.subcakupan, p_w, '{}'))
$$;
create function fitur_khusus_saya(p_kanal text)
returns table (kode_fitur text, aksi text, mode mode_fitur, cakupan_jenis jenis_cakupan, cakupan_id uuid, subcakupan text)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select kode_fitur, aksi, mode, cakupan_jenis, cakupan_id, subcakupan from hibah_pada(p_kanal, statement_timestamp(), false)
$$;
create function unit_hibah(p_w timestamptz, p_kode text, p_aksi text, p_kanal text, p_paksa boolean)
returns table (tenant_id uuid, unit_id uuid, subcakupan text, mode mode_fitur, cakupan_jenis jenis_cakupan, cakupan_id uuid)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with recursive h as materialized (
    select * from hibah_pada(p_kanal, p_w, p_paksa) where (kode_fitur, aksi) = (p_kode, p_aksi)
  ), pohon as materialized (
    select v.tenant_id, v.unit_id, v.induk_id, v.entitas_id from unit_organisasi_versi v
    join perusahaan p on (p.tenant_id, p.entitas_id) = (v.tenant_id, v.entitas_id)
    where v.dicatat_sampai = 'infinity' and v.berlaku @> timezone(p.tz, p_w)::date
      and v.tenant_id in (select h.tenant_id from h)
  ), t(tenant_id, unit_id, entitas_id, subcakupan, mode, cj, cid) as (
    select p.tenant_id, p.unit_id, p.entitas_id, h.subcakupan, h.mode, h.cakupan_jenis, h.cakupan_id from h join pohon p on p.tenant_id = h.tenant_id
     and case h.cakupan_jenis when 'TENANT' then true when 'ENTITAS' then p.entitas_id = h.cakupan_id else p.unit_id = h.cakupan_id end
    union
    select p.tenant_id, p.unit_id, p.entitas_id, t.subcakupan, t.mode, t.cj, t.cid from t
    join pohon p on p.induk_id = t.unit_id and p.entitas_id = t.entitas_id          -- berhenti di batas entitas
  )
  select t.tenant_id, t.unit_id, t.subcakupan, t.mode, t.cj, t.cid from t
  where t.unit_id not in (select unit_mati(t.tenant_id, p_kode, p_w))
$$;
-- RLS fitur TANPA subcakupan (kosong untuk fitur bersubcakupan, sehingga lupa memfilter = tertutup)
create function unit_fitur_saya(p_kode text, p_aksi text, p_kanal text) returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select distinct unit_id from unit_hibah(statement_timestamp(), p_kode, p_aksi, p_kanal, false)
  where exists (select 1 from katalog_fitur where kode = p_kode and jenis_sub is null)
$$;
-- RLS fitur bersubcakupan: '*' dijabarkan ke nilai terdaftar; policy: (unit, nilai) in (select ...)
create function unit_sub_saya(p_kode text, p_aksi text, p_kanal text) returns table (unit_id uuid, nilai text)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select distinct u.unit_id, s.nilai from unit_hibah(statement_timestamp(), p_kode, p_aksi, p_kanal, false) u
  join katalog_fitur f on f.kode = p_kode
  join subcakupan_nilai s on s.tenant_id = u.tenant_id and s.jenis = f.jenis_sub and u.subcakupan in ('*', s.nilai)
$$;
-- Internal (tidak diberikan ke authenticated): konflik selalu dari server
create function boleh_objek_internal(p_w timestamptz, p_kode text, p_aksi text, p_kanal text, p_unit uuid, p_sub text, p_konflik uuid[])
returns boolean language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select exists (
    select 1 from kursi_aktif_saya() saya
    join katalog_fitur f on f.kode = p_kode
    join unit_hibah(p_w, p_kode, p_aksi, p_kanal, true) u on u.unit_id = p_unit
    where not saya.orang_id = any(p_konflik)
      and case when f.jenis_sub is null then p_sub is null
          else u.subcakupan in ('*', p_sub) and exists (select 1 from subcakupan_nilai s
               where (s.tenant_id, s.jenis, s.nilai) = (saya.tenant_id, f.jenis_sub, p_sub)) end
      and (u.mode <> 'CADANGAN'
        or cadangan_menyala(u.tenant_id, p_kode, p_aksi, u.cakupan_jenis, u.cakupan_id, u.subcakupan, p_w, p_konflik)))
$$;
-- Objek pengajuan (ringkasan F14): pihak diisi server, klien tidak punya hak tulis
create table pengajuan_objek (
  pengajuan_id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  kode_fitur text not null, aksi text not null, unit_id uuid not null, subcakupan text,
  pihak uuid[] not null default '{}'
);
create function boleh_setujui(p_id uuid) returns boolean
language plpgsql volatile security definer set search_path = inti, extensions, pg_temp as $$
declare x pengajuan_objek; t uuid;
begin
  select tenant_id into t from kursi_aktif_saya();
  select * into x from pengajuan_objek where pengajuan_id = p_id and tenant_id = t;
  return found and boleh_objek_internal(clock_timestamp(), x.kode_fitur, x.aksi, 'WEB', x.unit_id, x.subcakupan, x.pihak);
end $$;
create function objek_saya() returns setof uuid
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select o.pengajuan_id from kursi_aktif_saya() s join pengajuan_objek o on o.tenant_id = s.tenant_id
  where boleh_objek_internal(statement_timestamp(), o.kode_fitur, o.aksi, 'WEB', o.unit_id, o.subcakupan, o.pihak)
$$;
-- Hak UMUM_KARYAWAN: hak_hukum melewati Tingkat 1-3; lainnya mengikuti modul. Tidak butuh kursi aktif.
create function hak_umum_saya(p_kanal text) returns setof text
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select f.kode from sesi_tenant s
  join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id) and a.status in ('AKTIF','TERKUNCI')
  join tenant tn on tn.tenant_id = s.tenant_id
  join katalog_fitur f on f.golongan = 'UMUM_KARYAWAN' and p_kanal = any(f.kanal) and tn.tahap <= f.tahap_maks
  where s.session_id = session_saya() and s.jenis = 'BIASA'
    and (f.hak_hukum or exists (select 1 from modul_tenant m where (m.tenant_id, m.modul) = (s.tenant_id, f.modul) and m.aktif))
$$;
-- Gerbang go-live dan pemeriksaan harian: menilai PEMEGANG, bukan hanya kursi
create function kekurangan_go_live(p_t uuid, p_modul text) returns table (kode_fitur text, alasan text)
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with f as (select * from katalog_fitur where modul = p_modul and golongan = 'KHUSUS_JABATAN'),
  v as (select v.*, f.kritis or f.perlu_pengganti_konflik as wajib_c, f.min_kursi_efektif m, f.wajib_mfa, f.tidak_untuk_plt
        from fitur_kursi_versi v join f on f.kode = v.kode_fitur
        where v.tenant_id = p_t and v.dicatat_sampai = 'infinity'
          and v.berlaku @> timezone(cakupan_tz(p_t, v.cakupan_jenis, v.cakupan_id, statement_timestamp()), statement_timestamp())::date),
  k as (select distinct kode_fitur, aksi, cakupan_jenis, cakupan_id, subcakupan, wajib_c, m from v where mode <> 'CADANGAN'),
  c as (select v.*, o from v cross join lateral pemegang_kursi(p_t, v.kursi_id, statement_timestamp(), v.wajib_mfa, v.tidak_untuk_plt) o where mode = 'CADANGAN')
  select null::text, 'kurang orang efektif di modul' where (select count(distinct o) from v
     cross join lateral pemegang_kursi(p_t, v.kursi_id, statement_timestamp(), v.wajib_mfa, v.tidak_untuk_plt) o)
   < coalesce((select min_orang_efektif from katalog_modul where modul = p_modul), 2)
  union all
  select f.kode, 'tanpa hibah' from f where f.kritis and not exists (select 1 from k where k.kode_fitur = f.kode)
  union all
  select k.kode_fitur, 'utama kurang pemegang efektif' from k
  where (select least(count(distinct orang_id), count(distinct kursi_id)) from utama_efektif(p_t, k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan, statement_timestamp())) < k.m
  union all
  select k.kode_fitur, 'kritis tanpa cadangan' from k where k.wajib_c and not exists (select 1 from v where v.mode = 'CADANGAN'
    and (v.kode_fitur, v.aksi, v.cakupan_jenis, v.cakupan_id, v.subcakupan) = (k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan))
  union all
  select k.kode_fitur, 'cadangan tanpa pemegang lain' from k where k.wajib_c
    and exists (select 1 from v where v.mode = 'CADANGAN' and (v.kode_fitur, v.aksi, v.cakupan_jenis, v.cakupan_id, v.subcakupan) = (k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan))
    and not exists (select 1 from c where (c.kode_fitur, c.aksi, c.cakupan_jenis, c.cakupan_id, c.subcakupan) = (k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan)
      and c.o not in (select orang_id from utama_efektif(p_t, k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan, statement_timestamp())))
  union all
  select v.kode_fitur, 'cadangan yatim' from v where v.mode = 'CADANGAN' and not exists (select 1 from k
    where (v.kode_fitur, v.aksi, v.cakupan_jenis, v.cakupan_id, v.subcakupan) = (k.kode_fitur, k.aksi, k.cakupan_jenis, k.cakupan_id, k.subcakupan))
$$;

create function jaga_go_live() returns trigger language plpgsql as $$
begin
  if new.produksi and (tg_op = 'INSERT' or not old.produksi)
     and exists (select 1 from kekurangan_go_live(new.tenant_id, new.modul)) then
    raise exception 'modul belum boleh go-live' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger jaga_go_live before insert or update on modul_tenant for each row execute function jaga_go_live();
alter table modul_tenant enable always trigger jaga_go_live;

-- RPC minimal ---------------------------------------------------------------
create table usulan_fitur_kursi (
  usulan_id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  pengusul uuid not null, kursi_id uuid not null, kode_fitur text not null, aksi text not null,
  mode mode_fitur not null, alasan text, cakupan_jenis jenis_cakupan not null, cakupan_id uuid not null,
  subcakupan text not null, mulai date not null, dibuat_pada timestamptz not null default clock_timestamp(),
  penyetuju uuid, disetujui_pada timestamptz
);
create function pilih_kursi_aktif(p_k uuid) returns void
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare s sesi_tenant; o uuid;
begin
  select * into s from sesi_tenant where session_id = session_saya() and jenis = 'BIASA' for update;
  select orang_id into o from akun where (tenant_id, akun_id) = (s.tenant_id, s.akun_id);
  if o is null or o not in (select pemegang_kursi(s.tenant_id, p_k, statement_timestamp(), false, false)) then
    raise exception 'kursi tidak dipangku' using errcode = '42501';
  end if;
  update sesi_tenant set kursi_aktif_id = p_k where session_id = s.session_id;
end $$;
-- Pemangku kini atau terjadwal di suatu kursi (pihak berkonflik untuk FITUR_KURSI_UBAH)
create function pemangku_kini_terjadwal(p_t uuid, p_k uuid) returns uuid[]
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select coalesce(array_agg(distinct m.orang_id), '{}') from masa_jabatan_versi m
  where (m.tenant_id, m.kursi_id) = (p_t, p_k) and m.dicatat_sampai = 'infinity'
    and (upper_inf(m.berlaku) or upper(m.berlaku) > timezone((select tz from tenant where tenant_id = p_t), clock_timestamp())::date)
$$;
-- Apakah cakupan a memuat unit u (atau entitas/tenant b) pada tanggal d
create function memuat_pada(p_t uuid, a jenis_cakupan, a_id uuid, b jenis_cakupan, b_id uuid, d date) returns boolean
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with recursive naik(id) as (
    select b_id where b = 'UNIT'
    union
    select v.induk_id from naik join unit_organisasi_versi v on v.tenant_id = p_t and v.unit_id = naik.id
     and v.dicatat_sampai = 'infinity' and v.berlaku @> d and v.induk_id is not null
  )
  select case a
    when 'TENANT'  then true
    when 'ENTITAS' then (b = 'ENTITAS' and b_id = a_id) or (b = 'UNIT' and exists (select 1 from unit_organisasi_versi v
         where (v.tenant_id, v.unit_id) = (p_t, b_id) and v.dicatat_sampai = 'infinity' and v.berlaku @> d and v.entitas_id = a_id))
    else b = 'UNIT' and a_id in (select id from naik) end
$$;
-- Termuat sepanjang [mulai, tak hingga): diperiksa di tiap titik perubahan pohon/kursi yang tercatat
create function cakupan_memuat(p_t uuid, a jenis_cakupan, a_id uuid, b jenis_cakupan, b_id uuid, p_kursi uuid, p_mulai date) returns boolean
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  with titik as (
    select p_mulai d
    union select lower(berlaku) from unit_organisasi_versi where tenant_id = p_t and dicatat_sampai = 'infinity' and lower(berlaku) > p_mulai
    union select lower(berlaku) from kursi_versi where (tenant_id, kursi_id) = (p_t, p_kursi) and dicatat_sampai = 'infinity' and lower(berlaku) > p_mulai
  )
  select bool_and(memuat_pada(p_t, a, a_id, b, b_id, t.d)
     and coalesce((select memuat_pada(p_t, a, a_id, 'UNIT', k.unit_id, t.d) from kursi_versi k
                   where (k.tenant_id, k.kursi_id) = (p_t, p_kursi) and k.dicatat_sampai = 'infinity' and k.berlaku @> t.d), false))
  from titik t
$$;
create function boleh_cakupan(p_kode text, p_aksi text, p_cj jenis_cakupan, p_cid uuid, p_kursi uuid, p_mulai date, p_konflik uuid[])
returns boolean language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from hibah_pada('WEB', clock_timestamp(), true) h
    where (h.kode_fitur, h.aksi) = (p_kode, p_aksi) and not h.orang_id = any(p_konflik)
      and cakupan_memuat(h.tenant_id, h.cakupan_jenis, h.cakupan_id, p_cj, p_cid, p_kursi, p_mulai)
      and (h.mode <> 'CADANGAN' or cadangan_menyala(h.tenant_id, h.kode_fitur, h.aksi, h.cakupan_jenis, h.cakupan_id,
                                                    h.subcakupan, clock_timestamp(), p_konflik)))
$$;
-- Apakah orang itu masih memegang fitur pada cakupan (dipakai memeriksa ulang pengusul)
create function orang_memegang(p_t uuid, p_o uuid, p_kode text, p_aksi text, p_cj jenis_cakupan, p_cid uuid, p_kursi uuid, p_mulai date)
returns boolean language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from fitur_kursi_versi v join katalog_fitur f on f.kode = v.kode_fitur
    where v.tenant_id = p_t and (v.kode_fitur, v.aksi) = (p_kode, p_aksi) and v.dicatat_sampai = 'infinity'
      and v.berlaku @> timezone(cakupan_tz(p_t, v.cakupan_jenis, v.cakupan_id, clock_timestamp()), clock_timestamp())::date
      and p_o in (select pemegang_kursi(p_t, v.kursi_id, clock_timestamp(), f.wajib_mfa, f.tidak_untuk_plt))
      and cakupan_memuat(p_t, v.cakupan_jenis, v.cakupan_id, p_cj, p_cid, p_kursi, p_mulai))
$$;
create function usul_fitur_kursi(p_k uuid, p_kode text, p_aksi text, p_mode mode_fitur, p_alasan text,
  p_cj jenis_cakupan, p_cid uuid, p_sub text, p_mulai date) returns uuid
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; r uuid;
begin
  select * into saya from kursi_aktif_saya();
  if saya.orang_id is null then raise exception 'tanpa kursi aktif' using errcode = '42501'; end if;
  if p_mulai < timezone(cakupan_tz(saya.tenant_id, p_cj, p_cid, clock_timestamp()), clock_timestamp())::date then
    raise exception 'hanya berlaku maju' using errcode = '22023'; end if;
  if not boleh_cakupan('FITUR_KURSI.USUL','USUL', p_cj, p_cid, p_k, p_mulai, pemangku_kini_terjadwal(saya.tenant_id, p_k)) then
    raise exception 'bukan pengusul, di luar cakupan, atau berkonflik' using errcode = '42501'; end if;
  insert into usulan_fitur_kursi(tenant_id,pengusul,kursi_id,kode_fitur,aksi,mode,alasan,cakupan_jenis,cakupan_id,subcakupan,mulai)
  values (saya.tenant_id,saya.orang_id,p_k,p_kode,p_aksi,p_mode,p_alasan,p_cj,p_cid,p_sub,p_mulai) returning usulan_id into r;
  return r;
end $$;
create function setujui_fitur_kursi(p_u uuid) returns uuid
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; x usulan_fitur_kursi; r uuid := gen_random_uuid();
begin
  select * into saya from kursi_aktif_saya();
  select * into x from usulan_fitur_kursi where usulan_id = p_u and tenant_id = saya.tenant_id and disetujui_pada is null for update;
  if not found then raise exception 'usulan tidak ada' using errcode = '22023'; end if;
  if x.mulai < timezone(cakupan_tz(x.tenant_id, x.cakupan_jenis, x.cakupan_id, clock_timestamp()), clock_timestamp())::date then
    raise exception 'hanya berlaku maju' using errcode = '22023'; end if;
  if clock_timestamp() > x.dibuat_pada + interval '14 days' then raise exception 'usulan kedaluwarsa' using errcode = '22023'; end if;
  if x.pengusul = any(pemangku_kini_terjadwal(x.tenant_id, x.kursi_id)) then
    raise exception 'pengusul memangku kursi tujuan' using errcode = '42501'; end if;
  if not orang_memegang(x.tenant_id, x.pengusul, 'FITUR_KURSI.USUL', 'USUL', x.cakupan_jenis, x.cakupan_id, x.kursi_id, x.mulai) then
    raise exception 'pengusul tidak lagi efektif atau berwenang' using errcode = '42501'; end if;
  -- pihak berkonflik: pemangku kini/terjadwal kursi tujuan dan pengusul
  if not boleh_cakupan('FITUR_KURSI.SETUJUI','SETUJU', x.cakupan_jenis, x.cakupan_id, x.kursi_id, x.mulai,
       pemangku_kini_terjadwal(x.tenant_id, x.kursi_id) || x.pengusul) then
    raise exception 'bukan penyetuju, di luar cakupan, atau berkonflik' using errcode = '42501'; end if;
  insert into fitur_kursi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi) values (x.tenant_id,r,x.kursi_id,x.kode_fitur,x.aksi);
  insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,alasan_bersama,cakupan_jenis,cakupan_id,subcakupan,berlaku)
  values (x.tenant_id,r,x.kursi_id,x.kode_fitur,x.aksi,x.mode,x.alasan,x.cakupan_jenis,x.cakupan_id,x.subcakupan,daterange(x.mulai,null));
  update usulan_fitur_kursi set penyetuju = saya.orang_id, disetujui_pada = clock_timestamp() where usulan_id = p_u;
  return r;
end $$;

-- Wizard F1.5: hibah awal tetap, ditulis sekali setelah disetujui silang dua orang berbeda
create table wizard_tenant (
  tenant_id uuid primary key, kursi_hrd uuid not null, kursi_direksi uuid not null,
  orang_hrd uuid not null, orang_direksi uuid not null, kedaluwarsa timestamptz not null,
  setuju_hrd boolean not null default false, setuju_direksi boolean not null default false, selesai timestamptz,
  check (orang_hrd <> orang_direksi and kursi_hrd <> kursi_direksi)
);
create table wizard_hibah_awal (       -- isi platform, usulan [P]
  kode_fitur text, aksi text, kursi text check (kursi in ('HRD','DIREKSI')), mode mode_fitur, primary key (kode_fitur, aksi, kursi)
);
create function wizard_setujui() returns boolean
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; w wizard_tenant; g record; r uuid;
begin
  select s.tenant_id, a.orang_id into saya from sesi_tenant s join akun a on (a.tenant_id, a.akun_id) = (s.tenant_id, s.akun_id)
   where s.session_id = session_saya() and s.jenis = 'BIASA' and a.status = 'AKTIF' and a.mfa_terdaftar and aal_saya() = 'aal2';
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
    insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,cakupan_jenis,cakupan_id,berlaku)
    values (w.tenant_id, r, case g.kursi when 'HRD' then w.kursi_hrd else w.kursi_direksi end, g.kode_fitur, g.aksi, g.mode,
            'TENANT', w.tenant_id, daterange(timezone((select tz from tenant where tenant_id = w.tenant_id), clock_timestamp())::date, null));
  end loop;
  update wizard_tenant set selesai = clock_timestamp() where tenant_id = w.tenant_id;
  return true;
end $$;

-- Aksi jabatan (contoh minimal F4): LANTIK, PLT, PLH, COPOT. Kursi kritis = JABATAN_UBAH_KRITIS (orang kedua).
create table usulan_jabatan (
  usulan_id uuid primary key default gen_random_uuid(), tenant_id uuid not null,
  pengusul uuid not null, aksi text not null check (aksi in ('LANTIK','PLT','PLH','COPOT')),
  kursi_id uuid not null, orang_id uuid not null, mulai date not null, sampai date,
  dibuat_pada timestamptz not null default clock_timestamp(), penyetuju uuid, disetujui_pada timestamptz
);
create table log_copot_darurat (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null, pelaku uuid not null,
  kursi_id uuid not null, orang_id uuid not null, alasan text not null check (char_length(btrim(alasan)) >= 20),
  pada timestamptz not null default clock_timestamp()
);
create function kursi_kritis(p_t uuid, p_k uuid, p_mulai date) returns boolean
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from fitur_kursi_versi v join katalog_fitur f on f.kode = v.kode_fitur and f.kelas in ('UANG','PENGATUR')
    where (v.tenant_id, v.kursi_id) = (p_t, p_k) and v.dicatat_sampai = 'infinity' and v.berlaku && daterange(p_mulai, null))
$$;
-- Pengusul atau penyetuju hibah kursi itu dalam 30 hari terakhir
create function pelaku_hibah_30(p_t uuid, p_k uuid, p_mulai date) returns uuid[]
language sql stable security definer set search_path = inti, extensions, pg_temp as $$
  select coalesce(array_agg(x), '{}') from usulan_fitur_kursi u cross join lateral unnest(array[u.pengusul, u.penyetuju]) x
  where (u.tenant_id, u.kursi_id) = (p_t, p_k) and u.disetujui_pada is not null
    and p_mulai < (u.disetujui_pada at time zone (select tz from tenant where tenant_id = p_t))::date + 30
$$;
create function terapkan_jabatan(x usulan_jabatan) returns void
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare m record; r uuid := gen_random_uuid();
begin
  perform set_config('app.waktu_aksi', clock_timestamp()::text, true);
  if x.aksi = 'COPOT' then
    select * into m from masa_jabatan_versi where (tenant_id, kursi_id, orang_id) = (x.tenant_id, x.kursi_id, x.orang_id)
      and dicatat_sampai = 'infinity' and berlaku @> x.mulai for update;
    if not found then raise exception 'tidak memangku' using errcode = '22023'; end if;
    update masa_jabatan_versi set dicatat_sampai = clock_timestamp() where (tenant_id, versi_id) = (m.tenant_id, m.versi_id);
    if lower(m.berlaku) < x.mulai then
      insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model)
      values (m.tenant_id,m.masa_jabatan_id,m.kursi_id,m.orang_id,daterange(lower(m.berlaku), x.mulai),m.jenis,m.model);
    end if;
  else
    insert into masa_jabatan(tenant_id,masa_jabatan_id,kursi_id,orang_id) values (x.tenant_id,r,x.kursi_id,x.orang_id);
    insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model)
    select x.tenant_id,r,x.kursi_id,x.orang_id,daterange(x.mulai,x.sampai),
           (case x.aksi when 'LANTIK' then 'DEFINITIF' else x.aksi end)::jenis_jabatan, k.model
    from kursi_versi k where (k.tenant_id,k.kursi_id) = (x.tenant_id,x.kursi_id) and k.dicatat_sampai = 'infinity' and k.berlaku @> x.mulai;
    if not found then raise exception 'kursi tidak berlaku' using errcode = '22023'; end if;
  end if;
end $$;
create function boleh_unit_kursi(p_kode text, p_aksi text, p_t uuid, p_k uuid, p_mulai date, p_konflik uuid[]) returns boolean
language sql volatile security definer set search_path = inti, extensions, pg_temp as $$
  select exists (select 1 from kursi_versi k where (k.tenant_id, k.kursi_id) = (p_t, p_k) and k.dicatat_sampai = 'infinity'
    and k.berlaku @> p_mulai and boleh_cakupan(p_kode, p_aksi, 'UNIT', k.unit_id, p_k, p_mulai, p_konflik))
$$;
-- Mengembalikan true bila langsung berlaku, false bila menjadi usulan JABATAN_UBAH_KRITIS
create function jalankan_jabatan(p_aksi text, p_k uuid, p_o uuid, p_mulai date, p_sampai date) returns boolean
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; x usulan_jabatan;
begin
  select * into saya from kursi_aktif_saya();
  if saya.orang_id is null or saya.orang_id = p_o then raise exception 'tidak untuk diri sendiri' using errcode = '42501'; end if;
  if not boleh_unit_kursi('JABATAN.LANTIK', 'JALAN', saya.tenant_id, p_k, p_mulai, array[p_o]) then
    raise exception 'bukan pelantik' using errcode = '42501'; end if;
  insert into usulan_jabatan(tenant_id,pengusul,aksi,kursi_id,orang_id,mulai,sampai)
  values (saya.tenant_id,saya.orang_id,p_aksi,p_k,p_o,p_mulai,p_sampai) returning * into x;
  if kursi_kritis(x.tenant_id, p_k, p_mulai) or (p_aksi <> 'COPOT' and p_o = any(pelaku_hibah_30(x.tenant_id, p_k, p_mulai))) then
    return false;
  end if;
  update usulan_jabatan set disetujui_pada = clock_timestamp() where usulan_id = x.usulan_id;
  perform terapkan_jabatan(x);
  return true;
end $$;
create function setujui_jabatan(p_u uuid) returns void
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; x usulan_jabatan;
begin
  select * into saya from kursi_aktif_saya();
  select * into x from usulan_jabatan where usulan_id = p_u and tenant_id = saya.tenant_id and disetujui_pada is null for update;
  if not found or clock_timestamp() > x.dibuat_pada + interval '14 days' then raise exception 'usulan tidak berlaku' using errcode = '22023'; end if;
  if not boleh_unit_kursi('JABATAN.SETUJUI_KRITIS', 'SETUJU', x.tenant_id, x.kursi_id, x.mulai, array[x.pengusul, x.orang_id]) then
    raise exception 'bukan penyetuju atau berkonflik' using errcode = '42501'; end if;
  if not orang_memegang(x.tenant_id, x.pengusul, 'JABATAN.LANTIK', 'JALAN', 'UNIT',
       (select unit_id from kursi_versi where (tenant_id, kursi_id) = (x.tenant_id, x.kursi_id) and dicatat_sampai = 'infinity' and berlaku @> x.mulai),
       x.kursi_id, x.mulai) then
    raise exception 'pengusul tidak lagi berwenang' using errcode = '42501'; end if;
  -- larangan 30 hari hanya bisa dibuka penyetuju lain yang bukan pelaku hibah itu
  if x.aksi <> 'COPOT' and x.orang_id = any(pelaku_hibah_30(x.tenant_id, x.kursi_id, x.mulai))
     and saya.orang_id = any(pelaku_hibah_30(x.tenant_id, x.kursi_id, x.mulai)) then
    raise exception 'larangan 30 hari' using errcode = '42501'; end if;
  update usulan_jabatan set penyetuju = saya.orang_id, disetujui_pada = clock_timestamp() where usulan_id = p_u;
  perform terapkan_jabatan(x);
end $$;
-- Darurat: hanya mengakhiri, tidak menempatkan; sepihak dan tercatat
create function copot_darurat(p_mj uuid, p_alasan text) returns void
language plpgsql security definer set search_path = inti, extensions, pg_temp as $$
declare saya record; m record; x usulan_jabatan; h date;
begin
  select * into saya from kursi_aktif_saya();
  -- hari ini di zona KURSI, supaya berlaku seketika
  select timezone(cakupan_tz(k.tenant_id, 'UNIT', k.unit_id, clock_timestamp()), clock_timestamp())::date into h
  from masa_jabatan j join kursi_versi k on (k.tenant_id, k.kursi_id) = (j.tenant_id, j.kursi_id) and k.dicatat_sampai = 'infinity'
  where (j.tenant_id, j.masa_jabatan_id) = (saya.tenant_id, p_mj)
    and k.berlaku @> timezone(cakupan_tz(k.tenant_id, 'UNIT', k.unit_id, clock_timestamp()), clock_timestamp())::date;
  select * into m from masa_jabatan_versi where (tenant_id, masa_jabatan_id) = (saya.tenant_id, p_mj)
    and dicatat_sampai = 'infinity' and berlaku @> h;
  if not found or m.orang_id = saya.orang_id
     or not boleh_unit_kursi('JABATAN.LANTIK', 'JALAN', saya.tenant_id, m.kursi_id, h, array[m.orang_id]) then
    raise exception 'tidak berwenang' using errcode = '42501'; end if;
  insert into log_copot_darurat(tenant_id,pelaku,kursi_id,orang_id,alasan) values (saya.tenant_id,saya.orang_id,m.kursi_id,m.orang_id,p_alasan);
  insert into usulan_jabatan(tenant_id,pengusul,aksi,kursi_id,orang_id,mulai,disetujui_pada)
  values (saya.tenant_id,saya.orang_id,'COPOT',m.kursi_id,m.orang_id,h,clock_timestamp()) returning * into x;
  perform terapkan_jabatan(x);
end $$;

revoke execute on all functions in schema inti from public;
grant execute on function session_saya(), aal_saya(), kursi_aktif_saya(), fitur_khusus_saya(text),
  unit_fitur_saya(text,text,text), unit_sub_saya(text,text,text), hak_umum_saya(text), boleh_setujui(uuid), objek_saya(),
  pilih_kursi_aktif(uuid), wizard_setujui(), jalankan_jabatan(text,uuid,uuid,date,date), setujui_jabatan(uuid), copot_darurat(uuid,text),
  usul_fitur_kursi(uuid,text,text,mode_fitur,text,jenis_cakupan,uuid,text,date), setujui_fitur_kursi(uuid) to authenticated;

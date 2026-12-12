-- Salinan DDL kanonik docs/riset/uji/ddl.sql. Ubah di sana, jalankan uji PRD, lalu salin ulang (tests/db/kanonik.test.ts menjaga kesamaan).
set search_path = inti, extensions, pg_temp;
create type jenis_jabatan  as enum ('DEFINITIF','PLT','PLH');
create type model_staffing as enum ('POSISI','KUOTA');

-- Induk identitas: satu baris per masa jabatan, tidak berubah lintas versi
create table masa_jabatan (
  tenant_id       uuid not null,
  masa_jabatan_id uuid not null default gen_random_uuid(),
  kursi_id        uuid not null,
  orang_id        uuid not null,
  primary key (tenant_id, masa_jabatan_id),
  unique (tenant_id, masa_jabatan_id, kursi_id, orang_id),
  foreign key (tenant_id, kursi_id) references kursi (tenant_id, kursi_id),
  foreign key (tenant_id, orang_id) references orang (tenant_id, orang_id)
);

create table masa_jabatan_versi (
  tenant_id       uuid not null,
  versi_id        uuid not null default gen_random_uuid(),
  masa_jabatan_id uuid not null,
  kursi_id        uuid not null,
  orang_id        uuid not null,
  berlaku         daterange not null
                  check (not isempty(berlaku) and not lower_inf(berlaku)),
  jenis           jenis_jabatan  not null,
  model           model_staffing not null,
  dicatat_pada    timestamptz not null,
  dicatat_sampai  timestamptz not null,
  koreksi_id       uuid,          -- aksi yang menyisip versi ini
  koreksi_tutup_id uuid,          -- aksi yang menutup versi ini
  primary key (tenant_id, versi_id),
  check (dicatat_sampai > dicatat_pada),
  foreign key (tenant_id, masa_jabatan_id, kursi_id, orang_id)
    references masa_jabatan (tenant_id, masa_jabatan_id, kursi_id, orang_id),
  -- satu segmen aktif per masa jabatan pada satu tanggal
  constraint satu_versi_per_masa_jabatan
    exclude using gist (tenant_id with =, masa_jabatan_id with =, berlaku with &&)
    where (dicatat_sampai = 'infinity'),
  constraint satu_definitif_per_kursi
    exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&)
    where (jenis = 'DEFINITIF' and model = 'POSISI' and dicatat_sampai = 'infinity'),
  constraint satu_orang_per_kursi_kuota
    exclude using gist (tenant_id with =, kursi_id with =, orang_id with =, berlaku with &&)
    where (model = 'KUOTA' and dicatat_sampai = 'infinity'),
  constraint model_tidak_campur
    exclude using gist (tenant_id with =, kursi_id with =, model with <>, berlaku with &&)
    where (jenis = 'DEFINITIF' and dicatat_sampai = 'infinity'),
  constraint satu_pelaksana_per_kursi
    exclude using gist (tenant_id with =, kursi_id with =, berlaku with &&)
    where (jenis in ('PLT','PLH') and dicatat_sampai = 'infinity')
);

-- Satu waktu server per aksi. Nilai di luar jendela transaksi diabaikan.
create function waktu_aksi() returns timestamptz language plpgsql as $$
declare v timestamptz := nullif(current_setting('app.waktu_aksi', true), '')::timestamptz;
begin
  if v is null or v < transaction_timestamp() or v > clock_timestamp() then
    v := clock_timestamp();
  end if;
  return v;
end $$;

create function jaga_versi() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.dicatat_pada := waktu_aksi();
    new.dicatat_sampai := 'infinity';
    new.koreksi_tutup_id := null;
    return new;
  elsif tg_op = 'UPDATE' then
    if old.dicatat_sampai <> 'infinity' then
      raise exception 'versi sudah ditutup' using errcode = '23001';
    end if;
    if (to_jsonb(new) - 'dicatat_sampai' - 'koreksi_tutup_id')
       <> (to_jsonb(old) - 'dicatat_sampai' - 'koreksi_tutup_id') then
      raise exception 'isi versi tidak boleh diubah' using errcode = '23001';
    end if;
    new.dicatat_sampai := waktu_aksi();
    return new;
  end if;
  raise exception 'versi tidak boleh dihapus' using errcode = '23001';
end $$;

create trigger jaga before insert or update or delete on masa_jabatan_versi
  for each row execute function jaga_versi();
create trigger jaga_truncate before truncate on masa_jabatan_versi
  for each statement execute function jaga_versi();
alter table masa_jabatan_versi enable always trigger jaga;
alter table masa_jabatan_versi enable always trigger jaga_truncate;

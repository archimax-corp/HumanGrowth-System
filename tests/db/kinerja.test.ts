import { afterAll, beforeAll, expect, it } from 'vitest';
import { dbBaru, masuk, sebagai, tenantContoh, type Contoh } from './bantu';

// N2/N11: 5.000 kursi, 50.000 orang, RLS aktif. Pemicu dimatikan hanya saat mengisi data contoh.
let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh;
beforeAll(async () => {
  db = await dbBaru();
  A = await tenantContoh(db.c, 'besar');
  await db.c.query(`
    begin;
    do $$ declare r record; begin for r in select tgrelid::regclass t from pg_trigger where not tgisinternal and tgrelid in (select c.oid from pg_class c join pg_namespace n on n.oid=relnamespace where nspname='inti') group by 1 loop
      execute format('alter table %s disable trigger user', r.t); end loop; end $$;
    insert into orang(tenant_id,nama,nik_karyawan) select '${A.t}','Orang '||i,'N'||i from generate_series(1,50000) i;
    create temp table k as select i, gen_random_uuid() id from generate_series(1,5000) i;
    insert into kursi(tenant_id,kursi_id,kode,nama) select '${A.t}',id,'KS'||i,'Kursi '||i from k;
    insert into kursi_versi(tenant_id,kursi_id,unit_id,kursi_atasan_id,model,kuota,berlaku,dicatat_pada,dicatat_sampai)
      select '${A.t}',a.id,'${A.toko}',coalesce(b.id,'${A.kDir}'),'KUOTA',10,'[2020-01-01,)',now(),'infinity' from k a left join k b on b.i = a.i/8;
    create temp table m as select gen_random_uuid() id, o.orang_id, k.id kursi from (select orang_id, row_number() over () n from orang where nik_karyawan like 'N%') o join k on k.i = 1 + (o.n % 5000);
    insert into masa_jabatan select '${A.t}', id, kursi, orang_id from m;
    insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model,dicatat_pada,dicatat_sampai) select '${A.t}',id,kursi,orang_id,'[2020-01-01,)','DEFINITIF','KUOTA',now(),'infinity' from m;
    do $$ declare r record; begin for r in select tgrelid::regclass t, tgname from pg_trigger where not tgisinternal and tgrelid in (select c.oid from pg_class c join pg_namespace n on n.oid=relnamespace where nspname='inti') loop
      execute format('alter table %s enable always trigger %I', r.t, r.tgname); end loop; end $$;
    commit;`);
  await db.c.query('analyze');
  await masuk(db.url, A.dir, 'besar', A.kDir);
  await masuk(db.url, A.hrdO, 'besar', A.kHrd);
  await masuk(db.url, A.staf, 'besar', A.kStaf);
}, 300_000);
afterAll(() => db?.c.end());

it.skipIf(!process.env.RINCI)('rincian', async () => {
  await sebagai(db.url, A.dir, async (q) => {
    for (const f of ['tenant_saya()', 'kursi_aktif_saya()', 'jangkauan_saya()', 'orang_jangkauan_saya()', 'peran_saya()']) {
      const a = performance.now(); const n = (await q('set local statement_timeout=20000').then(() => q('select count(*)::int n from ' + f)).catch((e: Error) => [{ n: e.message }]))[0].n;
      console.log(f, n, Math.round(performance.now() - a), 'ms');
      if (typeof n === 'string') break;
    }
  });
}, 120_000);
const p95 = async (u: Contoh['dir'], sql: string) => {
  const t: number[] = [];
  await sebagai(db.url, u, async (q) => { for (let i = 0; i < 20; i++) { const a = performance.now(); await q(sql); t.push(performance.now() - a); } });
  return Math.round(t.sort((a, b) => a - b)[18]!);
};
it.each([
  ['HRD: 50 orang pertama', () => A.hrdO, 'select nama from orang order by nama limit 50'],
  ['Direktur (lihat 50.000 bawahan): 50 orang pertama', () => A.dir, 'select nama from orang order by nama limit 50'],
  ['Staf: orang', () => A.staf, 'select nama from orang'],
  ['Bagan 5.000 kursi', () => A.dir, `select kursi_id, kursi_atasan_id from kursi_versi where dicatat_sampai = 'infinity'`],
])('%s < 1 detik p95', async (nama, u, sql) => {
  const ms = await p95(u(), sql);
  console.log(`${nama}: p95 ${ms} ms`);
  expect(ms).toBeLessThan(1000);
});

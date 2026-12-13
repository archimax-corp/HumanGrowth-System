import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import pg from 'pg';
import { beforeAll, expect, inject, it } from 'vitest';
import { siapkanAdmin } from '../../scripts/admin.mjs';
import { bacaSetelan, cadangkanAwan, pulihkanUtama, siapkan } from '../../scripts/awan.mjs';
import { bongkar } from '@/lib/archimax';
import { sambungan } from '@/lib/basisdata.mjs';
import { brankas, kmsAplikasi } from '@/lib/kunci';

// Tiruan Supabase: pemilik proyek BUKAN superuser, pg_cron ditiru, dan Data API punya hak atas skema public.
const acak = randomUUID().slice(0, 6), pemilik = `pemilik_${acak}`, nama = { u: `awan_u_${acak}`, k: `awan_k_${acak}`, p: `awan_p_${acak}`, r: `awan_r_${acak}` };
const url = (db: string, u = 'postgres', s = 'lokal') => `postgres://${u}:${s}@127.0.0.1:${inject('port')}/${db}`;
async function pakai<T>(u: string, fn: (c: pg.Client) => Promise<T>) { const c = new pg.Client(u); await c.connect(); try { return await fn(c); } finally { await c.end(); } }
const setelan = () => ({ pemilik: url(nama.u, pemilik), kunci: url(nama.k, pemilik), aplikasi: url(nama.u, 'aplikasi', 'Sandi-Uji-1'), sandiAplikasi: 'Sandi-Uji-1' });
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-awan-')), tenant = randomUUID(), orang = randomUUID();

beforeAll(async () => {
  await pakai(url('postgres'), async (c) => {
    await c.query(`create role ${pemilik} login createrole createdb bypassrls password 'lokal'`);
    await c.query(`grant set on parameter session_replication_role to ${pemilik}`);
    // Peran-peran ini sudah dibuat klaster uji; di Supabase pemiliknya mendapat hak yang sama.
    for (const r of ['authenticated', 'audit_pemilik', 'masuk']) await c.query(`grant ${r} to ${pemilik} with admin option`);
    for (const n of Object.values(nama)) await c.query(`create database ${n} owner ${pemilik}`);
  });
  for (const n of [nama.u, nama.p, nama.r]) await pakai(url(n), (c) => c.query(`create schema extensions authorization ${pemilik}; create schema cron authorization ${pemilik};
    create table cron.kerja(n text primary key, j text, p text); grant all on cron.kerja to ${pemilik};
    create function cron.schedule(a text, b text, c text) returns bigint language sql security definer as 'insert into cron.kerja values (a, b, c) on conflict (n) do update set p = excluded.p returning 1::bigint'`));
  await pakai(url(nama.k), (c) => c.query(`grant all on schema public to ${pemilik}; grant usage on schema public to authenticated; alter default privileges for role ${pemilik} in schema public grant all on tables to authenticated`));
}, 120_000);

it('memasang skema, peran aplikasi, dan segel otomatis; aman diulang', async () => {
  const s = setelan();
  await siapkan(s);
  const sidik = () => pakai(url(nama.u), async (c) => (await c.query(`select rolpassword p from pg_authid where rolname = 'aplikasi'`)).rows[0].p), awal = await sidik();
  await siapkan(s);
  expect(await sidik()).toBe(awal); // sandi yang sama tidak ditulis ulang
  await pakai(url(nama.u, 'aplikasi', s.sandiAplikasi), async (c) => {
    expect((await c.query('show search_path')).rows[0].search_path).toBe('inti, extensions');
    for (const r of ['authenticated', 'masuk']) await c.query(`begin; set local role ${r}; commit`);
    await expect(c.query('select 1 from inti.tenant')).rejects.toThrow('permission denied');
  });
  await pakai(url(nama.k), async (c) => {
    expect((await c.query(`select has_table_privilege('authenticated', oid, 'select') b, relrowsecurity r from pg_class where oid = 'public.kunci_orang'::regclass`)).rows[0]).toEqual({ b: false, r: true });
  });
}, 120_000);

it('segel terjadwal jalan, cadangan teruji, pemulihan mengembalikan semua isi, urutan, dan pemicu', async () => {
  const s = setelan();
  await siapkanAdmin(s.pemilik, { batasJam: 1 });
  const pool = new pg.Pool({ connectionString: s.kunci });
  process.env.HR_KUNCI_INDUK = Buffer.alloc(32, 7).toString('base64');
  const br = brankas(pool, kmsAplikasi('tidak-dipakai'));
  await br.kunci(tenant, orang, 'SENSITIF', 'NIK_KTP', '3300000000000001');
  await pool.end();
  await pakai(s.pemilik, async (c) => {
    await c.query('insert into inti.tenant (tenant_id, kode, nama) values ($1, $2, $3)', [tenant, 'uji', 'Uji "kutip", \\ dan\nbaris']);
    const kerja = (await c.query(`select p from cron.kerja where n = 'hr-segel-audit'`)).rows;
    expect(kerja).toHaveLength(1);
    await c.query((await c.query(`select p from cron.kerja where n = 'hr-tutup-akun-berhenti'`)).rows[0].p);
    await c.query(kerja[0].p); // persis perintah yang dijalankan pg_cron, oleh pemilik yang bukan superuser
    expect((await c.query('select count(*)::int n from audit.segel')).rows[0].n).toBeGreaterThan(0);
  });

  const r = await cadangkanAwan(s, folder);
  expect(r).toMatchObject({ segel_rusak: 0, tenant: 1 });
  expect(fs.readdirSync(folder).sort()).toEqual(['kunci-terakhir.jsonl.gz', path.basename(r.berkas)]);

  const tujuan = url(nama.p, pemilik);
  await pulihkanUtama(tujuan, r.berkas);
  const potret = (u: string) => pakai(u, async (c) => {
    const h: Record<string, string> = {};
    for (const { t } of (await c.query(`select format('%I.%I', schemaname, tablename) t from pg_tables where schemaname not in ('pg_catalog', 'information_schema', 'cron', 'migrasi') order by 1`)).rows)
      h[t] = (await c.query(`select count(*) || ':' || coalesce(md5(string_agg(md5(x::text), '' order by x::text)), '') v from ${t} x`)).rows[0].v;
    h.pemicu = (await c.query(`select string_agg(tgrelid::regclass || tgname || tgenabled::text, ',' order by tgrelid::regclass::text, tgname) v from pg_trigger where not tgisinternal`)).rows[0].v;
    h.urutan = JSON.stringify((await c.query('select schemaname, sequencename, last_value from pg_sequences order by 1, 2')).rows);
    return h;
  });
  const asli = await potret(s.pemilik);
  expect(Object.keys(asli).length).toBeGreaterThan(40);
  expect(await potret(tujuan)).toEqual(asli);
  await expect(pulihkanUtama(tujuan, r.berkas)).rejects.toThrow('sudah berisi perusahaan');

  const b = fs.readFileSync(r.berkas), rusak = path.join(folder, 'rusak.jsonl.gz');
  fs.writeFileSync(rusak, b.subarray(0, b.length - 400));
  await expect(pulihkanUtama(url(nama.r, pemilik), rusak)).rejects.toThrow();
  expect(await pakai(url(nama.r), async (c) => (await c.query('select count(*)::int n from inti.tenant')).rows[0].n)).toBe(0);
}, 240_000);

it('setelan menolak pooler yang salah untuk Vercel', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-setelan-')), h = 'aws-0-x.pooler.supabase.com';
  const baca = (p: string, a: string, k: string) => { fs.writeFileSync(path.join(d, '.env.supabase'), `DATABASE_URL=${p}`); fs.writeFileSync(path.join(d, '.env.vercel'), `DATABASE_URL=${a}\nKUNCI_DATABASE_URL=${k}`); return bacaSetelan(d); };
  const p = `postgres://postgres.satu:s@${h}:5432/postgres`, a = `postgres://aplikasi.satu:s%40@${h}:6543/postgres`, k = `postgres://postgres.dua:s@${h}:6543/postgres`;
  expect(baca(p, a, k).sandiAplikasi).toBe('s@');
  expect(() => baca(p, a, k.replace('6543', '5432'))).toThrow('KUNCI_DATABASE_URL di .env.vercel harus memakai Transaction pooler');
  expect(() => baca(p, a, 'postgres://postgres:s@db.dua.supabase.co:5432/postgres')).toThrow('Transaction pooler');
  expect(() => baca(p.replace('5432', '6543'), a, k)).toThrow('Session pooler');
});

it('TLS Supabase selalu diverifikasi; host lain tidak diubah', () => {
  const c = sambungan('postgres://aplikasi.abc:a%40b@aws-0-x.pooler.supabase.com:6543/postgres?uselibpqcompat=true&sslmode=require');
  expect(c.connectionString).not.toMatch(/ssl/);
  const k = new pg.Client(c) as unknown as { connectionParameters: { ssl: unknown }; password: string };
  expect(k.connectionParameters.ssl).toMatchObject({ rejectUnauthorized: true, ca: expect.stringContaining('BEGIN CERTIFICATE') });
  expect(k.password).toBe('a@b');
  const lain = 'postgres://a:b@127.0.0.1:5432/hr?sslmode=disable';
  expect(sambungan(lain)).toEqual({ connectionString: lain });
  expect(() => sambungan('postgres://a:b@c:x/hr')).toThrow('tidak sah');
});

it('JSON dalam gzip dibongkar persis; bom gzip dan berkas rusak ditolak', () => {
  const b = Buffer.from('{"nama":"é"}');
  expect(bongkar(gzipSync(b)).equals(b)).toBe(true);
  expect(bongkar(b)).toBe(b);
  expect(() => bongkar(gzipSync(Buffer.alloc(6 * 1024 * 1024)))).toThrow('lebih dari 5 MB');
  expect(() => bongkar(Buffer.from([0x1f, 0x8b, 1, 2]))).toThrow('rusak');
});

import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { beforeAll, afterAll, describe, expect, inject, it } from 'vitest';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh } from './bantu';
import { ujiPrd } from './pg-sebagai-pglite/jalan.mjs';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh;
beforeAll(async () => {
  db = await dbBaru();
  A = await tenantContoh(db.c, 'alfa');
  B = await tenantContoh(db.c, 'beta');
  for (const [x, kd] of [[A, 'alfa'], [B, 'beta']] as const) {
    await masuk(db.url, x.hrdO, kd, x.kHrd); await masuk(db.url, x.dir, kd, x.kDir);
    await masuk(db.url, x.mgr, kd, x.kMgr); await masuk(db.url, x.staf, kd, x.kStaf);
  }
});
afterAll(() => db?.c.end());

const baris = async (sql: string, p: unknown[] = []) => (await db.c.query(sql, p)).rows;
const hariIni = async () => (await baris(`select timezone('Asia/Jakarta', now())::date::text d`))[0].d as string;

describe('DDL kanonik PRD di PostgreSQL asli', () => {
  it('migrasi sama dengan docs/riset/uji', () => {
    const baca = (p: string) => fs.readFileSync(path.resolve(p), 'utf8').replaceAll('\r\n', '\n');
    const tubuh = (f: string) => baca(`supabase/migrations/${f}`).split('\n').slice(2).join('\n');
    expect(tubuh('0002_masa_jabatan.sql')).toBe(baca('docs/riset/uji/ddl.sql'));
    expect(tubuh('0003_fitur_kursi.sql').replaceAll('search_path = inti, extensions, pg_temp', 'search_path = public, pg_temp').replaceAll('schema inti', 'schema public'))
      .toBe(baca('docs/riset/uji/ddl_fitur_kursi.sql'));
  });
  it('uji Lantik-Copot', async () => { expect(await ujiPrd(inject('port'), 'uji.mjs', ['ddl.sql'])).toEqual({ lulus: 50, beda: [] }); });
  it('uji fitur kursi', async () => { expect(await ujiPrd(inject('port'), 'uji_fitur_kursi.mjs')).toEqual({ lulus: 318, beda: [] }); }, 120_000);
});

describe('isolasi tenant (AC1, N1)', () => {
  it('semua tabel inti ber-RLS, dan setiap fungsi security definer mengunci search_path', async () => {
    expect(await baris(`select relname from pg_class c join pg_namespace n on n.oid=relnamespace where nspname='inti' and relkind='r' and not relrowsecurity`)).toEqual([]);
    expect(await baris(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid=pronamespace where nspname in ('inti','audit') and not coalesce(proconfig::text like '%search_path%',false) and not (nspname='audit' and not prosecdef)`)).toEqual([]);
  });
  it('tidak ada hak tulis atau TRUNCATE untuk peran aplikasi', async () => {
    expect(await baris(`select table_schema||'.'||table_name t, privilege_type, grantee from information_schema.role_table_grants
      where table_schema in ('inti','audit') and grantee in ('authenticated','anon','PUBLIC','service_role') and not (grantee='authenticated' and privilege_type='SELECT' and table_schema='inti')`)).toEqual([]);
  });
  it('tidak ada current_date di SQL bisnis', () => {
    const d = 'supabase/migrations';
    for (const f of fs.readdirSync(d)) expect(fs.readFileSync(`${d}/${f}`, 'utf8').toLowerCase(), f).not.toMatch(/\bcurrent_date\b|set time zone/);
  });
  it('tidak satu baris pun milik tenant lain terbaca dari tabel mana pun', async () => {
    const tabel = (await baris(`select c.relname t from pg_class c join pg_namespace n on n.oid=relnamespace join pg_attribute a on a.attrelid=c.oid and attname='tenant_id'
      where nspname='inti' and relkind='r' and has_table_privilege('authenticated', c.oid, 'SELECT')`)).map((r) => r.t as string);
    expect(tabel.length).toBeGreaterThan(8);
    await sebagai(db.url, A.hrdO, async (q) => {
      for (const t of tabel) {
        expect(await q(`select 1 from ${t} where tenant_id = $1`, [B.t]), t).toEqual([]);
      }
      expect((await q('select count(*)::int n from orang'))[0].n).toBe(4);
    });
  });
  it('tabel tanpa hak baca ditolak', async () => {
    for (const t of ['akun', 'akun_identitas', 'sesi_tenant', 'idempotensi', 'pengajuan_objek']) expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select * from ${t}`))), t).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select * from audit.log')))).toBe('42501');
  });
  it('RPC menolak objek tenant lain', async () => {
    const h = await hariIni();
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select aksi_jabatan($1,$2,$3,$4,$5)', [randomUUID(), 'LANTIK', B.kStaf, A.staf.orang, h])))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select pindah_kursi($1,$2,$3,$4)', [B.kStaf, B.toko, B.kDir, h])))).toBe('22023');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select buat_unit($1,$2,$3,$4)', ['x', B.e, null, h])))).toBe('23503');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select buat_kursi($1,$2,$3,$4,$5)', ['x', 'x', B.toko, null, h])))).toBe('23503');
  });
  it('sesi: claim palsu, sesi orang lain, menganggur, dan akun nonaktif ditolak', async () => {
    expect(await sebagai(db.url, null, (q) => q('select tenant_saya() t'))).toEqual([{ t: null }]);
    expect(await sebagai(db.url, { ...B.staf, sesi: A.hrdO.sesi }, (q) => q('select tenant_saya() t'))).toEqual([{ t: null }]);
    expect(await kode(sebagai(db.url, { ...B.staf, sesi: A.hrdO.sesi }, (q) => q('select masuk_tenant($1)', ['beta'])))).toBe('42501');
    expect(await kode(masuk(db.url, A.staf, 'beta'))).toBe('42501');
    await db.c.query(`update sesi_tenant set aktivitas_terakhir = now() - interval '31 minutes' where session_id = $1`, [A.staf.sesi]);
    expect(await sebagai(db.url, A.staf, (q) => q('select tenant_saya() t'))).toEqual([{ t: null }]);
    await masuk(db.url, A.staf, 'alfa', A.kStaf);
    await db.c.query(`update akun set status='NONAKTIF' where akun_id=$1`, [A.staf.akun]);
    expect(await sebagai(db.url, A.staf, (q) => q('select (select count(*)::int from kursi) n'))).toEqual([{ n: 0 }]);
    await db.c.query(`update akun set status='AKTIF' where akun_id=$1`, [A.staf.akun]);
  });
});

describe('cakupan lihat (F8.3)', () => {
  const nama = (u: Contoh['dir']) => sebagai(db.url, u, async (q) => (await q('select nama from orang order by 1')).map((r) => r.nama));
  it('staf melihat diri, manajer melihat bawahan, direktur semua bawahan', async () => {
    expect(await nama(A.staf)).toEqual(['Sari Staf']);
    expect(await nama(A.mgr)).toEqual(['Maya Manajer', 'Sari Staf']);
    expect(await nama(A.dir)).toHaveLength(4);
  });
  it('RPC struktur hanya Admin HRD ber-MFA', async () => {
    expect(await kode(sebagai(db.url, A.mgr, (q) => q(`select buat_orang('x','Z1')`)))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select buat_orang('x','Z1')`), 'aal1'))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q(`select buat_orang('Orang Baru','Z1')`)))).toBe('OK');
  });
});

describe('struktur', () => {
  it('siklus atasan dan unit ditolak, termasuk yang baru terbentuk di masa depan', async () => {
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select pindah_kursi($1,$2,$3,$4)', [A.kDir, A.pusat, A.kStaf, '2031-01-01'])))).toBe('23514');
    expect(await kode(db.c.query(`insert into unit_organisasi_versi(tenant_id,unit_id,induk_id,entitas_id,nama,berlaku) select tenant_id,unit_id,$2,entitas_id,nama,'[2019-01-01,2019-06-01)' from unit_organisasi_versi where unit_id=$1`, [A.pusat, A.pusat]))).toBe('23514');
  });
  it('pindah bertanggal maju menyimpan riwayat dan mengubah jangkauan hanya sejak tanggalnya', async () => {
    await sebagai(db.url, A.hrdO, (q) => q('select pindah_kursi($1,$2,$3,$4)', [A.kStaf, A.toko, A.kDir, '2032-01-01']));
    expect(await baris(`select lower(berlaku)::text a, upper(berlaku)::text b from kursi_versi where kursi_id=$1 and dicatat_sampai='infinity' order by 1`, [A.kStaf])).toEqual([{ a: '2020-01-01', b: '2032-01-01' }, { a: '2032-01-01', b: null }]);
    expect(await sebagai(db.url, A.mgr, async (q) => (await q('select nama from orang')).length)).toBe(2);
  });
  it('kuota: pemangku ketiga pada kursi kuota 2 ditolak; menurunkan kuota di bawah pemangku ditolak', async () => {
    const k = await A.kursi('KASIR', A.toko, A.kMgr, 2);
    for (const n of ['a', 'b']) await A.lantik(k, (await A.orang(n, false)).orang, '2024-01-01', 'KUOTA');
    expect(await kode(A.lantik(k, (await A.orang('c', false)).orang, '2023-01-01', 'KUOTA'))).toBe('23514');
    await db.c.query('begin');
    await db.c.query(`update kursi_versi set dicatat_sampai=now() where kursi_id=$1 and dicatat_sampai='infinity'`, [k]);
    expect(await kode(db.c.query(`insert into kursi_versi(tenant_id,kursi_id,unit_id,model,kuota,berlaku) values ($1,$2,$3,'POSISI',1,'[2020-01-01,)')`, [A.t, k, A.toko]))).toMatch(/23514|23P01/);
    await db.c.query('rollback');
  });
  it('wajib akun dijaga database di semua jalur (AC2)', async () => {
    const tanpa = await A.orang('Tanpa Akun', false), k = await A.kursi('HRD2', A.hrd, A.kHrd), k2 = await A.kursi('GUDANG', A.toko, A.kMgr);
    expect(await kode(A.lantik(k, tanpa.orang))).toBe('23514');
    await A.lantik(k2, tanpa.orang);
    expect(await kode(db.c.query('update kursi set wajib_akun=true where kursi_id=$1', [k2]))).toBe('23514');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select pindah_kursi($1,$2,$3,$4)', [k2, A.hrd, A.kHrd, '2030-01-01'])))).toBe('23514');
    expect(await kode(A.beri(k2, 'ROSTER.TERBITKAN', 'JALANKAN', A.toko, 'UNIT'))).toBe('23514');
  });
});

describe('aksi jabatan', () => {
  it('lantik, idempotensi, dry_run, Berita Acara, reshuffle (AC4, AC20, AC28)', async () => {
    const h = await hariIni(), k = await A.kursi('SPV', A.toko, A.kMgr), x = await A.orang('Eka'), y = await A.orang('Yudi');
    const aksi = (kunci: string, a: string, o: string, ganti: string | null = null, dry = false) =>
      sebagai(db.url, A.hrdO, async (q) => (await q('select aksi_jabatan($1,$2,$3,$4,$5,null,$6,$7,$8,$9) h', [kunci, a, k, o, h, ganti, 'SK-1', 'catatan', dry]))[0].h);
    expect(await aksi('kunci-dry', 'LANTIK', x.orang, null, true)).toMatchObject({ dry_run: true, langsung: true });
    expect(await baris('select 1 from masa_jabatan where kursi_id=$1', [k])).toEqual([]);
    const a = await aksi('kunci-001', 'LANTIK', x.orang);
    expect(await aksi('kunci-001', 'LANTIK', x.orang)).toEqual(a);
    expect(await kode(aksi('kunci-001', 'LANTIK', y.orang))).toBe('23505');
    expect(await baris('select 1 from masa_jabatan where kursi_id=$1', [k])).toHaveLength(1);
    expect(await baris('select aksi, nomor_sk, tanggal_berlaku::text from berita_acara where kursi_id=$1', [k])).toEqual([{ aksi: 'LANTIK', nomor_sk: 'SK-1', tanggal_berlaku: h }]);
    await masuk(db.url, x, 'alfa', k);
    await aksi('kunci-002', 'RESHUFFLE', x.orang, y.orang);
    // pemangku lama kehilangan kursi pada statement berikutnya, tanpa login ulang
    expect(await sebagai(db.url, x, (q) => q('select * from kursi_aktif_saya()'))).toEqual([]);
    await masuk(db.url, y, 'alfa', k);
    expect(await sebagai(db.url, y, (q) => q('select * from kursi_aktif_saya()'))).toHaveLength(1);
    expect((await baris('select count(*)::int n from berita_acara where kursi_id=$1', [k]))[0].n).toBe(3);
    expect(await kode(db.c.query(`update berita_acara set catatan='x' where kursi_id=$1`, [k]))).not.toBe('OK');
  });
  it('diri sendiri, tanpa fitur, dan tanpa MFA ditolak; RPC mentah tidak terbuka', async () => {
    const h = await hariIni(), k = await A.kursi('SPV2', A.toko, A.kMgr), x = await A.orang('Fajar');
    const coba = (u: Contoh['dir'], o: string, aal = 'aal2') => kode(sebagai(db.url, u, (q) => q('select aksi_jabatan($1,$2,$3,$4,$5)', [randomUUID(), 'LANTIK', k, o, h]), aal));
    expect(await coba(A.hrdO, A.hrdO.orang)).toBe('42501');
    expect(await coba(A.mgr, x.orang)).toBe('42501');
    expect(await coba(A.hrdO, x.orang, 'aal1')).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select jalankan_jabatan($1,$2,$3,$4,null)', ['LANTIK', k, x.orang, h])))).toBe('42501');
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select hibah_pada($1,now(),true)', ['WEB'])))).toBe('42501');
  });
  it('kursi kritis: menjadi usulan, disetujui orang kedua, baru berlaku (F4.10)', async () => {
    const h = await hariIni(), k = await A.kursi('FIN', A.pusat, A.kDir), x = await A.orang('Gita');
    await A.beri(k, 'GAJI.KUNCI_RUN', 'JALANKAN', A.e, 'ENTITAS');
    const r = await sebagai(db.url, A.hrdO, async (q) => (await q('select aksi_jabatan($1,$2,$3,$4,$5) h', ['kritis-01', 'LANTIK', k, x.orang, h]))[0].h);
    expect(r.langsung).toBe(false);
    expect(await baris('select 1 from berita_acara where kursi_id=$1', [k])).toEqual([]);
    expect(await kode(sebagai(db.url, A.hrdO, (q) => q('select setujui_jabatan($1)', [r.usulan[0]])))).toBe('42501');
    expect(await kode(sebagai(db.url, A.dir, (q) => q('select setujui_jabatan($1)', [r.usulan[0]])))).toBe('OK');
    expect(await baris('select aksi from berita_acara where kursi_id=$1', [k])).toEqual([{ aksi: 'LANTIK' }]);
  });
});

describe('konkurensi nyata: dua koneksi bersamaan', () => {
  // Kedua transaksi menulis sebelum salah satu commit.
  const balapan = async (a: (c: pg.Client) => Promise<unknown>, b: (c: pg.Client) => Promise<unknown>) => {
    const [x, y] = [0, 1].map(() => new pg.Client({ connectionString: db.url, options: '-c search_path=inti,extensions -c lock_timeout=15000' })) as [pg.Client, pg.Client];
    await Promise.all([x.connect(), y.connect()]);
    const jalan = async (c: pg.Client, f: (c: pg.Client) => Promise<unknown>, tahan: number) => {
      await c.query('begin');
      try { await f(c); await new Promise((r) => setTimeout(r, tahan)); await c.query('commit'); return 'OK'; } catch (e) { await c.query('rollback'); return (e as { code: string }).code; }
    };
    const h = await Promise.all([jalan(x, a, 400), new Promise((r) => setTimeout(r, 100)).then(() => jalan(y, b, 0))]);
    await Promise.all([x.end(), y.end()]);
    return h.sort();
  };
  const lantikSql = (k: string, o: string, model = 'POSISI') => async (c: pg.Client) => {
    const mj = (await c.query('insert into masa_jabatan(tenant_id,kursi_id,orang_id) values ($1,$2,$3) returning masa_jabatan_id', [A.t, k, o])).rows[0].masa_jabatan_id;
    await c.query(`insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model) values ($1,$2,$3,$4,'[2025-01-01,)','DEFINITIF',$5)`, [A.t, mj, k, o, model]);
  };
  const beriSql = (k: string, jenis: string, id: string, mode = 'EKSKLUSIF', kd = 'CUTI.KEBIJAKAN') => async (c: pg.Client) => {
    const f = (await c.query('insert into fitur_kursi(tenant_id,kursi_id,kode_fitur,aksi) values ($1,$2,$3,$4) returning fitur_kursi_id', [A.t, k, kd, 'JALANKAN'])).rows[0].fitur_kursi_id;
    await c.query(`insert into fitur_kursi_versi(tenant_id,fitur_kursi_id,kursi_id,kode_fitur,aksi,mode,cakupan_jenis,cakupan_id,berlaku) values ($1,$2,$3,$4,'JALANKAN',$5,$6,$7,'[2025-01-01,)')`, [A.t, f, k, kd, mode, jenis, id]);
  };
  it('dua definitif di kursi POSISI: tepat satu berhasil', async () => {
    const k = await A.kursi('BAL1', A.toko, A.kMgr), [x, y] = [await A.orang('p1'), await A.orang('p2')];
    expect(await balapan(lantikSql(k, x.orang), lantikSql(k, y.orang))).toEqual(['23P01', 'OK']);
  });
  it('slot kuota terakhir: tepat satu berhasil (AC20)', async () => {
    const k = await A.kursi('BAL2', A.toko, A.kMgr, 2);
    await A.lantik(k, (await A.orang('q0')).orang, '2024-01-01', 'KUOTA');
    const [x, y] = [await A.orang('q1'), await A.orang('q2')];
    expect(await balapan(lantikSql(k, x.orang, 'KUOTA'), lantikSql(k, y.orang, 'KUOTA'))).toEqual(['23514', 'OK']);
  });
  it('fitur eksklusif cakupan sama dan cakupan induk-anak: tepat satu berhasil', async () => {
    expect(await balapan(beriSql(A.kMgr, 'ENTITAS', A.e), beriSql(A.kStaf, 'ENTITAS', A.e))).toEqual(['23P01', 'OK']);
    expect(await balapan(beriSql(A.kMgr, 'UNIT', A.pusat, 'EKSKLUSIF', 'SUKSESI.KELOLA'), beriSql(A.kStaf, 'UNIT', A.toko, 'EKSKLUSIF', 'SUKSESI.KELOLA'))).toEqual(['23P01', 'OK']);
  });
  it('siklus atasan dibentuk dua transaksi: tepat satu berhasil', async () => {
    const k1 = await A.kursi('SIK1', A.toko, null), k2 = await A.kursi('SIK2', A.toko, null);
    const pindah = (k: string, atasan: string) => async (c: pg.Client) => {
      await c.query(`update kursi_versi set dicatat_sampai=now() where kursi_id=$1 and dicatat_sampai='infinity'`, [k]);
      await c.query(`insert into kursi_versi(tenant_id,kursi_id,unit_id,kursi_atasan_id,model,kuota,berlaku) values ($1,$2,$3,$4,'POSISI',1,'[2020-01-01,)')`, [A.t, k, A.toko, atasan]);
    };
    expect(await balapan(pindah(k1, k2), pindah(k2, k1))).toEqual(['23514', 'OK']);
  });
  it('FK lebih dulu dipegang kedua transaksi: ditolak aturan, bukan deadlock', async () => {
    const k = await A.kursi('BAL3', A.toko, A.kMgr, 2);
    await A.lantik(k, (await A.orang('r0')).orang, '2024-01-01', 'KUOTA');
    const [x, y] = [await A.orang('r1'), await A.orang('r2')];
    const pelan = (o: string) => async (c: pg.Client) => {
      const mj = (await c.query('insert into masa_jabatan(tenant_id,kursi_id,orang_id) values ($1,$2,$3) returning masa_jabatan_id', [A.t, k, o])).rows[0].masa_jabatan_id;
      await new Promise((r) => setTimeout(r, 400));
      await c.query(`insert into masa_jabatan_versi(tenant_id,masa_jabatan_id,kursi_id,orang_id,berlaku,jenis,model) values ($1,$2,$3,$4,'[2025-01-01,)','DEFINITIF','KUOTA')`, [A.t, mj, k, o]);
    };
    expect(await balapan(pelan(x.orang), pelan(y.orang))).toEqual(['23514', 'OK']);
  });
  it('dua Lantik lewat RPC benar-benar bersamaan: tepat satu, tanpa deadlock', async () => {
    const h = await hariIni();
    for (let i = 0; i < 8; i++) {
      const k = await A.kursi('RPC' + i, A.toko, A.kMgr), x = await A.orang('rpc-a' + i), y = await A.orang('rpc-b' + i);
      const lantik = (o: string) => kode(sebagai(db.url, A.hrdO, (q) => q('select aksi_jabatan($1,$2,$3,$4,$5)', ['rpc-' + o, 'LANTIK', k, o, h])));
      expect((await Promise.all([lantik(x.orang), lantik(y.orang)])).sort()).toEqual(['23P01', 'OK']);
    }
  });
  it('kunci idempotensi sama dari dua klik: satu masa jabatan', async () => {
    const h = await hariIni(), k = await A.kursi('KLIK', A.toko, A.kMgr), x = await A.orang('klik');
    const klik = () => sebagai(db.url, A.hrdO, async (q) => (await q('select aksi_jabatan($1,$2,$3,$4,$5) h', ['klik-ganda', 'LANTIK', k, x.orang, h]))[0].h);
    const [a, b] = await Promise.all([klik(), klik()]);
    expect(a).toEqual(b);
    expect(await baris('select 1 from masa_jabatan where kursi_id=$1', [k])).toHaveLength(1);
  });
});

describe('audit (F9, AC17, AC18)', () => {
  it('mencatat pelaku dan tidak menyimpan nama/NIK', async () => {
    await sebagai(db.url, A.hrdO, (q) => q(`select buat_orang('Rahasia Sekali','NIK-RAHASIA')`));
    const r = (await baris(`select * from audit.log where tabel='orang' and tenant_id=$1 order by id desc limit 1`, [A.t]))[0];
    expect(r).toMatchObject({ orang_id: A.hrdO.orang, kursi_id: A.kHrd, aksi: 'INSERT' });
    expect(JSON.stringify(r)).not.toMatch(/Rahasia|NIK-RAHASIA/);
  });
  it('tidak bisa diubah, dihapus, atau dikosongkan', async () => {
    for (const s of [`update audit.log set aksi='X'`, 'delete from audit.log', 'truncate audit.log cascade', 'truncate audit.segel cascade']) expect(await kode(db.c.query(s)), s).toBe('23001');
    expect(await kode(db.c.query(`set session_replication_role=replica; delete from audit.log`))).toBe('23001');
    await db.c.query('set session_replication_role=default');
  });
  it('segel mendeteksi perubahan oleh superuser dan baris yang hilang', async () => {
    const segel = async () => (await baris('select audit.segel_batch($1) n', [A.t]))[0].n as number;
    const periksa = async () => (await baris('select audit.periksa_segel($1) n', [A.t]))[0].n;
    expect(await segel()).toBeGreaterThan(0);
    await sebagai(db.url, A.hrdO, (q) => q(`select buat_orang('Dua','NIK2')`));
    expect(await segel()).toBe(1);
    expect(await periksa()).toBeNull();
    expect(await kode(db.c.query('delete from audit.segel'))).toBe('23001');
    for (const s of [`update audit.log set pada = pada - interval '1 day' where id = (select max(log_id) from audit.segel_anggota where tenant_id=$1)`,
      `delete from audit.log where id = (select max(log_id) from audit.segel_anggota where tenant_id=$1)`]) {
      await db.c.query('begin; alter table audit.log disable trigger all');
      await db.c.query(s, [A.t]);
      expect(await periksa(), s).toBe('2');
      await db.c.query('rollback');
    }
    expect(await periksa()).toBeNull();
  });
  it('baris transaksi yang belum selesai tidak ikut tersegel, lalu tersegel sesudah commit', async () => {
    const c = new pg.Client({ connectionString: db.url, options: '-c search_path=inti,extensions' });
    await c.connect();
    await c.query('begin');
    await c.query(`insert into orang(tenant_id,nama,nik_karyawan) values ($1,'x','TUNDA')`, [A.t]);
    expect((await baris('select audit.segel_batch($1) n', [A.t]))[0].n).toBe(0);
    await c.query('commit'); await c.end();
    expect((await baris('select audit.segel_batch($1) n', [A.t]))[0].n).toBe(1);
    expect((await baris('select audit.periksa_segel($1) n', [A.t]))[0].n).toBeNull();
  });
});

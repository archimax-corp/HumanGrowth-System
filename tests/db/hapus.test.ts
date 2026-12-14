import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dbBaru, kode, masuk, sebagai, tenantContoh, type Contoh, type Pengguna } from './bantu';

let db: Awaited<ReturnType<typeof dbBaru>>, A: Contoh, B: Contoh;
const baris = async (s: string, p: unknown[] = []) => (await db.c.query(s, p)).rows as any[];
const hapus = (o: string, nik: string, u: Pengguna = A.hrdO) => sebagai(db.url, u, (q) => q('select hapus_orang($1,$2)', [o, nik]));
const nik = async (o: string) => (await baris('select nik_karyawan n from orang where orang_id=$1', [o]))[0].n as string;
const terlihat = (u: Pengguna, o: string) => sebagai(db.url, u, (q) => q('select 1 from orang where orang_id=$1', [o]));
const tolak = async (p: Promise<unknown>, pola: RegExp) => expect(await p.then(() => 'OK', (e) => e.message)).toMatch(pola);

beforeAll(async () => {
  db = await dbBaru(); A = await tenantContoh(db.c, 'a-hapus'); B = await tenantContoh(db.c, 'b-hapus');
  await masuk(db.url, A.hrdO, 'a-hapus', A.kHrd); await masuk(db.url, A.mgr, 'a-hapus', A.kMgr); await masuk(db.url, A.staf, 'a-hapus', A.kStaf); await masuk(db.url, B.hrdO, 'b-hapus', B.kHrd);
});
afterAll(async () => { await db?.c.end(); });

describe('hapus karyawan', () => {
  it('ditolak: NIK salah, diri sendiri, bukan Admin HRD, perusahaan lain, jabatan berwenang penting', async () => {
    const n = await nik(A.staf.orang);
    await tolak(hapus(A.staf.orang, 'salah'), /NIK yang diketik/);
    await tolak(hapus(A.hrdO.orang, await nik(A.hrdO.orang)), /data sendiri/);
    expect(await kode(hapus(A.staf.orang, n, A.mgr))).toBe('42501');
    await tolak(hapus(A.staf.orang, n, B.hrdO), /tidak ditemukan/);
    await tolak(hapus(A.dir.orang, await nik(A.dir.orang)), /Copot dulu lewat Bagan/);
    expect(await terlihat(A.hrdO, A.staf.orang)).toHaveLength(1);
  });
  it('mencopot, menutup akun, menyembunyikan, dan riwayatnya tetap ada', async () => {
    const o = A.staf.orang, n = await nik(o);
    await baris(`update akun set email='staf@contoh.invalid' where orang_id=$1`, [o]);
    await baris(`insert into orang_asal values ($1,'uji','1',$2)`, [A.t, o]);
    await baris(`insert into orang_foto (tenant_id,orang_id,url_asal) values ($1,$2,'https://contoh.invalid/a.png')`, [A.t, o]);
    await hapus(o, ` ${n.toLowerCase()} `);
    expect(await terlihat(A.hrdO, o)).toEqual([]); expect(await terlihat(A.mgr, o)).toEqual([]);
    expect((await baris('select status, email from akun where orang_id=$1', [o]))[0]).toEqual({ status: 'NONAKTIF', email: null });
    expect(await baris(`select 1 from masa_jabatan_versi where orang_id=$1 and dicatat_sampai='infinity' and upper_inf(berlaku)`, [o])).toEqual([]);
    expect((await baris('select count(*)::int n from masa_jabatan_versi where orang_id=$1', [o]))[0].n).toBeGreaterThan(0);
    expect(await baris('select orang_id from orang_asal where orang_id=$1 union all select orang_id from orang_foto where orang_id=$1', [o])).toEqual([]);
    await tolak(hapus(o, n), /sudah dihapus/);
    // NIK bisa dipakai lagi, dan orang yang dihapus tidak bisa dilantik dari layar lama
    const [b] = await sebagai(db.url, A.hrdO, (q) => q('select buat_orang($1,$2) id', ['Sari Staf', n]));
    const lantik = (x: string) => sebagai(db.url, A.hrdO, (q) => q(`select aksi_jabatan($1,'LANTIK',$2,$3,(now() at time zone 'Asia/Jakarta')::date)`, [randomUUID(), A.kStaf, x]));
    await tolak(lantik(o), /sudah dihapus/);
    await lantik(b.id);
    // dilantik hari ini lalu langsung dihapus (hasil impor yang salah)
    await hapus(b.id, n);
    expect(await terlihat(A.hrdO, b.id)).toEqual([]);
  });
});

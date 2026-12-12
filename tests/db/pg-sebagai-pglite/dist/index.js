// Menjalankan uji PRD (docs/riset/uji, ditulis untuk PGlite) di PostgreSQL asli.
import pg from 'pg';
export class PGlite {
  c = new pg.Client(process.env.UJI_PG_URL);
  siap = this.c.connect();
  async #jalan(q, p) {
    await this.siap;
    const soket = this.c.connection.stream;
    soket.ref();
    try { return await this.c.query(q, p); } finally { soket.unref(); } // skrip uji tidak menutup koneksi
  }
  exec(q) { return this.#jalan(q.replace('create role authenticated nologin;', '')); } // peran milik klaster, sudah dibuat migrasi
  query(q, p) { return this.#jalan(q, p); }
}

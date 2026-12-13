export function siapkanAdmin(conn: string, o?: { reset?: boolean; batasJam?: number | null }): Promise<string>;
export function pulihkanAkun(conn: string, kode: string, nik: string): Promise<{ nama: string; token: string }>;

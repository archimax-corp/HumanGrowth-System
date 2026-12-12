export const kata = (s: string) => (/^[A-Z][A-Z0-9_]+$/.test(s) ? s.replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()) : s);
export const tampil = (v: unknown): string => (v === null || v === undefined || v === '' ? 'Kosong' : v === true ? 'Ya' : v === false ? 'Tidak' : Array.isArray(v) ? v.join('; ') : kata(String(v)));

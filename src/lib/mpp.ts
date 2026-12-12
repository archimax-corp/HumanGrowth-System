// Manpower Plan: rumus dan pembaca berkas "Man Power Plan Fulfillment". Berjalan di browser DAN server, jadi tanpa impor khusus server.
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const namaBulan = (d: string | null) => (d ? `${BULAN[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'Belum diisi');
export const KELOMPOK = { DEPARTEMEN: 'Departemen', BISNIS_UNIT: 'Bisnis unit' } as const;
export const STATUS = { DISETUJUI: 'Disetujui', MENUNGGU: 'Menunggu', DITOLAK: 'Ditolak' } as const;
export const TINGKAT = ['Eksekutif', 'Audit', 'Managerial', 'Operasional', 'Pelengkap'], ALASAN = ['Penggantian', 'Penambahan', 'Proyek / kontrak'];
export const TAHAP = { masuk: 'Pelamar masuk', dipanggil: 'Dipanggil', lolos_admin: 'Lolos administrasi', lolos_int1: 'Lolos wawancara 1', lolos_int2: 'Lolos wawancara 2', diterima: 'Diterima' } as const;
export type Tahap = keyof typeof TAHAP;
export const DAFTAR_TAHAP = Object.keys(TAHAP) as Tahap[];
export type Hitungan = Record<Tahap | 'bergabung', number>;
export const NOL: Hitungan = { masuk: 0, dipanggil: 0, lolos_admin: 0, lolos_int1: 0, lolos_int2: 0, diterima: 0, bergabung: 0 };

export type Kelompok = keyof typeof KELOMPOK;
export type Status = keyof typeof STATUS;
type Dasar = { tiket: string; bulan: string; bulan_target: string | null; bulan_selesai: string | null; unit: string; kelompok: Kelompok; jabatan: string; tingkat: string | null; lokasi: string | null; alasan: string | null; sumber: string | null; jumlah: number; status: Status; target: number; realisasi_manual: number | null; catatan: string | null };
export type Permintaan = Dasar & { id: string; asal: 'IMPOR' | 'APLIKASI'; kursi_id: string | null; versi: string };
export type Catatan = Hitungan & { id: string; bulan: string };

// ---------- Rumus ----------
export type Angka = { permintaan: number; target: number; realisasi: number; pelamar: number; dipanggil: number; diterima: number };
/** Target dan realisasi hanya dihitung dari permintaan yang disetujui. Realisasi manual mengalahkan jumlah yang diterima. */
export const resmi = (p: Pick<Dasar, 'status' | 'target' | 'realisasi_manual'>, diterima: number) => (p.status === 'DISETUJUI' ? { target: p.target, realisasi: p.realisasi_manual ?? diterima } : { target: 0, realisasi: 0 });
export const rasio = (a: Pick<Angka, 'target' | 'realisasi'>) => (a.target ? a.realisasi / a.target : 0);

export function jumlahkan(c: Hitungan[]): Hitungan {
  const r = { ...NOL };
  for (const x of c) for (const k of Object.keys(r) as (keyof Hitungan)[]) r[k] += x[k];
  return r;
}
/**
 * Permintaan dipilih menurut tahun bulan permintaannya. Per bulan: permintaan dan target pada bulan permintaan, pelamar pada bulan lamaran,
 * realisasi pada bulan mulai bekerja. Karena itu jumlah realisasi per bulan bisa lebih kecil daripada totalnya.
 */
export function hitung(semua: Permintaan[], catatan: Catatan[], tahun: number) {
  const di = (b: string) => Number(b.slice(0, 4)) === tahun, per = Map.groupBy(catatan, (c) => c.id), setuju = new Set(semua.filter((p) => p.status === 'DISETUJUI').map((p) => p.id));
  const daftar = semua.filter((p) => di(p.bulan)).map((p) => { const c = jumlahkan(per.get(p.id) ?? []); return { p, c, ...resmi(p, c.diterima) }; });
  const angka = (d: typeof daftar): Angka => d.reduce((a, x) => ({ permintaan: a.permintaan + x.p.jumlah, target: a.target + x.target, realisasi: a.realisasi + x.realisasi, pelamar: a.pelamar + x.c.masuk, dipanggil: a.dipanggil + x.c.dipanggil, diterima: a.diterima + x.c.diterima }),
    { permintaan: 0, target: 0, realisasi: 0, pelamar: 0, dipanggil: 0, diterima: 0 });
  const kelompok = (Object.keys(KELOMPOK) as Kelompok[]).map((k) => ({ k, label: KELOMPOK[k], d: daftar.filter((x) => x.p.kelompok === k) }));
  return {
    total: angka(daftar), daftar,
    unit: [...Map.groupBy(daftar, (x) => x.p.unit)].map(([label, d]) => ({ label, ...angka(d) })).sort((a, b) => b.target - a.target || a.label.localeCompare(b.label, 'id')),
    kelompok: kelompok.map((x) => ({ label: x.label, ...angka(x.d) })),
    tahap: DAFTAR_TAHAP.map((t) => { const [d, b] = kelompok.map((x) => jumlahkan(x.d.map((y) => y.c))[t]) as [number, number]; return { label: TAHAP[t], departemen: d, bisnis: b, jumlah: d + b }; }),
    bulan: BULAN.map((label, i) => {
      const b = `${tahun}-${String(i + 1).padStart(2, '0')}-01`, c = catatan.filter((x) => x.bulan === b), a = angka(daftar.filter((x) => x.p.bulan === b)), j = jumlahkan(c);
      return { label, permintaan: a.permintaan, target: a.target, realisasi: jumlahkan(c.filter((x) => setuju.has(x.id))).bergabung, pelamar: j.masuk, dipanggil: j.dipanggil, diterima: j.diterima };
    }),
  };
}
export type Hasil = ReturnType<typeof hitung>;

// ---------- Pembaca berkas ----------
export type Lembar = { sheet: string; data: unknown[][] };
export type TiketBerkas = Dasar & { pelamar: (Hitungan & { bulan: string })[] };
export type HasilBaca = { target: number | null; permintaan: TiketBerkas[]; unit: { nama: string; kelompok: Kelompok | null; jumlah: number }[]; masalah: string[]; catatan: string[] };
export const LEMBAR = ['Master Data', 'Pelamar Departemen (HOD)', 'Pelamar Bisnis Unit (HBU)'] as const;

type Arti = 'lanjut' | 'berhenti' | null;
// null = belum ada keputusan. Nilai di luar daftar tidak ditebak: tidak dihitung, dan disebut di pratinjau.
const ARTI: { kolom: RegExp; tahap: Tahap; arti: Record<string, Arti> }[] = [
  { kolom: /^status undangan/i, tahap: 'dipanggil', arti: { 'telah diundang': 'lanjut', 'perlu diundang': null, 'belum diundang': null, 'tidak diundang': 'berhenti' } },
  { kolom: /^hasil administrasi/i, tahap: 'lolos_admin', arti: { lolos: 'lanjut', 'tidak lolos': 'berhenti', 'luar kota': null, proses: null } },
  { kolom: /^interview tahap 1/i, tahap: 'lolos_int1', arti: { 'hadir - lolos': 'lanjut', 'hadir - tidak lolos': 'berhenti', 'hadir - perlu review': null, 'tidak hadir': 'berhenti', reschedule: null, 'mengundurkan diri': 'berhenti', proses: null } },
  { kolom: /^interview tahap 2/i, tahap: 'lolos_int2', arti: { 'hadir - lolos': 'lanjut', 'hadir - tidak lolos': 'berhenti', 'hadir - perlu review': null, 'tidak hadir': 'berhenti', reschedule: null, 'mengundurkan diri': 'berhenti', proses: null } },
  { kolom: /^finalisasi/i, tahap: 'diterima', arti: { 'diterima / join': 'lanjut', 'training / pkwt': 'lanjut', 'mengundurkan diri': 'berhenti', 'tidak lolos': 'berhenti', proses: null } },
];
const STATUS_BERKAS: Record<string, Status> = { '': 'MENUNGGU', pending: 'MENUNGGU', disetujui: 'DISETUJUI', ditolak: 'DITOLAK' };
const KELOMPOK_BERKAS: Record<string, Kelompok> = { departement: 'DEPARTEMEN', departemen: 'DEPARTEMEN', 'bisnis unit': 'BISNIS_UNIT' };

const teks = (v: unknown) => { const s = v == null ? '' : String(v).trim(); return s === '-' || s.startsWith('#') ? '' : s; };

/** Hasilnya hanya angka per tiket per bulan. Nama, nomor HP, tautan CV, dan keterangan pelamar tidak pernah keluar dari fungsi ini. */
export function bacaBerkas(lembar: Lembar[], tahun: number): HasilBaca {
  const masalah: string[] = [], asing = new Map<string, number>();
  const ambil = <K extends string>(nama: string, kolom: Record<K, RegExp>) => {
    const data = lembar.find((l) => l.sheet.trim() === nama)?.data;
    if (!data) { masalah.push(`Lembar "${nama}" tidak ada di berkas ini.`); return []; }
    const i = data.findIndex((b) => b.some((x) => /^nomor tiket/i.test(teks(x)))), kepala = data[i]?.map(teks) ?? [];
    const letak = Object.fromEntries(Object.entries<RegExp>(kolom).map(([k, r]) => [k, kepala.findIndex((h) => r.test(h))])) as Record<K, number>;
    const hilang = Object.entries<number>(letak).filter(([, v]) => v < 0).map(([k]) => k.replaceAll('_', ' '));
    if (hilang.length) { masalah.push(`Lembar "${nama}": kolom ${hilang.join(', ')} tidak ditemukan.`); return []; }
    return data.slice(i + 1).map((b, n) => ({ no: `${nama} baris ${i + n + 2}`, v: (k: K) => teks(b[letak[k]]) }));
  };
  const bulan = (s: string, no: string, apa: string) => {
    if (!s) return null;
    const i = BULAN.findIndex((b) => b.toLowerCase() === s.toLowerCase());
    if (i < 0) { masalah.push(`${no}: ${apa} bukan nama bulan.`); return null; }
    return `${tahun}-${String(i + 1).padStart(2, '0')}-01`;
  };
  const bulat = (s: string, no: string, apa: string) => { if (s && !/^\d{1,6}$/.test(s)) masalah.push(`${no}: ${apa} bukan angka bulat.`); return s ? Number(s) || 0 : null; };

  const tiket = new Map<string, TiketBerkas>(), unit = new Map<string, HasilBaca['unit'][number]>();
  for (const { no, v } of ambil('Master Data', { tiket: /^nomor tiket/i, bulan: /^bulan masuk/i, bulan_target: /^bulan target/i, bulan_selesai: /^bulan selesai/i, unit: /^nama departemen/i, kelompok: /^kelompok/i, jabatan: /^nama jabatan/i, tingkat: /^tingkat jabatan/i, lokasi: /^lokasi/i,
    alasan: /^alasan/i, jumlah: /^jumlah permintaan/i, status: /^status persetujuan/i, target: /^jumlah target/i, manual: /^realisasi manual/i, sumber: /^sumber kanal/i, catatan: /^catatan/i })) {
    const nomor = v('tiket'), u = v('unit'), jabatan = v('jabatan'), status = STATUS_BERKAS[v('status').toLowerCase()];
    if (!u && !jabatan) continue; // nomor tiket cadangan yang belum dipakai
    const b = bulan(v('bulan'), no, 'bulan permintaan');
    if (!nomor) masalah.push(`${no}: nomor tiket kosong.`);
    if (tiket.has(nomor.toLowerCase())) masalah.push(`${no}: tiket ${nomor} kembar.`);
    if (!u) masalah.push(`${no}: unit kosong.`);
    if (!jabatan) masalah.push(`${no}: nama jabatan kosong.`);
    if (!v('bulan')) masalah.push(`${no}: bulan permintaan kosong.`);
    if (!status) masalah.push(`${no}: status persetujuan "${v('status')}" tidak dikenal.`);
    const kelompok = KELOMPOK_BERKAS[v('kelompok').toLowerCase()] ?? null, lama = unit.get(u);
    if (u) unit.set(u, { nama: u, kelompok: lama?.kelompok ?? kelompok, jumlah: (lama?.jumlah ?? 0) + 1 });
    tiket.set(nomor.toLowerCase(), {
      tiket: nomor, bulan: b ?? '', bulan_target: bulan(v('bulan_target'), no, 'bulan target'), bulan_selesai: bulan(v('bulan_selesai'), no, 'bulan selesai'), unit: u, kelompok: kelompok ?? 'DEPARTEMEN', jabatan, tingkat: v('tingkat') || null, lokasi: v('lokasi') || null,
      alasan: v('alasan') || null, sumber: v('sumber') || null, jumlah: bulat(v('jumlah'), no, 'jumlah permintaan') ?? 0, status: status ?? 'MENUNGGU', target: bulat(v('target'), no, 'jumlah target') ?? 0, realisasi_manual: bulat(v('manual'), no, 'realisasi manual'), catatan: v('catatan') || null, pelamar: [],
    });
  }
  let tanpaGabung = 0;
  for (const nama of LEMBAR.slice(1)) for (const { no, v } of ambil(nama, { tiket: /^nomor tiket/i, lead: /^bulan lead/i, nama: /^nama lengkap/i, gabung: /^bulan realisasi/i, ...(Object.fromEntries(ARTI.map((a) => [a.tahap, a.kolom])) as Record<Tahap, RegExp>) })) {
    if (!v('tiket') && !v('nama')) continue;
    const t = tiket.get(v('tiket').toLowerCase()), lead = bulan(v('lead'), no, 'bulan lead'), gabung = bulan(v('gabung'), no, 'bulan bergabung');
    if (!t) { masalah.push(`${no}: ${v('tiket') ? `tiket ${v('tiket')} tidak ada di Master Data` : 'nomor tiket kosong'}.`); continue; }
    if (!v('lead')) masalah.push(`${no}: bulan lead kosong.`);
    if (!lead) continue;
    const di = (b: string) => { let c = t.pelamar.find((x) => x.bulan === b); if (!c) t.pelamar.push(c = { ...NOL, bulan: b }); return c; };
    const c = di(lead);
    c.masuk++;
    let terima = false;
    for (const a of ARTI) {
      const s = v(a.tahap).toLowerCase(), arti = s ? a.arti[s] : null;
      if (arti === undefined) { const k = `${TAHAP[a.tahap]}: "${v(a.tahap)}"`; asing.set(k, (asing.get(k) ?? 0) + 1); continue; }
      if (arti === 'berhenti') { terima = false; break; } // tahap sesudah berhenti tidak dihitung
      if (arti === 'lanjut') { c[a.tahap]++; terima = a.tahap === 'diterima'; }
    }
    if (terima && gabung) di(gabung).bergabung++; else if (terima) tanpaGabung++;
  }
  const atas = lembar.find((l) => l.sheet.trim() === 'Master Data')?.data.slice(0, 12).find((b) => b.some((x) => /^target kpi/i.test(teks(x))));
  const target = Number(atas?.slice(atas.findIndex((x) => /^target kpi/i.test(teks(x))) + 1).find((x) => teks(x)));
  return {
    target: target > 0 && target <= 1 ? target : null, permintaan: [...tiket.values()], unit: [...unit.values()], masalah,
    catatan: [...[...asing].map(([k, n]) => `${k} tidak dikenal (${n} pelamar), jadi tidak dihitung lolos.`), ...(tanpaGabung ? [`${tanpaGabung} orang diterima tanpa bulan bergabung: masuk hitungan total, tidak muncul di grafik bulanan.`] : [])],
  };
}

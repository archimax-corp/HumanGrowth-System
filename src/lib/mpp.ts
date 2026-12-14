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

// ---------- Pelamar per orang ----------
export const UNDANGAN = { BELUM: 'Belum diundang', PERLU: 'Perlu diundang', DIUNDANG: 'Telah diundang', TIDAK: 'Tidak diundang' } as const;
export const ADMINISTRASI = { PROSES: 'Proses', LOLOS: 'Lolos', TIDAK_LOLOS: 'Tidak lolos', LUAR_KOTA: 'Luar kota' } as const;
export const WAWANCARA = { BELUM: 'Belum ada', PROSES: 'Proses', LOLOS: 'Hadir, lolos', TIDAK_LOLOS: 'Hadir, tidak lolos', REVIEW: 'Hadir, perlu ditinjau', TIDAK_HADIR: 'Tidak hadir', JADWAL_ULANG: 'Jadwal ulang', MUNDUR: 'Mengundurkan diri' } as const;
export const HASIL = { PROSES: 'Proses', DITERIMA: 'Diterima / bergabung', PELATIHAN: 'Pelatihan / PKWT', MUNDUR: 'Mengundurkan diri', TIDAK_LOLOS: 'Tidak lolos' } as const;
export const SUMBER = ['Google Drive / Web', 'KitaLulus', 'WhatsApp', 'CS / Referensi', 'JobStreet / Glints', 'Lainnya'];
export type StatusPelamar = { undangan: keyof typeof UNDANGAN; administrasi: keyof typeof ADMINISTRASI; wawancara1: keyof typeof WAWANCARA; wawancara2: keyof typeof WAWANCARA; hasil: keyof typeof HASIL };
export type OrangBerkas = StatusPelamar & { bulan: string; nama: string; hp: string | null; posisi: string | null; sumber: string | null; bulan_gabung: string | null; cv: string | null; catatan: string | null };
export type Pelamar = OrangBerkas & { id: string; versi: string; permintaan: string; tiket: string; unit: string; jabatan: string };

const TIDAK_LANJUT = ['TIDAK_LOLOS', 'TIDAK_HADIR', 'MUNDUR'];
const ATURAN: { tahap: Tahap; isi: keyof StatusPelamar; lanjut: string[]; berhenti: string[] }[] = [
  { tahap: 'dipanggil', isi: 'undangan', lanjut: ['DIUNDANG'], berhenti: ['TIDAK'] }, { tahap: 'lolos_admin', isi: 'administrasi', lanjut: ['LOLOS'], berhenti: ['TIDAK_LOLOS'] },
  { tahap: 'lolos_int1', isi: 'wawancara1', lanjut: ['LOLOS'], berhenti: TIDAK_LANJUT }, { tahap: 'lolos_int2', isi: 'wawancara2', lanjut: ['LOLOS'], berhenti: TIDAK_LANJUT },
  { tahap: 'diterima', isi: 'hasil', lanjut: ['DITERIMA', 'PELATIHAN'], berhenti: TIDAK_LANJUT },
];
/** Tahap yang dicapai satu pelamar; tahap sesudah berhenti tidak dihitung. Aturannya sama dengan mpp_hitung() di database. */
export function tahapPelamar(o: StatusPelamar): { capai: Tahap[]; berhenti: boolean } {
  const capai: Tahap[] = ['masuk'];
  for (const a of ATURAN) {
    if (a.berhenti.includes(o[a.isi])) return { capai, berhenti: true };
    if (a.lanjut.includes(o[a.isi])) capai.push(a.tahap);
  }
  return { capai, berhenti: false };
}
export const PROGRES = { ...TAHAP, berhenti: 'Tidak lanjut' } as const;
export const progres = (o: StatusPelamar): keyof typeof PROGRES => { const t = tahapPelamar(o); return t.berhenti ? 'berhenti' : t.capai.at(-1)!; };

// ---------- People Development ----------
export const JENIS_PROGRAM = { RENCANA: 'Sesuai rencana', TAMBAHAN: 'Tambahan' } as const;
export const PELAKSANAAN = { TERJADWAL: 'Terjadwal', PROSES: 'Berjalan', TERLAKSANA: 'Terlaksana', TERLAKSANA_MUNDUR: 'Terlaksana, jadwal mundur', DITUNDA: 'Ditunda', DIBATALKAN: 'Dibatalkan', TIDAK_TERLAKSANA: 'Tidak terlaksana' } as const;
export const KATEGORI_PROGRAM = ['Onboarding karyawan baru', 'Pengembangan kepemimpinan', 'Komunikasi dan soft skill', 'Self leadership', 'Pelatihan teknis', 'SOP, K3, dan kepatuhan'], PENYELENGGARA = ['Internal (Human Growth)', 'Internal (unit / HOD)', 'Eksternal / vendor', 'Sertifikasi / lembaga'];
export type Program = { id: string; versi: string; nama: string; kategori: string | null; jenis: keyof typeof JENIS_PROGRAM; unit_id: string | null; unit: string | null; sasaran: string | null; penyelenggara: string | null; persetujuan: Status; pelaksanaan: keyof typeof PELAKSANAAN; tanggal_rencana: string; tanggal_realisasi: string | null; target_peserta: number; hadir: number | null; bukti: string | null; catatan: string | null; kode_batch: string | null };
/** Training Plan Achievement: program rencana yang disetujui dan terlaksana sesuai jadwal, dibanding semua program rencana yang disetujui. */
export function capaianProgram(d: Pick<Program, 'jenis' | 'persetujuan' | 'pelaksanaan'>[]) {
  const r = d.filter((x) => x.jenis === 'RENCANA' && x.persetujuan === 'DISETUJUI');
  return { rencana: r.length, terlaksana: r.filter((x) => x.pelaksanaan === 'TERLAKSANA').length };
}

// Hasil training (KPI Training Effectiveness). Aturannya mengikuti rumus berkas Training Effectiveness dan sama dengan mpp_skor()/mpp_lulus() di database.
export const ASPEK = [{ nama: 'Nilai dan budaya kerja', bobot: 0.2 }, { nama: 'Perilaku, disiplin, dan mindset', bobot: 0.2 }, { nama: 'Sistem kerja dan SOP', bobot: 0.2 }, { nama: 'Logbook, pelaporan, dan Scrum', bobot: 0.25 }, { nama: 'Kesiapan peran dan kolaborasi', bobot: 0.15 }], NILAI_LULUS = 75;
export const JENJANG = ['Layak (C)', 'Berpotensi (B)', 'Berprestasi (A)', 'Superior (SSS)'];
export const skor = (n: number[] | null) => (n ? Math.round(Number(n.reduce((a, x, i) => a + x * ASPEK[i]!.bobot, 0).toFixed(6)) * 10) / 10 : null);
export const jenjang = (s: number) => (s >= 90 ? 3 : s >= 80 ? 2 : s >= 70 ? 1 : 0);
/** Mencapai standar: nilai akhir minimal 75 dan jenjangnya naik. Null = belum dinilai lengkap. */
export const lulus = (pre: number[] | null, post: number[] | null) => { const a = skor(pre), b = skor(post); return a === null || b === null ? null : b >= NILAI_LULUS && jenjang(b) > jenjang(a); };
export const terlemah = (post: number[] | null) => (post ? ASPEK[post.indexOf(Math.min(...post))]!.nama : null);
export const KATEGORI_BATCH = ['Training Dasar Umum (TDU)', 'Technical / Hard Skill', 'Soft Skill & Leadership', 'K3 / Safety & Compliance', 'Product & Service Knowledge', 'Sertifikasi / Eksternal'], REAKSI = ['Sudah mengisi, baik', 'Sudah mengisi, cukup', 'Menunggu umpan balik'],
  PERILAKU = ['Memenuhi ekspektasi (80%+)', 'Perlu coaching', 'Menunggu penilaian (30-90 hari)'], DAMPAK = ['Berdampak positif ke KPI unit', 'Belum tersedia'];
type IsiPeserta = { nama: string; unit: string | null; jabatan: string | null; pre: number[] | null; post: number[] | null; reaksi: string | null; perilaku: string | null; dampak: string | null; catatan: string | null };
type IsiBatch = { kode: string; bulan: string; nama: string; kloter: string | null; kategori: string | null; tanggal: string | null; penyelenggara: string | null; lokasi: string | null; tujuan: string | null; standar: string | null; dokumen: string | null; target: number | null };
export type Peserta = IsiPeserta & { id: string; versi: string };
export type Batch = IsiBatch & { id: string; versi: string; peserta: number; dinilai: number; lulus: number; program: string | null };
/** Training Effectiveness: peserta yang mencapai standar dibanding peserta yang sudah dinilai. */
export const efektivitas = (d: Pick<Batch, 'peserta' | 'dinilai' | 'lulus'>[]) => d.reduce((a, x) => ({ peserta: a.peserta + x.peserta, dinilai: a.dinilai + x.dinilai, lulus: a.lulus + x.lulus }), { peserta: 0, dinilai: 0, lulus: 0 });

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
 * Rentang = satu tahun, atau daftar tanggal pertama tiap bulan. Permintaan dipilih menurut bulan permintaannya. Per bulan: permintaan dan target pada bulan permintaan, pelamar pada bulan lamaran,
 * realisasi pada bulan mulai bekerja. Karena itu jumlah realisasi per bulan bisa lebih kecil daripada totalnya.
 */
export function hitung(semua: Permintaan[], catatan: Catatan[], rentang: number | string[]) {
  const deret = typeof rentang === 'number' ? BULAN.map((_, i) => `${rentang}-${String(i + 1).padStart(2, '0')}-01`) : rentang;
  const di = (b: string) => deret.includes(b), per = Map.groupBy(catatan, (c) => c.id), setuju = new Set(semua.filter((p) => p.status === 'DISETUJUI').map((p) => p.id));
  const daftar = semua.filter((p) => di(p.bulan)).map((p) => { const c = jumlahkan(per.get(p.id) ?? []); return { p, c, ...resmi(p, c.diterima) }; });
  const angka = (d: typeof daftar): Angka => d.reduce((a, x) => ({ permintaan: a.permintaan + x.p.jumlah, target: a.target + x.target, realisasi: a.realisasi + x.realisasi, pelamar: a.pelamar + x.c.masuk, dipanggil: a.dipanggil + x.c.dipanggil, diterima: a.diterima + x.c.diterima }),
    { permintaan: 0, target: 0, realisasi: 0, pelamar: 0, dipanggil: 0, diterima: 0 });
  const kelompok = (Object.keys(KELOMPOK) as Kelompok[]).map((k) => ({ k, label: KELOMPOK[k], d: daftar.filter((x) => x.p.kelompok === k) }));
  return {
    total: angka(daftar), daftar,
    unit: [...Map.groupBy(daftar, (x) => x.p.unit)].map(([label, d]) => ({ label, ...angka(d) })).sort((a, b) => b.target - a.target || a.label.localeCompare(b.label, 'id')),
    kelompok: kelompok.map((x) => ({ label: x.label, ...angka(x.d) })),
    tahap: DAFTAR_TAHAP.map((t) => { const [d, b] = kelompok.map((x) => jumlahkan(x.d.map((y) => y.c))[t]) as [number, number]; return { label: TAHAP[t], departemen: d, bisnis: b, jumlah: d + b }; }),
    bulan: deret.map((b) => {
      const label = BULAN[Number(b.slice(5, 7)) - 1]!, c = catatan.filter((x) => x.bulan === b), a = angka(daftar.filter((x) => x.p.bulan === b)), j = jumlahkan(c);
      return { label, permintaan: a.permintaan, target: a.target, realisasi: jumlahkan(c.filter((x) => setuju.has(x.id))).bergabung, pelamar: j.masuk, dipanggil: j.dipanggil, diterima: j.diterima };
    }),
  };
}
export type Hasil = ReturnType<typeof hitung>;

// ---------- Pembaca berkas ----------
export type Lembar = { sheet: string; data: unknown[][] };
export type TiketBerkas = Dasar & { pelamar: (Hitungan & { bulan: string })[]; orang: OrangBerkas[] };
export type HasilBaca = { target: number | null; permintaan: TiketBerkas[]; unit: { nama: string; kelompok: Kelompok | null; jumlah: number }[]; masalah: string[]; catatan: string[] };
export const LEMBAR = ['Master Data', 'Pelamar Departemen (HOD)', 'Pelamar Bisnis Unit (HBU)'] as const;

const ARTI_WAWANCARA = { '': 'BELUM', 'hadir - lolos': 'LOLOS', 'hadir - tidak lolos': 'TIDAK_LOLOS', 'hadir - perlu review': 'REVIEW', 'tidak hadir': 'TIDAK_HADIR', reschedule: 'JADWAL_ULANG', 'mengundurkan diri': 'MUNDUR', proses: 'PROSES' };
// Kunci '' = sel kosong. Nilai di luar daftar tidak ditebak: disimpan sebagai belum ada keputusan, dan disebut di pratinjau.
const ARTI: { kolom: RegExp; isi: keyof StatusPelamar; label: string; arti: Record<string, string> }[] = [
  { kolom: /^status undangan/i, isi: 'undangan', label: 'Undangan', arti: { '': 'BELUM', 'telah diundang': 'DIUNDANG', 'perlu diundang': 'PERLU', 'belum diundang': 'BELUM', 'tidak diundang': 'TIDAK' } },
  { kolom: /^hasil administrasi/i, isi: 'administrasi', label: 'Administrasi', arti: { '': 'PROSES', lolos: 'LOLOS', 'tidak lolos': 'TIDAK_LOLOS', 'luar kota': 'LUAR_KOTA', proses: 'PROSES' } },
  { kolom: /^interview tahap 1/i, isi: 'wawancara1', label: 'Wawancara 1', arti: ARTI_WAWANCARA }, { kolom: /^interview tahap 2/i, isi: 'wawancara2', label: 'Wawancara 2', arti: ARTI_WAWANCARA },
  { kolom: /^finalisasi/i, isi: 'hasil', label: 'Hasil akhir', arti: { '': 'PROSES', 'diterima / join': 'DITERIMA', 'training / pkwt': 'PELATIHAN', 'mengundurkan diri': 'MUNDUR', 'tidak lolos': 'TIDAK_LOLOS', proses: 'PROSES' } },
];
const PANJANG = { nama: 200, hp: 60, posisi: 200, sumber: 100, cv: 2000, catatan: 2000 };
const STATUS_BERKAS: Record<string, Status> = { '': 'MENUNGGU', pending: 'MENUNGGU', disetujui: 'DISETUJUI', ditolak: 'DITOLAK' };
const KELOMPOK_BERKAS: Record<string, Kelompok> = { departement: 'DEPARTEMEN', departemen: 'DEPARTEMEN', 'bisnis unit': 'BISNIS_UNIT' };

const teks = (v: unknown) => { const s = v == null ? '' : String(v).trim(); return s === '-' || s.startsWith('#') ? '' : s; };

/** Baris sebuah lembar di bawah baris judulnya; v = teks rapi, m = isi sel apa adanya. */
function bacaTabel<K extends string>(lembar: Lembar[], masalah: string[], nama: string, judul: RegExp, kolom: Record<K, RegExp>) {
  const data = lembar.find((l) => l.sheet.trim() === nama)?.data;
  if (!data) { masalah.push(`Lembar "${nama}" tidak ada di berkas ini.`); return []; }
  const i = data.findIndex((b) => b.some((x) => judul.test(teks(x)))), kepala = data[i]?.map(teks) ?? [];
  const letak = Object.fromEntries(Object.entries<RegExp>(kolom).map(([k, r]) => [k, kepala.findIndex((h) => r.test(h))])) as Record<K, number>;
  const hilang = Object.entries<number>(letak).filter(([, v]) => v < 0).map(([k]) => k.replaceAll('_', ' '));
  if (hilang.length) { masalah.push(`Lembar "${nama}": kolom ${hilang.join(', ')} tidak ditemukan.`); return []; }
  return data.slice(i + 1).map((b, n) => ({ no: `${nama} baris ${i + n + 2}`, v: (k: K) => teks(b[letak[k]]), m: (k: K) => b[letak[k]] }));
}

/** Hasilnya per tiket: angka per bulan dan data tiap pelamar. Daftar masalah dan catatan tidak pernah menyebut nama orang. */
export function bacaBerkas(lembar: Lembar[], tahun: number): HasilBaca {
  const masalah: string[] = [], asing = new Map<string, number>();
  const ambil = <K extends string>(nama: string, kolom: Record<K, RegExp>) => bacaTabel(lembar, masalah, nama, /^nomor tiket/i, kolom);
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
      alasan: v('alasan') || null, sumber: v('sumber') || null, jumlah: bulat(v('jumlah'), no, 'jumlah permintaan') ?? 0, status: status ?? 'MENUNGGU', target: bulat(v('target'), no, 'jumlah target') ?? 0, realisasi_manual: bulat(v('manual'), no, 'realisasi manual'), catatan: v('catatan') || null, pelamar: [], orang: [],
    });
  }
  let tanpaGabung = 0;
  for (const nama of LEMBAR.slice(1)) for (const { no, v } of ambil(nama, { tiket: /^nomor tiket/i, lead: /^bulan lead/i, nama: /^nama lengkap/i, gabung: /^bulan realisasi/i, hp: /^no\.? ?hp/i, posisi: /^posisi/i, sumber: /^sumber/i, cv: /^link cv/i, catatan: /^keterangan/i, ...(Object.fromEntries(ARTI.map((a) => [a.isi, a.kolom])) as Record<keyof StatusPelamar, RegExp>) })) {
    if (!v('tiket') && !v('nama')) continue;
    const t = tiket.get(v('tiket').toLowerCase()), lead = bulan(v('lead'), no, 'bulan lead'), gabung = bulan(v('gabung'), no, 'bulan bergabung');
    if (!t) { masalah.push(`${no}: ${v('tiket') ? `tiket ${v('tiket')} tidak ada di Master Data` : 'nomor tiket kosong'}.`); continue; }
    if (!v('lead')) masalah.push(`${no}: bulan lead kosong.`);
    if (!v('nama')) masalah.push(`${no}: nama pelamar kosong.`);
    for (const [k, n] of Object.entries(PANJANG)) if (v(k as keyof typeof PANJANG).length > n) masalah.push(`${no}: ${k} lebih dari ${n} huruf.`);
    if (!lead) continue;
    const di = (b: string) => { let c = t.pelamar.find((x) => x.bulan === b); if (!c) t.pelamar.push(c = { ...NOL, bulan: b }); return c; };
    const c = di(lead), status = Object.fromEntries(ARTI.map((a) => {
      const kode = a.arti[v(a.isi).toLowerCase()];
      if (!kode) { const k = `${a.label}: "${v(a.isi)}"`; asing.set(k, (asing.get(k) ?? 0) + 1); }
      return [a.isi, kode ?? a.arti['']];
    })) as StatusPelamar;
    t.orang.push({ ...status, bulan: lead, nama: v('nama'), hp: v('hp') || null, posisi: v('posisi') || null, sumber: v('sumber') || null, bulan_gabung: gabung, cv: v('cv') || null, catatan: v('catatan') || null });
    const { capai } = tahapPelamar(status), terima = capai.includes('diterima');
    for (const k of capai) c[k]++;
    if (terima && gabung) di(gabung).bergabung++; else if (terima) tanpaGabung++;
  }
  const atas = lembar.find((l) => l.sheet.trim() === 'Master Data')?.data.slice(0, 12).find((b) => b.some((x) => /^target kpi/i.test(teks(x))));
  const target = Number(atas?.slice(atas.findIndex((x) => /^target kpi/i.test(teks(x))) + 1).find((x) => teks(x)));
  return {
    target: target > 0 && target <= 1 ? target : null, permintaan: [...tiket.values()], unit: [...unit.values()], masalah,
    catatan: [...[...asing].map(([k, n]) => `${k} tidak dikenal (${n} pelamar), jadi tidak dihitung lolos.`), ...(tanpaGabung ? [`${tanpaGabung} orang diterima tanpa bulan bergabung: masuk hitungan total, tidak muncul di grafik bulanan.`] : [])],
  };
}

// ---------- Pembaca berkas Training Plan Achievement (rencana) dan Training Effectiveness (hasil) ----------
export type ProgramBerkas = Omit<Program, 'id' | 'versi' | 'unit_id' | 'unit'> & { unit: string };
export type HasilProgram = { program: ProgramBerkas[]; unit: { nama: string; jumlah: number }[]; masalah: string[] };
export type BatchBerkas = IsiBatch & { peserta: IsiPeserta[] };
export const LEMBAR_HASIL = ['Master Data', 'Peserta Training', 'Parameter Pre & Post Test'] as const;

const kunci = (s: string) => s.toLowerCase().replace(/\bdan\b/g, '').replace(/[^a-z0-9]/g, '');
/** Ejaan berkas disamakan dengan pilihan di aplikasi; teks di luar daftar dipertahankan. */
const samakan = (daftar: readonly string[], s: string) => daftar.find((x) => kunci(x) === kunci(s)) ?? (s || null);
const panjang = (masalah: string[], no: string, d: Record<string, [string | null, number]>) => { for (const [k, [s, n]] of Object.entries(d)) if (s && s.length > n) masalah.push(`${no}: ${k} lebih dari ${n} huruf.`); };
const hari = (x: unknown) => (x instanceof Date && !Number.isNaN(x.getTime()) ? x.toISOString().slice(0, 10) : null);

const JENIS_BERKAS = { plannedsesuairencana: 'RENCANA', adhoctambahan: 'TAMBAHAN' } as const, SETUJU_BERKAS = { '': 'MENUNGGU', approve: 'DISETUJUI', pending: 'MENUNGGU', decline: 'DITOLAK' } as const;
const PELAKSANAAN_BERKAS = { '': 'TERJADWAL', terlaksana: 'TERLAKSANA', tidakterlaksana: 'TIDAK_TERLAKSANA', terjadwal: 'TERJADWAL', terlaksanareschedule: 'TERLAKSANA_MUNDUR', proses: 'PROSES', ditunda: 'DITUNDA', dibatalkan: 'DIBATALKAN' } as const;
export function bacaProgram(lembar: Lembar[]): HasilProgram {
  const masalah: string[] = [], program: ProgramBerkas[] = [], unit = new Map<string, number>();
  for (const { no, v, m } of bacaTabel(lembar, masalah, 'Master Data', /^nama program/i, { nama: /^nama program/i, kategori: /^kategori/i, jenis: /^jenis rencana/i, unit: /^unit/i, jabatan_sasaran: /^kursi jabatan/i, penyelenggara: /^penyelenggara/i, persetujuan: /^status persetujuan/i,
    tanggal_rencana: /^tgl rencana/i, tanggal_realisasi: /^tgl realisasi/i, pelaksanaan: /^status pelaksanaan/i, target_peserta: /^target peserta/i, hadir: /^realisasi hadir/i, link_batch: /^link batch/i, bukti: /^bukti/i, catatan: /^catatan/i })) {
    if (!v('nama') && !v('unit') && !v('tanggal_rencana')) continue; // baris cadangan
    const pilih = <T extends string>(k: 'jenis' | 'persetujuan' | 'pelaksanaan', arti: Record<string, T>, label: string): T => { const x = arti[kunci(v(k))]; if (!x) masalah.push(`${no}: ${label} "${v(k)}" tidak dikenal.`); return x ?? (Object.values(arti)[0] as T); };
    const bulat = (k: 'target_peserta' | 'hadir', label: string) => { const s = v(k); if (s && !/^\d{1,5}$/.test(s)) masalah.push(`${no}: ${label} bukan angka bulat.`); return s ? Number(s) || 0 : null; };
    const rencana = hari(m('tanggal_rencana')), realisasi = hari(m('tanggal_realisasi'));
    if (!v('nama')) masalah.push(`${no}: nama program kosong.`);
    if (!v('unit')) masalah.push(`${no}: unit sasaran kosong.`); else unit.set(v('unit'), (unit.get(v('unit')) ?? 0) + 1);
    if (!rencana) masalah.push(`${no}: tanggal rencana mulai kosong atau bukan tanggal.`);
    if (v('tanggal_realisasi') && !realisasi) masalah.push(`${no}: tanggal realisasi bukan tanggal.`);
    const p: ProgramBerkas = { nama: v('nama'), kategori: samakan(KATEGORI_PROGRAM, v('kategori')), jenis: pilih('jenis', JENIS_BERKAS, 'jenis rencana'), unit: v('unit'), sasaran: v('jabatan_sasaran') || null, penyelenggara: samakan(PENYELENGGARA, v('penyelenggara')),
      persetujuan: pilih('persetujuan', SETUJU_BERKAS, 'status persetujuan'), pelaksanaan: pilih('pelaksanaan', PELAKSANAAN_BERKAS, 'status pelaksanaan'), tanggal_rencana: rencana ?? '', tanggal_realisasi: realisasi,
      target_peserta: bulat('target_peserta', 'target peserta') ?? 0, hadir: bulat('hadir', 'realisasi hadir'), bukti: v('bukti') || null, catatan: v('catatan') || null, kode_batch: v('link_batch').toUpperCase() || null };
    panjang(masalah, no, { 'nama program': [p.nama, 200], kategori: [p.kategori, 100], 'jabatan sasaran': [p.sasaran, 200], penyelenggara: [p.penyelenggara, 100], bukti: [p.bukti, 2000], catatan: [p.catatan, 2000], 'kode batch': [p.kode_batch, 40] });
    program.push(p);
  }
  return { program, unit: [...unit].map(([nama, jumlah]) => ({ nama, jumlah })), masalah };
}

/** Daftar masalah menyebut baris, tidak pernah nama peserta. */
export function bacaHasil(lembar: Lembar[]): { batch: BatchBerkas[]; masalah: string[] } {
  const masalah: string[] = [], batch = new Map<string, BatchBerkas>();
  for (const { no, v, m } of bacaTabel(lembar, masalah, 'Master Data', /^kode batch/i, { kode_batch: /^kode batch/i, dokumen: /^no\. laporan/i, bulan: /^bulan pelaksanaan/i, nama: /^nama program/i, kloter: /^kloter/i, kategori: /^kategori/i, tanggal: /^tanggal pelaksanaan/i, penyelenggara: /^penyelenggara/i,
    lokasi: /^lokasi/i, tujuan: /^tujuan/i, standar: /^standar/i, target: /^target kpi/i })) {
    const kode = v('kode_batch').toUpperCase();
    if (!kode && !v('nama')) continue;
    const tahun = /^[A-Z]+\d{2}(20\d{2})\d+$/.exec(kode)?.[1], i = BULAN.findIndex((b) => b.toLowerCase() === v('bulan').toLowerCase()), d = hari(m('tanggal')), target = v('target') ? Number(v('target')) : null;
    if (!kode) masalah.push(`${no}: kode batch kosong.`); else if (!tahun) masalah.push(`${no}: kode batch ${kode} tidak memuat bulan dan tahun, contoh TDU08202601.`);
    if (batch.has(kode)) masalah.push(`${no}: kode batch ${kode} kembar.`);
    if (!v('nama')) masalah.push(`${no}: nama program kosong.`);
    if (i < 0) masalah.push(`${no}: bulan pelaksanaan kosong atau bukan nama bulan.`);
    if (target !== null && !(target >= 0 && target <= 1)) masalah.push(`${no}: target KPI harus 0 sampai 100%.`);
    const b: BatchBerkas = { kode, bulan: `${tahun ?? '0000'}-${String(i + 1).padStart(2, '0')}-01`, nama: v('nama'), kloter: v('kloter') || null, kategori: samakan(KATEGORI_BATCH, v('kategori')), tanggal: d ? `${Number(d.slice(8))} ${namaBulan(d)}` : v('tanggal') || null,
      penyelenggara: v('penyelenggara') || null, lokasi: v('lokasi') || null, tujuan: v('tujuan') || null, standar: v('standar') || null, dokumen: v('dokumen') || null, target, peserta: [] };
    panjang(masalah, no, { 'kode batch': [kode, 40], 'nama program': [b.nama, 200], kloter: [b.kloter, 100], kategori: [b.kategori, 100], tanggal: [b.tanggal, 100], penyelenggara: [b.penyelenggara, 100], lokasi: [b.lokasi, 200], tujuan: [b.tujuan, 2000], standar: [b.standar, 2000], dokumen: [b.dokumen, 100] });
    batch.set(kode, b);
  }
  const NILAI = ['budaya', 'perilaku', 'sistem', 'logbook', 'kesiapan'] as const, kolom = Object.fromEntries(['pre', 'post'].flatMap((t) => NILAI.map((k) => [`${t}_${k}`, new RegExp(`^${t}: .*${k}`, 'i')])));
  const tes = bacaTabel(lembar, masalah, LEMBAR_HASIL[2], /^pre: /i, { kode_batch: /^kode batch/i, nama: /^nama lengkap/i, ...kolom } as Record<string, RegExp>);
  // Bobot dan nilai lulus bisa diubah di berkas; aplikasi memakai yang baku, jadi perbedaan harus ketahuan.
  const atas = lembar.find((l) => l.sheet.trim() === LEMBAR_HASIL[2])?.data.slice(0, 9) ?? [], iAtas = atas.findIndex((r) => r.some((x) => /^min post-test/i.test(teks(x)))), aturan = atas[iAtas];
  if (aturan) {
    const min = aturan[aturan.findIndex((x) => /^min post-test/i.test(teks(x))) + 1], bobot = atas[iAtas + 1]?.filter((x): x is number => typeof x === 'number') ?? [], baku = ASPEK.map((a) => a.bobot);
    if (min !== NILAI_LULUS || [...baku, 1, ...baku].some((x, i) => Math.abs((bobot[i] ?? -1) - x) > 1e-9)) masalah.push(`Lembar "${LEMBAR_HASIL[2]}": bobot atau nilai lulus berbeda dari aplikasi (bobot 20%, 20%, 20%, 25%, 15%; nilai lulus ${NILAI_LULUS}).`);
  }
  const nilai = (t: 'pre' | 'post', x: (typeof tes)[number] | undefined, no: string) => {
    const a = NILAI.map((k) => x?.v(`${t}_${k}`) ?? ''), label = t === 'pre' ? 'pre-test' : 'post-test';
    if (a.every((s) => !s)) return null;
    if (a.some((s) => !s)) { masalah.push(`${no}: nilai ${label} belum lengkap lima aspek.`); return null; }
    if (a.some((s) => !(Number(s) >= 0 && Number(s) <= 100))) { masalah.push(`${no}: nilai ${label} harus angka 0 sampai 100.`); return null; }
    return a.map(Number);
  };
  bacaTabel(lembar, masalah, LEMBAR_HASIL[1], /^kode batch/i, { kode_batch: /^kode batch/i, nama: /^nama lengkap/i, unit: /^departemen/i, jabatan: /^kursi jabatan/i, reaksi: /^level 1/i, perilaku: /^level 3/i, dampak: /^level 4/i, catatan: /^catatan/i }).forEach(({ no, v }, i) => {
    const kode = v('kode_batch').toUpperCase(), t = tes[i]; // lembar nilai sejajar baris demi baris dengan lembar peserta
    if (!kode && !v('nama')) return;
    const b = batch.get(kode);
    if (!b) { masalah.push(`${no}: ${kode ? `kode batch ${kode} tidak ada di Master Data` : 'kode batch kosong'}.`); return; }
    if (!v('nama')) masalah.push(`${no}: nama peserta kosong.`);
    if (t && ((t.v('nama') && t.v('nama') !== v('nama')) || (t.v('kode_batch') && t.v('kode_batch').toUpperCase() !== kode))) masalah.push(`${no}: baris nilai di lembar "${LEMBAR_HASIL[2]}" milik peserta lain.`);
    const p: IsiPeserta = { nama: v('nama'), unit: v('unit') || null, jabatan: v('jabatan') || null, pre: nilai('pre', t, t?.no ?? no), post: nilai('post', t, t?.no ?? no), reaksi: samakan(REAKSI, v('reaksi')), perilaku: samakan(PERILAKU, v('perilaku')), dampak: samakan(DAMPAK, v('dampak')), catatan: v('catatan') || null };
    panjang(masalah, no, { nama: [p.nama, 200], unit: [p.unit, 200], jabatan: [p.jabatan, 200], 'level 1': [p.reaksi, 200], 'level 3': [p.perilaku, 200], 'level 4': [p.dampak, 200], catatan: [p.catatan, 2000] });
    b.peserta.push(p);
  });
  return { batch: [...batch.values()], masalah };
}

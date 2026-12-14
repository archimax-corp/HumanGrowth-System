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
export type Program = { id: string; versi: string; nama: string; kategori: string | null; jenis: keyof typeof JENIS_PROGRAM; unit_id: string | null; unit: string | null; sasaran: string | null; penyelenggara: string | null; persetujuan: Status; pelaksanaan: keyof typeof PELAKSANAAN; tanggal_rencana: string; tanggal_realisasi: string | null; target_peserta: number; hadir: number | null; bukti: string | null; catatan: string | null };
/** Training Plan Achievement: program rencana yang disetujui dan terlaksana sesuai jadwal, dibanding semua program rencana yang disetujui. */
export function capaianProgram(d: Pick<Program, 'jenis' | 'persetujuan' | 'pelaksanaan'>[]) {
  const r = d.filter((x) => x.jenis === 'RENCANA' && x.persetujuan === 'DISETUJUI');
  return { rencana: r.length, terlaksana: r.filter((x) => x.pelaksanaan === 'TERLAKSANA').length };
}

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

/** Hasilnya per tiket: angka per bulan dan data tiap pelamar. Daftar masalah dan catatan tidak pernah menyebut nama orang. */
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

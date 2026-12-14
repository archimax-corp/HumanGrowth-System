import Link from 'next/link';
import { Ikon, type NamaIkon } from '@/komponen/ikon';
import { objek } from '@/komponen/objek';
import type { Kueri } from '@/lib/db';
import { tanggal } from '@/lib/kata';
import { capaianProgram, DAFTAR_TAHAP, efektivitas, hitung, rasio, TAHAP } from '@/lib/mpp';
import { bulanRentang, labelRentang, type Rentang } from '@/lib/rentang';
import { ambilBatch, ambilCatatan, ambilPermintaan, ambilProgram } from './manpower/data';

type Angka = { karyawan: number; formasi: number; kosong: number; usulan: number; kontrak: number; hari: string };
type Baris = { label: string; n: number };
const KINI = `exists (select 1 from hari_ini_entitas_saya() h where m.berlaku @> h.hari)`;
const KONTRAK = `from hubungan_kerja_versi v join hari_ini_entitas_saya() h on h.entitas_id = v.entitas_id and v.berlaku @> h.hari
  where v.dicatat_sampai = 'infinity' and v.status not in ('CALON','BERHENTI') and v.paket ->> 'tanggal_selesai' between h.hari::text and (h.hari + 60)::text`;

/** Semua kueri lewat RLS: HRD mendapat seluruh perusahaan, jabatan lain hanya jangkauannya. */
export async function ambilRekap(q: Kueri, hrd: boolean, mpp: boolean, r: Rentang) {
  // Orang tanpa data hubungan kerja tetap dihitung; yang berhenti atau masih calon tidak.
  const orang = `s as materialized (select * from status_kepegawaian_saya((select array_agg(orang_id) from orang))),
    o as materialized (select orang_id from orang x where not exists (select 1 from s where s.orang_id = x.orang_id) or exists (select 1 from s where s.orang_id = x.orang_id and s.status not in ('CALON','BERHENTI')))`;
  const [a] = await q<Angka>(`with ${orang},
    f as materialized (select v.kuota, (select count(distinct m.orang_id)::int from masa_jabatan_versi m where m.kursi_id = v.kursi_id and m.dicatat_sampai = 'infinity' and ${KINI}) isi
      from kursi_versi v join unit_organisasi_versi u on u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari and v.berlaku @> h.hari
      where v.dicatat_sampai = 'infinity' and ($1 or v.kursi_id in (select jangkauan_saya())))
    select (select count(*)::int from o) karyawan, (select coalesce(sum(kuota), 0)::int from f) formasi, (select coalesce(sum(greatest(kuota - isi, 0)), 0)::int from f) kosong,
      (select count(*)::int from usulan_jabatan where disetujui_pada is null and dibuat_pada > now() - interval '14 days') usulan, coalesce((select max(hari) from hari_ini_entitas_saya()), current_date)::text hari,
      (select count(distinct v.orang_id)::int ${KONTRAK} and $1) kontrak`, [hrd]);
  // Satu orang bisa memangku kursi di dua unit; ia dihitung di keduanya.
  const unit = await q<Baris>(`select u.nama label, count(distinct m.orang_id)::int n from masa_jabatan_versi m join kursi_versi v on v.kursi_id = m.kursi_id and v.dicatat_sampai = 'infinity'
      join unit_organisasi_versi u on u.unit_id = v.unit_id and u.dicatat_sampai = 'infinity' join hari_ini_entitas_saya() h on h.entitas_id = u.entitas_id and u.berlaku @> h.hari and v.berlaku @> h.hari and m.berlaku @> h.hari
      where m.dicatat_sampai = 'infinity' group by u.unit_id, u.nama order by 2 desc, 1`);
  const jenis = await q<Baris>(`with ${orang} select coalesce(j.label, 'Belum diisi') label, count(distinct o.orang_id)::int n from o left join s on s.orang_id = o.orang_id and s.status not in ('CALON','BERHENTI') left join jenis_dasar j on j.kode = s.jenis_dasar group by 1 order by 2 desc, 1`);
  const kontrak = hrd ? await q<{ id: string; nama: string; selesai: string }>(`select v.orang_id id, (select o.nama from orang o where o.orang_id = v.orang_id) nama, v.paket ->> 'tanggal_selesai' selesai ${KONTRAK} order by 3, 2 limit 4`) : [];
  if (!mpp) return { a: a!, unit, jenis, kontrak, mpp: null };
  const deret = bulanRentang(r), p = await ambilPermintaan(q), c = await ambilCatatan(q), h = hitung(p, c, deret), program = await ambilProgram(q), jabatan = new Map(p.map((x) => [x.id, x.jabatan]));
  // Alur memakai bulan lamaran, bukan bulan permintaan, supaya pelamar untuk permintaan lama tetap terhitung.
  const pelamar = c.filter((x) => deret.includes(x.bulan) && jabatan.has(x.id));
  const tahap = DAFTAR_TAHAP.map((t) => {
    const posisi = [...Map.groupBy(pelamar.filter((x) => x[t]), (x) => jabatan.get(x.id)!)].map(([label, d]) => ({ label, n: d.reduce((s, x) => s + x[t], 0) })).sort((x, y) => y.n - x.n || x.label.localeCompare(y.label, 'id'));
    return { label: TAHAP[t], n: posisi.reduce((s, x) => s + x.n, 0), posisi };
  });
  return { a: a!, unit, jenis, kontrak, mpp: {
    tahun: Number(r.sampai.slice(0, 4)), label: labelRentang(r), tahap, total: h.total, bulan: h.bulan.map((b, i) => ({ ...b, tahun: deret[i]!.slice(0, 4) })), tunggu: p.filter((x) => x.status === 'MENUNGGU'),
    program: capaianProgram(program.filter((x) => x.tanggal_rencana >= r.dari && x.tanggal_rencana <= r.sampai)), hasil: efektivitas((await ambilBatch(q)).filter((x) => deret.includes(x.bulan))),
    jadwal: program.filter((x) => x.pelaksanaan === 'TERJADWAL' && x.persetujuan !== 'DITOLAK' && x.tanggal_rencana >= a!.hari).reverse().slice(0, 3),
  } };
}
type Data = Awaited<ReturnType<typeof ambilRekap>>;
type Mpp = NonNullable<Data['mpp']>;

const n = (x: number) => x.toLocaleString('id-ID'), persen = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('id-ID')}%` : 'Belum ada');
const TAUT = 'inline-flex min-h-10 shrink-0 items-center text-sm font-medium text-biru underline-offset-2 hover:underline';

function Kartu({ id, judul, ket, href, taut, className = '', children }: { id: string; judul: string; ket?: string; href?: string; taut?: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={`kartu flex min-w-0 flex-col gap-4 p-5 shadow-1 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 id={id} className="text-lg font-semibold">{judul}</h2>{ket && <p className="text-sm text-teks-2">{ket}</p>}</div>
        {href && <Link href={href} className={TAUT}>{taut ?? 'Lihat semua'}<span className="sr-only">: {judul}</span></Link>}
      </div>
      {children}
    </section>
  );
}

const LINGKAR = { fill: 'none', pathLength: 100 } as const;
const Cincin = ({ bagian }: { bagian: number }) => (
  <svg viewBox="0 0 44 44" aria-hidden className="ml-auto hidden size-12 shrink-0 -rotate-90 sm:block">
    <circle cx="22" cy="22" r="18" {...LINGKAR} strokeWidth="5" className="stroke-permukaan-3" />
    {bagian > 0 && <circle cx="22" cy="22" r="18" {...LINGKAR} strokeWidth="5" strokeDasharray={`${Math.min(1, bagian) * 100} 100`} className="stroke-grafik-3" />}
  </svg>
);

function Alur({ m }: { m: Mpp }) {
  return (
    <Kartu id="ar" judul="Alur rekrutmen" ket={`Pelamar yang sampai di tiap tahap, ${m.label}`} href={`/manpower?tahun=${m.tahun}`}>
      <div className="overflow-x-auto pb-3" tabIndex={0} role="region" aria-label="Tahap rekrutmen">
        <ol className="grid min-w-[37rem] grid-cols-6 gap-x-1">
          {m.tahap.map((t, i) => (
            <li key={t.label} className="min-w-0">
              <div className="flex h-16 flex-col justify-center py-2 pl-5 pr-3 leading-tight text-white"
                style={{ background: `color-mix(in oklab, var(--color-grafik-3) ${i * 20}%, var(--color-grafik-1))`, clipPath: `polygon(0 0, calc(100% - .75rem) 0, 100% 50%, calc(100% - .75rem) 100%, 0 100%${i ? ', .75rem 50%' : ''})` }}>
                <span className="text-xs font-semibold">{t.label}</span>
              </div>
              <p className="mt-2 border-b border-garis-tipis pb-2 pl-1 text-xl font-semibold tabular-nums">{n(t.n)}</p>
              <ul className="mt-3 grid gap-3 pl-1 pr-1">
                {t.posisi.slice(0, 3).map((p) => <li key={p.label} className="min-w-0 text-xs"><span className="block truncate font-medium" title={p.label}>{p.label}</span><span className="tabular-nums text-teks-2">{n(p.n)} orang</span></li>)}
                {t.posisi.length > 3 && <li className="text-xs text-teks-2">+{n(t.posisi.length - 3)} posisi lain</li>}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      {!m.tahap[0]!.n && <p className="text-sm text-teks-2">Tidak ada pelamar dalam rentang ini.</p>}
    </Kartu>
  );
}

function Pemenuhan({ m }: { m: Mpp }) {
  const { target, realisasi } = m.total, puncak = Math.max(1, ...m.bulan.flatMap((b) => [b.target, b.realisasi])), bagian = Math.min(1, rasio(m.total)), lintas = m.bulan[0]!.tahun !== m.bulan.at(-1)!.tahun;
  return (
    <Kartu id="pk" judul="Pemenuhan karyawan" ket={`Realisasi dibanding target, ${m.label}`} href={`/manpower?tahun=${m.tahun}`} taut="Lihat laporan" className="xl:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <dl className="grid gap-2">{([['Target', target, ''], ['Realisasi', realisasi, 'text-grafik-3'], ['Sisa', Math.max(0, target - realisasi), 'text-grafik-2']] as const).map(([l, v, w]) => (
          <div key={l}><dt className="text-sm text-teks-2">{l}</dt><dd className={`text-lg font-semibold leading-tight tabular-nums ${w}`}>{n(v)} orang</dd></div>))}</dl>
        <div className="relative w-44">
          <svg viewBox="0 0 120 66" aria-hidden className="w-full">
            <path d="M10 60a50 50 0 01100 0" {...LINGKAR} strokeWidth="12" className="stroke-permukaan-3" />
            {bagian > 0 && <path d="M10 60a50 50 0 01100 0" {...LINGKAR} strokeWidth="12" strokeDasharray={`${bagian * 100} 100`} className="stroke-grafik-3" />}
          </svg>
          <p className="absolute inset-x-0 bottom-0 text-center"><span className="block text-2xl font-semibold leading-tight tabular-nums">{target ? persen(realisasi, target) : '0%'}</span><span className="text-xs text-teks-2">{target ? 'terpenuhi' : 'belum ada target'}</span></p>
        </div>
      </div>
      <div className="mt-auto grid gap-2 border-t border-garis-tipis pt-4">
        <ul className="flex gap-4 text-xs text-teks-2"><li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-grafik-2" />Target</li><li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-sm bg-grafik-3" />Mulai bekerja</li></ul>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Target dan mulai bekerja per bulan"><ul className={`grid gap-1 ${lintas ? 'h-32' : 'h-28'}`} style={{ gridTemplateColumns: `repeat(${m.bulan.length}, minmax(${m.bulan.length > 12 ? '2rem' : '0'}, 1fr))` }}>{m.bulan.map((b, i) => (
          <li key={b.tahun + b.label} title={`${b.label} ${b.tahun}: target ${n(b.target)}, mulai bekerja ${n(b.realisasi)}`} className="relative flex min-w-0 flex-col">
            <span className="sr-only">{b.label} {b.tahun}: target {n(b.target)}, mulai bekerja {n(b.realisasi)}</span>
            <span aria-hidden className="flex flex-1 items-end justify-center gap-0.5 border-b border-garis-tipis">
              <span className="w-full max-w-3 rounded-t bg-grafik-2" style={{ height: `${(b.target / puncak) * 100}%` }} /><span className="w-full max-w-3 rounded-t bg-grafik-3" style={{ height: `${(b.realisasi / puncak) * 100}%` }} />
            </span>
            <span aria-hidden className="pt-1 text-center text-xs text-teks-2"><span className="sm:hidden">{b.label[0]}</span><span className="hidden sm:inline">{b.label.slice(0, 3)}</span>{lintas && <span className="block h-4 leading-4">{i === 0 || b.label === 'Januari' ? b.tahun : ''}</span>}</span>
          </li>))}</ul></div>
        <p className="text-xs text-teks-2">Rekrutmen dicatat per bulan, jadi bulan yang tersentuh rentang dihitung penuh.</p>
      </div>
    </Kartu>
  );
}

function Training({ m }: { m: Mpp }) {
  const { program: p, hasil: h } = m;
  const meter = [{ label: 'Program terlaksana', a: p.terlaksana, b: p.rencana, satuan: 'program', kosong: 'Belum ada rencana' }, { label: 'Peserta mencapai standar', a: h.lulus, b: h.dinilai, satuan: 'peserta', kosong: 'Belum ada penilaian' }];
  return (
    <Kartu id="tr" judul="Training" ket={`Pencapaian rencana dan efektivitas, ${m.label}`} href={`/manpower/pengembangan?tahun=${m.tahun}`}>
      <dl className="grid gap-5 sm:grid-cols-2">{meter.map((x) => (
        <div key={x.label} className="grid gap-1.5">
          <dt className="text-sm text-teks-2">{x.label}</dt>
          <dd className="grid gap-1.5"><span className="flex items-baseline justify-between gap-2"><span className="text-xl font-semibold tabular-nums">{x.b ? persen(x.a, x.b) : '0%'}</span><span className="text-sm text-teks-2">{x.b ? `${n(x.a)} dari ${n(x.b)} ${x.satuan}` : x.kosong}</span></span>
            <span aria-hidden className="h-2 overflow-hidden rounded-full bg-permukaan-3"><span className="block h-full rounded-full bg-grafik-3" style={{ width: `${x.b ? (x.a / x.b) * 100 : 0}%` }} /></span></dd>
        </div>))}</dl>
    </Kartu>
  );
}

const WARNA = [['stroke-grafik-1', 'bg-grafik-1'], ['stroke-grafik-3', 'bg-grafik-3'], ['stroke-grafik-2', 'bg-grafik-2']] as const, ABU = ['stroke-garis', 'bg-garis'] as const;
/** Tiga jenis terbesar berwarna; sisanya dan yang belum diisi abu-abu. */
function Jenis({ d }: { d: Baris[] }) {
  const total = d.reduce((s, x) => s + x.n, 0), isi = d.filter((x) => x.label !== 'Belum diisi').map((x) => x.label);
  const potong = d.map((x, i) => ({ ...x, warna: WARNA[x.label === 'Belum diisi' ? 9 : isi.indexOf(x.label)] ?? ABU, awal: d.slice(0, i).reduce((s, y) => s + y.n, 0) }));
  return (
    <Kartu id="rj" judul="Jenis hubungan kerja">
      {total ? <div className="flex flex-wrap items-center gap-5">
        <div className="relative mx-auto size-36 shrink-0">
          <svg viewBox="0 0 44 44" aria-hidden className="size-full -rotate-90">{potong.map((x) => <circle key={x.label} cx="22" cy="22" r="18" {...LINGKAR} strokeWidth="6" className={x.warna[0]} strokeDasharray={`${Math.max(0.5, (x.n / total) * 100 - (d.length > 1 ? 1 : 0))} 100`} strokeDashoffset={-(x.awal / total) * 100} />)}</svg>
          <p className="absolute inset-0 grid place-content-center text-center"><span className="text-2xl font-semibold leading-tight tabular-nums">{n(total)}</span><span className="text-xs text-teks-2">karyawan</span></p>
        </div>
        <ul className="grid min-w-44 flex-1 gap-2.5 text-sm">{potong.map((x) => <li key={x.label} className="flex items-start gap-2"><span aria-hidden className={`mt-1.5 size-2.5 shrink-0 rounded-full ${x.warna[1]}`} /><span className="min-w-0 flex-1">{x.label}</span><span className="shrink-0 font-semibold tabular-nums">{n(x.n)} <span className="font-normal text-teks-2">({persen(x.n, total)})</span></span></li>)}</ul>
      </div> : <p className="text-teks-2">Belum ada data karyawan.</p>}
    </Kartu>
  );
}

const TAMPIL = 6;
function Unit({ d }: { d: Baris[] }) {
  const puncak = Math.max(1, ...d.map((x) => x.n));
  const baris = (x: Baris, i: number) => <li key={`${x.label}${i}`} className="grid gap-1"><p className="flex justify-between gap-3 text-sm"><span className="min-w-0 font-medium">{x.label}</span><span className="shrink-0 tabular-nums">{n(x.n)} orang</span></p><span aria-hidden className="h-1.5 rounded-full bg-grafik-1" style={{ width: `${(x.n / puncak) * 100}%` }} /></li>;
  return (
    <Kartu id="ru" judul="Karyawan per unit" href="/bagan" taut="Lihat bagan">
      {d.length ? <ul className="grid gap-3">{d.slice(0, TAMPIL).map(baris)}</ul> : <p className="text-teks-2">Belum ada karyawan yang memangku jabatan.</p>}
      {d.length > TAMPIL && <details><summary className="lapis inline-flex min-h-10 cursor-pointer items-center rounded-full px-3 text-sm font-medium text-biru">Tampilkan {d.length - TAMPIL} lainnya</summary><ul className="mt-3 grid gap-3">{d.slice(TAMPIL).map(baris)}</ul></details>}
    </Kartu>
  );
}

function Tindak({ d }: { d: Data }) {
  const { a, mpp, kontrak } = d, isi: { href: string; ikon: NamaIkon; judul: string; ket: string }[] = [
    ...(a.usulan ? [{ href: '/tugas', ikon: 'tugas' as const, judul: `${n(a.usulan)} usulan jabatan`, ket: 'Menunggu keputusan' }] : []),
    ...(mpp?.tunggu.length ? [{ href: `/manpower/permintaan?tahun=${mpp.tunggu[0]!.bulan.slice(0, 4)}`, ikon: 'rencana' as const, judul: `${n(mpp.tunggu.length)} permintaan karyawan`, ket: 'Menunggu persetujuan' }] : []),
    ...kontrak.map((x) => ({ href: `/karyawan/${x.id}`, ikon: 'orang' as const, judul: x.nama, ket: `Kontrak berakhir ${tanggal(x.selesai)}` })),
    ...(a.kontrak > kontrak.length ? [{ href: '/karyawan', ikon: 'orang' as const, judul: `${n(a.kontrak - kontrak.length)} kontrak lain`, ket: 'Berakhir dalam 60 hari' }] : []),
    ...(mpp?.jadwal ?? []).map((x) => ({ href: `/manpower/pengembangan?tahun=${x.tanggal_rencana.slice(0, 4)}`, ikon: 'kalender' as const, judul: x.nama, ket: `Training ${tanggal(x.tanggal_rencana)}` })),
  ];
  return (
    <Kartu id="tl" judul="Perlu ditindaklanjuti">
      {isi.length ? <ul className="-mx-2">{isi.map((x, i) => (
        <li key={i} className="border-garis-tipis [&+li]:border-t"><Link href={x.href} className="lapis flex min-h-14 items-center gap-3 rounded-lg px-2 py-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wadah-biru text-di-wadah-biru"><Ikon nama={x.ikon} className="size-4" /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{x.judul}</span><span className="block text-sm text-teks-2">{x.ket}</span></span><Ikon nama="kanan" className="size-4 shrink-0 text-teks-2" />
        </Link></li>))}</ul> : <p className="text-teks-2">Tidak ada yang menunggu saat ini.</p>}
    </Kartu>
  );
}

export function Rekap({ d, hrd }: { d: Data; hrd: boolean }) {
  const { a, mpp } = d, kartu: { label: string; nilai: string; ket: string; href: string; ikon: NamaIkon; warna: string; cincin?: number }[] = [
    { label: 'Karyawan', nilai: n(a.karyawan), ket: hrd ? 'Di luar yang berhenti' : 'Termasuk Anda', href: '/karyawan', ikon: 'orang', warna: 'bg-grafik-1' },
    { label: 'Formasi kosong', nilai: n(a.kosong), ket: 'Belum ada pemangkunya', href: '/bagan', ikon: 'bagan', warna: 'bg-teks' },
    hrd ? { label: 'Kontrak segera berakhir', nilai: n(a.kontrak), ket: 'Dalam 60 hari ke depan', href: '/karyawan', ikon: 'kalender', warna: 'bg-grafik-2' }
      : { label: 'Usulan jabatan menunggu', nilai: n(a.usulan), ket: 'Dalam 14 hari terakhir', href: '/tugas', ikon: 'tugas', warna: 'bg-grafik-2' },
    { label: 'Jabatan terisi', nilai: persen(a.formasi - a.kosong, a.formasi), ket: `${n(a.formasi - a.kosong)} dari ${n(a.formasi)} formasi`, href: '/bagan', ikon: 'sasaran', warna: 'bg-grafik-3', cincin: a.formasi ? (a.formasi - a.kosong) / a.formasi : 0 },
  ];
  return (
    <div className="grid gap-4">
      <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">{kartu.map((k) => (
        <li key={k.label} className="min-w-0"><Link href={k.href} className="kartu lapis flex h-full flex-col gap-3 p-4 shadow-1 sm:flex-row sm:items-center sm:p-5" {...objek('nav', k.href, k.label)}>
          <span className={`grid size-11 shrink-0 place-items-center rounded-full text-white ${k.warna}`}><Ikon nama={k.ikon} /></span>
          <span className="min-w-0"><span className="block text-sm text-teks-2">{k.label}</span><span className="block text-2xl font-semibold leading-tight tabular-nums">{k.nilai}</span><span className="block text-xs text-teks-2">{k.ket}</span></span>
          {k.cincin !== undefined && <Cincin bagian={k.cincin} />}
        </Link></li>))}</ul>
      {mpp && <div className="grid gap-4 xl:grid-cols-5"><div className="grid min-w-0 content-between gap-4 xl:col-span-3"><Alur m={mpp} /><Training m={mpp} /></div><Pemenuhan m={mpp} /></div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"><Jenis d={d.jenis} /><Unit d={d.unit} /><Tindak d={d} /></div>
    </div>
  );
}

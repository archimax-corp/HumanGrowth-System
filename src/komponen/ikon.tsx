const JALUR = {
  beranda: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  bagan: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  fitur: 'M12 3l2.5 5.5L20 9.5l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-1z',
  tugas: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5',
  cari: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
  kanan: 'M9 5l7 7-7 7',
  keluar: 'M10 4H4v16h6M14 8l4 4-4 4M18 12H9',
  orang: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4 4-6 8-6s8 2 8 6',
  rencana: 'M4 20h16M6 20v-6h3v6M11 20V9h3v11M16 20V4h3v16',
  kalender: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',
  sasaran: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
  kunci: 'M6 11h12v10H6zM9 11V7a3 3 0 016 0v4',
} as const;
export type NamaIkon = keyof typeof JALUR;

export function Ikon({ nama, className = 'size-5' }: { nama: NamaIkon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={JALUR[nama]} />
    </svg>
  );
}

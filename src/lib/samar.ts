export const JENIS = {
  NIK_KTP: { label: 'NIK KTP', samar: 14 }, NPWP: { label: 'NPWP', samar: 14 }, STATUS_PTKP: { label: 'Status PTKP', samar: 0 },
  AGAMA: { label: 'Agama', samar: 0 }, REKENING: { label: 'Rekening', samar: 8 }, DISABILITAS: { label: 'Disabilitas', samar: 0 },
  GOLONGAN_DARAH: { label: 'Golongan darah', samar: 0 }, DATA_ASAL: { label: 'Data asal impor', samar: 0 },
} as const;
export type JenisSensitif = keyof typeof JENIS;
export const samarkan = (jenis: JenisSensitif, akhir2: string | null) => (akhir2 ? '*'.repeat(JENIS[jenis].samar) + akhir2 : '••••••');

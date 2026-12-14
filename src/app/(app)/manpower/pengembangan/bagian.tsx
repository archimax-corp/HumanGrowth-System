import { Pil } from '../kepala';

export const Bagian = ({ aktif, tahun }: { aktif: 'rencana' | 'hasil'; tahun: number }) => (
  <Pil label="Bagian People Development" isi={[{ ke: `/manpower/pengembangan?tahun=${tahun}`, teks: 'Rencana training', aktif: aktif === 'rencana' }, { ke: `/manpower/pengembangan/hasil?tahun=${tahun}`, teks: 'Hasil training', aktif: aktif === 'hasil' }]} />
);

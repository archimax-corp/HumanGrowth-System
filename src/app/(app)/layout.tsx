import { Cangkang } from '@/komponen/cangkang';
import { konteks } from '@/lib/sesi';

// Halaman ber-sesi tidak boleh pernah diprerender atau dibagi antarpengguna.
export const dynamic = 'force-dynamic';

export default async function Tata({ children }: { children: React.ReactNode }) {
  return <Cangkang k={await konteks()}>{children}</Cangkang>;
}

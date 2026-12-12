import { denganSesi } from '@/lib/sesi';

export const dynamic = 'force-dynamic';
/** Foto hanya lewat RLS: HRD, atasan di jangkauannya, dan pemiliknya. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return new Response(null, { status: 404 });
  const [f] = await denganSesi((q) => q<{ isi: Buffer; tipe: string }>('select isi, tipe from orang_foto where orang_id = $1 and isi is not null', [id]));
  return f ? new Response(new Uint8Array(f.isi), { headers: { 'Content-Type': f.tipe } }) : new Response(null, { status: 404 });
}

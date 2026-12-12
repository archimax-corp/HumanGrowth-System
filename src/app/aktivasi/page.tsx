import type { Metadata } from 'next';
import { Bingkai } from '../masuk/bingkai';
import { FormAktivasi } from '../masuk/form';

export const metadata: Metadata = { title: 'Aktivasi akun', referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';
export default function Halaman() { return <Bingkai judul="Aktivasi akun"><FormAktivasi /></Bingkai>; }

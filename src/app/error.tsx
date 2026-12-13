'use client';
import { GalatHalaman } from '@/komponen/galat-halaman';

export default function Galat(p: { error: unknown; retry: () => void }) { return <main className="grid min-h-dvh place-items-center"><GalatHalaman {...p} /></main>; }

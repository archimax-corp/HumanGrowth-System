import type { Metadata, Viewport } from 'next';
import { Gerak } from '@/komponen/gerak';
import './globals.css';

export const metadata: Metadata = { title: { default: 'HumanResources System', template: '%s · HumanResources System' } };
export const viewport: Viewport = { themeColor: '#0B7A5E' };

export default function Akar({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body><Gerak>{children}</Gerak></body>
    </html>
  );
}

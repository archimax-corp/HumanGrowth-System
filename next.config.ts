import type { NextConfig } from 'next';

const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'"}`,
  "worker-src 'self' blob:", // pembaca .xlsx di browser (impor Manpower Plan) membongkar berkas di worker blob
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'",
].join('; ');
const config: NextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: '6mb' } }, // berkas impor maksimal 5 MB
  headers: async () => [{ source: '/:p*', headers: [
    { key: 'Content-Security-Policy', value: csp }, { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'same-origin' }, { key: 'Cache-Control', value: 'private, no-store' },
  ] }],
};
export default config;

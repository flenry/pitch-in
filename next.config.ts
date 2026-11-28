import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  // Organiser and personal links carry secrets in the path: never leak them to other sites.
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'X-Content-Type-Options', value: 'nosniff' }] }];
  },
};

export default config;

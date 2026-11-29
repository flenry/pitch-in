import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  // Organiser and personal links carry secrets in the path: never send them to other sites. `same-origin`, not
  // `no-referrer`: with no-referrer browsers post forms with `Origin: null`, which Next.js rejects as CSRF, so
  // sign-up without JavaScript failed with HTTP 500.
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Referrer-Policy', value: 'same-origin' }, { key: 'X-Content-Type-Options', value: 'nosniff' }] }];
  },
};

export default config;

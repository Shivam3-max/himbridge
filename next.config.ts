import type { NextConfig } from 'next';
import { ensureServerActionsKey } from './src/config/env-fallbacks';

// Same server-action ids on every deploy (see ensureServerActionsKey), so open pages keep working after an update.
ensureServerActionsKey();

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig: NextConfig = {
  // Small self-contained server in .next/standalone — used by the Dockerfile and by Hostinger's Next.js hosting.
  output: 'standalone',
  // The server applies database migrations on start-up (src/instrumentation.ts), so ship the SQL files with it.
  outputFileTracingIncludes: { '/**': ['./drizzle/**/*'] },
  poweredByHeader: false,
  serverExternalPackages: ['mysql2'],
  experimental: {
    // Uploads (max 5 MB each) are sent through server actions.
    serverActions: { bodySizeLimit: '6mb' },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    // Old .html URLs from the first version of the portal.
    return [
      { source: '/index.html', destination: '/', permanent: true },
      {
        source: '/:page(marketplace|niches|vendors|track|tools|about|login|register|dashboard).html',
        destination: '/:page',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

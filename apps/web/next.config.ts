import type { NextConfig } from 'next';
import fs from 'node:fs';
import path from 'node:path';

function readRootPublicGoogleClientId(): string | undefined {
  const rootEnvPath = path.join(__dirname, '../../.env');
  if (!fs.existsSync(rootEnvPath)) return undefined;
  for (const rawLine of fs.readFileSync(rootEnvPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    if (key === 'NEXT_PUBLIC_GOOGLE_CLIENT_ID') {
      const val = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
      return val || undefined;
    }
  }
  return undefined;
}

const resolvedPublicGoogleClientId =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || readRootPublicGoogleClientId() || '';

const apiProxyOrigin = (process.env.API_URL?.trim() || 'http://127.0.0.1:4000').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: ['@art-glamour/shared'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  env: {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: resolvedPublicGoogleClientId,
  },
  images: {
    unoptimized: false,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiProxyOrigin}/api/v1/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
        ],
      },
    ];
  },
};

export default nextConfig;

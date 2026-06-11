import type { NextConfig } from 'next';

const backendUrl =
  process.env.AWS_BACKEND_URL || process.env.BACKEND_URL || 'http://localhost:5001';

if (!backendUrl) {
  throw new Error('Backend URL is not defined');
}

const assetUrl = process.env.ASSET_URL;
const assetHostname = assetUrl ? assetUrl.replace(/^https?:\/\//, '') : null;

const nextConfig: NextConfig = {
  reactStrictMode: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
  /* config options here */
  transpilePackages: ['mui-tel-input'],
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
  images: {
    remotePatterns: [
      ...(assetHostname
        ? [
            {
              protocol: 'https' as const,
              hostname: assetHostname,
              pathname: '/assets/**',
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;

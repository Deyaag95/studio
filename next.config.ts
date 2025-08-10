import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'f.top4top.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'g.top4top.io',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;

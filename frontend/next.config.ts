import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,

  // Required for Docker deployment — bundles a minimal standalone Node server
  ...(process.env.DOCKER_BUILD === 'true' ? { output: 'standalone' as const } : {}),

  // Allow images from backend/frontend deployment domains in production
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.onrender.com',
      },
      {
        protocol: 'https',
        hostname: '**.railway.app',
      },
      {
        protocol: 'https',
        hostname: '**.vercel.app',
      },
    ],
  },
};

export default nextConfig;

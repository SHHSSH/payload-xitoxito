import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for Docker/Fly.io deployments
  // This creates a minimal standalone build in .next/standalone
  output: 'standalone',

  // Performance optimizations
  poweredByHeader: false,
  compress: true,

  // Image optimization configuration
  images: {
    remotePatterns: [
      // Add allowed image domains here
      // Example:
      // {
      //   protocol: 'https',
      //   hostname: 'example.com',
      // },
    ],
  },
};

export default nextConfig;

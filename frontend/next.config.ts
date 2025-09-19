import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Remove 'standalone' for Vercel deployment
  // output: 'standalone',
  
  // Enable experimental features if needed
  experimental: {
    // Add any experimental features here
  },
  
  // Configure API routes if any
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;

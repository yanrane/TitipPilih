import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./lib/imageHosts";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client', '.prisma'],
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.titippilih.id' }],
        destination: 'https://titippilih.id/:path*',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https' as const, hostname })),
  },
};

export default nextConfig;

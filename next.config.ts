import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./lib/imageHosts";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client', '.prisma'],
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https' as const, hostname })),
  },
};

export default nextConfig;

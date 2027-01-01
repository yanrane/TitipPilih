import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./lib/imageHosts";

// Hidden product pages whose replacement is in the catalog. Google still lists some of them.
const REPLACED_PAGES = {
  // Not the same product: the old listing is gone, this is the nearest Skintific moisturizer.
  'skintific-barrier-cream': 'skintific-5x-ceramide-barrier-moisturizer-gel',
  'skintific-10-niacinamide-brightening-serum': 'skintific-niacinamide-10-serum',
  'whitelab-n10-niacinamide-serum': 'whitelab-niacinamide-10-serum',
  'azarine-hydrasoothe-sunscreen-gel-spf45-pa': 'azarine-hydrasoothe-spf45',
  'hanasui-brightening-serum': 'hanasui-power-bright-serum',
  'skintific-360-crystal-massager-lifting-eye-cream': 'skintific-vit-c-eye-cream',
};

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
      ...Object.entries(REPLACED_PAGES).map(([from, to]) => ({
        source: `/review/${from}`,
        destination: `/review/${to}`,
        permanent: true,
      })),
    ];
  },
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https' as const, hostname })),
  },
};

export default nextConfig;

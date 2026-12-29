export interface ProductPair {
  slug: string
  reason: string
}

export interface ProductPairingConfig {
  pairs: [ProductPair, ProductPair]
  /** Same-category alternative for the quick /bandingkan button. */
  compareWith: string
  /** Set only when the review data has no product-specific drawback. */
  honestCon?: string
}

const PAIRINGS: Record<string, ProductPairingConfig> = {
  'azarine-hydrasoothe-spf45': {
    pairs: [
      {
        slug: 'skintific-niacinamide-10-serum',
        reason: 'Serum dipakai lebih dulu di pagi hari, lalu tutup dengan sunscreen.',
      },
      {
        slug: 'skintific-5x-ceramide-barrier-moisturizer-gel',
        reason: 'Pelembap gel sebelum sunscreen, untuk menjaga skin barrier.',
      },
    ],
    compareWith: 'skintific-mineral-spf50',
  },
  'skintific-niacinamide-10-serum': {
    pairs: [
      {
        slug: 'skintific-5x-ceramide-barrier-moisturizer-gel',
        reason: 'Pelembap ceramide setelah serum, tanpa menumpuk niacinamide.',
      },
      {
        slug: 'azarine-hydrasoothe-spf45',
        reason: 'Langkah terakhir pagi hari. Serum pencerah tetap butuh sunscreen.',
      },
    ],
    compareWith: 'somethinc-niacinamide-serum',
    honestCon:
      'Niacinamide 10% tergolong konsentrasi tinggi. Kulit sensitif atau pemula bisa merasa perih atau kemerahan, jadi lakukan patch test dan mulai 2–3 kali seminggu.',
  },
  'skintific-barrier-cream': {
    pairs: [
      {
        slug: 'cetaphil-gentle-cleanser',
        reason: 'Pembersih lembut sebelum pelembap, supaya kulit tidak terasa kering.',
      },
      {
        slug: 'azarine-hydrasoothe-spf45',
        reason: 'Sunscreen gel ringan di atas pelembap untuk pagi dan siang hari.',
      },
    ],
    compareWith: 'skintific-5x-ceramide-barrier-moisturizer-gel',
  },
}

export function getProductPairing(slug: string): ProductPairingConfig | undefined {
  return Object.hasOwn(PAIRINGS, slug) ? PAIRINGS[slug] : undefined
}

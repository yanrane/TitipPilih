import type { MetadataRoute } from 'next'

const BASE_URL = 'https://titippilih.id'

const categorySlugList = [
  'serum',
  'moisturizer',
  'sunscreen',
  'cleanser',
  'toner',
  'eyecare',
  'bodycare',
]

const reviewSlugList = [
  'azarine-hydrasoothe-spf45',
  'skintific-barrier-cream',
  'somethinc-niacinamide-serum',
  'cetaphil-gentle-cleanser',
  'scarlett-brightening-serum',
  'skincare-routine-kulit-kering',
  'rekomendasi-sunscreen-lokal-2026',
  'scarlett-shower-scrub',
  'skintific-5x-ceramide-barrier-moisturizer-gel',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/donasi`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/tentang`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/bandingkan`,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/disclosure`,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privasi`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/syarat`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  const categoryRoutes: MetadataRoute.Sitemap = categorySlugList.map((slug) => ({
    url: `${BASE_URL}/kategori/${slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const reviewRoutes: MetadataRoute.Sitemap = reviewSlugList.map((slug) => ({
    url: `${BASE_URL}/review/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...categoryRoutes, ...reviewRoutes]
}

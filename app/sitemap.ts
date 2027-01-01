import type { MetadataRoute } from 'next'
import { GUIDES } from '@/lib/guides'
import { prisma } from '@/lib/prisma'

// Read per request so new products appear at once. A DB outage gives a 500, which crawlers
// retry, instead of a cached sitemap with the products missing.
export const dynamic = 'force-dynamic'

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({
    select: { slug: true },
    orderBy: { slug: 'asc' },
  })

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

  const reviewRoutes: MetadataRoute.Sitemap = [...GUIDES, ...products].map(({ slug }) => ({
    url: `${BASE_URL}/review/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...categoryRoutes, ...reviewRoutes]
}

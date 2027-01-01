import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import { getAllProducts } from '@/lib/db/products'
import { getProductNotes, type ProductNotes } from '@/lib/productNotes'
import type { CategorySlug, ProductCardProps } from '@/types'

// Product pages are built from the catalog (Product table) only. The older Review table
// holds invented curators, scores and test claims, so it is not read anywhere on purpose.

export interface ReviewData extends ProductNotes {
  slug: string
  title: string
  category: CategorySlug
  image?: string
  priceMin: number
  priceMax?: number
  affiliateUrl: string
  updatedAt: Date
}

export function toReview(
  product: ProductCardProps & { updatedAt: Date },
  catalog: ProductCardProps[],
): ReviewData {
  return {
    ...getProductNotes(product, catalog),
    slug: product.slug,
    title: product.title,
    category: product.category,
    image: product.image || undefined,
    priceMin: product.priceMin,
    priceMax: product.priceMax,
    affiliateUrl: product.affiliateUrl,
    updatedAt: product.updatedAt,
  }
}

/**
 * Null only when the product does not exist. A DB outage throws instead, so ISR keeps
 * serving the last good page rather than caching a 404.
 */
export const findReviewBySlug = cache(async (slug: string): Promise<ReviewData | null> => {
  const [product, catalog] = await Promise.all([
    prisma.product.findUnique({ where: { slug } }),
    getAllProducts(),
  ])
  if (!product) return null
  return toReview(
    {
      ...product,
      category: product.categorySlug as CategorySlug,
      priceMax: product.priceMax ?? undefined,
    },
    catalog,
  )
})

/** Whole catalog as reviews, used by the /bandingkan comparison page. */
export async function getAllReviews(): Promise<ReviewData[]> {
  const products = await prisma.product.findMany({ orderBy: { title: 'asc' } })
  const catalog = products.map((product) => ({
    ...product,
    category: product.categorySlug as CategorySlug,
    priceMax: product.priceMax ?? undefined,
  }))
  return catalog.map((product) => toReview(product, catalog))
}

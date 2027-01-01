import { cache } from 'react'
import { getCatalogRows } from '@/lib/db/products'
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
  product: ProductCardProps & { updatedAt: Date; note?: string },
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

const asCatalog = (rows: Awaited<ReturnType<typeof getCatalogRows>>) =>
  rows.map((row) => ({
    ...row,
    category: row.categorySlug as CategorySlug,
    priceMax: row.priceMax ?? undefined,
  }))

/**
 * Null when the product does not exist or is hidden. A DB outage throws instead, so ISR
 * keeps serving the last good page rather than caching a 404.
 */
export const findReviewBySlug = cache(async (slug: string): Promise<ReviewData | null> => {
  const catalog = asCatalog(await getCatalogRows())
  const product = catalog.find((p) => p.slug === slug)
  return product ? toReview(product, catalog) : null
})

/** Whole catalog as reviews, used by the /bandingkan comparison page. */
export async function getAllReviews(): Promise<ReviewData[]> {
  const catalog = asCatalog(await getCatalogRows()).sort((a, b) => a.title.localeCompare(b.title))
  return catalog.map((product) => toReview(product, catalog))
}

import type { CategorySlug } from '@/types'

// Data-driven "Pilih Cepat Sesuai Masalah Kulit" helpers.
// Every pick is derived from fields that already exist on products (title,
// category, rating, priceMin) — no invented prices, scores, or claims.

export type SkinConcernId =
  | 'semua'
  | 'berminyak-jerawat'
  | 'kusam-flek'
  | 'skin-barrier'
  | 'budget'

/** Client-safe product shape (no affiliateUrl: that stays behind `/go/[slug]`). */
export interface QuickPickProduct {
  slug: string
  title: string
  image: string
  category: CategorySlug
  rating: number
  priceMin: number
  priceMax?: number
  trending?: boolean
}

export interface SkinConcern {
  id: SkinConcernId
  label: string
  hint: string
}

/** "Budget < Rp60rb" — strictly below Rp60.000 as the label says. */
export const BUDGET_MAX_PRICE = 60_000

export const SKIN_CONCERNS: SkinConcern[] = [
  {
    id: 'semua',
    label: 'Semua',
    hint: 'Semua produk pilihan kurator, diurutkan dari skor dan harga.',
  },
  {
    id: 'berminyak-jerawat',
    label: 'Berminyak & Jerawat',
    hint: 'Dari nama produk: acne, jerawat, AHA/BHA/PHA, peeling, pore, atau mugwort.',
  },
  {
    id: 'kusam-flek',
    label: 'Kusam & Flek',
    hint: 'Dari nama produk: brightening, glow, dark spot, vitamin C, atau niacinamide.',
  },
  {
    id: 'skin-barrier',
    label: 'Skin Barrier',
    hint: 'Dari kategori moisturizer atau nama produk: barrier, ceramide, centella, hydrating, gentle.',
  },
  {
    id: 'budget',
    label: 'Budget < Rp60rb',
    hint: 'Produk dengan harga mulai di bawah Rp60.000.',
  },
]

// Keyword rules follow the product titles that already exist in the catalog.
const CONCERN_PATTERNS: Record<Exclude<SkinConcernId, 'semua' | 'budget'>, RegExp> = {
  'berminyak-jerawat':
    /\b(acne|acneact|jerawat|pimple|salicylic|aha|bha|pha|peeling|pore|mugwort|sebum|komedo|blackhead|clarifying)\b/i,
  'kusam-flek':
    /\b(bright\w*|glow\w*|luminous|radiant|dark\s*spot|flek|whitening|lightening|vitamin\s*c|vit\s*c|niacinamide|mencerahkan|noda\s*hitam)\b/i,
  'skin-barrier':
    /\b(barrier|ceramide|ceramella|ceraluronic|centella|cica|gentle|hydra\w*|hyaluronic|soothing|calm|aloe|oat|matcha|amino\s*acid|ph-balanced|snail|panthenol|moistur\w*|skinpair)\b/i,
}

type ConcernInput = Pick<QuickPickProduct, 'title' | 'category' | 'priceMin'>

export function matchesConcern(product: ConcernInput, concernId: SkinConcernId): boolean {
  switch (concernId) {
    case 'semua':
      return true
    case 'budget':
      return product.priceMin < BUDGET_MAX_PRICE
    case 'skin-barrier':
      return (
        product.category === 'moisturizer' || CONCERN_PATTERNS['skin-barrier'].test(product.title)
      )
    default:
      return CONCERN_PATTERNS[concernId].test(product.title)
  }
}

/** Concern labels (excluding "Semua" and "Budget") matching a product's title/category. */
export function getConcernLabels(product: ConcernInput): string[] {
  return SKIN_CONCERNS.filter(
    (concern) =>
      concern.id !== 'semua' &&
      concern.id !== 'budget' &&
      matchesConcern(product, concern.id),
  ).map((concern) => concern.label)
}

export interface QuickPickWinner extends QuickPickProduct {
  badges: string[]
}

/**
 * Picks up to `limit` (default 3) winners for a concern:
 * 1) highest rating, 2) lowest starting price, 3) next best from another category
 *    when available. Badges are calculated only from the chosen products' own
 *    rating / price / trending flag.
 */
export function pickQuickPickWinners(
  products: QuickPickProduct[],
  concernId: SkinConcernId,
  limit = 3,
): QuickPickWinner[] {
  const candidates = products.filter((product) => matchesConcern(product, concernId))
  if (candidates.length === 0 || limit <= 0) return []

  const byRating = [...candidates].sort(
    (a, b) =>
      b.rating - a.rating ||
      a.priceMin - b.priceMin ||
      a.title.localeCompare(b.title),
  )
  const byPrice = [...candidates].sort(
    (a, b) =>
      a.priceMin - b.priceMin ||
      b.rating - a.rating ||
      a.title.localeCompare(b.title),
  )

  const picks: QuickPickProduct[] = []
  const add = (product: QuickPickProduct | undefined) => {
    if (!product || picks.length >= limit) return
    if (picks.some((pick) => pick.slug === product.slug)) return
    picks.push(product)
  }

  add(byRating[0])
  add(byPrice[0])

  // Keep the row useful: prefer a winner from a different category when possible.
  const differentCategory = byRating.find(
    (product) =>
      !picks.some((pick) => pick.slug === product.slug) &&
      !picks.some((pick) => pick.category === product.category),
  )
  add(differentCategory)
  add(byRating.find((product) => !picks.some((pick) => pick.slug === product.slug)))

  const maxRating = Math.max(...picks.map((pick) => pick.rating))
  const minPrice = Math.min(...picks.map((pick) => pick.priceMin))

  return picks.map((pick) => {
    const badges: string[] = []
    if (pick.rating === maxRating) badges.push('Skor Tertinggi')
    if (pick.priceMin === minPrice) badges.push('Paling Hemat')
    if (badges.length === 0 && pick.trending) badges.push('Trending')
    return { ...pick, badges }
  })
}

/** Extracts the "cocok untuk ..." clause from existing review pros, if present. */
export function extractCocokUntuk(pros: string[]): string | null {
  for (const pro of pros) {
    const match = pro.match(/cocok untuk\s+(.+)/i)
    if (match?.[1]) {
      return match[1].replace(/\.$/, '').trim()
    }
  }
  return null
}

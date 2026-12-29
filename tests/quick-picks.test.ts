import assert from 'node:assert/strict'
import {
  BUDGET_MAX_PRICE,
  extractCocokUntuk,
  getConcernLabels,
  matchesConcern,
  pickQuickPickWinners,
  type QuickPickProduct,
} from '../lib/quickPicks'
import { isProductAffiliateUrl } from '../lib/reviewInsights'

// ── Concern matching (derived from real product titles/categories) ──────────

assert.equal(
  matchesConcern(
    { title: 'SKINTIFIC 10% Niacinamide Brightening Serum', category: 'serum', priceMin: 89_000 },
    'kusam-flek',
  ),
  true,
)
assert.equal(
  matchesConcern(
    { title: 'SKINTIFIC 10% Niacinamide Brightening Serum', category: 'serum', priceMin: 89_000 },
    'berminyak-jerawat',
  ),
  false,
)
assert.equal(
  matchesConcern(
    { title: 'ERHA AcneAct Witch Hazel Toner', category: 'toner', priceMin: 79_000 },
    'berminyak-jerawat',
  ),
  true,
)
// Moisturizer category is barrier care even without a barrier keyword in the title.
assert.equal(
  matchesConcern(
    { title: 'Bioderma Atoderm Creme Ultra', category: 'moisturizer', priceMin: 159_000 },
    'skin-barrier',
  ),
  true,
)
assert.equal(
  matchesConcern(
    { title: 'Azarine Hydrasoothe Sunscreen Gel SPF45', category: 'sunscreen', priceMin: 49_000 },
    'skin-barrier',
  ),
  true,
)

// Budget is strictly below Rp60.000.
assert.equal(BUDGET_MAX_PRICE, 60_000)
assert.equal(
  matchesConcern({ title: 'A', category: 'serum', priceMin: 59_999 }, 'budget'),
  true,
)
assert.equal(
  matchesConcern({ title: 'A', category: 'serum', priceMin: 60_000 }, 'budget'),
  false,
)

assert.deepEqual(
  getConcernLabels({
    title: 'Glad2Glow AHA BHA PHA Intensive Peeling Solution Serum',
    category: 'serum',
    priceMin: 24_000,
  }),
  ['Berminyak & Jerawat'],
)

// ── Winner selection + badges ──────────────────────────────────────────────

const products: QuickPickProduct[] = [
  { slug: 'a', title: 'Glow Bright Serum', category: 'serum', rating: 9.0, priceMin: 50_000, image: '' },
  { slug: 'b', title: 'Brightening Cream', category: 'moisturizer', rating: 9.4, priceMin: 90_000, image: '' },
  { slug: 'c', title: 'Dark Spot Toner', category: 'toner', rating: 8.5, priceMin: 25_000, image: '', trending: true },
  { slug: 'd', title: 'Acne Serum', category: 'serum', rating: 8.0, priceMin: 20_000, image: '' },
]

const winners = pickQuickPickWinners(products, 'kusam-flek')
assert.deepEqual(
  winners.map((w) => w.slug),
  ['b', 'c', 'a'],
)
assert.deepEqual(winners[0].badges, ['Skor Tertinggi'])
assert.deepEqual(winners[1].badges, ['Paling Hemat'])
assert.deepEqual(winners[2].badges, [])
// Data fields are never invented: they match the catalog entry.
assert.equal(winners[0].priceMin, 90_000)
assert.equal(winners[0].rating, 9.4)

// Acne tab only matches the acne-titled product.
const acneWinners = pickQuickPickWinners(products, 'berminyak-jerawat')
assert.deepEqual(acneWinners.map((w) => w.slug), ['d'])

// ── Review helpers ─────────────────────────────────────────────────────────

assert.equal(
  extractCocokUntuk([
    'Tekstur gel ringan dan cepat meresap',
    'Cocok untuk kulit berminyak dan kombinasi tanpa rasa lengket',
  ]),
  'kulit berminyak dan kombinasi tanpa rasa lengket',
)
assert.equal(extractCocokUntuk(['Tanpa alkohol dan pewangi buatan']), null)

assert.equal(isProductAffiliateUrl('https://shopee.co.id'), false)
assert.equal(isProductAffiliateUrl('https://shopee.co.id/Azarine-i.1.2'), true)
assert.equal(isProductAffiliateUrl('#'), false)

console.log('quick picks tests passed')

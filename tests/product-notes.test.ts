import assert from 'node:assert/strict'
import { pickLocalSunscreens } from '../lib/guides'
import { getProductNotes } from '../lib/productNotes'
import type { CategorySlug, ProductCardProps } from '../types'

const p = (title: string, category: CategorySlug, priceMin: number): ProductCardProps => ({
  slug: title.toLowerCase().replace(/\W+/g, '-'),
  title,
  category,
  priceMin,
  image: '',
  affiliateUrl: '',
})

const somethinc = p('Somethinc Niacinamide + Moisture Beet Serum 20ml', 'serum', 89_000)
const cheap = p('Hanasui Brightening Serum Wajah 20ml', 'serum', 15_000)
const bundle = p('DRVE Paket 2in1 Retinol Essence 10ml + Night Cream 15g', 'serum', 52_880)
const toner = p('Pyunkang Yul Essence Toner', 'toner', 10_000)
const catalog = [somethinc, cheap, bundle, toner]

const notes = getProductNotes(somethinc, catalog)
assert.deepEqual(notes.ingredients.map((i) => i.name), ['Niacinamide'])
assert.equal(notes.size, '20 ml')
assert.match(notes.pricePerUnit ?? '', /4\.450 per ml/)
// Ranked within its own category only (the cheaper toner does not count).
assert.deepEqual([notes.priceRank, notes.peerCount], [3, 3])

// A bundle has no single size, so no misleading price per ml.
assert.equal(getProductNotes(bundle, catalog).pricePerUnit, undefined)
assert.ok(getProductNotes(bundle, catalog).cons.some((c) => c.includes('hamil')))

const pa3 = getProductNotes(p('Emina Sun Battle SPF45 PA+++', 'sunscreen', 28_000), [])
assert.ok(pa3.pros.some((t) => t.includes('di atas batas SPF30')))
assert.ok(pa3.cons.some((t) => t.startsWith('PA+++, belum')))

// No page may claim hands-on testing.
for (const product of catalog) {
  const { pros, cons, usage, checks } = getProductNotes(product, catalog)
  assert.ok(pros.length > 0 && cons.length > 0)
  assert.doesNotMatch([...pros, ...cons, usage, ...checks].join('. '), /kami (uji|pakai|coba)|dua minggu|breakout/i)
}

// Guide: local brands, SPF50, one per brand, cheapest first.
assert.deepEqual(
  pickLocalSunscreens([
    p('Wardah B SPF50', 'sunscreen', 50_000),
    p('Wardah A SPF50', 'sunscreen', 39_000),
    p('The Originote C SPF50', 'sunscreen', 35_000),
    p('Biore D SPF50', 'sunscreen', 10_000),
    p('Emina E SPF45', 'sunscreen', 10_000),
  ]).map((x) => x.priceMin),
  [35_000, 39_000],
)

console.log('product notes tests passed')

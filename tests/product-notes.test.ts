import assert from 'node:assert/strict'
import { compareRows, GUIDES, pickLocalCleansers, pickLocalSunscreens, pickNiacinamideSerums, routine } from '../lib/guides'
import { PRODUCT_FACTS } from '../lib/productFacts'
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

// Sourced products: a name may not promise an ingredient that the sourced list lacks.
const named = (slug: string, title: string, category: CategorySlug) =>
  getProductNotes({ ...p(title, category, 50_000), slug }, [])
const INCI: Record<string, RegExp> = {
  'Aloe vera': /aloe/i,
  'Hyaluronic acid': /hyaluron/i,
  'Witch hazel': /hamamelis/i,
}
for (const [slug, title, category] of [
  ['cosrx-aloe-soothing-sun-cream-spf50-pa', 'COSRX Aloe Soothing Sun Cream SPF50 PA+++', 'sunscreen'],
  ['erha-acneact-witch-hazel-toner', 'ERHA AcneAct Witch Hazel Toner', 'toner'],
  ['isntree-hyaluronic-acid-toner', 'Isntree Hyaluronic Acid Toner', 'toner'],
] as const) {
  const { ingredients } = named(slug, title, category)
  assert.equal(ingredients.length, 1)
  assert.match(PRODUCT_FACTS[slug]!.ingredients!.list, INCI[ingredients[0].name])
}
const joylab = named('joylab-eye-on-diet-caffeine-eye-cream', 'Joylab Eye on Diet Caffeine Eye Cream', 'eyecare')
// The link and photo are the Ceramide variant, so the Hyaluron facts must stay out.
assert.equal(PRODUCT_FACTS['garnier-sakura-glow-hyaluron-face-wash'], undefined)
assert.equal(joylab.ingredients.length, 0)
assert.doesNotMatch(joylab.pros.join(' '), /kafein/i)
assert.match(joylab.cons[0], /^Nama di katalog kami memuat/)
// "Collagen Booster" names a claim, not an ingredient.
assert.deepEqual(named('x', 'X Collagen Booster Peptide Serum', 'serum').ingredients.map((i) => i.name), ['Peptide'])
// "Cetearyl Alcohol" is not drying alcohol; plain "Alcohol" and "Ethanol" are.
const irritants = (slug: string) => named(slug, 'X', 'toner').cons.find((c) => c.includes('mencantumkan'))
assert.match(irritants('erha-acneact-witch-hazel-toner') ?? '', /pewangi dan alkohol/)
assert.doesNotMatch(irritants('innisfree-jeju-orchid-eye-cream') ?? '', /alkohol/)
assert.equal(irritants('isntree-hyaluronic-acid-toner'), undefined)

// PDRN is explained with its limits, and the sourced list does contain it.
const hanasui = named('hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa-30ml', 'Hanasui PDRN Bright-C Sunscreen Serum SPF 50+ PA++++ 30ml', 'sunscreen')
assert.deepEqual(hanasui.ingredients.map((i) => i.name), ['PDRN'])
assert.ok(hanasui.cons.some((c) => c.includes('PDRN yang dioleskan')))
assert.match(PRODUCT_FACTS['hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa-30ml']!.ingredients!.list, /Sodium DNA/)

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

// Peers: same category with one clear size, shared active first. Bundles and other categories never.
{
  const own = p('A Niacinamide Serum 20ml', 'serum', 100_000)
  const peers = getProductNotes(own, [
    own,
    p('B Retinol Serum 20ml', 'serum', 99_000),
    p('C Niacinamide Serum 30ml', 'serum', 60_000),
    p('D Paket Niacinamide Serum 20ml', 'serum', 100_000),
    p('E Niacinamide Toner 20ml', 'toner', 100_000),
  ]).peers
  assert.deepEqual(peers.map((x) => x.title[0]), ['C', 'B'])
  assert.match(peers[0].pricePerUnit, /2\.000 per ml/)
}

// Comparison guides: percentage in the name, no bundles, cheapest per ml first, unclear size last.
const serums = pickNiacinamideSerums([
  p('A Niacinamide 12% + Centella', 'serum', 10_000),
  p('B 5% Niacinamide Serum 20ml', 'serum', 40_000),
  p('C Serum Niacinamide 10% 50ml', 'serum', 50_000),
  p('D Niacinamide Serum 20ml', 'serum', 1_000),
  p('E Niacinamide 10% 20ml 3pcs', 'serum', 1_000),
])
assert.deepEqual(compareRows(serums, () => '').map((r) => r.title[0]), ['C', 'B', 'A'])
assert.deepEqual(
  pickLocalCleansers([
    p('Emina Face Wash 100ml 3pcs', 'cleanser', 1),
    p('Dear Me Beauty Gel Cleanser atau Sun Gel', 'cleanser', 2),
    p('Senka Perfect Whip 100g', 'cleanser', 3),
    p('Wardah Cleanser 100ml', 'cleanser', 4),
  ]).map((x) => x.priceMin),
  [4],
)

// Hand-picked guides: table and cards share one order, and an emptied catalog must not crash a page.
{
  const guide = GUIDES.find((g) => g.slug === 'toner-eksfoliasi-aha-bha-pha')!
  const steps = guide.build([
    { ...p('Avoskin 100ml', 'toner', 158_000), slug: 'avoskin-miraculous-refining-toner-aha-bha-pha' },
    { ...p('COSRX 150ml', 'toner', 140_000), slug: 'cosrx-aha-bha-clarifying-treatment-toner' },
    p('Hydrating Toner 100ml', 'toner', 1_000),
  ])
  const rows = steps.find((step) => step.table)!.table!.rows
  assert.deepEqual(rows.map((r) => r.title), ['COSRX 150ml', 'Avoskin 100ml'])
  assert.deepEqual(steps.at(-1)!.products.map((x) => x.slug), rows.map((r) => r.slug))
  for (const g of GUIDES) assert.ok(g.build([]).length > 0)
}

// Routines: the total is the sum of all three steps, and a missing product drops the routine.
{
  const items = [p('A 50ml', 'cleanser', 21_500), p('B 20ml', 'moisturizer', 23_000), p('C 60ml', 'sunscreen', 36_036)]
  const slugs = { Pembersih: 'a-50ml', Pelembap: 'b-20ml', Sunscreen: 'c-60ml' }
  const [step] = routine(items, 'X', 'Y', slugs)
  assert.match(step.text, /80\.536/)
  assert.deepEqual(step.table!.rows.map((r) => r.note), ['Pembersih', 'Pelembap', 'Sunscreen'])
  assert.deepEqual(routine(items.slice(1), 'X', 'Y', slugs), [])
}

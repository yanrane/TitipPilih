import assert from 'node:assert/strict'
import { applyProductFixes, HIDDEN_SLUGS, isHidden, PRODUCT_FIXES } from '../lib/productFixes'
import { getProductNotes } from '../lib/productNotes'
import { specificAffiliateLinks } from '../lib/specificAffiliateLinks'
import type { CategorySlug } from '../types'

const row = (slug: string, title: string) => ({
  slug,
  title,
  categorySlug: 'eyecare',
  priceMin: 1,
  priceMax: 2,
  affiliateUrl: 'https://shopee.co.id/old',
  updatedAt: new Date('2026-05-15'),
})

assert.equal(Object.keys(PRODUCT_FIXES).length, 22)
assert.equal(HIDDEN_SLUGS.size, 6)
// Every entry points at a known product, and nothing is both corrected and hidden.
for (const slug of [...Object.keys(PRODUCT_FIXES), ...HIDDEN_SLUGS]) assert.ok(specificAffiliateLinks[slug], slug)
for (const slug of HIDDEN_SLUGS) assert.equal(PRODUCT_FIXES[slug], undefined)
for (const fix of Object.values(PRODUCT_FIXES)) assert.ok((fix.priceMax ?? Infinity) > fix.priceMin, fix.title)

// Corrected: title, price and category change; the old price range does not survive.
const slug = 'olay-regenerist-retinol24-night-eye-cream'
const [olay] = applyProductFixes([row(slug, PRODUCT_FIXES[slug].was)])
assert.deepEqual([olay.priceMin, olay.priceMax, olay.categorySlug], [384_100, null, 'moisturizer'])
assert.match(olay.title, /Day Cream/)
// A title edited in the admin wins over the correction.
assert.equal(applyProductFixes([row(slug, 'Olay baru')])[0].title, 'Olay baru')
// Other products pass through untouched.
const other = row('senka-perfect-whip-fresh', 'Senka')
assert.deepEqual(applyProductFixes([other]), [other])

// Hidden until the admin saves a new short link.
const peeling = row('true-to-skin-caffeine-eye-cream', 'True to Skin Caffeine Eye Cream')
assert.deepEqual(applyProductFixes([peeling]), [])
assert.equal(isHidden({ ...peeling, updatedAt: new Date('2027-02-01') }), true)
assert.equal(
  isHidden({ ...peeling, affiliateUrl: 'https://s.shopee.co.id/abc', updatedAt: new Date('2027-02-01') }),
  false,
)

// Every corrected page has something on both sides of the pros and cons card.
const catalog = Object.entries(PRODUCT_FIXES).map(([slug, fix]) => ({
  ...fix,
  slug,
  category: (fix.categorySlug ?? 'cleanser') as CategorySlug,
}))
for (const product of catalog) {
  const { pros, cons } = getProductNotes(product, catalog)
  assert.ok(pros.length > 0 && cons.length > 0, product.title)
}

console.log('product fixes tests passed')

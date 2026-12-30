import assert from 'node:assert/strict'
import { createProductSchema, updateProductSchema } from '../lib/productSchema'

const valid = {
  nama: 'Serum Contoh 20ml',
  harga: 59000,
  rating: 4.8,
  affiliateUrl: 'https://s.shopee.co.id/abc123',
}
const ok = (body: unknown) => createProductSchema.safeParse(body).success

assert.equal(ok(valid), true)
assert.equal(createProductSchema.parse(valid).categorySlug, 'serum')

// Original field name still works
const { affiliateUrl, ...withoutUrl } = valid
assert.equal(createProductSchema.parse({ ...withoutUrl, url: affiliateUrl }).affiliateUrl, affiliateUrl)
assert.equal(ok(withoutUrl), false)

for (const bad of [
  'http://s.shopee.co.id/abc',
  'https://evil-shopee.co.id/x',
  'https://shopee.co.id.evil.com/x',
  'https://shopee.co.id@evil.com/x',
  'javascript:alert(1)',
]) {
  assert.equal(ok({ ...valid, affiliateUrl: bad }), false, bad)
}

assert.equal(ok({ ...valid, harga: '59000' }), false)
assert.equal(ok({ ...valid, harga: 0 }), false)
assert.equal(ok({ ...valid, rating: 9.4 }), false)
assert.equal(ok({ ...valid, hargaMax: 50000 }), false)
assert.equal(ok({ ...valid, categorySlug: 'gadget' }), false)
assert.equal(ok({ ...valid, img: 'https://down-id.img.susercontent.com/file/x' }), true)
assert.equal(ok({ ...valid, img: '/product-images/x.jpg' }), true)
assert.equal(ok({ ...valid, img: 'https://unknown.example/x.jpg' }), false)
assert.equal(ok(null), false)

assert.equal(updateProductSchema.safeParse({ harga: 45000 }).success, true)
assert.equal(updateProductSchema.safeParse({ hargaMax: null, trending: false }).success, true)
assert.equal(updateProductSchema.safeParse({}).success, false)
assert.equal(updateProductSchema.safeParse({ typo: 1 }).success, false)

console.log('product schema tests passed')

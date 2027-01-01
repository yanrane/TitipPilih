import assert from 'node:assert/strict'
import { resolveAffiliateUrl } from '../lib/specificAffiliateLinks'
import { appendAffiliateTrackingParams } from '../lib/tracking'
import { affiliateLink, imageError, prepare, shopeeIds } from '../scripts/tambah-produk'

const item = {
  nama: 'Hanasui Serum Contoh 20ml',
  harga: 30000,
  rating: 4.9,
  kategori: 'serum',
  gambar: 'https://down-id.img.susercontent.com/file/abc',
  link: 'https://shopee.co.id/Hanasui-Serum-Contoh-i.11.22?sp_atk=x',
}
const errors = (change: object, existing: { title: string; affiliateUrl: string }[] = []) => {
  const result = prepare({ ...item, ...change }, existing)
  return 'errors' in result ? result.errors.join('; ') : ''
}

assert.equal(shopeeIds(item.link)?.ids, '11/22')
assert.equal(errors({}), '')

for (const link of ['https://s.shopee.co.id/abc', 'https://evil.com/Hanasui-i.11.22', 'http://shopee.co.id/Hanasui-i.11.22', 'https://shopee.co.id/%E0-i.1.2', undefined]) {
  assert.match(errors({ link }), /link harus/)
}
assert.match(errors({ nama: 'Wardah Serum 20ml' }), /merek "Wardah"/)
assert.match(errors({ kategori: undefined, gambar: '' }), /kategori wajib.*gambar wajib/)
assert.match(errors({ harga: '30000' }), /harga/)
assert.match(errors({ gambar: 'https://evil.com/x.png' }), /img/)
assert.equal(prepare(null, []).hasOwnProperty('errors'), true)

// Duplicates: same name, or the same Shopee item behind any known link shape
assert.match(errors({}, [{ title: 'hanasui serum contoh 20 ML', affiliateUrl: 'https://s.shopee.co.id/x' }]), /sudah ada/)
for (const affiliateUrl of [affiliateLink('11/22'), 'https://shopee.co.id/Lain-i.11.22', 'https://shopee.co.id/universal-link/product/11/22?utm_source=an_1']) {
  assert.match(errors({}, [{ title: 'Lain', affiliateUrl }]), /sudah ada/, affiliateUrl)
}
assert.equal(errors({}, [{ title: 'Lain', affiliateUrl: affiliateLink('11/223') }]), '')
assert.equal(errors({}, [{ title: 'Lain', affiliateUrl: affiliateLink('111/22') }]), '')

// What /go/[slug] sends buyers to keeps the affiliate ID and the product
const stored = resolveAffiliateUrl('produk-baru', { affiliateUrl: affiliateLink('11/22'), updatedAt: new Date() })!
const sent = new URL(appendAffiliateTrackingParams(stored, { source: 'web', campaign: 'kartu', contentId: null, productSlug: 'produk-baru' }))
assert.equal(sent.hostname, 's.shopee.co.id')
assert.equal(sent.searchParams.get('affiliate_id'), '11350100934')
assert.equal(sent.searchParams.get('origin_link'), 'https://shopee.co.id/product/11/22')
assert.equal(sent.searchParams.get('sub_id'), 'web__kartu__produk-baru')

async function images() {
  const reply = (status: number, type: string) => (async () => new Response('x', { status, headers: { 'content-type': type } })) as typeof fetch
  assert.equal(await imageError('/x.png', 'https://titippilih.id', reply(200, 'image/webp')), null)
  assert.match((await imageError('/x.png', 'https://titippilih.id', reply(404, 'application/json')))!, /404/)
  assert.match((await imageError('/x.png', 'https://titippilih.id', reply(200, 'text/html')))!, /tidak bisa dibuka/)
  assert.match((await imageError('/x.png', 'https://titippilih.id', (async () => { throw new Error('mati') }) as typeof fetch))!, /tidak bisa dibuka/)
  const never = (async () => { throw new Error('tidak boleh diambil') }) as typeof fetch
  for (const image of ['/\\evil.com/x.png', '//evil.com/x.png', 'https://evil.com/x.png', 'http://127.0.0.1/x.png']) {
    assert.match((await imageError(image, 'https://titippilih.id', never))!, /tidak diizinkan/, image)
  }
  assert.match(errors({ gambar: '/\\evil.com/x.png' }), /img/)
  console.log('tambah-produk ok')
}
images().catch((error) => { console.error(error); process.exit(1) })

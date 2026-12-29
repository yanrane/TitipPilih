import * as assert from 'node:assert/strict'
import { resolveAffiliateUrl } from '../lib/specificAffiliateLinks'
import { appendAffiliateTrackingParams, buildAffiliateSubId, cleanParam } from '../lib/tracking'

assert.equal(cleanParam('x promo!* 123', 20), 'xpromo123')

const subId = buildAffiliateSubId({
  source: 'x',
  campaign: 'promo-mei',
  contentId: 'carousel-01',
  productSlug: 'azarine-sunscreen-gel',
})
assert.equal(subId, 'x__promo-mei__carousel-01__azarine-sunscreen-gel')

const shopeeUrl = appendAffiliateTrackingParams('https://shopee.co.id/product/123?foo=bar', {
  source: 'x',
  campaign: 'promo-mei',
  contentId: 'carousel-01',
  productSlug: 'azarine-sunscreen-gel',
})
const parsedShopeeUrl = new URL(shopeeUrl)
assert.equal(parsedShopeeUrl.searchParams.get('foo'), 'bar')
assert.equal(parsedShopeeUrl.searchParams.get('sub_id'), subId)
assert.equal(parsedShopeeUrl.searchParams.get('utm_source'), 'x')
assert.equal(parsedShopeeUrl.searchParams.get('utm_campaign'), 'promo-mei')
assert.equal(parsedShopeeUrl.searchParams.get('utm_content'), 'carousel-01')

const fallbackUrl = appendAffiliateTrackingParams('not a url', {
  source: 'x',
  campaign: null,
  contentId: null,
  productSlug: 'slug',
})
assert.equal(fallbackUrl, 'not a url')

const tracking = { source: 'web', campaign: 'site-cta', contentId: 'c1', productSlug: 'slug' }

// The affiliate account ID in utm_source must survive tracking.
const affiliate = new URL(
  appendAffiliateTrackingParams(
    'https://shopee.co.id/universal-link/product/1/2?utm_medium=affiliates&utm_source=an_123',
    tracking,
  ),
)
assert.equal(affiliate.searchParams.get('utm_source'), 'an_123')
assert.equal(affiliate.searchParams.get('sub_id'), 'web__site-cta__c1__slug')

const short = new URL(appendAffiliateTrackingParams('https://s.shopee.co.id/abc', tracking))
assert.equal(short.searchParams.has('utm_source'), false)
assert.equal(short.searchParams.get('sub_id'), 'web__site-cta__c1__slug')

// A freshly saved short link beats the generated map; older rows do not.
const mapped = 'azarine-hydrasoothe-spf45'
const link = 'https://s.shopee.co.id/new'
assert.equal(resolveAffiliateUrl(mapped, { affiliateUrl: link, updatedAt: new Date('2027-01-05') }), link)
assert.match(
  resolveAffiliateUrl(mapped, { affiliateUrl: link, updatedAt: new Date('2026-06-01') }) ?? '',
  /universal-link/,
)
assert.match(resolveAffiliateUrl(mapped, null) ?? '', /universal-link/)
assert.equal(resolveAffiliateUrl('constructor', null), undefined)

console.log('tracking helper tests passed')

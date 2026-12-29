import assert from 'node:assert/strict'
import { affiliateHref, affiliateUmamiAttributes } from '../lib/umami'

assert.deepEqual(
  affiliateUmamiAttributes({
    slug: 'azarine-hydrasoothe-spf45',
    product: 'Azarine Hydrasoothe SPF45',
    placement: 'hero',
  }),
  {
    'data-umami-event': 'affiliate_click',
    'data-umami-event-slug': 'azarine-hydrasoothe-spf45',
    'data-umami-event-product': 'Azarine Hydrasoothe SPF45',
    'data-umami-event-placement': 'hero',
  },
)

assert.deepEqual(
  affiliateUmamiAttributes(
    { slug: 'az', product: 'AZ', placement: 'quick_pick' },
    { concern: 'budget' },
  )['data-umami-event-concern'],
  'budget',
)

assert.equal(
  affiliateHref({
    slug: 'azarine-hydrasoothe-spf45',
    source: 'web',
    campaign: 'site-review-summary',
    contentId: 'summary-azarine-hydrasoothe-spf45',
  }),
  '/go/azarine-hydrasoothe-spf45?src=web&utm_campaign=site-review-summary&cid=summary-azarine-hydrasoothe-spf45',
)

assert.equal(
  affiliateHref({ slug: 'az' }),
  '/go/az?src=web&utm_campaign=site-cta',
)

console.log('umami tracking tests passed')

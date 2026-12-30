// Client-safe helpers for affiliate links + Umami click tracking.
// Umami's script automatically sends an event for clicks on any <a>/<button>
// that carries a `data-umami-event="..."` attribute. Extra `data-umami-event-*`
// attributes are stored as event properties in Umami.

export const AFFILIATE_CLICK_EVENT = 'affiliate_click'

/** `rel` for every link that leads to `/go/[slug]` or a marketplace. */
export const AFFILIATE_REL = 'nofollow sponsored noopener noreferrer'

export interface AffiliateUmamiParams {
  slug: string
  product: string
  placement: string
}

export interface AffiliateHrefParams {
  slug: string
  source?: string
  campaign?: string
  contentId?: string
}

/** Builds the tracked internal `/go/[slug]` redirect URL (never the raw marketplace link). */
export function affiliateHref({
  slug,
  source = 'web',
  campaign = 'site-cta',
  contentId,
}: AffiliateHrefParams): string {
  const params = new URLSearchParams({ src: source, utm_campaign: campaign })
  if (contentId) params.set('cid', contentId)
  return `/go/${encodeURIComponent(slug)}?${params.toString()}`
}

/**
 * Attribute bag for Umami affiliate click events.
 * Spread onto the element: `<a href={...} {...affiliateUmamiAttributes({...})}>`.
 */
export function affiliateUmamiAttributes(
  { slug, product, placement }: AffiliateUmamiParams,
  extra: Record<string, string> = {},
): Record<string, string> {
  const attrs: Record<string, string> = {
    'data-umami-event': AFFILIATE_CLICK_EVENT,
    'data-umami-event-slug': slug,
    'data-umami-event-product': product,
    'data-umami-event-placement': placement,
  }

  for (const [key, value] of Object.entries(extra)) {
    attrs[`data-umami-event-${key}`] = value
  }

  return attrs
}

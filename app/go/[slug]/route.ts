import { after, NextRequest, NextResponse } from 'next/server'
import { getGuide } from '@/lib/guides'
import { prisma } from '@/lib/prisma'
import { HIDDEN_SLUGS, isHidden } from '@/lib/productFixes'
import { resolveAffiliateUrl } from '@/lib/specificAffiliateLinks'
import { appendAffiliateTrackingParams, cleanParam, getClientIp, hashIp } from '@/lib/tracking'
import { analyzeClickRequest } from '@/lib/botDetection'

type Params = Promise<{ slug: string }>

/** Redirect helper: /go/ URLs are affiliate redirects, never search results. */
function redirectNoIndex(url: URL | string) {
  const response = NextResponse.redirect(url, 302)
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export async function GET(request: NextRequest, segmentData: { params: Params }) {
  const { slug } = await segmentData.params

  // A DB outage must not cost a sale: fall through to the generated link map.
  const product = await prisma.product
    .findUnique({
      where: { slug },
      select: { id: true, slug: true, affiliateUrl: true, updatedAt: true },
    })
    .catch((error: Error) => {
      console.error('[affiliate-tracking] Product lookup failed:', error.message)
      return null
    })

  // Prefer specific product affiliate links. Older DB rows may contain search-result
  // affiliate URLs, which can confuse buyers and break commission attribution.
  // Hidden products have a dead or wrong link, so nobody is sent there.
  const hidden = product ? isHidden(product) : HIDDEN_SLUGS.has(slug)
  const affiliateUrl = hidden ? undefined : resolveAffiliateUrl(slug, product)

  // Guides have no product of their own: old shared links open the guide itself.
  if (!affiliateUrl) {
    return redirectNoIndex(new URL(getGuide(slug) ? `/review/${slug}` : '/', request.url))
  }

  const url = new URL(request.url)
  const source = cleanParam(url.searchParams.get('src'), 64)
  const campaign = cleanParam(url.searchParams.get('utm_campaign'), 128)
  const contentId = cleanParam(url.searchParams.get('cid'), 128)

  // Classify the click from its method + headers (UA, prefetch, Accept-Language,
  // sec-fetch-*): catches headless/script traffic that spoofs a normal Chrome UA.
  // Bots are still logged — their stored User-Agent carries a ` [bot:<signal>]`
  // marker so the admin summary can split them without a DB migration.
  const { signal: botSignal, storedUserAgent } = analyzeClickRequest(request)

  // Log after the response: never blocks the redirect, and Vercel keeps the function
  // alive until the insert finishes.
  if (product) {
    const data = {
      productId: product.id,
      productSlug: product.slug,
      source,
      campaign,
      contentId,
      referrer: request.headers.get('referer'),
      userAgent: storedUserAgent,
      ipHash: hashIp(getClientIp(request)),
    }
    after(() =>
      prisma.affiliateClick.create({ data }).catch((error: Error) => {
        console.error('[affiliate-tracking] Failed to log click:', error.message)
      }),
    )
  }

  const destinationUrl = appendAffiliateTrackingParams(affiliateUrl, {
    source,
    campaign,
    contentId,
    productSlug: slug,
  })

  // Cheap observability for the Vercel function log: which signal flagged it.
  if (botSignal) {
    console.info(`[affiliate-tracking] bot click (${botSignal}) on ${slug}`)
  }

  // Redirect user to Shopee affiliate URL with marketplace-side sub_id tracking
  return redirectNoIndex(destinationUrl)
}

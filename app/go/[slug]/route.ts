import { after, NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resolveAffiliateUrl } from '@/lib/specificAffiliateLinks'
import { appendAffiliateTrackingParams, cleanParam, getClientIp, hashIp } from '@/lib/tracking'

type Params = Promise<{ slug: string }>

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
  const affiliateUrl = resolveAffiliateUrl(slug, product)

  // If product not found, redirect to homepage
  if (!affiliateUrl) {
    return NextResponse.redirect(new URL('/', request.url), 302)
  }

  const url = new URL(request.url)
  const source = cleanParam(url.searchParams.get('src'), 64)
  const campaign = cleanParam(url.searchParams.get('utm_campaign'), 128)
  const contentId = cleanParam(url.searchParams.get('cid'), 128)

  // Log after the response: never blocks the redirect, and Vercel keeps the function
  // alive until the insert finishes. Bots are logged too; reports split them by userAgent.
  if (product) {
    const data = {
      productId: product.id,
      productSlug: product.slug,
      source,
      campaign,
      contentId,
      referrer: request.headers.get('referer'),
      userAgent: request.headers.get('user-agent'),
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

  // Redirect user to Shopee affiliate URL with marketplace-side sub_id tracking
  return NextResponse.redirect(destinationUrl, 302)
}

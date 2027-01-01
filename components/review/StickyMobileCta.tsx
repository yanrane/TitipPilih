import { ExternalLink } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import { AFFILIATE_REL, affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'

interface StickyMobileCtaProps {
  slug: string
  title: string
  priceMin: number
}

/**
 * Mobile-only sticky bottom bar on review pages.
 * CSS-only (no client JS) — hidden from lg breakpoint up.
 */
export function StickyMobileCta({ slug, title, priceMin }: StickyMobileCtaProps) {
  const href = affiliateHref({
    slug,
    source: 'web',
    campaign: 'site-review-sticky',
    contentId: `sticky-${slug}`,
  })
  const umami = affiliateUmamiAttributes({
    slug,
    product: title,
    placement: 'sticky_mobile',
  })

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-rose-100 bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(28,28,46,0.10)] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold leading-snug text-foreground">
            {title}
          </p>
          <p className="text-xs text-muted-foreground">
            Mulai{' '}
            <span className="font-bold text-primary">{formatRupiah(priceMin)}</span>
          </p>
        </div>
        <a
          href={href}
          target="_blank"
          rel={AFFILIATE_REL}
          {...umami}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          Cek Harga di Shopee
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  )
}

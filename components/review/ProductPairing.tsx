import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { findReviewBySlug } from '@/lib/db/reviews'
import type { ProductPair } from '@/lib/productPairings'
import { AFFILIATE_REL, affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import { formatRupiah } from '@/lib/utils'

interface ProductPairingProps {
  currentSlug: string
  pairs: ProductPair[]
}

export async function ProductPairing({ currentSlug, pairs }: ProductPairingProps) {
  const items = (
    await Promise.all(
      pairs.map(async ({ slug, reason }) => {
        const product = await findReviewBySlug(slug)
        return product && { product, reason }
      }),
    )
  ).filter((item) => item !== null)

  if (items.length === 0) return null

  return (
    <section aria-labelledby="cocok-dipasangkan">
      <h2 id="cocok-dipasangkan" className="mb-5 text-xl font-bold text-foreground">
        Cocok dipasangkan <span className="text-primary">dengan...</span>
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map(({ product, reason }) => (
          <article
            key={product.slug}
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex gap-4">
              {product.image && (
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                  <Image src={product.image} alt={product.title} fill sizes="80px" className="object-cover" />
                </div>
              )}
              <div className="flex min-w-0 flex-col items-start gap-1.5">
                <CategoryBadge category={product.category} />
                <h3 className="text-sm font-semibold leading-snug text-foreground">
                  <Link href={`/review/${product.slug}`} className="transition-colors hover:text-primary">
                    {product.title}
                  </Link>
                </h3>
                <p className="text-xs text-muted-foreground">
                  Mulai <span className="font-bold text-primary">{formatRupiah(product.priceMin)}</span>
                </p>
              </div>
            </div>

            <p className="text-sm leading-snug text-muted-foreground">{reason}</p>

            <div className="mt-auto flex gap-2">
              <Link
                href={`/review/${product.slug}`}
                className="flex-1 rounded-lg border border-border px-3 py-2.5 text-center text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                Lihat Detail
              </Link>
              <a
                href={affiliateHref({
                  slug: product.slug,
                  source: 'web',
                  campaign: 'site-pairing',
                  contentId: `pair-${currentSlug}`,
                })}
                target="_blank"
                rel={AFFILIATE_REL}
                {...affiliateUmamiAttributes({
                  slug: product.slug,
                  product: product.title,
                  placement: 'product_pairing',
                })}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Cek Harga
                <ExternalLink size={12} />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">
        Tombol Cek Harga adalah link afiliasi. TitipPilih dapat menerima komisi tanpa menambah harga kamu.
      </p>
    </section>
  )
}

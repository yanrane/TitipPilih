import Image from 'next/image'
import { Heart, ShoppingCart } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import { AFFILIATE_REL, affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import type { ProductSidebarProps } from '@/types'

export function ProductSidebar({
  slug: productSlug,
  image,
  title,
  priceMin,
  priceMax,
  placement = 'product_sidebar',
}: ProductSidebarProps) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Product image */}
      <div className="relative aspect-square">
        <Image
          src={image || 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop&auto=format'}
          alt={title}
          fill
          sizes="340px"
          className="object-cover"
          priority
        />
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* Title */}
        <h2 className="font-bold text-foreground text-base leading-snug">{title}</h2>

        {/* Price */}
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">Harga mulai</p>
          <p className="text-xl font-bold text-foreground">
            {formatRupiah(priceMin)}
          </p>
          {priceMax && (
            <p className="text-xs text-muted-foreground">
              s/d {formatRupiah(priceMax)}
            </p>
          )}
        </div>

        {/* CTA — tracked affiliate link */}
        <a
          href={affiliateHref({
            slug: productSlug,
            source: 'web',
            campaign: 'site-product-detail',
            contentId: `web-detail-${productSlug}`,
          })}
          target="_blank"
          rel={AFFILIATE_REL}
          {...affiliateUmamiAttributes({ slug: productSlug, product: title, placement })}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors text-sm"
          aria-label={`Beli produk ini sekarang`}
        >
          <ShoppingCart size={16} />
          Beli Sekarang
        </a>

        {/* Affiliate disclosure */}
        <div className="flex items-start gap-2 p-3 bg-secondary/10 rounded-lg border border-secondary/20">
          <Heart size={14} className="text-secondary fill-secondary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Link ini adalah link afiliasi; TitipPilih dapat menerima komisi tanpa menambah harga kamu.{' '}
            <a
              href="/disclosure"
              className="text-secondary hover:underline underline-offset-2"
            >
              Selengkapnya
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

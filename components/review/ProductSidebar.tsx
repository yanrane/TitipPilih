import Image from 'next/image'
import { Star, Heart, ShoppingCart } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import { affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import type { ProductSidebarProps } from '@/types'

export function ProductSidebar({
  slug: productSlug,
  image,
  title,
  rating,
  priceMin,
  priceMax,
  placement = 'product_sidebar',
}: ProductSidebarProps) {
  const stars = Math.round(rating / 2) // 0–10 → 0–5
  const ratingColor =
    rating >= 9 ? 'text-secondary' : rating >= 7 ? 'text-primary' : 'text-yellow-400'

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

        {/* Rating — large display */}
        <div className="flex items-center gap-3">
          <span className={`text-4xl font-bold ${ratingColor} tabular-nums`}>
            {rating.toFixed(1)}
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={
                    i < stars
                      ? 'fill-primary text-primary'
                      : 'text-muted-foreground'
                  }
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Skor kurator /10</span>
          </div>
        </div>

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
          rel="noopener noreferrer nofollow"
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

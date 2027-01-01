import Link from 'next/link'
import { ArrowRight, Scale } from 'lucide-react'
import { ProductCard } from '@/components/kategori/ProductCard'
import { getAllProducts } from '@/lib/db/products'
import type { ReviewData } from '@/lib/db/reviews'

/** Same category, closest starting price. */
export async function RelatedReviews({ review }: { review: ReviewData }) {
  const distance = (price: number) => Math.abs(price - review.priceMin)
  const related = (await getAllProducts())
    .filter((p) => p.category === review.category && p.slug !== review.slug)
    .sort((a, b) => distance(a.priceMin) - distance(b.priceMin))
    .slice(0, 3)

  if (related.length === 0) return null

  return (
    <section>
      <h2 className="text-xl font-bold text-foreground mb-5">
        Alternatif <span className="text-primary">Seharga</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {related.map((product) => (
          <ProductCard key={product.slug} {...product} />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
          <Scale size={15} className="shrink-0 text-primary" />
          <span>Masih ragu? Bandingkan dengan {related[0].title}</span>
        </p>
        <Link
          href={`/bandingkan?a=${review.slug}&b=${related[0].slug}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Bandingkan
          <ArrowRight size={13} />
        </Link>
      </div>
    </section>
  )
}

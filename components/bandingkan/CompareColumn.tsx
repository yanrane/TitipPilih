import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle,
  ExternalLink,
  Star,
  Wallet,
  XCircle,
} from 'lucide-react'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { formatRupiah } from '@/lib/utils'
import { AFFILIATE_REL, affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import { extractCocokUntuk, getConcernLabels } from '@/lib/quickPicks'
import type { ReviewData } from '@/lib/db/reviews'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=600&fit=crop&auto=format'

interface CompareColumnProps {
  review: ReviewData
  other: ReviewData
}

export function CompareColumn({ review, other }: CompareColumnProps) {
  const higherScore = review.rating > other.rating
  const cheaper = review.priceMin < other.priceMin

  const fromPros = extractCocokUntuk(review.pros)
  const concernLabels = getConcernLabels({
    title: review.title,
    category: review.category,
    priceMin: review.priceMin,
  })
  const cocokUntuk =
    fromPros ?? (concernLabels.length > 0 ? concernLabels.join(' · ') : null)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative aspect-[16/10] bg-gradient-to-br from-rose-50 to-orange-50">
        <Image
          src={review.image || FALLBACK_IMAGE}
          alt={review.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-2">
          <CategoryBadge category={review.category} className="w-fit" />
          <h2 className="text-lg font-bold leading-snug text-foreground">
            {review.title}
          </h2>
          <p className="text-xs text-muted-foreground">
            Diulas oleh {review.kurator} · {review.estimasiBaca} menit baca
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-background/60 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Star size={11} className="fill-primary text-primary" />
              Skor Kurator
            </p>
            <p className="mt-1 flex items-baseline gap-1.5 text-xl font-bold text-foreground">
              {review.rating.toFixed(1)}
              <span className="text-xs font-medium text-muted-foreground">/10</span>
            </p>
            {higherScore && (
              <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                Skor lebih tinggi
              </span>
            )}
          </div>

          <div className="rounded-xl border border-border bg-background/60 p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Wallet size={11} className="text-secondary" />
              Harga Mulai
            </p>
            <p className="mt-1 text-sm font-bold leading-snug text-foreground">
              {formatRupiah(review.priceMin)}
              {review.priceMax && (
                <span className="block text-xs font-medium text-muted-foreground">
                  s/d {formatRupiah(review.priceMax)}
                </span>
              )}
            </p>
            {cheaper && (
              <span className="mt-1 inline-block rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] font-semibold text-secondary">
                Harga lebih rendah
              </span>
            )}
          </div>
        </div>

        {cocokUntuk && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {fromPros ? 'Cocok untuk' : 'Fokus kulit'}:
            </span>{' '}
            {cocokUntuk}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-foreground">
            <CheckCircle size={14} className="text-secondary" />
            Kelebihan
          </h3>
          <ul className="flex flex-col gap-1.5">
            {review.pros.map((pro, index) => (
              <li key={index} className="flex items-start gap-2 text-sm leading-snug text-muted-foreground">
                <CheckCircle size={13} className="mt-0.5 shrink-0 text-secondary" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-foreground">
            <XCircle size={14} className="text-red-400" />
            Kekurangan
          </h3>
          <ul className="flex flex-col gap-1.5">
            {review.cons.map((con, index) => (
              <li key={index} className="flex items-start gap-2 text-sm leading-snug text-muted-foreground">
                <XCircle size={13} className="mt-0.5 shrink-0 text-red-400" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <a
            href={affiliateHref({
              slug: review.slug,
              source: 'web',
              campaign: 'compare-page',
              contentId: `compare-${review.slug}`,
            })}
            target="_blank"
            rel={AFFILIATE_REL}
            {...affiliateUmamiAttributes({
              slug: review.slug,
              product: review.title,
              placement: 'compare_page',
            })}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <ExternalLink size={15} />
            Cek Harga Termurah
          </a>
          <Link
            href={`/review/${review.slug}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            Baca review lengkap
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}

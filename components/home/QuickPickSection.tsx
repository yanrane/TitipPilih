'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, Sparkles, Star } from 'lucide-react'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { formatRupiah } from '@/lib/utils'
import { affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import {
  SKIN_CONCERNS,
  pickQuickPickWinners,
  type QuickPickProduct,
  type SkinConcernId,
} from '@/lib/quickPicks'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop&auto=format'

interface QuickPickSectionProps {
  products: QuickPickProduct[]
}

export function QuickPickSection({ products }: QuickPickSectionProps) {
  // Only show concern pills that actually have picks in the current catalog.
  const availableConcerns = useMemo(
    () =>
      SKIN_CONCERNS.filter(
        (concern) => pickQuickPickWinners(products, concern.id, 1).length > 0,
      ),
    [products],
  )

  const [activeId, setActiveId] = useState<SkinConcernId>('semua')
  const activeConcern =
    availableConcerns.find((concern) => concern.id === activeId) ??
    availableConcerns[0] ??
    SKIN_CONCERNS[0]

  const winners = useMemo(
    () => pickQuickPickWinners(products, activeConcern.id),
    [products, activeConcern.id],
  )

  if (products.length === 0) return null

  return (
    <section
      aria-labelledby="pilih-cepat-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-2"
    >
      <div className="mb-4">
        <h2
          id="pilih-cepat-heading"
          className="flex items-center gap-2 text-2xl font-bold text-foreground"
        >
          <Sparkles size={20} className="text-primary shrink-0" />
          <span>
            Pilih Cepat <span className="text-primary">Sesuai Masalah Kulit</span>
          </span>
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pilih keluhan utama kulitmu — langsung lihat 2–3 rekomendasi dari data
          produk dan skor kurator.
        </p>
      </div>

      {/* Filter pills — horizontally scrollable on mobile */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {availableConcerns.map((concern) => {
          const active = concern.id === activeConcern.id
          return (
            <button
              key={concern.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveId(concern.id)}
              data-umami-event="quick_pick_tab"
              data-umami-event-concern={concern.id}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {concern.label}
            </button>
          )
        })}
      </div>
      <p className="mt-1.5 mb-4 text-[11px] text-muted-foreground">
        {activeConcern.hint}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {winners.map((winner) => (
          <article
            key={winner.slug}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
          >
            <div className="relative aspect-[4/3] bg-gradient-to-br from-rose-50 to-orange-50">
              <Image
                src={winner.image || FALLBACK_IMAGE}
                alt={winner.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              {winner.badges.length > 0 && (
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  {winner.badges.map((badge) => (
                    <span
                      key={badge}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
                        badge === 'Paling Hemat'
                          ? 'bg-secondary text-secondary-foreground'
                          : badge === 'Trending'
                            ? 'bg-white/95 text-primary'
                            : 'bg-primary text-primary-foreground'
                      }`}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
              <CategoryBadge category={winner.category} />
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                {winner.title}
              </h3>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star size={12} className="fill-primary text-primary" />
                <span className="font-semibold text-foreground">
                  {winner.rating.toFixed(1)}
                </span>
                <span>/10</span>
              </div>

              <p className="text-sm font-semibold text-foreground">
                Mulai{' '}
                <span className="text-primary">{formatRupiah(winner.priceMin)}</span>
                {winner.priceMax && (
                  <span className="font-normal text-muted-foreground">
                    {' '}
                    – {formatRupiah(winner.priceMax)}
                  </span>
                )}
              </p>

              <div className="mt-auto flex items-center gap-2 pt-2">
                <Link
                  href={`/review/${winner.slug}`}
                  className="flex-1 rounded-lg border border-border px-3 py-2 text-center text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  Baca Review
                </Link>
                <a
                  href={affiliateHref({
                    slug: winner.slug,
                    source: 'web',
                    campaign: 'quick-pick',
                    contentId: `quick-${activeConcern.id}-${winner.slug}`,
                  })}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  {...affiliateUmamiAttributes(
                    {
                      slug: winner.slug,
                      product: winner.title,
                      placement: 'quick_pick',
                    },
                    { concern: activeConcern.id },
                  )}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Cek Harga
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

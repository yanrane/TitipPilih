import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ListChecks,
  Scale,
  Star,
  Timer,
  Wallet,
} from 'lucide-react'
import Link from 'next/link'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { formatRupiah } from '@/lib/utils'
import { AFFILIATE_REL, affiliateHref, affiliateUmamiAttributes } from '@/lib/umami'
import { extractCocokUntuk, getConcernLabels } from '@/lib/quickPicks'
import type { CategorySlug } from '@/types'

interface ReviewSummaryCardProps {
  slug: string
  title: string
  category: CategorySlug
  rating: number
  priceMin: number
  priceMax?: number
  pros: string[]
  cons: string[]
  /** Overrides cons[0] in the "1 Kekurangan Jujur" box. */
  honestCon?: string
  /** Shows a quick link to /bandingkan with this product pair. */
  compareHref?: string
}

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function ReviewSummaryCard({
  slug,
  title,
  category,
  rating,
  priceMin,
  priceMax,
  pros,
  cons,
  honestCon,
  compareHref,
}: ReviewSummaryCardProps) {
  const fromPros = extractCocokUntuk(pros)
  const concernLabels = getConcernLabels({ title, category, priceMin })
  const cocokUntuk =
    fromPros ?? (concernLabels.length > 0 ? concernLabels.join(' · ') : null)
  const kekurangan = honestCon ?? cons[0]

  const href = affiliateHref({
    slug,
    source: 'web',
    campaign: 'site-review-summary',
    contentId: `summary-${slug}`,
  })
  const umami = affiliateUmamiAttributes({
    slug,
    product: title,
    placement: 'review_summary',
  })

  return (
    <section
      aria-labelledby="ringkasan-30-detik"
      className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/80 via-white to-orange-50/50 p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Timer size={17} />
        </span>
        <div>
          <h2
            id="ringkasan-30-detik"
            className="text-lg font-bold leading-tight text-foreground"
          >
            Ringkasan 30 Detik
          </h2>
          <p className="text-xs text-muted-foreground">
            Inti ulasan sebelum kamu membaca artikel lengkapnya
          </p>
        </div>
        <CategoryBadge category={category} className="ml-auto shrink-0" />
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border/70 bg-white/85 p-3">
          <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            <Star size={11} className="fill-primary text-primary" />
            Skor Kurator
          </dt>
          <dd className="mt-1 text-lg font-bold text-foreground">
            {rating.toFixed(1)}
            <span className="text-xs font-medium text-muted-foreground">/10</span>
          </dd>
        </div>

        <div className="rounded-xl border border-border/70 bg-white/85 p-3">
          <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            <Wallet size={11} className="text-secondary" />
            Rentang Harga
          </dt>
          <dd className="mt-1 text-sm font-bold leading-snug text-foreground">
            {formatRupiah(priceMin)}
            {priceMax ? (
              <span className="block text-xs font-medium text-muted-foreground">
                s/d {formatRupiah(priceMax)}
              </span>
            ) : (
              <span className="block text-xs font-medium text-muted-foreground">
                Harga mulai
              </span>
            )}
          </dd>
        </div>

        {cocokUntuk && (
          <div className="col-span-2 rounded-xl border border-border/70 bg-white/85 p-3">
            <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <CheckCircle2 size={11} className="text-secondary" />
              {fromPros ? 'Cocok untuk' : 'Fokus kulit'}
            </dt>
            <dd className="mt-1 text-sm font-semibold leading-snug text-foreground">
              {capitalizeFirst(cocokUntuk)}
            </dd>
          </div>
        )}
      </dl>

      {kekurangan && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <h3 className="text-sm font-bold lining-nums text-foreground">1 Kekurangan Jujur</h3>
            <p className="mt-1 text-sm leading-snug text-foreground">{kekurangan}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <a
          href={href}
          target="_blank"
          rel={AFFILIATE_REL}
          {...umami}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <ExternalLink size={16} />
          Cek Harga Termurah
        </a>
        <a
          href="#kelebihan-kekurangan"
          className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white/80 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <ListChecks size={16} />
          Kelebihan &amp; Kekurangan
        </a>
        {compareHref && (
          <Link
            href={compareHref}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white/80 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Scale size={16} />
            Bandingkan
          </Link>
        )}
      </div>

      <p className="mt-2.5 text-center text-[11px] text-muted-foreground sm:text-left">
        Link afiliasi — TitipPilih dapat menerima komisi tanpa menambah harga kamu.
      </p>
    </section>
  )
}

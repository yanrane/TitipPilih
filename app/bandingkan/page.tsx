import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Scale } from 'lucide-react'
import { CompareColumn } from '@/components/bandingkan/CompareColumn'
import { findReviewBySlug, getAllReviews } from '@/lib/db/reviews'
import { isProductAffiliateUrl } from '@/lib/reviewInsights'
import type { CategorySlug } from '@/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Bandingkan Skincare (A vs B)',
  description:
    'Bandingkan dua produk skincare pilihan kurator TitipPilih berdampingan: skor, rentang harga, kelebihan, dan kekurangan.',
  alternates: {
    canonical: 'https://titippilih.id/bandingkan',
  },
}

const categoryLabels: Record<CategorySlug, string> = {
  serum: 'Serum',
  moisturizer: 'Moisturizer',
  sunscreen: 'Sunscreen',
  cleanser: 'Pembersih',
  toner: 'Toner',
  eyecare: 'Perawatan Mata',
  bodycare: 'Body Care',
}

interface Props {
  searchParams: Promise<{ a?: string; b?: string }>
}

export default async function BandingkanPage({ searchParams }: Props) {
  const { a, b } = await searchParams
  const allReviews = await getAllReviews()
  // Catalog products without a written review can still be compared via ?a= / ?b=.
  const missing = [...new Set([a, b])].filter(
    (slug): slug is string =>
      typeof slug === 'string' && !allReviews.some((review) => review.slug === slug),
  )
  const extras = (await Promise.all(missing.map(findReviewBySlug))).filter(
    (review) => review !== null,
  )
  const reviews = [...allReviews, ...extras].filter((review) =>
    isProductAffiliateUrl(review.affiliateUrl),
  )

  if (reviews.length < 2) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Scale size={22} />
        </span>
        <h1 className="text-2xl font-bold text-foreground">Bandingkan Produk</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Belum ada cukup review produk untuk dibandingkan. Lihat kategori skincare
          untuk menjelajah produk yang tersedia.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <ArrowLeft size={15} />
          Kembali ke Beranda
        </Link>
      </div>
    )
  }

  const selectedA = reviews.find((review) => review.slug === a) ?? reviews[0]
  const explicitB = reviews.find(
    (review) => review.slug === b && review.slug !== selectedA.slug,
  )
  const sameCategoryB = reviews.find(
    (review) => review.slug !== selectedA.slug && review.category === selectedA.category,
  )
  const anyOtherB = reviews.find((review) => review.slug !== selectedA.slug)
  const selectedB = explicitB ?? sameCategoryB ?? anyOtherB ?? reviews[0]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          Beranda
        </Link>
        <span>/</span>
        <span className="text-foreground">Bandingkan</span>
      </nav>

      <header className="mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-foreground">
          <Scale size={26} className="shrink-0 text-primary" />
          Bandingkan <span className="text-primary">(A vs B)</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Pilih dua produk untuk melihat skor kurator, rentang harga, kelebihan, dan
          kekurangan secara berdampingan — semua dari data review yang sama.
        </p>
      </header>

      <form
        method="get"
        action="/bandingkan"
        className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          Produk A
          <select
            name="a"
            defaultValue={selectedA.slug}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-normal text-foreground focus:border-primary/60 focus:outline-none"
          >
            {reviews.map((review) => (
              <option key={review.slug} value={review.slug}>
                {review.title} ({categoryLabels[review.category] ?? review.category})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          Produk B
          <select
            name="b"
            defaultValue={selectedB.slug}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-normal text-foreground focus:border-primary/60 focus:outline-none"
          >
            {reviews.map((review) => (
              <option key={review.slug} value={review.slug}>
                {review.title} ({categoryLabels[review.category] ?? review.category})
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="h-[42px] rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Bandingkan
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <CompareColumn review={selectedA} other={selectedB} />
        <CompareColumn review={selectedB} other={selectedA} />
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Harga dan skor mengikuti data review TitipPilih dan dapat berubah sewaktu-waktu.
      </p>
    </div>
  )
}

import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DonationNoticeBanner } from '@/components/shared/DonationNoticeBanner'
import { ArticleHeader } from '@/components/review/ArticleHeader'
import { ArticleBody } from '@/components/review/ArticleBody'
import { ProsConsCard } from '@/components/review/ProsConsCard'
import { ProductSidebar } from '@/components/review/ProductSidebar'
import { RelatedReviews } from '@/components/review/RelatedReviews'
import { ProductPairing } from '@/components/review/ProductPairing'
import { ReviewSummaryCard } from '@/components/review/ReviewSummaryCard'
import { StickyMobileCta } from '@/components/review/StickyMobileCta'
import { GuideArticle } from '@/components/review/GuideArticle'
import { getAllProducts } from '@/lib/db/products'
import { findReviewBySlug } from '@/lib/db/reviews'
import { getGuide } from '@/lib/guides'
import { PRODUCT_FACTS } from '@/lib/productFacts'
import { formatRupiah } from '@/lib/utils'
import type { CategorySlug } from '@/types'
import { getProductPairing } from '@/lib/productPairings'

export const revalidate = 3600

const BASE_URL = 'https://titippilih.id'

const categoryLabels: Record<CategorySlug, string> = {
  serum: 'Serum',
  moisturizer: 'Moisturizer',
  sunscreen: 'Sunscreen',
  cleanser: 'Pembersih',
  toner: 'Toner',
  eyecare: 'Perawatan Mata',
  bodycare: 'Body Care',
}

// Nothing at build time: each page is rendered on first visit, then cached.
export function generateStaticParams() {
  return []
}

function RelatedReviewsSkeleton() {
  return (
    <section className="animate-pulse">
      <div className="h-6 w-40 rounded bg-white/10 mb-5" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl bg-card border border-white/10 overflow-hidden">
            <div className="aspect-video bg-white/10" />
            <div className="p-4 flex flex-col gap-3">
              <div className="h-4 w-16 rounded-full bg-white/10" />
              <div className="h-4 w-3/4 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

interface Props {
  params: Promise<{ slug: string }>
}

function absoluteUrl(path: string): string {
  return new URL(path, BASE_URL).toString()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  const review = guide ? null : await findReviewBySlug(slug)
  if (!guide && !review) notFound()

  // "Review" only where the page has sourced facts to review.
  const sourced = PRODUCT_FACTS[slug] !== undefined
  const title =
    guide?.title ?? (sourced ? `Review ${review!.title}` : `${review!.title}: Harga & Kandungan`)
  const description =
    guide?.description ??
    (sourced
      ? `Review berbasis data, belum kami uji: harga mulai ${formatRupiah(review!.priceMin)}, nomor BPOM, kandungan, perbandingan harga, dan hal yang perlu dicek.`
      : `${review!.title} mulai ${formatRupiah(review!.priceMin)}. Lihat kandungan di nama produk, cara pakai, hal yang perlu dicek, dan alternatif seharga.`)
  const image = absoluteUrl(review?.image ?? '/opengraph-image')
  return {
    title,
    description,
    alternates: { canonical: `${BASE_URL}/review/${slug}` },
    openGraph: {
      title: `${title} | TitipPilih`,
      description,
      url: `${BASE_URL}/review/${slug}`,
      type: 'article',
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | TitipPilih`,
      description,
      images: [image],
    },
  }
}

function breadcrumb(category: CategorySlug, title: string, slug: string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: categoryLabels[category], item: `${BASE_URL}/kategori/${category}` },
      { '@type': 'ListItem', position: 3, name: title, item: `${BASE_URL}/review/${slug}` },
    ],
  }
}

function JsonLd({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c'),
      }}
    />
  )
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params

  const guide = getGuide(slug)
  if (guide) {
    const steps = guide.build(await getAllProducts())
    return (
      <>
        <JsonLd
          graph={[
            {
              '@type': 'ItemList',
              name: guide.title,
              itemListElement: steps
                .flatMap((step) => step.products)
                .map((product, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  name: product.title,
                  url: `${BASE_URL}/review/${product.slug}`,
                })),
            },
            breadcrumb(guide.category, guide.title, slug),
          ]}
        />
        <DonationNoticeBanner />
        <GuideArticle guide={guide} steps={steps} />
      </>
    )
  }

  const review = await findReviewBySlug(slug)
  if (!review) notFound()
  const pairing = getProductPairing(slug)

  return (
    <>
      {/* No Review/Rating markup: the product has not been tested. */}
      <JsonLd
        graph={[
          {
            '@type': 'Product',
            name: review.title,
            ...(review.image && { image: absoluteUrl(review.image) }),
            url: `${BASE_URL}/review/${slug}`,
            offers: {
              '@type': 'Offer',
              price: review.priceMin,
              priceCurrency: 'IDR',
              url: `${BASE_URL}/review/${slug}`,
            },
          },
          breadcrumb(review.category, review.title, slug),
        ]}
      />
      <DonationNoticeBanner />

      <div
        className="mx-auto max-w-7xl px-4 pt-10 pb-28 sm:px-6 lg:px-8 lg:py-10"
      >
        {/* Article header — breadcrumb, title, data date, hero image */}
        <ArticleHeader
          title={review.title}
          category={review.category}
          updatedAt={review.updatedAt}
          image={review.image}
        />

        {/* Ringkasan 30 Detik — quick decision card before the long article body */}
        <div className="mt-8">
            <ReviewSummaryCard
              slug={slug}
              title={review.title}
              category={review.category}
              priceMin={review.priceMin}
              priceMax={review.priceMax}
              cons={review.cons}
              honestCon={pairing?.honestCon}
              compareHref={pairing && `/bandingkan?a=${slug}&b=${pairing.compareWith}`}
            />
        </div>

        {/* 2-column layout: article content (left) + sticky sidebar (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 mt-10">
          {/* Left — main article */}
          <div className="flex flex-col gap-8 min-w-0">
            <ArticleBody review={review} />

            <ProsConsCard pros={review.pros} cons={review.cons} />

            {pairing && (
              <Suspense fallback={null}>
                <ProductPairing currentSlug={slug} pairs={pairing.pairs} />
              </Suspense>
            )}

            <Suspense fallback={<RelatedReviewsSkeleton />}>
              <RelatedReviews review={review} />
            </Suspense>
          </div>

          {/* Right — sticky product sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <ProductSidebar
                slug={slug}
                title={review.title}
                image={review.image ?? ''}
                  priceMin={review.priceMin}
                priceMax={review.priceMax}
                affiliateUrl={review.affiliateUrl}
                placement="product_sidebar_desktop"
              />
            </div>
          </div>
        </div>

        {/* Mobile — product sidebar at bottom (non-sticky) */}
        <div className="lg:hidden mt-8">
          <ProductSidebar
            slug={slug}
            title={review.title}
            image={review.image ?? ''}
            priceMin={review.priceMin}
            priceMax={review.priceMax}
            affiliateUrl={review.affiliateUrl}
            placement="product_sidebar_mobile"
          />
        </div>
      </div>

      {/* Mobile-only sticky bottom CTA bar */}
      <StickyMobileCta slug={slug} title={review.title} priceMin={review.priceMin} />
    </>
  )
}

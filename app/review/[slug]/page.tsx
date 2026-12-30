import { Suspense } from 'react'
import type { Metadata } from 'next'
import { DonationNoticeBanner } from '@/components/shared/DonationNoticeBanner'
import { ArticleHeader } from '@/components/review/ArticleHeader'
import { ArticleBody } from '@/components/review/ArticleBody'
import { ProsConsCard } from '@/components/review/ProsConsCard'
import { ProductSidebar } from '@/components/review/ProductSidebar'
import { RelatedReviews } from '@/components/review/RelatedReviews'
import { ProductPairing } from '@/components/review/ProductPairing'
import { ReviewSummaryCard } from '@/components/review/ReviewSummaryCard'
import { StickyMobileCta } from '@/components/review/StickyMobileCta'
import { getReviewBySlug } from '@/lib/db/reviews'
import { isProductAffiliateUrl } from '@/lib/reviewInsights'
import { getProductPairing } from '@/lib/productPairings'

export const dynamic = 'force-dynamic'

const BASE_URL = 'https://titippilih.id'

const categoryLabels: Record<string, string> = {
  serum: 'Serum',
  moisturizer: 'Moisturizer',
  sunscreen: 'Sunscreen',
  cleanser: 'Pembersih',
  toner: 'Toner',
  eyecare: 'Perawatan Mata',
  bodycare: 'Body Care',
}

const REVIEW_SLUGS = [
  'azarine-hydrasoothe-spf45',
  'skintific-barrier-cream',
  'somethinc-niacinamide-serum',
  'cetaphil-gentle-cleanser',
  'scarlett-brightening-serum',
  'skincare-routine-kulit-kering',
  'rekomendasi-sunscreen-lokal-2026',
  'scarlett-shower-scrub',
  'skintific-5x-ceramide-barrier-moisturizer-gel',
]

export async function generateStaticParams() {
  return REVIEW_SLUGS.map((slug) => ({ slug }))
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const review = await getReviewBySlug(slug)
  const description = `Review jujur dan mendalam ${review.title} oleh kurator TitipPilih. Kelebihan, kekurangan, dan rekomendasi pembelian.`
  const pageTitle = review.title.toLowerCase().startsWith('review ')
    ? review.title
    : `Review ${review.title}`
  return {
    title: pageTitle,
    description,
    keywords: [
      `review ${review.title}`,
      `${review.title} terbaik`,
      `beli ${review.title}`,
      `${review.category} terbaik Indonesia`,
      'review jujur TitipPilih',
    ],
    alternates: {
      canonical: `https://titippilih.id/review/${slug}`,
    },
    openGraph: {
      title: `${pageTitle} | TitipPilih`,
      description,
      url: `https://titippilih.id/review/${slug}`,
      type: 'article',
      images: [{ url: 'https://titippilih.id/opengraph-image.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | TitipPilih`,
      description,
      images: ['https://titippilih.id/opengraph-image.png'],
    },
  }
}

export default async function ReviewPage({ params }: Props) {
  const { slug } = await params
  const review = await getReviewBySlug(slug)

  const categoryLabel = categoryLabels[review.category] ?? review.category
  const isProductReview = isProductAffiliateUrl(review.affiliateUrl)
  const pairing = getProductPairing(slug)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${BASE_URL}/review/${slug}#article`,
        headline: `Review ${review.title}`,
        author: { '@type': 'Person', name: review.kurator },
        publisher: { '@type': 'Organization', name: 'TitipPilih', url: BASE_URL },
        datePublished: review.tanggal,
        url: `${BASE_URL}/review/${slug}`,
        mainEntityOfPage: `${BASE_URL}/review/${slug}`,
      },
      {
        '@type': 'Product',
        name: review.title,
        review: {
          '@type': 'Review',
          reviewRating: {
            '@type': 'Rating',
            ratingValue: review.rating.toString(),
            bestRating: '10',
            worstRating: '0',
          },
          author: { '@type': 'Person', name: review.kurator },
          publisher: { '@type': 'Organization', name: 'TitipPilih' },
          datePublished: review.tanggal,
        },
        offers: {
          '@type': 'Offer',
          price: review.priceMin.toString(),
          priceCurrency: 'IDR',
          availability: 'https://schema.org/InStock',
          url: review.affiliateUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: categoryLabel, item: `${BASE_URL}/kategori/${review.category}` },
          { '@type': 'ListItem', position: 3, name: `Review ${review.title}`, item: `${BASE_URL}/review/${slug}` },
        ],
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DonationNoticeBanner />

      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          isProductReview ? 'pt-10 pb-28 lg:py-10' : 'py-10'
        }`}
      >
        {/* Article header — breadcrumb, title, kurator, hero image */}
        <ArticleHeader
          title={review.title}
          category={review.category}
          kurator={review.kurator}
          tanggal={review.tanggal}
          estimasiBaca={review.estimasiBaca}
          image={review.image}
        />

        {/* Ringkasan 30 Detik — quick decision card before the long article body */}
        {isProductReview && (
          <div className="mt-8">
            <ReviewSummaryCard
              slug={slug}
              title={review.title}
              category={review.category}
              rating={review.rating}
              priceMin={review.priceMin}
              priceMax={review.priceMax}
              pros={review.pros}
              cons={review.cons}
              honestCon={pairing?.honestCon}
              compareHref={pairing && `/bandingkan?a=${slug}&b=${pairing.compareWith}`}
            />
          </div>
        )}

        {/* 2-column layout: article content (left) + sticky sidebar (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 mt-10">
          {/* Left — main article */}
          <div className="flex flex-col gap-8 min-w-0">
            <ArticleBody
              productTitle={review.title}
              category={review.category}
            />

            <ProsConsCard pros={review.pros} cons={review.cons} />

            {pairing && (
              <Suspense fallback={null}>
                <ProductPairing currentSlug={slug} pairs={pairing.pairs} />
              </Suspense>
            )}

            <Suspense fallback={<RelatedReviewsSkeleton />}>
              <RelatedReviews currentSlug={slug} category={review.category} />
            </Suspense>
          </div>

          {/* Right — sticky product sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <ProductSidebar
                slug={slug}
                title={review.title}
                image={review.image ?? ''}
                rating={review.rating}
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
            rating={review.rating}
            priceMin={review.priceMin}
            priceMax={review.priceMax}
            affiliateUrl={review.affiliateUrl}
            placement="product_sidebar_mobile"
          />
        </div>
      </div>

      {/* Mobile-only sticky bottom CTA bar */}
      {isProductReview && (
        <StickyMobileCta
          slug={slug}
          title={review.title}
          priceMin={review.priceMin}
        />
      )}
    </>
  )
}

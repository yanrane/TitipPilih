import type { Metadata } from 'next'
import { HeroSection } from '@/components/home/HeroSection'
import { QuickPickSection } from '@/components/home/QuickPickSection'
import { KategoriGrid } from '@/components/home/KategoriGrid'
import { TrendingSection } from '@/components/home/TrendingSection'
import { SocialImpactBanner } from '@/components/home/SocialImpactBanner'
import { ArtikelTerbaru } from '@/components/home/ArtikelTerbaru'
import { getTrendingProducts, getQuickPickProducts } from '@/lib/db/products'
import { getDonationStats } from '@/lib/db/donations'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Bandingkan Skincare: Serum, Sunscreen & Moisturizer',
  description:
    'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
  keywords: [
    'review skincare Indonesia',
    'rekomendasi skincare terbaik',
    'skincare lokal Indonesia',
    'serum terbaik Indonesia',
    'sunscreen terbaik Indonesia',
    'moisturizer terbaik Indonesia',
  ],
  alternates: {
    canonical: 'https://titippilih.id',
  },
  openGraph: {
    title: 'TitipPilih: Pilih Skincare dari Kandungan & Harga',
    description:
      'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
    url: 'https://titippilih.id',
    type: 'website',
    images: [{ url: 'https://titippilih.id/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TitipPilih: Pilih Skincare dari Kandungan & Harga',
    description: 'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
    images: ['https://titippilih.id/opengraph-image'],
  },
}

export default async function BerandaPage() {
  const [trendingProducts, quickPickProducts, donationStats] = await Promise.all([
    getTrendingProducts(),
    getQuickPickProducts(),
    getDonationStats(),
  ])

  return (
    <>
      <HeroSection products={trendingProducts} />
      <QuickPickSection products={quickPickProducts} />
      <KategoriGrid />
      <TrendingSection products={trendingProducts} />
      <SocialImpactBanner stats={donationStats} />
      <ArtikelTerbaru />
    </>
  )
}

import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Analytics } from '@vercel/analytics/next'
import { Footer } from '@/components/layout/Footer'
import { SocialImpactStrip } from '@/components/shared/SocialImpactStrip'
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics'
import { UmamiAnalytics } from '@/components/analytics/UmamiAnalytics'

// Self-hosted (app/fonts, latin + latin-ext) so builds never fetch Google Fonts.
// Each file is a variable font listed once per weight, as Google's CSS does, so
// weights outside the list keep snapping to the nearest one.
const plusJakartaSans = localFont({
  variable: '--font-sans',
  src: [
    { path: './fonts/PlusJakartaSans.woff2', weight: '400', style: 'normal' },
    { path: './fonts/PlusJakartaSans.woff2', weight: '500', style: 'normal' },
    { path: './fonts/PlusJakartaSans.woff2', weight: '600', style: 'normal' },
    { path: './fonts/PlusJakartaSans.woff2', weight: '700', style: 'normal' },
    { path: './fonts/PlusJakartaSans.woff2', weight: '800', style: 'normal' },
  ],
})

const playfairDisplay = localFont({
  variable: '--font-heading',
  adjustFontFallback: 'Times New Roman',
  src: [
    { path: './fonts/PlayfairDisplay.woff2', weight: '400', style: 'normal' },
    { path: './fonts/PlayfairDisplay.woff2', weight: '700', style: 'normal' },
    { path: './fonts/PlayfairDisplay-Italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/PlayfairDisplay-Italic.woff2', weight: '700', style: 'italic' },
  ],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://titippilih.id'),
  title: {
    template: '%s | TitipPilih',
    default: 'TitipPilih: Pilih Skincare dari Kandungan & Harga',
  },
  description:
    'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
  keywords: [
    'review skincare Indonesia',
    'rekomendasi skincare terbaik',
    'serum niacinamide Indonesia',
    'sunscreen terbaik Indonesia',
    'skincare lokal Indonesia',
    'TitipPilih skincare',
    'serum terbaik 2026',
    'skincare murah berkualitas',
  ],
  alternates: {
    canonical: 'https://titippilih.id',
  },
  verification: {
    google: [
      'wBmTfRUwEZ8nlvscIFXyLV9DlrDMCkTGoRcUj4jeb5I',
      '6WqVWJR3OAi1aWmqIdQqacpOTi8QrLfMrHcS0U6rBms',
    ],
    other: { 'p:domain_verify': '47c7a0b93051d9f6f56cd03ac57e6692' },
  },
  openGraph: {
    siteName: 'TitipPilih',
    locale: 'id_ID',
    type: 'website',
    title: 'TitipPilih: Pilih Skincare dari Kandungan & Harga',
    description:
      'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
    url: 'https://titippilih.id',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'TitipPilih: Pilih Skincare dari Kandungan & Harga' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@titippilih',
    title: 'TitipPilih: Pilih Skincare dari Kandungan & Harga',
    description:
      'Bandingkan serum, moisturizer, sunscreen, dan skincare lain berdasarkan kandungan dan harga. Ulasan dari data produk, dengan link afiliasi yang ditandai jelas.',
    images: ['/opengraph-image'],
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://titippilih.id/#organization',
      name: 'TitipPilih',
      url: 'https://titippilih.id',
      logo: {
        '@type': 'ImageObject',
        url: 'https://titippilih.id/icon.svg',
        width: 512,
        height: 512,
      },
      description: 'Katalog pembanding skincare Indonesia berdasarkan kandungan dan harga.',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://titippilih.id/#website',
      url: 'https://titippilih.id',
      name: 'TitipPilih',
      publisher: { '@id': 'https://titippilih.id/#organization' },
      inLanguage: 'id-ID',
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${playfairDisplay.variable}`}>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <SocialImpactStrip />
        <Footer />
        <Analytics />
        <GoogleAnalytics />
        <UmamiAnalytics />
      </body>
    </html>
  )
}

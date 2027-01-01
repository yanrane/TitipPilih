import type { Metadata } from 'next'
import { MissionHero } from '@/components/tentang/MissionHero'
import { MissionQuote } from '@/components/tentang/MissionQuote'
import { TransparencyPledge } from '@/components/tentang/TransparencyPledge'

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description:
    'Kenali lebih dekat TitipPilih — misi kami, cara kami menyusun ulasan, dan rencana donasi.',
  keywords: [
    'tentang TitipPilih',
    'misi sosial affiliate',
    'transparansi donasi',
  ],
  alternates: {
    canonical: 'https://titippilih.id/tentang',
  },
  openGraph: {
    title: 'Tentang Kami | TitipPilih',
    description:
      'Kenali lebih dekat TitipPilih — misi kami, cara kami menyusun ulasan, dan rencana donasi.',
    url: 'https://titippilih.id/tentang',
    type: 'website',
    images: [{ url: 'https://titippilih.id/opengraph-image', width: 1200, height: 630 }],
  },
}

export default function TentangPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-16">
      <MissionHero />
      <MissionQuote />
      <TransparencyPledge />
    </div>
  )
}

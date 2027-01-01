import type { Metadata } from 'next'
import { KategoriContent } from '@/components/kategori/KategoriContent'
import { getProductsByCategory } from '@/lib/db/products'
import type { CategorySlug } from '@/types'


const categoryInfo: Record<string, { label: string; description: string }> = {
  serum: {
    label: 'Serum',
    description: 'Bandingkan serum niacinamide, retinol, dan vitamin C berdasarkan kandungan dan harga.',
  },
  moisturizer: {
    label: 'Moisturizer',
    description: 'Bandingkan pelembap wajah berdasarkan kandungan, seperti ceramide dan centella, dan harganya.',
  },
  sunscreen: {
    label: 'Sunscreen',
    description: 'Bandingkan sunscreen berdasarkan SPF, PA, dan harganya untuk dipakai setiap hari.',
  },
  cleanser: {
    label: 'Pembersih',
    description: 'Bandingkan sabun cuci muka dan pembersih wajah berdasarkan kandungan dan harganya.',
  },
  toner: {
    label: 'Toner',
    description: 'Bandingkan toner melembapkan dan toner eksfoliasi berdasarkan kandungan dan harganya.',
  },
  eyecare: {
    label: 'Perawatan Mata',
    description: 'Bandingkan krim dan serum mata berdasarkan kandungan dan harganya.',
  },
  bodycare: {
    label: 'Body Care',
    description: 'Produk perawatan tubuh di katalog kami, lengkap dengan harga dan cara pakainya.',
  },
}

export const revalidate = 3600
// Unknown categories are a real 404.
export const dynamicParams = false

export async function generateStaticParams() {
  return Object.keys(categoryInfo).map((slug) => ({ slug }))
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { label, description } = categoryInfo[slug]
  return {
    title: `Kategori ${label}`,
    description,
    keywords: [
      `review ${label.toLowerCase()} terbaik`,
      `rekomendasi ${label.toLowerCase()} Indonesia`,
      'TitipPilih',
    ],
    alternates: {
      canonical: `https://titippilih.id/kategori/${slug}`,
    },
    openGraph: {
      title: `Kategori ${label} | TitipPilih`,
      description,
      url: `https://titippilih.id/kategori/${slug}`,
      type: 'website',
      images: [{ url: 'https://titippilih.id/opengraph-image', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Kategori ${label} | TitipPilih`,
      description,
      images: ['https://titippilih.id/opengraph-image'],
    },
  }
}

export default async function KategoriPage({ params }: Props) {
  const { slug } = await params
  const { label, description } = categoryInfo[slug]

  const products = await getProductsByCategory(slug as CategorySlug)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Kategori <span className="text-primary">{label}</span>
        </h1>
        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
          {description}
        </p>
      </div>

      <KategoriContent products={products} />
    </div>
  )
}

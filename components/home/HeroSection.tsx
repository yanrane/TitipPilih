import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { HeroCards } from '@/components/home/HeroCards'
import type { ProductCardProps } from '@/types'

export function HeroSection({ products }: { products: ProductCardProps[] }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-background to-orange-50/30">
      {/* Decorative blob shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-orange-100/30 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left — text content */}
          <div className="flex flex-col gap-6">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 bg-white/80 border border-rose-100 rounded-full px-4 py-1.5 w-fit shadow-sm">
              <ShieldCheck size={14} className="text-primary" />
              <span className="text-xs font-semibold text-foreground">Pilih berdasarkan kebutuhan kulit & anggaran</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
              Skincare{' '}
              <span className="text-primary italic">Sesuai Kebutuhan</span>
              {', '}
              <br className="hidden sm:block" />
              Harga{' '}
              <span className="text-primary italic">Bersahabat</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              Jelajahi produk berdasarkan kategori, kandungan, dan harga.
              Link pembelian dapat memberi TitipPilih komisi afiliasi tanpa menambah harga kamu.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/kategori/serum"
                className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
              >
                Jelajahi Skincare
              </Link>
              <Link
                href="/disclosure"
                className="px-6 py-3 border border-secondary text-secondary font-semibold rounded-lg hover:bg-secondary/10 transition-colors"
              >
                Cara Kerja Afiliasi
              </Link>
            </div>
          </div>

          <HeroCards products={products} />
        </div>
      </div>
    </section>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { TiltStage } from '@/components/home/TiltStage'
import { cn, formatRupiah } from '@/lib/utils'
import type { ProductCardProps } from '@/types'

/** Highlighted products as a shallow 3D fan: the middle card sits closest to the viewer. */
export function HeroCards({ products }: { products: ProductCardProps[] }) {
  const middle = (products.length - 1) / 2

  return (
    <TiltStage>
      {products.map((product, index) => (
        <Link
          key={product.slug}
          href={`/review/${product.slug}`}
          className={cn(
            'group block w-[35%] max-w-56 shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-xl shadow-primary/10 transition-[translate,border-color] duration-300 hover:border-primary/50 motion-safe:animate-hero-fan',
            index < middle && '-mr-1 sm:-mr-3 rotate-y-[22deg] [--fan:60%] hover:translate-z-10',
            index === middle && 'translate-z-16 hover:translate-z-24',
            index > middle && '-ml-1 sm:-ml-3 rotate-y-[-22deg] [--fan:-60%] hover:translate-z-10',
          )}
        >
          <div className="relative aspect-square">
            <Image
              src={product.image}
              alt=""
              fill
              sizes="(max-width: 768px) 40vw, 224px"
              loading="eager"
              className="object-cover"
            />
          </div>
          {/* Extra padding keeps side-card text clear of the middle card. */}
          <div
            className={cn(
              'flex flex-col gap-1 p-2.5 sm:p-4',
              index < middle && 'pr-5 sm:pr-8',
              index > middle && 'pl-5 sm:pl-8',
            )}
          >
            <p className="line-clamp-2 text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-sm">
              {product.title}
            </p>
            <p className="text-xs font-bold text-primary sm:text-sm">
              {formatRupiah(product.priceMin)}
            </p>
          </div>
        </Link>
      ))}
    </TiltStage>
  )
}

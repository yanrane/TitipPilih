import Link from 'next/link'
import Image from 'next/image'
import { ChevronRight } from 'lucide-react'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import type { CategorySlug } from '@/types'

const categoryLabels: Record<CategorySlug, string> = {
  serum: 'Serum',
  moisturizer: 'Moisturizer',
  sunscreen: 'Sunscreen',
  cleanser: 'Pembersih',
  toner: 'Toner',
  eyecare: 'Perawatan Mata',
  bodycare: 'Body Care',
}

interface ArticleHeaderProps {
  title: string
  category: CategorySlug
  updatedAt?: Date
  image?: string
}

export function ArticleHeader({
  title,
  category,
  updatedAt,
  image,
}: ArticleHeaderProps) {
  const categoryLabel = categoryLabels[category]

  const words = title.split(' ')
  const lastWord = words.pop()
  const restOfTitle = words.join(' ')

  return (
    <header className="flex flex-col gap-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
        <Link href="/" className="hover:text-foreground transition-colors">Beranda</Link>
        <ChevronRight size={12} />
        <Link href={`/kategori/${category}`} className="hover:text-foreground transition-colors">
          {categoryLabel}
        </Link>
        <ChevronRight size={12} />
        <span className="text-foreground line-clamp-1">{title}</span>
      </nav>

      {/* Title */}
      <div className="flex flex-col gap-3">
        <CategoryBadge category={category} />
        <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
          {restOfTitle}{' '}
          <span className="text-primary italic">{lastWord}</span>
        </h1>
      </div>

      <p className="text-xs text-muted-foreground">
        Disusun oleh tim TitipPilih
        {updatedAt &&
          ` · Data katalog per ${updatedAt.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
          })}`}
      </p>

      {image && (
        <div className="relative w-full aspect-square sm:aspect-video rounded-2xl overflow-hidden border border-border bg-white">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 1216px"
            className="object-contain"
            priority
          />
        </div>
      )}
    </header>
  )
}

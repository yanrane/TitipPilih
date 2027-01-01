import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { GUIDES } from '@/lib/guides'

export function ArtikelTerbaru() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="mb-6 text-2xl font-bold text-foreground">
        Panduan <span className="text-primary">Memilih</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/review/${guide.slug}`}
            className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
          >
            <CategoryBadge category={guide.category} className="w-fit" />
            <h3 className="text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
              {guide.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{guide.description}</p>
            <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-primary">
              Baca panduan
              <ArrowRight size={14} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

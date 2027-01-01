import { ArticleHeader } from '@/components/review/ArticleHeader'
import { ProductCard } from '@/components/kategori/ProductCard'
import type { GuideStep, getGuide } from '@/lib/guides'

interface GuideArticleProps {
  guide: NonNullable<ReturnType<typeof getGuide>>
  steps: GuideStep[]
}

export function GuideArticle({ guide, steps }: GuideArticleProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ArticleHeader title={guide.title} category={guide.category} />

      <div className="mt-8 flex flex-col gap-4 text-[15px] leading-relaxed text-muted-foreground">
        <p>{guide.intro}</p>
        <p className="rounded-xl border border-secondary/30 bg-secondary/5 px-5 py-4 text-sm">
          <strong className="text-foreground">Cara kami memilih.</strong> {guide.method}
        </p>
      </div>

      {steps.map((step) => (
        <section key={step.heading} className="mt-10">
          <h2 className="text-xl font-bold text-foreground">{step.heading}</h2>
          <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
          {step.products.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {step.products.map((product) => (
                <ProductCard key={product.slug} {...product} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

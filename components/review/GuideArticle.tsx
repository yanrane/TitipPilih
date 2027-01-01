import Link from 'next/link'
import { ArticleHeader } from '@/components/review/ArticleHeader'
import { ProductCard } from '@/components/kategori/ProductCard'
import type { GuideStep, getGuide } from '@/lib/guides'
import { formatRupiah } from '@/lib/utils'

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
          {step.table && (
            <div className="mt-5 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm text-muted-foreground">
                <thead className="border-b border-border text-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-3 sm:px-4">Produk</th>
                    <th scope="col" className="px-3 py-3 sm:px-4">{step.table.label}</th>
                    <th scope="col" className="hidden sm:table-cell px-3 py-3 sm:px-4">Isi</th>
                    <th scope="col" className="hidden sm:table-cell px-3 py-3 sm:px-4">Harga mulai</th>
                    <th scope="col" className="px-3 py-3 sm:px-4">Harga satuan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {step.table.rows.map((row) => (
                    <tr key={row.slug}>
                      <td className="px-3 py-3 sm:px-4">
                        <Link href={`/review/${row.slug}`} className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                          {row.title}
                        </Link>
                        <span className="mt-1 block sm:hidden">Mulai {formatRupiah(row.priceMin)}</span>
                      </td>
                      <td className="px-3 py-3 sm:px-4">{row.note}</td>
                      <td className="hidden sm:table-cell px-3 py-3 sm:px-4">{row.size ?? 'Cek di toko'}</td>
                      <td className="hidden sm:table-cell px-3 py-3 sm:px-4">{formatRupiah(row.priceMin)}</td>
                      <td className="px-3 py-3 sm:px-4">{row.pricePerUnit ?? 'Cek isi dulu'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {step.products.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {step.products.map((product) => (
                <ProductCard key={product.slug} {...product} />
              ))}
            </div>
          )}
        </section>
      ))}

      {guide.sources && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-foreground">Sumber</h2>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
            {guide.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-4 hover:text-primary">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

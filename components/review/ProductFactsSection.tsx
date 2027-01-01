import { FACTS_CHECKED_AT, type ProductFacts, type Source } from '@/lib/productFacts'

export function SourceLink({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
    >
      {source.label}
    </a>
  )
}

export function ProductFactsSection({ facts }: { facts: ProductFacts }) {
  const { ingredients } = facts

  return (
    <>
      <h2 className="text-xl font-bold text-foreground">Data BPOM</h2>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-foreground">Nama terdaftar</dt>
        <dd>{facts.officialName}</dd>
        <dt className="font-semibold text-foreground">Nomor BPOM</dt>
        <dd className="flex flex-wrap gap-x-4 gap-y-1">
          {facts.bpom.map((record) => (
            <SourceLink key={record.url} source={record} />
          ))}
        </dd>
        <dt className="font-semibold text-foreground">Pendaftar</dt>
        <dd>{facts.holder}</dd>
        <dt className="font-semibold text-foreground">Kemasan terdaftar</dt>
        <dd>{facts.packs}</dd>
      </dl>
      <p className="text-sm">
        Dicek {FACTS_CHECKED_AT}. Cocokkan nomor di kemasan yang kamu terima dengan database BPOM.
      </p>

      {ingredients && (
        <>
          <h2 className="text-xl font-bold text-foreground">Daftar bahan</h2>
          <details className="rounded-xl border border-border px-5 py-4">
            <summary className="cursor-pointer font-semibold text-foreground">
              Lihat {ingredients.list.split(', ').length} bahan
            </summary>
            <p className="mt-3 text-sm break-words">{ingredients.list}</p>
          </details>
          <p className="text-sm">
            Sumber: <SourceLink source={ingredients.source} />, dicek {FACTS_CHECKED_AT}. Formula
            bisa berubah, jadi daftar di kemasan yang berlaku.
          </p>
        </>
      )}
    </>
  )
}

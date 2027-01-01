import type { ReviewData } from '@/lib/db/reviews'
import { ProductFactsSection, SourceLink } from '@/components/review/ProductFactsSection'
import { PRODUCT_FACTS } from '@/lib/productFacts'
import { getCategoryNoun } from '@/lib/productNotes'
import { formatRupiah } from '@/lib/utils'

export function ArticleBody({ review }: { review: ReviewData }) {
  const noun = getCategoryNoun(review.category)
  const facts = PRODUCT_FACTS[review.slug]

  return (
    <article className="flex flex-col gap-6 text-[15px] leading-relaxed text-muted-foreground">
      <p className="rounded-xl border border-secondary/30 bg-secondary/5 px-5 py-4 text-sm">
        <strong className="text-foreground">Kami belum menguji produk ini.</strong> Ulasan ini
        disusun dari nama produk, kategori, dan harga di katalog kami,{' '}
        {facts
          ? 'serta data dari BPOM dan sumber lain yang kami cantumkan.'
          : 'ditambah informasi umum tentang kandungannya.'}
      </p>

      <h2 className="text-xl font-bold text-foreground">Harga &amp; ukuran</h2>
      <p>
        <strong className="text-foreground">{review.title}</strong> adalah {noun} dengan harga
        mulai {formatRupiah(review.priceMin)}
        {review.priceMax ? ` sampai ${formatRupiah(review.priceMax)}` : ''}.
        {review.peerCount > 1 &&
          ` Dari ${review.peerCount} ${noun} di katalog kami, harganya urutan ke-${review.priceRank} termurah.`}
        {review.size &&
          ` Isinya ${review.size}, jadi sekitar ${review.pricePerUnit} pada harga terendah.`}{' '}
        Harga di Shopee bisa berubah sewaktu-waktu.
      </p>

      <h2 className="text-xl font-bold text-foreground">Kandungan di nama produk</h2>
      {review.ingredients.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {review.ingredients.map((item) => (
            <li key={item.name}>
              <strong className="text-foreground">{item.name}:</strong> {item.what}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {review.nameNote
            ? `${review.nameNote}.`
            : 'Nama produk ini tidak menyebut bahan aktif. Baca daftar bahan lengkap di halaman penjual atau di kemasannya.'}
        </p>
      )}

      {facts && <ProductFactsSection facts={facts} />}

      <h2 className="text-xl font-bold text-foreground">Cara pakai {noun}</h2>
      <p>
        {review.usage}
        {review.usageSource && (
          <>
            {' '}
            (Sumber: <SourceLink source={review.usageSource} />)
          </>
        )}
      </p>

      <h2 className="text-xl font-bold text-foreground">Cek ini sebelum membeli</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {review.checks.map((check) => (
          <li key={check}>{check}</li>
        ))}
        <li>Nama toko dan ulasan pembeli di Shopee, supaya kamu mendapat produk asli</li>
      </ul>
    </article>
  )
}

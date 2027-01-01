import Link from 'next/link'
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

      {review.peers.length > 0 && (
        <>
          <h2 className="text-xl font-bold text-foreground">Dibandingkan {noun} lain</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-foreground">
                <tr>
                  <th scope="col" className="px-3 py-3 sm:px-4">Produk</th>
                  <th scope="col" className="hidden sm:table-cell px-3 py-3 sm:px-4">Isi</th>
                  <th scope="col" className="px-3 py-3 sm:px-4">Harga mulai</th>
                  <th scope="col" className="px-3 py-3 sm:px-4">Harga satuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr className="bg-secondary/5 font-semibold text-foreground">
                  <td className="px-3 py-3 sm:px-4">{review.title}</td>
                  <td className="hidden sm:table-cell px-3 py-3 sm:px-4">{review.size ?? 'Cek kemasan'}</td>
                  <td className="px-3 py-3 sm:px-4">{formatRupiah(review.priceMin)}</td>
                  <td className="px-3 py-3 sm:px-4">{review.pricePerUnit ?? '-'}</td>
                </tr>
                {review.peers.map((peer) => (
                  <tr key={peer.slug}>
                    <td className="px-3 py-3 sm:px-4">
                      <Link href={`/review/${peer.slug}`} className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                        {peer.title}
                      </Link>
                    </td>
                    <td className="hidden sm:table-cell px-3 py-3 sm:px-4">{peer.size}</td>
                    <td className="px-3 py-3 sm:px-4">{formatRupiah(peer.priceMin)}</td>
                    <td className="px-3 py-3 sm:px-4">{peer.pricePerUnit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm">
            Urutan ini soal harga dan isi, bukan kualitas. Kami belum menguji produk-produknya.
          </p>
        </>
      )}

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
            : facts?.ingredients
              ? 'Nama produk ini tidak menyebut bahan aktif. Lihat daftar bahannya di bawah.'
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

      {facts?.questions && (
        <>
          <h2 className="text-xl font-bold text-foreground">Pertanyaan yang sering dicari</h2>
          {facts.questions.map(({ q, a }) => (
            <div key={q} className="flex flex-col gap-1">
              <h3 className="font-semibold text-foreground">{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </>
      )}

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

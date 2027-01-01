import { CheckCircle } from 'lucide-react'

const points = [
  'Ulasan disusun dari nama produk, kategori, harga, dan informasi umum tentang kandungannya. Kami belum menguji produknya secara langsung.',
  'Kami tidak menampilkan skor, karena skor tanpa pengujian hanya akan menyesatkan.',
  'Link pembelian adalah link afiliasi. Kami dapat menerima komisi tanpa menambah harga kamu.',
  'Laporan donasi baru dipublikasikan setelah komisi benar-benar diterima dan disalurkan.',
]

export function TransparencyPledge() {
  return (
    <section className="rounded-2xl bg-secondary/5 border border-secondary/20 px-8 py-10 md:px-14 md:py-14">
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
          Cara kami <span className="text-secondary italic">menyusun ulasan</span>
        </h2>

        <ul className="flex flex-col gap-3 text-left w-full">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <CheckCircle size={16} className="text-secondary shrink-0 mt-0.5" />
              <span className="text-sm text-muted-foreground leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

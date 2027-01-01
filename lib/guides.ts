import type { CategorySlug, ProductCardProps } from '@/types'

// Editorial guides live at /review/[slug] next to product pages (their URLs are indexed).
// Products are picked from the catalog by the rule each guide states to the reader.

export interface GuideStep {
  heading: string
  text: string
  products: ProductCardProps[]
}

interface Guide {
  slug: string
  title: string
  description: string
  category: CategorySlug
  intro: string
  method: string
  build: (catalog: ProductCardProps[]) => GuideStep[]
}

const LOCAL_BRANDS =
  /^(azarine|npure|the originote|dear me beauty|erha|wardah|emina|somethinc|avoskin|whitelab|facetology|true to skin|hanasui)\b/i

const byPrice = (a: ProductCardProps, b: ProductCardProps) => a.priceMin - b.priceMin

/** Cheapest SPF50+ sunscreen of each local brand. */
export function pickLocalSunscreens(catalog: ProductCardProps[], limit = 7): ProductCardProps[] {
  const seen = new Set<string>()
  return catalog
    .filter((p) => p.category === 'sunscreen' && /SPF\s?50/i.test(p.title))
    .sort(byPrice)
    .filter((p) => {
      const brand = p.title.match(LOCAL_BRANDS)?.[1].toLowerCase()
      if (!brand || seen.has(brand)) return false
      seen.add(brand)
      return true
    })
    .slice(0, limit)
}

function cheapest(catalog: ProductCardProps[], category: CategorySlug, pattern: RegExp) {
  return catalog
    .filter((p) => p.category === category && pattern.test(p.title))
    .sort(byPrice)
    .slice(0, 2)
}

export const GUIDES: Guide[] = [
  {
    slug: 'rekomendasi-sunscreen-lokal-2026',
    title: 'Sunscreen Lokal SPF50, Diurutkan dari yang Termurah',
    description:
      'Daftar sunscreen merek lokal dengan SPF50 dari katalog TitipPilih, diurutkan dari harga termurah, plus cara memilihnya.',
    category: 'sunscreen',
    intro:
      'Sunscreen yang baik adalah yang sanggup kamu pakai setiap hari dalam jumlah cukup. Karena itu harga ikut menentukan. Daftar ini membantu kamu mulai dari yang paling terjangkau.',
    method:
      'Kami mengambil sunscreen merek lokal yang mencantumkan SPF50 di nama produknya, satu produk per merek, lalu mengurutkannya dari harga mulai terendah. Ini bukan peringkat kualitas, dan kami belum menguji produknya.',
    build: (catalog) => [
      {
        heading: 'Daftar sunscreen lokal SPF50',
        text: 'Cek juga tingkat PA di nama produk. PA++++ adalah tingkat perlindungan UVA tertinggi pada skala PA.',
        products: pickLocalSunscreens(catalog),
      },
      {
        heading: 'Cara memilih untuk kulitmu',
        text: 'Kulit berminyak biasanya lebih nyaman dengan tekstur gel atau watery. Kulit kering bisa memilih krim atau essence. Bila kulitmu sensitif, cari yang tanpa pewangi dan coba dulu di area kecil selama beberapa hari.',
        products: [],
      },
    ],
  },
  {
    slug: 'skincare-routine-kulit-kering',
    title: 'Urutan Skincare untuk Kulit Kering',
    description:
      'Urutan skincare kulit kering dari pembersih sampai sunscreen, dengan pilihan produk termurah di katalog TitipPilih untuk tiap langkah.',
    category: 'moisturizer',
    intro:
      'Kulit kering kekurangan minyak dan mudah kehilangan air. Rutinitasnya tidak perlu panjang: bersihkan dengan lembut, tambah air, kunci dengan pelembap, lalu lindungi dengan sunscreen.',
    method:
      'Untuk tiap langkah, kami menampilkan paling banyak dua produk termurah di katalog yang nama produknya sesuai kebutuhan langkah itu. Ini bukan hasil uji pakai. Selalu cek daftar bahannya.',
    build: (catalog) => [
      {
        heading: '1. Pembersih lembut',
        text: 'Pilih pembersih yang tidak membuat kulit terasa tertarik. Di pagi hari, membilas dengan air saja juga boleh bila kulitmu sangat kering.',
        // Acne cleansers tend to be drying, even when the name says gentle.
        products: cheapest(catalog, 'cleanser', /^(?!.*acne).*(gentle|hydrat|moisturi)/i),
      },
      {
        heading: '2. Toner yang melembapkan',
        text: 'Cari humektan seperti hyaluronic acid. Hindari toner dengan asam eksfoliasi setiap hari karena bisa memperparah kering.',
        products: cheapest(catalog, 'toner', /hyaluron|ceraluronic|moisturi/i),
      },
      {
        heading: '3. Pelembap untuk skin barrier',
        text: 'Pakai saat kulit masih sedikit lembap. Ceramide membantu kulit menahan air.',
        // A set that includes an acid peeling is no pick for dry skin.
        products: cheapest(catalog, 'moisturizer', /^(?!.*peeling).*(ceramide|barrier)/i),
      },
      {
        heading: '4. Sunscreen di pagi hari',
        text: 'Langkah terakhir di pagi hari. Ulangi tiap dua jam saat di luar ruangan.',
        products: cheapest(catalog, 'sunscreen', /ceram|moisture|essence/i),
      },
    ],
  },
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug)
}

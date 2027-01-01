import type { Source } from '@/lib/productFacts'
import { BUNDLE, packOf } from '@/lib/productNotes'
import { formatRupiah } from '@/lib/utils'
import type { CategorySlug, ProductCardProps } from '@/types'

// Editorial guides live at /review/[slug] next to product pages (their URLs are indexed).
// Products are picked from the catalog by the rule each guide states to the reader.

export interface ComparisonRow {
  slug: string
  title: string
  priceMin: number
  size?: string
  pricePerUnit?: string
  note: string
}

export interface GuideStep {
  heading: string
  text: string
  products: ProductCardProps[]
  /** Price table; `label` heads the column that holds each row's note. */
  table?: { label: string; rows: ComparisonRow[] }
}

export interface Guide {
  slug: string
  title: string
  description: string
  category: CategorySlug
  intro: string
  method: string
  sources?: Source[]
  build: (catalog: ProductCardProps[]) => GuideStep[]
}

const LOCAL_BRANDS =
  /^(azarine|npure|the originote|dear me beauty|erha|wardah|emina|somethinc|avoskin|whitelab|facetology|true to skin|hanasui|scarlett|joylab)\b/i

const byPrice = (a: ProductCardProps, b: ProductCardProps) => a.priceMin - b.priceMin

/** Cheapest matching product of each local brand. */
function cheapestPerLocalBrand(products: ProductCardProps[], limit: number): ProductCardProps[] {
  const seen = new Set<string>()
  return [...products]
    .sort(byPrice)
    .filter((p) => {
      const brand = p.title.match(LOCAL_BRANDS)?.[1].toLowerCase()
      if (!brand || seen.has(brand)) return false
      seen.add(brand)
      return true
    })
    .slice(0, limit)
}

export const pickLocalSunscreens = (catalog: ProductCardProps[], limit = 7) =>
  cheapestPerLocalBrand(catalog.filter((p) => p.category === 'sunscreen' && /SPF\s?50/i.test(p.title)), limit)

/** Single face washes only: no bundles, no listings that mix two products. */
export const pickLocalCleansers = (catalog: ProductCardProps[], limit = 7) =>
  cheapestPerLocalBrand(
    catalog.filter((p) => p.category === 'cleanser' && !BUNDLE.test(p.title) && !/\batau\b/i.test(p.title)),
    limit,
  )

const niacinamidePercent = (title: string) =>
  title.match(/(\d+)%\s+niacinamide|niacinamide\s+(\d+)%/i)?.slice(1).find(Boolean)

/** Serums that print their niacinamide percentage in the product name. */
export const pickNiacinamideSerums = (catalog: ProductCardProps[]) =>
  catalog.filter((p) => p.category === 'serum' && !BUNDLE.test(p.title) && niacinamidePercent(p.title))

const toRow = (p: ProductCardProps, note: string): ComparisonRow => ({
  slug: p.slug,
  title: p.title,
  priceMin: p.priceMin,
  ...packOf(p),
  note,
})

/** Cheapest per ml or gram first; products without one clear size go last. */
export function compareRows(
  products: ProductCardProps[],
  note: (product: ProductCardProps) => string,
): ComparisonRow[] {
  const unitPrice = (p: ProductCardProps) => {
    const size = packOf(p)?.size
    return size ? p.priceMin / parseInt(size) : Infinity
  }
  return [...products]
    .sort((a, b) => unitPrice(a) - unitPrice(b) || byPrice(a, b))
    .map((p) => toRow(p, note(p)))
}

// What each pack in our product photo says. Ingredient lists online are often for an older formula.
const CLEANSER_LABEL: Partial<Record<string, string>> = {
  'emina-bright-stuff-face-wash': 'Oxybiome, niacinamide',
  'wardah-crystal-secret-facial-wash': 'NMF Amino, AHA, PHA',
  'azarine-hydrasoothe-gentle-facial-wash': 'Salicylic acid, Turkish rhubarb',
  'whitelab-ph-balanced-facial-cleanser': 'Amino cleanser, oat, niacinamide, pH 5,5',
  'scarlett-brightening-facial-wash': 'Glutathione, aloe vera, vitamin E',
  'somethinc-low-ph-gentle-jelly-cleanser': 'Low pH',
  'avoskin-natural-sublime-facial-cleanser': 'Gentle, low pH',
}

// Picked by hand from the pack photo, or the sourced ingredient list where noted in the guide.
const MOISTURIZER_LABEL: Partial<Record<string, string>> = {
  'glad2glow-pomegranate-niacinamide-brightening-moisturizer-30g': 'Niacinamide',
  'wardah-skin-barrier-moisturizing-cream': 'Ceramide (di daftar bahan)',
  'erha-acneact-acne-moisturizer': 'Ceramide, BHA',
  'skintific-5x-ceramide-barrier-moisturizer-gel': 'Ceramide',
  'joylab-skin-oasis-gel-moisturizer': 'Ceramide, hanya varian Skin\'O\'Tic',
  'somethinc-calm-down-skinpair-r-cover-cream': 'Ceramide (di daftar bahan)',
}
const EXFOLIATING_TONER_LABEL: Partial<Record<string, string>> = {
  'azarine-mild-purifying-toner': 'Lactic acid, salicylic acid (varian Daily Beginner)',
  'cosrx-aha-bha-clarifying-treatment-toner': 'AHA, BHA',
  'some-by-mi-aha-bha-pha-30-days-miracle-toner': 'AHA, BHA, PHA',
  'avoskin-miraculous-refining-toner-aha-bha-pha': 'AHA, BHA, PHA',
  'whitelab-brightening-face-toner': 'AHA, niacinamide',
  'skintific-mugwort-toner': 'Glycolic acid, PHA (varian Glycolic Acid)',
}

/** Table rows and product cards, in the same order, for a hand-picked list. */
function pickLabelled(catalog: ProductCardProps[], labels: Partial<Record<string, string>>) {
  const products = catalog.filter((p) => labels[p.slug])
  const rows = compareRows(products, (p) => labels[p.slug] ?? '')
  return { rows, products: rows.flatMap(({ slug }) => products.find((p) => p.slug === slug) ?? []) }
}

const OILY_SUNSCREEN_LABEL: Partial<Record<string, string>> = {
  'azarine-hydrasoothe-spf45': 'Gel',
  'skin-aqua-uv-moisture-gel-spf30-pa': 'Gel, untuk kulit normal sampai berminyak',
  'hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa-30ml': 'Serum',
  'wardah-uv-shield-aqua-fresh-essence-spf50-pa': 'Serum',
  'skintific-5x-ceramide-serum-sunscreen-spf50-pa': 'Serum',
  'npure-cica-beat-the-sun-moisturizer': 'Matte (pilih varian Matte)',
  'biore-uv-aqua-rich-watery-essence-spf50-pa': 'Watery essence',
  'skintific-mineral-spf50': 'Untuk kulit berjerawat',
}

/** One three-step routine with its total. Left out when a product has gone, so no total is ever short. */
export function routine(
  catalog: ProductCardProps[],
  heading: string,
  text: string,
  slugs: { Pembersih: string; Pelembap: string; Sunscreen: string },
): GuideStep[] {
  const rows = Object.entries(slugs).flatMap(([label, slug]) => {
    const product = catalog.find((p) => p.slug === slug)
    return product ? [toRow(product, label)] : []
  })
  if (rows.length < 3) return []
  const total = formatRupiah(rows.reduce((sum, row) => sum + row.priceMin, 0))
  return [{ heading, text: `Total harga mulai: ${total}.\n\n${text}`, products: [], table: { label: 'Langkah', rows } }]
}

const bpomSearch = (name: string): Source => ({
  label: `BPOM: ${name}`,
  url: `https://cekbpom.pom.go.id/all-produk?query=${encodeURIComponent(name)}`,
})
const inci = (name: string, slug: string): Source => ({
  label: `INCIDecoder (diunggah pengguna): ${name}`,
  url: `https://incidecoder.com/products/${slug}`,
})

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
  {
    slug: 'hanasui-pdrn-sunscreen-layak-dibeli',
    title: 'Hanasui PDRN Sunscreen SPF 50+: Layak Dibeli atau Cuma Tren PDRN?',
    description:
      'Isi, cara pakai, dan kekurangan Hanasui PDRN Bright-C Sunscreen Serum SPF 50+ PA++++ 30 ml, termasuk seberapa kuat bukti PDRN oles.',
    category: 'sunscreen',
    intro:
      'Label PDRN akhir-akhir ini muncul di banyak produk perawatan kulit, dari serum sampai sunscreen. Hanasui ikut lewat PDRN Bright-C Sunscreen Serum SPF 50+ PA++++. Ini sunscreen yang masuk akal dipakai tiap hari, atau kita cuma membayar kata "PDRN" di kemasan? Jawaban pendeknya, nilai produk ini ada di sunscreen-nya, bukan di PDRN-nya.',
    method:
      'Artikel ini membahas satu produk, bukan peringkat, dan kami belum menguji produknya. Isinya disusun dari halaman produk di Watsons dan Shopee, data BPOM, American Academy of Dermatology, dan Dermatology Times, dicek 1 Januari 2027.',
    build: (catalog) => [
      {
        heading: 'SPF 50+ PA++++',
        text: 'SPF berkaitan dengan perlindungan terhadap UVB, dan PA berkaitan dengan perlindungan terhadap UVA. Empat tanda plus adalah tingkat tertinggi pada skala PA. Angka ini spesifikasi yang tercantum di produk, bukan hasil pengukuran kami.',
        products: catalog.filter((p) => p.slug === 'hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa-30ml'),
      },
      {
        heading: 'Tekstur menurut penjual',
        text: 'Produk ini dipasarkan sebagai sunscreen serum dengan tekstur ringan. Itu klaim penjual, bukan hasil uji kami. Soal rasa di kulit, white cast, dan lengket atau tidaknya, kami tidak mengklaim apa-apa.',
        products: [],
      },
      {
        heading: 'Niacinamide dan vitamin C: anggap bonus',
        text: 'Varian Bright-C membawa Nano Vitamin C dan niacinamide 2%, dua bahan yang umum dipakai untuk membantu kulit terlihat lebih cerah dan merata. Di dalam sunscreen, keduanya lebih tepat dipandang sebagai bonus, bukan pengganti serum khusus.\n\nHasil mencerahkan tidak instan. Janji wajah cerah dalam hitungan hari patut dicurigai, dari merek mana pun.',
        products: [],
      },
      {
        heading: 'Untuk kulit apa?',
        text: 'Watsons menulis produk ini untuk kulit kusam, warna kulit tidak merata, bekas jerawat, dan noda hitam. Penjual di Shopee menulis semua jenis kulit, termasuk kulit berminyak. Kami belum menguji kecocokannya pada jenis kulit tertentu.\n\nSeri yang sama punya dua varian lain: Acne Care dengan salicylic acid untuk kulit berjerawat, dan Active Pro yang diklaim tahan air dan keringat untuk olahraga dan kegiatan luar ruangan. Periksa nama varian sebelum checkout.',
        products: [],
      },
      {
        heading: 'Cara pakai',
        text: 'Menurut American Academy of Dermatology, takaran sunscreen untuk wajah minimal 1 sendok teh, kira-kira sepanjang telunjuk dan jari tengah. Oleskan sekitar 15 menit sebelum keluar ruangan, setelah pelembap dan sebelum makeup. Ulangi tiap dua jam saat di luar ruangan, dan segera setelah berenang atau berkeringat.',
        products: [],
      },
      {
        heading: 'Kekurangannya',
        text: 'Pertama, soal PDRN. Menurut Dermatology Times, bukti PDRN oles masih sangat awal: baru ada satu studi klinis kecil pada akhir 2025, memakai PDRN nabati khusus yang tidak mewakili kebanyakan produk. Klaim "awet muda" di halaman penjual adalah klaim produsen.\n\nKedua, isi 30 ml itu kecil. Dengan takaran 1 sendok teh (5 ml) untuk wajah, satu tube hanya cukup untuk sekitar 6 kali pakai, jadi kamu lebih sering membeli ulang.\n\nKetiga, kulit sensitif tetap perlu uji tempel. Oleskan sedikit di belakang telinga, tunggu sehari, dan perhatikan gatal, perih, atau kemerahan sebelum memakainya ke seluruh wajah.\n\nTerakhir, beli di toko yang jelas dan cocokkan nomor BPOM di kemasan. Nomor varian Bright-C adalah NA18261701118, terbit 25 April 2026 atas nama PT Eka Jaya Internasional.',
        products: [],
      },
      {
        heading: 'Kesimpulan',
        text: 'Pertimbangkan kalau kamu mencari sunscreen SPF 50+ PA++++ berbentuk serum. Lewati kalau alasan utamamu PDRN dan harapan kulit awet muda, karena bukti PDRN oles belum cukup. Lihat varian Acne Care atau Active Pro bila kebutuhanmu kulit berjerawat atau kegiatan luar ruangan yang berkeringat.',
        products: [],
      },
    ],
  },
  {
    slug: 'perbandingan-serum-niacinamide',
    title: 'Perbandingan Serum Niacinamide: Kadar dan Harga per ml',
    description:
      'Serum niacinamide 5%, 10%, dan 12% dari Hanasui, The Originote, Whitelab, Avoskin, Somethinc, dan Skintific dibandingkan dari kadar, isi, dan harga per ml.',
    category: 'serum',
    intro:
      'Angka besar di botol mudah menarik perhatian: 5%, 10%, 12%. Padahal kadar tertinggi belum tentu pilihan terbaik, dan botol termurah belum tentu paling hemat. Di sini kamu bisa membandingkan kadar, isi, dan harga per ml dalam satu tabel.',
    method:
      'Kami mengambil semua serum satuan di katalog yang mencantumkan persentase niacinamide di nama produknya, lalu mengurutkannya dari harga per ml terendah. Ini bukan peringkat kualitas, dan kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'Uji niacinamide 5%, 50 perempuan, 12 minggu (Bissett dkk., 2004)', url: 'https://pubmed.ncbi.nlm.nih.gov/18492135/' },
      { label: 'Uji niacinamide 5% pada hiperpigmentasi (Hakozaki dkk., 2002)', url: 'https://pubmed.ncbi.nlm.nih.gov/12100180/' },
      bpomSearch('Your Skin Bae Niacinamide 12%'),
      bpomSearch('N10-Dose'),
      bpomSearch('10% Niacinamide Brightening Serum'),
      inci('Hanasui', 'hanasui-power-bright-expert-serum'),
      inci('Whitelab', 'whitelab-n10-dose-brightening-serum-upgraded-formula'),
      inci('Avoskin', 'avoskin-your-skin-bae-niacinamide-12-centella-asiatica'),
      inci('Somethinc', 'somethinc-5-niacinamide-moisture-sabi-beet-serum'),
      inci('Skintific', 'skintific-10-niacinamide-brightening-serum'),
    ],
    build: (catalog) => [
      {
        heading: 'Tabel perbandingan',
        text: 'Harga per ml dihitung dari harga mulai di katalog dibagi isi di nama produk. Bila isinya tidak tertulis di nama produk, kami tidak menebaknya. Cek varian yang kamu pilih di toko, karena harga mulai bisa berlaku untuk ukuran terkecil.',
        products: [],
        table: {
          label: 'Niacinamide',
          rows: compareRows(pickNiacinamideSerums(catalog), (p) => `${niacinamidePercent(p.title)}%`),
        },
      },
      {
        heading: 'Apakah 10% lebih baik daripada 5%?',
        text: 'Belum tentu. Dalam uji 12 minggu pada 50 perempuan usia 40 sampai 60 tahun, pelembap dengan niacinamide 5% membuat noda gelap dan garis halus tampak berkurang dibanding pelembap yang sama tanpa niacinamide, dan kulit peserta menerimanya dengan baik. Uji lain pada 18 orang dengan hiperpigmentasi juga memakai kadar 5%.\n\nDua catatan: penelitinya bekerja di perusahaan kosmetik, dan yang diuji bukan serum di daftar ini. Kami belum menemukan uji yang membandingkan 5% dan 10% secara langsung, jadi jangan membayar lebih hanya karena angkanya lebih besar.',
        products: [],
      },
      {
        heading: 'Mulai dari kadar berapa?',
        text: 'Kalau kamu baru mulai atau kulitmu mudah perih, 5% adalah titik awal yang masuk akal karena kadar itu yang dipakai dalam uji di atas. Kalau kulitmu sudah terbiasa dengan niacinamide, 10% atau 12% bisa dipertimbangkan.\n\nBerapa pun kadarnya, coba dulu di area kecil selama beberapa hari. Hentikan bila perih atau kemerahan tidak mereda.',
        products: [],
      },
      {
        heading: 'Selain niacinamide, apa bedanya?',
        text: 'Somethinc: ada ekstrak bit dan air centella. Daftar bahan yang kami temukan tidak mencantumkan pewangi.\n\nHanasui: ada ekstrak licorice. Daftar bahan dari tahun 2022 tidak mencantumkan pewangi.\n\nThe Originote: kemasannya menyebut sodium hyaluronate. Kami belum menemukan daftar bahan lengkap yang bisa ditautkan, jadi baca kemasannya.\n\nWhitelab: ada beberapa bentuk hyaluronic acid. Daftar bahannya mencantumkan pewangi (parfum). BPOM mencatat tiga pendaftaran untuk nama ini, jadi formulanya bisa berbeda antar kemasan.\n\nAvoskin: dipadukan dengan centella. Daftar bahan dari tahun 2020 pendek, 12 bahan, tanpa pewangi.\n\nSkintific: kemasannya menyebut alpha arbutin, ceramide, dan centella. Daftar bahan dari tahun 2021 mencantumkan pewangi.\n\nFormula bisa berubah, jadi daftar di kemasan yang kamu terima tetap yang paling benar.',
        products: [],
      },
      {
        heading: 'Cara pakai',
        text: 'Pakai setelah toner dan sebelum pelembap. Tambahkan satu serum baru dalam satu waktu supaya mudah mengenali penyebabnya bila kulit bereaksi. Di pagi hari, tutup dengan sunscreen, karena paparan matahari bisa menggelapkan noda lagi.\n\nBeri waktu. Uji di atas berlangsung 4 sampai 12 minggu, bukan beberapa hari.',
        products: [],
      },
      {
        heading: 'Jadi, pilih yang mana?',
        text: 'Utamakan hemat: lihat baris teratas tabel. Baru mulai atau mudah perih: pilih yang 5%. Menghindari pewangi: mulai dari yang daftar bahannya tidak mencantumkan pewangi, lalu cocokkan lagi di kemasan.\n\nBuka halaman tiap produk untuk harga terbaru dan hal yang perlu dicek sebelum membeli.',
        products: compareRows(pickNiacinamideSerums(catalog), () => '').flatMap(
          ({ slug }) => catalog.find((p) => p.slug === slug) ?? [],
        ),
      },
    ],
  },
  {
    slug: 'sabun-muka-lokal-termurah',
    title: 'Sabun Muka Lokal Termurah, Dibandingkan per ml',
    description:
      'Sabun muka merek lokal termurah di katalog TitipPilih, seperti Emina, Wardah, dan Azarine, dibandingkan dari isi, harga per ml, dan kandungan di kemasan.',
    category: 'cleanser',
    intro:
      'Sabun muka dibilas dalam hitungan detik dan habis dalam beberapa minggu. Jadi yang dicari bukan kandungan paling ramai, tetapi yang lembut, cocok, dan sanggup dibeli terus. Harga di rak saja bisa menipu, karena isi tiap tube berbeda.',
    method:
      'Kami mengambil sabun muka satuan merek lokal di katalog, satu produk termurah per merek, paling banyak tujuh. Paket dan produk isi ganda tidak dihitung. Ini bukan peringkat kualitas, dan kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'American Academy of Dermatology: Face washing 101', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101' },
      bpomSearch('Bright Stuff Face Wash'),
      bpomSearch('Crystal Secret NMF Amino'),
      bpomSearch('Acne Gentle Cleansing Foam'),
      bpomSearch('pH Balanced Facial Cleanser'),
      bpomSearch('Low pH Gentle Jelly Cleanser'),
      bpomSearch('Natural Sublime Facial Cleanser'),
      inci('Wardah', 'wardah-crystal-secret-nmf-amino-aha-pha-clarifying-foaming-cleanser'),
      inci('Azarine', 'azarine-acne-gentle-cleansing-foam'),
      inci('Somethinc', 'somethinc-low-ph-gentle-jelly-cleanser'),
    ],
    build: (catalog) => [
      {
        heading: 'Tabel perbandingan',
        text: 'Diurutkan dari harga per ml terendah. Tube kecil sering terlihat paling murah, padahal harga per ml-nya belum tentu. Bila nama produk tidak mencantumkan satu ukuran yang jelas, kami tidak menebaknya.',
        products: [],
        table: {
          label: 'Tertulis di kemasan',
          rows: compareRows(pickLocalCleansers(catalog), (p) => CLEANSER_LABEL[p.slug] ?? 'Cek kemasan'),
        },
      },
      {
        heading: 'Yang perlu dicari di sabun muka',
        text: 'American Academy of Dermatology menyarankan pembersih yang lembut, tidak kasar, dan tidak mengandung alkohol. Cuci muka dua kali sehari dan setelah berkeringat banyak, dengan air suam-suam kuku dan ujung jari, bukan spons atau waslap. Keringkan dengan ditepuk.\n\nKlaim mencerahkan jangan dijadikan alasan utama, karena sabun muka hanya menempel sebentar lalu dibilas.',
        products: [],
      },
      {
        heading: 'Catatan tiap produk',
        text: 'Emina Bright Stuff: kemasan sekarang bertuliskan "New Formula", jadi daftar bahan lama yang beredar di internet belum tentu berlaku. Tulisan "14 days brighter skin" adalah klaim merek.\n\nWardah Crystal Secret: memuat asam eksfoliasi (AHA dan PHA), pewangi, dan sodium laureth sulfate. Kurang pas sebagai pilihan pertama untuk kulit sensitif, dan hati-hati bila kamu sudah memakai toner eksfoliasi.\n\nAzarine Acne Gentle: memuat salicylic acid dan ditujukan untuk kulit berminyak. Daftar bahan dari tahun 2021 juga mencantumkan alkohol dan pewangi. Foto di toko menulis 40 ml sedangkan nama produknya 75 ml, jadi pastikan variannya sebelum membayar.\n\nWhitelab pH-Balanced: kemasannya mencantumkan pH 5,5 dan ditujukan untuk kulit sensitif. BPOM mencatat ukuran 30, 60, dan 100 gram, jadi cek ukuran yang kamu beli.\n\nScarlett Brightening: kami belum menemukan daftar bahan lengkap atau data BPOM-nya lewat pencarian nama. Cocokkan nomor BPOM di botol.\n\nSomethinc Low pH: daftar bahan dari tahun 2021 memuat minyak tea tree dan peppermint, yang bisa terasa perih di kulit sensitif.\n\nAvoskin Natural Sublime: tokonya menulis lembut dan low pH, tanpa angka pH.',
        products: [],
      },
      {
        heading: 'Pilih menurut kebutuhan',
        text: 'Kulit berminyak: pertimbangkan yang memuat salicylic acid, dan perhatikan apakah kulit jadi kering. Kulit sensitif atau kering: pilih yang mencantumkan pH dan tidak memuat asam eksfoliasi. Belum yakin cocok: beli ukuran kecil dulu, walau harga per ml-nya lebih tinggi.\n\nSetelah cuci muka, kulit mestinya terasa bersih, bukan tertarik. Kalau terasa tertarik, ganti dengan yang lebih lembut dan lanjutkan dengan pelembap.',
        products: pickLocalCleansers(catalog),
      },
    ],
  },
  {
    slug: 'pelembap-ceramide-atau-niacinamide',
    title: 'Pelembap Ceramide atau Niacinamide: Pilih yang Mana?',
    description:
      'Beda pelembap ceramide dan niacinamide, apa kata penelitian, dan perbandingan harga per gram Wardah, Skintific, ERHA, Somethinc, Joylab, dan Glad2Glow.',
    category: 'moisturizer',
    intro:
      'Keduanya sama-sama dijual untuk skin barrier, tetapi cara kerjanya berbeda. Ceramide adalah lemak yang memang ada di lapisan terluar kulit. Niacinamide adalah bentuk vitamin B3 yang membantu kulit membuat lemak itu sendiri. Jadi, mana yang lebih pas untukmu?',
    method:
      'Kami memilih pelembap satuan di katalog yang mencantumkan ceramide atau niacinamide di nama, kemasan, atau daftar bahannya, lalu mengurutkannya dari harga satuan terendah. Paket tidak dihitung. Ini bukan peringkat kualitas, dan kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'Uji krim ceramide pada kulit kering, 24 orang, 28 hari (Lueangarun dkk., 2019)', url: 'https://pubmed.ncbi.nlm.nih.gov/31585489/' },
      { label: 'Uji krim dan pembersih ceramide pada eksim (Spada dkk., 2021)', url: 'https://pubmed.ncbi.nlm.nih.gov/33984185/' },
      { label: 'Niacinamide dan pembentukan ceramide (Tanno dkk., 2000)', url: 'https://pubmed.ncbi.nlm.nih.gov/10971324/' },
      bpomSearch('Skin Rescue Moisturizer'),
      bpomSearch('Gentle Acne Moisturizer'),
      bpomSearch('R-Cover Cream'),
      inci('Wardah', 'wardah-derma-sensitive-skin-rescue-moisturizer'),
      inci('Skintific', 'skintific-5x-ceramide-barrier-moisturizer-gel'),
      inci('Somethinc', 'somethinc-calm-down-skinpair-r-cover-cream'),
      inci('Glad2Glow', 'glad2glow-pomegranate-5-niacinamide-brightening-moisturizer'),
    ],
    build: (catalog) => {
      const { rows, products } = pickLabelled(catalog, MOISTURIZER_LABEL)
      return [
        {
          heading: 'Jawaban singkat',
          text: 'Kulit terasa kering, tertarik, atau mudah perih: mulai dari ceramide. Kulit cukup nyaman, tetapi kamu ingin sekalian membantu warna kulit tampak lebih merata: pertimbangkan niacinamide.\n\nKeduanya boleh dipakai bersama. Kalau serummu sudah memuat niacinamide, pelembap ceramide lebih masuk akal daripada menambah niacinamide lagi.',
          products: [],
        },
        {
          heading: 'Tabel perbandingan',
          text: 'Harga satuan dihitung dari harga mulai di katalog dibagi isi di nama produk. Bila nama produk memuat lebih dari satu ukuran, kami tidak menebaknya.',
          products: [],
          table: { label: 'Bahan', rows },
        },
        {
          heading: 'Apa kata penelitian tentang ceramide?',
          text: 'Dalam uji 28 hari pada 24 orang dengan kulit kering, rata-rata usia 55 tahun, sisi kaki yang diolesi krim ceramide lebih lembap dan lebih sedikit kehilangan air dibanding sisi yang diolesi krim biasa.\n\nUji lain pada orang dewasa dengan eksim sedang juga mencatat kulit lebih lembap. Namun tingkat keparahan eksimnya membaik setara dengan kelompok pembanding, dan sebagian penelitinya bekerja di produsen krim itu. Jadi ceramide membantu melembapkan, tetapi bukan obat eksim.',
          products: [],
        },
        {
          heading: 'Apa kata penelitian tentang niacinamide?',
          text: 'Penelitian tahun 2000 menemukan niacinamide menaikkan pembentukan ceramide pada sel kulit di laboratorium. Saat dioleskan di kulit kering, kadar ceramide naik dan air yang hilang berkurang. Penelitinya bekerja di perusahaan kosmetik.\n\nKami belum menemukan uji yang membandingkan pelembap ceramide dan niacinamide secara langsung. Produk yang diuji di atas juga bukan produk di tabel ini.',
          products: [],
        },
        {
          heading: 'Catatan tiap produk',
          text: 'Glad2Glow Pomegranate: daftar bahan dari tahun 2023 menempatkan niacinamide di urutan ketiga. Di sana juga ada pewangi dan hydroxypinacolone retinoate, yaitu turunan retinoid. Kalau kamu sedang hamil atau program hamil, tanyakan dulu ke dokter.\n\nWardah Derma Sensitive: nama produknya tidak menyebut ceramide, tetapi daftar bahannya memuat tiga jenis ceramide dan tidak mencantumkan pewangi. Tulisan "15 menit" di foto toko adalah klaim merek.\n\nERHA AcneAct: memuat BHA, jadi ini pelembap untuk kulit berjerawat. Hati-hati bila kamu juga memakai toner eksfoliasi. BPOM mencatat versi lain bernama Mozacne 3X Barrier Repair, jadi cocokkan nama di kemasan.\n\nSkintific 5X Ceramide: ada versi biasa dan Light Texture untuk kulit normal sampai berminyak. Daftar bahan versi biasa memuat tiga minyak jeruk yang bisa mengiritasi sebagian orang. Tulisan "14 hari" di foto toko adalah klaim merek.\n\nJoylab: toko menjual tiga varian, dan di foto kemasan hanya Skin\'O\'Tic Moisture Gel yang mencantumkan ceramide. Daftar bahan lama dari tahun 2020 belum memuat ceramide, jadi baca kemasan yang kamu terima.\n\nSomethinc Calm Down: ceramide ada di bagian akhir daftar bahan dari tahun 2023, sedangkan panthenol dan madecassoside tercantum lebih awal. Pewangi tidak tercantum.',
          products: [],
        },
        {
          heading: 'Cara pakai',
          text: 'Oleskan saat kulit masih sedikit lembap, setelah toner atau serum. Di pagi hari, lanjutkan dengan sunscreen. Coba dulu di area kecil selama beberapa hari, terutama bila kulitmu sensitif.\n\nBila kulit terus gatal, pecah, atau meradang, jangan mengandalkan ganti pelembap saja. Periksakan ke dokter.',
          products: [],
        },
        {
          heading: 'Jadi, pilih yang mana?',
          text: 'Utamakan hemat: lihat baris teratas tabel. Kulit kering atau sensitif: pilih yang memuat ceramide dan tidak mencantumkan pewangi. Kulit berjerawat: lihat yang memuat BHA, tetapi jangan menumpuk dengan asam lain.\n\nBuka halaman tiap produk untuk harga terbaru dan hal yang perlu dicek sebelum membeli.',
          products,
        },
      ]
    },
  },
  {
    slug: 'toner-eksfoliasi-aha-bha-pha',
    title: 'Toner Eksfoliasi AHA, BHA, PHA: Beda dan Harga per ml',
    description:
      'Beda AHA, BHA, dan PHA, cara mulai pelan-pelan, dan perbandingan harga toner eksfoliasi COSRX, Some By Mi, Avoskin, Azarine, Whitelab, dan Skintific.',
    category: 'toner',
    intro:
      'Toner eksfoliasi membantu melepas sel kulit mati dengan asam, bukan dengan butiran scrub. Kalau cocok, kulit terasa lebih halus. Kalau berlebihan, kulit jadi merah dan perih. Yang perlu kamu tahu dulu adalah jenis asamnya dan seberapa sering memakainya.',
    method:
      'Kami memilih toner di katalog yang mencantumkan asam eksfoliasi di nama atau kemasannya, lalu mengurutkannya dari harga per ml terendah. Ini bukan peringkat kualitas, dan kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'American Academy of Dermatology: eksfoliasi aman di rumah', url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/routine/safely-exfoliate-at-home' },
      { label: 'FDA: Alpha Hydroxy Acids', url: 'https://www.fda.gov/cosmetics/cosmetic-ingredients/alpha-hydroxy-acids' },
      { label: 'Perbandingan PHA dan AHA, 12 minggu (Edison dkk., 2004)', url: 'https://pubmed.ncbi.nlm.nih.gov/15002657/' },
      bpomSearch('Clarifying Treatment Toner'),
      bpomSearch('Miracle Toner'),
      bpomSearch('Miraculous Refining Toner'),
      bpomSearch('Daily Beginner Exfoliating Toner'),
      bpomSearch('Intense Brightening Essence Toner'),
      bpomSearch('Glycolic Acid Daily Clarifying Toner'),
      inci('COSRX', 'cosrx-aha-bha-clarifying-treatment-toner'),
      inci('Some By Mi', 'some-by-mi-aha-bha-pha-30-days-miracle-toner'),
      inci('Avoskin', 'avoskin-miraculous-refining-toner'),
      inci('Azarine', 'azarine-daily-beginner-exfoliating-toner'),
      inci('Skintific', 'skintific-glycolic-acid-daily-clarifying-toner'),
    ],
    build: (catalog) => {
      const { rows, products } = pickLabelled(catalog, EXFOLIATING_TONER_LABEL)
      return [
        {
          heading: 'Beda AHA, BHA, dan PHA',
          text: 'AHA, misalnya glycolic acid dan lactic acid, larut dalam air dan bekerja di permukaan kulit. BHA, yaitu salicylic acid, larut dalam minyak sehingga sering dipilih untuk kulit berminyak dan komedo. PHA, misalnya gluconolactone dan lactobionic acid, molekulnya lebih besar.\n\nDalam perbandingan 12 minggu, rangkaian produk PHA menimbulkan lebih sedikit perih dan rasa terbakar daripada rangkaian AHA. Penelitinya bekerja di perusahaan skincare, jadi anggap ini petunjuk awal, bukan kepastian.',
          products: [],
        },
        {
          heading: 'Tabel perbandingan',
          text: 'Harga per ml dihitung dari harga mulai di katalog dibagi isi di nama produk. Untuk Azarine dan Skintific, satu halaman toko berisi beberapa varian. Hanya sebagian yang merupakan toner eksfoliasi, dan harga mulainya bisa milik varian lain.',
          products: [],
          table: { label: 'Asam di kemasan', rows },
        },
        {
          heading: 'Cara mulai pelan-pelan',
          text: 'American Academy of Dermatology tidak memberi satu angka untuk semua orang: makin kuat eksfoliasinya, makin jarang dipakai. Saran kami, mulai sekali atau dua kali seminggu di malam hari, lalu tambah pelan-pelan hanya bila kulit tetap nyaman. Ikuti petunjuk di kemasan bila lebih jarang dari itu.\n\nLanjutkan dengan pelembap. Jangan dipakai saat kulit luka atau terbakar matahari. Hindari malam yang sama dengan retinol atau benzoyl peroxide, karena kulit bisa makin kering dan iritasi.',
          products: [],
        },
        {
          heading: 'Kulit sawo matang perlu ekstra hati-hati',
          text: 'American Academy of Dermatology menyarankan kulit yang lebih gelap, atau yang mudah meninggalkan noda setelah jerawat dan gigitan serangga, menghindari eksfoliasi yang kuat. Iritasinya bisa berakhir jadi noda gelap baru.\n\nAHA juga bisa membuat kulit lebih peka terhadap matahari. FDA menyarankan sunscreen, pakaian pelindung, dan membatasi paparan matahari selama memakainya sampai seminggu setelah berhenti.',
          products: [],
        },
        {
          heading: 'Catatan tiap produk',
          text: 'Azarine: pilih varian Daily Beginner Exfoliating. Daftar bahan dari tahun 2022 memuat lactic, lactobionic, dan salicylic acid, tanpa pewangi. Varian Multi-Acids Glowing juga mencantumkan mandelic acid, sedangkan varian lain punya fungsi berbeda.\n\nCOSRX: daftar bahan dari tahun 2018 pendek, dengan glycolic acid dan betaine salicylate, tanpa pewangi.\n\nSome By Mi: daftar bahan dari tahun 2020 memuat salicylic acid, lactobionic acid, dan minyak peppermint yang bisa terasa perih. BPOM mencatat versi baru bernama Ver2, jadi daftar itu mungkin sudah berubah. Angka "30 Days" adalah nama produk, bukan jaminan hasil.\n\nAvoskin: daftar bahan dari tahun 2020 menempatkan glycolic acid di urutan ketiga. BPOM mencatat pendaftaran baru pada Desember 2026, jadi cek daftar bahan di botol. Foto sebelum dan sesudah di toko adalah materi merek.\n\nWhitelab: kemasannya mencantumkan AHA, niacinamide, dan OXY229. BPOM mencatat ukuran 100 ml. Kami belum menemukan daftar bahan lengkapnya.\n\nSkintific: pilih varian Glycolic Acid Daily Clarifying, 80 ml. Daftar bahan dari tahun 2022 memuat glycolic, lactobionic, dan lactic acid, serta niacinamide dan ceramide.\n\nTidak satu pun nama atau kemasan depan di foto kami mencantumkan persentase asamnya. Urutan di daftar bahan hanya memberi gambaran kasar.',
          products: [],
        },
        {
          heading: 'Tanda harus berhenti',
          text: 'Perih yang tidak hilang, kulit merah, mengelupas, atau terasa panas saat memakai pelembap biasa adalah tanda berlebihan. Hentikan semua asam, pakai pembersih lembut dan pelembap saja, dan tunggu sampai kulit tenang. Bila tidak membaik, periksakan ke dokter.',
          products: [],
        },
        {
          heading: 'Jadi, pilih yang mana?',
          text: 'Baru pertama kali: pilih satu produk saja dan mulai dari pemakaian paling jarang. Kulit berminyak atau berkomedo: cari yang memuat BHA. Kulit kering atau sensitif: utamakan PHA, atau lewati toner eksfoliasi dan perkuat pelembap dulu.\n\nKalau sabun muka atau pelembapmu sudah memuat asam, kamu mungkin tidak butuh toner ini.',
          products,
        },
      ]
    },
  },
  {
    slug: 'sunscreen-kulit-berminyak',
    title: 'Sunscreen untuk Kulit Berminyak: Gel, Serum, atau Matte?',
    description:
      'Cara memilih sunscreen untuk kulit berminyak, plus perbandingan bentuk dan harga Azarine, Skin Aqua, Hanasui, Wardah, NPURE, Biore, dan Skintific.',
    category: 'sunscreen',
    intro:
      'Kulit berminyak sering jadi alasan melewatkan sunscreen: takut lengket, mengilap, atau memicu jerawat. Padahal yang perlu diganti biasanya bentuknya, bukan kebiasaannya. Gel, serum, dan matte punya kelebihan yang berbeda.',
    method:
      'Kami memilih sunscreen satuan di katalog dengan SPF30 atau lebih yang berbentuk gel, serum, essence, atau matte, atau yang kemasannya ditujukan untuk kulit berjerawat. Urutannya dari harga satuan terendah. Ini bukan peringkat kualitas, dan kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'American Academy of Dermatology: memilih bentuk sunscreen', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-select-sunscreen' },
      { label: 'American Academy of Dermatology: sunscreen menurut jenis kulit', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/choosing-right-sunscreen' },
      { label: 'American Academy of Dermatology: merawat kulit berminyak', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin' },
      { label: 'American Academy of Dermatology: cara memakai sunscreen', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen' },
      { label: 'Watsons Indonesia: Azarine Hydrasoothe', url: 'https://www.watsons.co.id/id/azarine-azarine-hydrasoothe-sunscreen-gel-spf45-pa-50ml/p/BP_36163' },
      bpomSearch('UV Moisture Gel'),
      bpomSearch('Cica Beat The Sun Matte'),
      bpomSearch('Aqua Rich Watery Essence'),
      bpomSearch('Aqua Light Daily Sunscreen'),
      inci('Skin Aqua', 'skin-aqua-uv-moisture-gel-spf50-pa-2023'),
      inci('Hanasui', 'hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa'),
      inci('Wardah', 'wardah-uv-shield-aqua-fresh-sunscreen-serum-spf-50-pa'),
      inci('NPURE Matte', 'npure-cica-beat-the-sun-matte'),
      inci('Biore', 'biore-aqua-rich-watery-essence-2025'),
      inci('Skintific 5X Ceramide', 'skintific-5x-ceramide-serum-sunscreen-spf-50-pa'),
      inci('Skintific Aqua Light', 'skintific-aqua-light-daily-sunscreen-spf-35-pa'),
    ],
    build: (catalog) => {
      const { rows, products } = pickLabelled(catalog, OILY_SUNSCREEN_LABEL)
      return [
        {
          heading: 'Jawaban singkat',
          text: 'Mulai dari gel. American Academy of Dermatology menyebut gel cocok untuk wajah berminyak dan kulit yang mudah berjerawat, sedangkan krim lebih pas untuk kulit kering.\n\nSerum dan matte tidak dibahas khusus di sana. Nama "serum" biasanya menandakan tekstur yang lebih cair, dan "matte" berarti hasil akhir yang tidak mengilap. Keduanya klaim merek, bukan jaminan kulit bebas minyak.',
          products: [],
        },
        {
          heading: 'Tabel perbandingan',
          text: 'Harga satuan dihitung dari harga mulai di katalog dibagi isi di nama produk. Bila isinya tidak tertulis di nama produk, kami tidak menebaknya.',
          products: [],
          table: { label: 'Bentuk di kemasan', rows },
        },
        {
          heading: 'Yang dicari di label',
          text: 'Pertama, SPF30 atau lebih dan perlindungan UVA. Di kemasan yang dijual di sini, perlindungan UVA ditandai dengan PA. Kedua, tulisan non-comedogenic, artinya dibuat supaya tidak menyumbat pori. Ketiga, tahan air bila kamu banyak berkeringat.\n\nUntuk kulit berminyak yang mudah berjerawat, American Academy of Dermatology juga menyarankan filter zinc oxide dan titanium dioxide, tanpa pewangi dan minyak. Dari daftar bahan yang kami temukan, tidak ada produk di tabel ini yang hanya memakai dua filter itu.',
          products: [],
        },
        {
          heading: 'Catatan tiap produk',
          text: 'Azarine Hydrasoothe: daftar bahannya tidak mencantumkan pewangi atau alkohol. SPF45, masih di atas batas SPF30.\n\nSkin Aqua UV Moisture Gel: kemasannya menulis untuk kulit normal sampai berminyak, non-comedogenic, tanpa tambahan pewangi, pewarna, dan alkohol. Nama di tabel tidak memuat PA, tetapi kemasannya mencantumkan PA++++.\n\nHanasui PDRN Bright-C: memuat niacinamide, dan filternya campuran kimia dengan titanium dioxide. Isinya hanya 30 ml.\n\nWardah UV Shield Serum: daftar bahan dari tahun 2024 mencantumkan pewangi. Foto di toko menampilkan varian Skin Boost DNA dengan ceramide, sedangkan nama produknya Collagen Peptide. Cocokkan varian sebelum membayar.\n\nNPURE Cica Beat The Sun: toko menjual varian Matte dan Glow. Untuk kulit berminyak, pilih Matte. Daftar bahan dari tahun 2024 tidak mencantumkan pewangi.\n\nBiore Aqua Rich: daftar bahan versi 2025 menempatkan alkohol (ethanol) di urutan ketiga dan mencantumkan pewangi. Kulit sensitif bisa terasa perih. Ada beberapa versi kemasan di BPOM.\n\nSkintific 5X Ceramide: daftar bahan dari tahun 2022 memuat beberapa ceramide, tanpa pewangi.\n\nSkintific Aqua Light: kemasannya menulis untuk kulit berjerawat. SPF35 PA+++, sedikit lebih rendah daripada yang lain di tabel.',
          products: [],
        },
        {
          heading: 'Pakai cukup, jangan ditipiskan',
          text: 'Takaran untuk wajah minimal 1 sendok teh, kira-kira sepanjang telunjuk dan jari tengah. Oleskan sekitar 15 menit sebelum keluar, lalu ulangi tiap dua jam saat di luar ruangan dan setelah berkeringat.\n\nSatu sendok teh sama dengan 5 ml. Artinya, tube 50 ml cukup untuk sekitar 10 kali pakai. Jadi harga per ml lebih penting daripada harga per tube.',
          products: [],
        },
        {
          heading: 'Kalau wajah tetap mengilap',
          text: 'Cuci muka paling banyak dua kali sehari dan setelah berkeringat, dengan pembersih lembut. Pembersih yang terlalu keras justru bisa memicu minyak. Pelembap tetap perlu, pilih yang bertuliskan oil-free atau non-comedogenic.\n\nDi siang hari, tekan kertas minyak ke wajah tanpa digosok, lalu oleskan ulang sunscreen.',
          products: [],
        },
        {
          heading: 'Jadi, pilih yang mana?',
          text: 'Baru mulai: pilih gel. Ingin hasil tidak mengilap: coba varian matte. Mudah perih atau berjerawat: hindari yang mencantumkan alkohol dan pewangi. Coba dulu di area kecil selama beberapa hari.\n\nBuka halaman tiap produk untuk harga terbaru dan hal yang perlu dicek sebelum membeli.',
          products,
        },
      ]
    },
  },
  {
    slug: 'rangkaian-skincare-hemat',
    title: 'Rangkaian Skincare Hemat 3 Langkah, Lengkap dengan Totalnya',
    description:
      'Tiga rangkaian skincare hemat dari katalog TitipPilih: paling murah, kulit berminyak, dan kulit kering. Masing-masing tiga langkah dengan total harganya.',
    category: 'moisturizer',
    intro:
      'Skincare tidak harus tujuh langkah. American Academy of Dermatology menyarankan tiga hal saja untuk menghemat: bersihkan, lembapkan, lindungi dari matahari. Memakai terlalu banyak produk malah bisa menambah biaya dan iritasi.',
    method:
      'Rangkaian pertama memakai produk satuan termurah di katalog untuk tiap langkah, dengan sunscreen minimal SPF30. Dua lainnya kami pilih dari tulisan di kemasan dan daftar bahan, dengan harga yang masih terjangkau. Totalnya dihitung dari harga mulai di katalog, belum termasuk ongkir. Kami belum menguji produknya. Sumber dicek 1 Januari 2027.',
    sources: [
      { label: 'American Academy of Dermatology: skincare dengan anggaran terbatas', url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-budget' },
      { label: 'American Academy of Dermatology: cara memakai sunscreen', url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen' },
      bpomSearch('Ceramella Sunscreen'),
      inci('Emina krim', 'emina-bring-stuff-for-acne-prone-skin-moisturizing-cream'),
      inci('Azarine sabun muka', 'azarine-acne-gentle-cleansing-foam'),
      inci('Wardah Aloe', 'wardah-nature-daily-aloe-vera-multifunction-gel'),
      inci('Hada Labo sabun muka', 'hada-labo-gokujyun-ultimate-moisturizing-face-wash'),
      inci('Hada Labo Milk', 'hada-labo-gokujyun-ultimate-moisturizing-milk-2'),
      inci('The Originote', 'the-originote-ceramella-sunscreen-spf-50-pa-3d-ceramide-vitamin-c-tremella'),
    ],
    build: (catalog) => [
      ...routine(
        catalog,
        'Rangkaian paling murah',
        'Cocok untuk mencoba kebiasaan tiga langkah dulu. Isi krimnya hanya 20 ml, jadi murah di awal tetapi cepat habis. Kemasan krimnya ditujukan untuk kulit yang mudah berjerawat, dan daftar bahan dari tahun 2021 mencantumkan pewangi.\n\nKrim itu juga memuat SPF15, tetapi tidak cukup untuk menggantikan sunscreen.',
        {
          Pembersih: 'emina-bright-stuff-face-wash',
          Pelembap: 'emina-bright-stuff-cream',
          Sunscreen: 'emina-sun-battle-spf45-pa',
        },
      ),
      ...routine(
        catalog,
        'Rangkaian untuk kulit berminyak',
        'Pembersihnya memuat salicylic acid, sedangkan pelembap dan sunscreen-nya berbentuk gel. Daftar bahan pembersih dari tahun 2021 mencantumkan alkohol dan pewangi, dan gel Wardah juga mencantumkan pewangi, jadi rangkaian ini kurang pas untuk kulit sensitif.\n\nFoto pembersih di toko menulis 40 ml sedangkan nama produknya 75 ml. Pastikan variannya sebelum membayar.',
        {
          Pembersih: 'azarine-hydrasoothe-gentle-facial-wash',
          Pelembap: 'wardah-aloe-vera-gel',
          Sunscreen: 'azarine-hydrasoothe-spf45',
        },
      ),
      ...routine(
        catalog,
        'Rangkaian untuk kulit kering',
        'Foto toko menulis pelembapnya untuk kulit normal dan kering. Pembersih dan pelembapnya memuat turunan hyaluronic acid, bahan yang menarik air ke kulit. Daftar bahan keduanya mencantumkan paraben dan tidak mencantumkan pewangi. Pilih varian Gokujyun (putih) untuk pembersihnya.\n\nSunscreen-nya memuat ceramide. Daftar bahan dari tahun 2022 juga mencantumkan retinol di urutan terakhir, jadi tanyakan dulu ke dokter bila kamu sedang hamil atau program hamil.',
        {
          Pembersih: 'hada-labo-hydrating-cleanser',
          Pelembap: 'hada-labo-gokujyun-ultimate-moisturizing-milk',
          Sunscreen: 'the-originote-ceramella-sunscreen-spf50-pa',
        },
      ),
      {
        heading: 'Sunscreen paling cepat habis',
        text: 'Takaran sunscreen untuk wajah minimal 1 sendok teh, yaitu 5 ml. Tube 50 ml cukup untuk sekitar 10 kali pakai, jadi kalau dipakai tiap hari kamu bisa butuh sekitar tiga tube sebulan. Hitung ini dalam anggaranmu, dan jangan menghematnya dengan mengoles tipis.\n\nTopi, payung, dan berteduh juga melindungi kulit, dan tidak perlu dibeli ulang tiap bulan.',
        products: [],
      },
      {
        heading: 'Cara memakai tiga langkah ini',
        text: 'Pagi: bilas dengan air atau pembersih lembut, pakai pelembap, lalu sunscreen. Malam: bersihkan wajah, lalu pakai pelembap saat kulit masih sedikit lembap. Cuci muka paling banyak dua kali sehari dan setelah berkeringat.\n\nTambahkan produk baru satu per satu, dan coba dulu di area kecil selama beberapa hari.',
        products: [],
      },
      {
        heading: 'Cara supaya tetap hemat',
        text: 'Bandingkan harga per ml atau gram, bukan harga per kemasan. Tutup rapat, simpan di tempat kering yang jauh dari sinar matahari, dan cek tanggal kedaluwarsa.\n\nSerum tidak wajib. Kalau tiga langkah ini sudah rutin dan kamu ingin menambah satu, baru pertimbangkan serum sesuai kebutuhan. Harga di katalog bisa berubah dan sebagian bergantung promo atau voucher, jadi cek lagi di toko sebelum membayar.',
        products: [],
      },
    ],
  },
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug)
}

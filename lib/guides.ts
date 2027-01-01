import type { Source } from '@/lib/productFacts'
import { BUNDLE, packOf } from '@/lib/productNotes'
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
    .map((p) => ({ slug: p.slug, title: p.title, priceMin: p.priceMin, ...packOf(p), note: note(p) }))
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
        text: 'Pertama, soal PDRN. Menurut Dermatology Times, bukti PDRN oles masih sangat awal: baru ada satu studi klinis kecil pada akhir 2025, memakai PDRN nabati khusus yang tidak mewakili kebanyakan produk. Klaim "awet muda" di halaman penjual adalah klaim produsen.\n\nKedua, isi 30 ml itu kecil. Dengan takaran yang cukup tiap pagi, satu tube habis dalam beberapa minggu, jadi kamu lebih sering membeli ulang.\n\nKetiga, kulit sensitif tetap perlu uji tempel. Oleskan sedikit di belakang telinga, tunggu sehari, dan perhatikan gatal, perih, atau kemerahan sebelum memakainya ke seluruh wajah.\n\nTerakhir, beli di toko yang jelas dan cocokkan nomor BPOM di kemasan. Nomor varian Bright-C adalah NA18261701118, terbit 25 April 2026 atas nama PT Eka Jaya Internasional.',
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
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug)
}

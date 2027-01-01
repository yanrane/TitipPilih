import type { CategorySlug, ProductCardProps } from '@/types'

// Editorial guides live at /review/[slug] next to product pages (their URLs are indexed).
// Products are picked from the catalog by the rule each guide states to the reader.

export interface GuideStep {
  heading: string
  text: string
  products: ProductCardProps[]
}

export interface Guide {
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
]

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug)
}

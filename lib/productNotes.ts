import { PRODUCT_FACTS, type Source } from '@/lib/productFacts'
import { formatRupiah } from '@/lib/utils'
import type { CategorySlug } from '@/types'

// Pros, cons and advice on a product page come from here. Inputs are catalog fields
// (title, category, price) plus the sourced entries in productFacts.ts. TitipPilih has not used these products, so nothing in this
// file may describe texture, scent, results, or a personal experience.

interface NoteProduct {
  slug: string
  title: string
  category: CategorySlug
  priceMin: number
  /** Extra point to watch, from productFixes.ts. */
  note?: string
}

export interface Ingredient {
  name: string
  what: string
  caution?: string
}

export interface Peer {
  slug: string
  title: string
  size: string
  priceMin: number
  pricePerUnit: string
}

export interface ProductNotes {
  ingredients: Ingredient[]
  /** e.g. "20 ml", only when the title states exactly one size. */
  size?: string
  pricePerUnit?: string
  /** 1 = cheapest. */
  priceRank: number
  peerCount: number
  pros: string[]
  cons: string[]
  usage: string
  /** Set when the usage text comes from the brand or a shop, not from general advice. */
  usageSource?: Source
  checks: string[]
  /** Up to three comparable products; same active in the name first, then closest price. */
  peers: Peer[]
  /** Set when the product name promises an ingredient that our sources do not confirm. */
  nameNote?: string
}

export const BUNDLE = /paket|bundle|\d\s?pcs|\d\s?in\s?1/i

const NAME_NOTES: Partial<Record<string, string>> = {
  'joylab-eye-on-diet-caffeine-eye-cream':
    'Nama di katalog kami memuat "Caffeine", tetapi kafein tidak ada di daftar bahan yang kami temukan di INKEEDecoder. Cek daftar bahan di kemasan',
}

// Products for which the general category advice would be wrong.
const USAGE_FIXES: Partial<Record<string, string>> = {
  'glad2glow-aha-bha-pha-peeling':
    'Ini peeling yang harus dibilas, bukan serum harian. Petunjuk di halaman toko: ratakan 3-4 tetes di kulit yang bersih dan kering, diamkan 1 sampai 5 menit, bilas dengan air, lalu pakai pelembap. Gunakan 2-3 kali seminggu, sebaiknya malam hari.',
  'bioderma-atoderm-creme-ultra':
    'Krim ini dijual untuk wajah dan badan. Oleskan di kulit yang bersih dan kering, lalu ikuti petunjuk di kemasan. Di pagi hari, lanjutkan dengan sunscreen di kulit yang terkena matahari.',
}

const INGREDIENTS: ({ pattern: RegExp } & Ingredient)[] = [
  {
    pattern: /niacinamide|nicotinamide/i,
    name: 'Niacinamide',
    what: 'bentuk vitamin B3 yang umum dipakai untuk membantu meratakan warna kulit dan mendukung skin barrier.',
    caution: 'Niacinamide konsentrasi tinggi bisa terasa perih di kulit sensitif. Coba dulu di area kecil.',
  },
  {
    pattern: /vitamin\s*c|vit\s*c/i,
    name: 'Vitamin C',
    what: 'antioksidan yang umum dipakai untuk membantu kulit tampak lebih cerah.',
    caution: 'Beberapa bentuk vitamin C mudah teroksidasi. Simpan di tempat sejuk, jauh dari cahaya.',
  },
  {
    pattern: /retinol/i,
    name: 'Retinol',
    what: 'turunan vitamin A yang umum dipakai pada produk untuk garis halus dan tekstur kulit.',
    caution: 'Retinol bisa membuat kulit kering atau iritasi, perlu sunscreen di siang hari, dan sebaiknya dihindari saat hamil atau program hamil.',
  },
  {
    pattern: /bakuchiol/i,
    name: 'Bakuchiol',
    what: 'bahan dari tumbuhan yang sering dipasarkan sebagai alternatif retinol.',
  },
  {
    pattern: /\b(aha|bha|pha)\b/i,
    name: 'AHA/BHA/PHA',
    what: 'asam eksfoliasi yang membantu mengangkat sel kulit mati.',
    caution: 'Asam eksfoliasi bisa memicu iritasi bila dipakai terlalu sering atau bersamaan dengan retinol. Pakai sunscreen di siang hari.',
  },
  {
    pattern: /ceramide|cera-/i,
    name: 'Ceramide',
    what: 'lemak yang secara alami ada di skin barrier dan membantu kulit menahan air.',
  },
  {
    pattern: /hyaluron/i,
    name: 'Hyaluronic acid',
    what: 'humektan, yaitu bahan yang menarik dan menahan air di permukaan kulit.',
  },
  {
    pattern: /centella|cica\b/i,
    name: 'Centella asiatica (cica)',
    what: 'ekstrak tumbuhan yang umum dipakai pada produk untuk menenangkan kulit.',
  },
  {
    pattern: /snail/i,
    name: 'Snail mucin',
    what: 'filtrat lendir siput yang dipakai sebagai bahan pelembap.',
    caution: 'Bahan berasal dari hewan, jadi perhatikan bila kamu mencari produk vegan atau bersertifikat halal.',
  },
  {
    pattern: /mugwort|cera-mug/i,
    name: 'Mugwort',
    what: 'ekstrak tumbuhan Artemisia yang umum dipakai pada produk untuk menenangkan kulit.',
    caution: 'Hindari bila kamu alergi tanaman keluarga Artemisia.',
  },
  {
    pattern: /caffeine/i,
    name: 'Kafein',
    what: 'bahan yang sering dipakai di area mata untuk membantu mengurangi tampilan bengkak sementara.',
  },
  {
    pattern: /peptide/i,
    name: 'Peptide',
    what: 'rantai asam amino pendek yang umum dipakai pada produk untuk garis halus.',
  },
  {
    pattern: /witch hazel/i,
    name: 'Witch hazel',
    what: 'ekstrak tumbuhan bersifat astringen, umum pada produk untuk kulit berminyak.',
    caution: 'Witch hazel bisa terasa mengeringkan di kulit kering atau sensitif.',
  },
  {
    pattern: /\baloe\b/i,
    name: 'Aloe vera',
    what: 'ekstrak lidah buaya yang umum dipakai untuk melembapkan dan memberi rasa sejuk.',
  },
  {
    pattern: /collagen(?! booster)/i,
    name: 'Kolagen',
    what: 'protein yang bila dioleskan berfungsi sebagai pelembap di permukaan kulit.',
    caution: 'Kolagen yang dioleskan tidak menambah kolagen di dalam kulit.',
  },
  {
    pattern: /\bpdrn\b/i,
    name: 'PDRN',
    what: 'potongan DNA yang dikenal dari perawatan suntik di klinik, lalu dipakai juga di produk oles.',
    caution: 'Bukti manfaat PDRN yang dioleskan masih terbatas, jadi jangan jadikan alasan utama membeli.',
  },
  {
    pattern: /amino acid/i,
    name: 'Pembersih asam amino',
    what: 'jenis surfaktan yang umumnya lebih lembut daripada sabun biasa.',
  },
]

const CATEGORY: Record<CategorySlug, { noun: string; usage: string; checks: string[] }> = {
  serum: {
    noun: 'serum',
    usage: 'Pakai setelah toner dan sebelum pelembap. Mulai dengan satu serum baru dalam satu waktu supaya mudah mengenali penyebab bila kulit bereaksi.',
    checks: ['Persentase bahan aktif di kemasan', 'Kandungan pewangi atau alkohol bila kulitmu sensitif', 'Tanggal kedaluwarsa dan masa pakai setelah dibuka'],
  },
  moisturizer: {
    noun: 'pelembap',
    usage: 'Pakai setelah serum, pagi dan malam. Di pagi hari, lanjutkan dengan sunscreen.',
    checks: ['Tekstur yang tertulis di kemasan: gel untuk yang suka ringan, krim untuk kulit kering', 'Kandungan pewangi bila kulitmu sensitif', 'Keterangan non-comedogenic bila kulitmu mudah berjerawat'],
  },
  sunscreen: {
    noun: 'sunscreen',
    usage: 'Pakai sebagai langkah terakhir di pagi hari, kira-kira dua ruas jari untuk wajah dan leher. Ulangi tiap dua jam saat di luar ruangan atau setelah berkeringat.',
    checks: ['Angka SPF dan PA di kemasan', 'Jenis filter UV bila kulit atau matamu sensitif', 'Keterangan tahan air bila dipakai berolahraga'],
  },
  cleanser: {
    noun: 'pembersih',
    usage: 'Pakai pagi dan malam di kulit basah, lalu bilas. Bila memakai makeup atau sunscreen tahan air, bersihkan dulu dengan pembersih berbasis minyak atau micellar water.',
    checks: ['Jenis surfaktan dan kandungan pewangi', 'Keterangan pH bila dicantumkan', 'Apakah produk memang dirancang untuk menghapus makeup'],
  },
  toner: {
    noun: 'toner',
    usage: 'Pakai setelah mencuci muka, sebelum serum. Toner dengan asam eksfoliasi cukup beberapa kali seminggu, bukan setiap hari.',
    checks: ['Jenis toner: melembapkan atau eksfoliasi', 'Kandungan alkohol dan pewangi', 'Frekuensi pakai yang disarankan di kemasan'],
  },
  eyecare: {
    noun: 'produk perawatan mata',
    usage: 'Tepuk tipis di tulang sekitar mata, jangan terlalu dekat garis bulu mata. Pakai sebelum pelembap.',
    checks: ['Keterangan aman untuk area mata', 'Kandungan pewangi, karena kulit area mata tipis', 'Isi kemasan, karena produk mata biasanya kecil'],
  },
  bodycare: {
    noun: 'perawatan tubuh',
    usage: 'Ikuti petunjuk di kemasan. Untuk scrub, pakai di kulit basah beberapa kali seminggu dan hindari kulit yang sedang luka atau iritasi.',
    checks: ['Kandungan pewangi bila kulitmu sensitif', 'Ukuran butiran bila produknya scrub', 'Frekuensi pakai yang disarankan di kemasan'],
  },
}

export function getCategoryNoun(category: CategorySlug): string {
  return CATEGORY[category].noun
}

/** Undefined for bundles and for titles without exactly one size. */
export function packOf({ title, priceMin }: Pick<NoteProduct, 'title' | 'priceMin'>) {
  const sizes = [...title.matchAll(/(\d+)\s?(ml|g)\b/gi)]
  if (sizes.length !== 1 || BUNDLE.test(title)) return undefined
  const unit = sizes[0][2].toLowerCase()
  return {
    size: `${sizes[0][1]} ${unit}`,
    pricePerUnit: `${formatRupiah(Math.round(priceMin / Number(sizes[0][1])))} per ${unit}`,
  }
}

const activesIn = (title: string) => INGREDIENTS.filter((item) => item.pattern.test(title))

function findPeers(product: NoteProduct, catalog: NoteProduct[]): Peer[] {
  const actives = activesIn(product.title)
  return catalog
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .flatMap((p) => {
      const pack = packOf(p)
      if (!pack) return []
      const shared = activesIn(p.title).some((item) => actives.includes(item))
      return [{ slug: p.slug, title: p.title, priceMin: p.priceMin, ...pack, shared }]
    })
    .sort(
      (a, b) =>
        Number(b.shared) - Number(a.shared) ||
        Math.abs(a.priceMin - product.priceMin) - Math.abs(b.priceMin - product.priceMin),
    )
    .slice(0, 3)
    .map(({ slug, title, size, priceMin, pricePerUnit }) => ({ slug, title, size, priceMin, pricePerUnit }))
}

/** "Halal" and friends are left out on purpose: a title is not a certificate. */
export function getProductNotes(product: NoteProduct, catalog: NoteProduct[]): ProductNotes {
  const { title, priceMin } = product
  const { noun, usage, checks } = CATEGORY[product.category]
  const facts = PRODUCT_FACTS[product.slug]
  const nameNote = NAME_NOTES[product.slug]
  const ingredients = nameNote
    ? []
    : activesIn(title).map(({ name, what, caution }) => ({ name, what, caution }))

  const prices = [
    priceMin,
    ...catalog
      .filter((p) => p.slug !== product.slug && p.category === product.category)
      .map((p) => p.priceMin),
  ]
  const priceRank = 1 + prices.filter((price) => price < priceMin).length
  const peerCount = prices.length

  const hasSize = /\d\s?(ml|g)\b/i.test(title)
  const pack = packOf(product)

  const pros: string[] = []
  const cons = [nameNote, product.note].filter((text) => text !== undefined)

  const spf = title.match(/SPF\s?(\d+)/i)
  const pa = title.match(/PA(\++)/)
  if (spf) {
    if (Number(spf[1]) >= 30) {
      const level = Number(spf[1]) === 30 ? 'sesuai' : 'di atas'
      pros.push(`SPF${spf[1]} di nama produk, ${level} batas SPF30 yang umum disarankan untuk pemakaian harian`)
    } else {
      cons.push(`SPF${spf[1]} lebih rendah dari SPF30 yang umum disarankan`)
    }
  }
  if (pa) {
    if (pa[1].length >= 4) pros.push('PA++++, tingkat perlindungan UVA tertinggi pada skala PA')
    else cons.push(`PA${pa[1]}, belum tingkat tertinggi (PA++++) untuk perlindungan UVA`)
  } else if (product.category === 'sunscreen') {
    cons.push('Nama produk tidak mencantumkan tingkat PA. Cek perlindungan UVA di kemasan')
  }

  for (const item of ingredients) {
    pros.push(`Nama produk mencantumkan ${item.name}, ${item.what.replace(/\.$/, '')}`)
    if (item.caution) cons.push(item.caution)
  }
  const listed = facts?.ingredients?.list.split(', ') ?? []
  const irritants = [
    listed.some((item) => /fragrance|parfum/i.test(item)) && 'pewangi',
    listed.some((item) => /^(alcohol|ethanol)$/i.test(item)) && 'alkohol',
  ].filter(Boolean)
  if (irritants.length > 0) {
    cons.push(`Daftar bahannya mencantumkan ${irritants.join(' dan ')}. Perhatikan bila kulitmu sensitif`)
  }
  if (/botox/i.test(title)) {
    cons.push('Klaim "botox effect" adalah istilah pemasaran. Produk oles tidak bekerja seperti suntikan botox')
  }
  if (/whitening|lightening/i.test(title)) {
    cons.push('Klaim "whitening" berarti membantu kulit tampak lebih cerah, bukan mengubah warna kulit asli')
  }

  if (peerCount > 1) {
    const position = `Harga mulai ${formatRupiah(priceMin)}, urutan ke-${priceRank} termurah dari ${peerCount} ${noun} di katalog kami`
    if (priceRank <= Math.ceil(peerCount / 2)) pros.push(position)
    else cons.push(position)
  }
  if (!hasSize && !BUNDLE.test(title)) cons.push('Isi kemasan belum tercatat di katalog kami. Cek ukurannya sebelum membandingkan harga')
  if (ingredients.length === 0 && !spf && !nameNote && !facts) {
    cons.push('Nama produk tidak menyebut bahan aktif. Baca daftar bahan di halaman penjual')
  }
  if (cons.length === 0) cons.push('Harga dan isi paket bisa berubah. Cek lagi di halaman Shopee sebelum membeli')
  if (pros.length === 0) pros.push('Daftar bahan dan ulasan pembeli bisa kamu cek dulu di halaman produk Shopee')

  return {
    ingredients,
    size: pack?.size,
    pricePerUnit: pack?.pricePerUnit,
    peers: findPeers(product, catalog),
    priceRank,
    peerCount,
    pros,
    cons,
    usage: USAGE_FIXES[product.slug] ?? facts?.usage?.text ?? usage,
    usageSource: facts?.usage?.source,
    checks,
    nameNote,
  }
}

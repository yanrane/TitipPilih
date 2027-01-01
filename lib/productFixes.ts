import { resolveAffiliateUrl, specificAffiliateLinks } from '@/lib/specificAffiliateLinks'

// Catalog rows whose name, price or category did not match the product sold at their
// Shopee link, checked by opening each link on FIXED_AT. The database still holds the old
// values: these corrections are laid over them for visitors, and the admin sees the raw rows.

const FIXED_AT = new Date('2027-01-01T12:00:00+07:00')

interface ProductFix {
  /** Title in the database. Once an admin changes it, the whole entry stops applying. */
  was: string
  title: string
  priceMin: number
  /** Only when the shop page shows a price range. */
  priceMax?: number
  categorySlug?: string
  /** Shown to the reader as a point to watch. */
  note?: string
}

const PROMO =
  'Harga ini harga promo saat kami cek pada 1 Januari 2027, jadi bisa lebih mahal saat kamu membeli'

export const PRODUCT_FIXES: Record<string, ProductFix> = {
  'true-to-skin-bakuchiol-anti-aging-serum': {
    was: 'True to Skin Bakuchiol Anti Aging Serum',
    title: 'EQQUALBERRY Bakuchiol Plumping Serum 30ml + Capsule Cream 50ml',
    priceMin: 354_945,
    note: PROMO,
  },
  'dear-me-beauty-skin-barrier-eye-cream': {
    was: 'Dear Me Beauty Skin Barrier Eye Cream',
    title: 'Beauty of Angel Brightening Eye Cream 15ml',
    priceMin: 11_516,
    note: PROMO,
  },
  'the-originote-eye-serum': {
    was: 'The Originote Eye Serum',
    title: 'ELFORMULA Advanced Timeless Essential Eye Cream 20ml',
    priceMin: 135_000,
  },
  'npure-cica-beat-the-sun-centella-serum': {
    was: 'NPURE Cica Beat The Sun? Centella Serum',
    title: 'NPURE Anti Acne Serum Cica Biome 20ml',
    priceMin: 95_000,
  },
  'bio-beauty-lab-collagen': {
    was: 'Bio Beauty Lab Collagen Series Moisturizer 30g',
    title: 'Bio Beauty Lab Capsibright Elixir Radiance Moisturizer 30g',
    priceMin: 143_600,
    note: PROMO,
  },
  'joylab-skin-oasis-gel-moisturizer': {
    was: 'Joylab Skin Oasis Gel Moisturizer',
    title: 'Joylab Moisturizer 30g (3 Varian)',
    priceMin: 143_100,
    priceMax: 152_100,
  },
  'npure-cica-beat-the-sun-moisturizer': {
    was: 'NPURE Cica Beat The Sun Moisturizer',
    title: 'NPURE Cica Beat The Sun Matte/Glow SPF50+ PA++++ 35ml',
    priceMin: 65_000,
    categorySlug: 'sunscreen',
  },
  'wardah-skin-barrier-moisturizing-cream': {
    was: 'Wardah Skin Barrier Moisturizing Cream',
    title: 'Wardah Derma Sensitive Skin Rescue Moisturizer 50g',
    priceMin: 132_133,
  },
  'benton-air-fit-uv-defense-sun-cream-spf50': {
    was: 'Benton Air Fit UV Defense Sun Cream SPF50',
    title: 'Benton Skin Fit Mineral Sun Cream SPF50+ PA++++',
    priceMin: 170_000,
    note: 'Stok di toko yang kami tautkan habis saat kami cek pada 1 Januari 2027',
  },
  'azarine-hydrasoothe-gentle-facial-wash': {
    was: 'Azarine Hydrasoothe Gentle Facial Wash',
    title: 'Azarine Acne Gentle Cleansing Foam 75ml',
    priceMin: 41_750,
  },
  'garnier-sakura-glow-hyaluron-face-wash': {
    was: 'Garnier Sakura Glow Hyaluron Face Wash',
    title: 'Garnier Sakura Glow Ceramide Super Whip 100ml 2pcs',
    priceMin: 68_431,
  },
  'npure-cica-beat-the-sun-gentle-cleanser': {
    was: 'NPURE Cica Beat The Sun? Gentle Cleanser',
    title: 'NPURE Paket Cleanser + Cica Beat The Sun Matte',
    priceMin: 119_700,
    priceMax: 160_550,
  },
  'dear-me-barrier-toner': {
    was: 'Dear Me Beauty Barrier Booster Toner 100ml',
    title: 'Dear Me Beauty Skin Barrier Face Gel Cleanser atau Sun Gel',
    priceMin: 52_691,
    priceMax: 79_580,
    categorySlug: 'cleanser',
  },
  'skintific-mugwort-toner': {
    was: 'Skintific Mugwort Pore Toner 100ml',
    title: 'Skintific Essence Toner Series (Pilih Varian)',
    priceMin: 72_680,
    note: PROMO,
  },
  'erha-age-corrector-eye-serum': {
    was: 'ERHA Age Corrector Eye Serum',
    title: 'ERHA Age Corrector Collagen Booster Peptide Serum 20ml',
    priceMin: 168_000,
    categorySlug: 'serum',
    note: 'Kemasan di foto kami bertuliskan "Peptides & Soya Phytoplacenta Serum", berbeda dari nama di toko. Cek fotonya di Shopee sebelum membeli',
  },
  'olay-regenerist-retinol24-night-eye-cream': {
    was: 'Olay Regenerist Retinol24 Night Eye Cream',
    title: 'Olay Regenerist Collagen Peptide24 Day Cream 50g + Retinol24 Night Cream 50g',
    priceMin: 384_100,
    categorySlug: 'moisturizer',
  },
  'skintific-vit-c-eye-cream': {
    was: 'Skintific Vitamin C Brightening Eye Cream 20g',
    title: 'Skintific 360 Crystal Massager Lifting Eye Cream 20ml',
    priceMin: 151_800,
  },
  'emina-sun-battle-spf45-pa': {
    was: 'Emina Sun Battle SPF45 PA+++',
    title: 'Emina Sun Battle SPF30 PA+++ 60ml',
    priceMin: 36_036,
    note: 'Foto menampilkan kemasan SPF30 dan SPF35. Toko yang kami tautkan menjual yang SPF30',
  },
  'erha-perfect-shield-helios-spf50-pa': {
    was: 'ERHA Perfect Shield Helios SPF50 PA++++',
    title: 'ERHA Perfect Shield Helios SPF50 PA+++ 30g',
    priceMin: 113_000,
    note: PROMO,
  },
  'skin-aqua-uv-moisture-gel-spf30-pa': {
    was: 'Skin Aqua UV Moisture Gel SPF30 PA++',
    title: 'Skin Aqua UV Moisture Gel SPF50 40g',
    priceMin: 75_900,
    note: 'Judul di toko menulis PA++, sedangkan kemasan di foto menulis PA++++',
  },
  'skintific-mineral-spf50': {
    was: 'Skintific Aqua Light Mineral Sunscreen SPF50+ PA++++ 30g',
    title: 'Skintific Aqua Light Daily Sunscreen SPF35 PA+++ 50g',
    priceMin: 106_200,
  },
  'the-originote-ceramella-sunscreen-spf50-pa': {
    was: 'The Originote Ceramella Sunscreen SPF50 PA++++',
    title: 'The Originote Ceramella Sunscreen SPF50 PA+++ 50g',
    priceMin: 37_500,
  },
  'avoskin-miraculous-retinol': {
    was: 'Avoskin Miraculous Retinol Serum 0.1% 20ml',
    title: 'Avoskin Miraculous Retinol Ampoule 30ml / Toner 20ml & 100ml',
    priceMin: 169_000,
    note: 'Ampoule dan toner dijual di halaman yang sama. Cek varian yang kamu pilih',
  },
  'scarlett-7x-ceramide-moisturizer': {
    was: 'Scarlett 7X Ceramide Moisturizer',
    title: 'Scarlett Paket 7X Ceramide Moisturizer + Red Exfo Peeling AHA BHA PHA',
    priceMin: 105_000,
    note: 'Cara pakai di halaman ini hanya untuk pelembapnya. Peeling 15% AHA BHA PHA di paket ini bukan untuk dipakai setiap pagi dan malam, jadi ikuti petunjuk di kemasannya',
  },
  'npure-cica-beat-the-sun-spf50-pa': {
    was: 'NPURE Cica Beat The Sun SPF50 PA++++',
    title: 'NPURE Cica Beat The Sun Glow SPF50 PA++++ 2pcs',
    priceMin: 150_000,
    note: PROMO,
  },
  'true-to-skin-sunfriends-soothing-sunscreen-spf50': {
    was: 'True to Skin Sunfriends Soothing Sunscreen SPF50',
    title: 'True to Skin Sunfriends Sunscreen Gel SPF50 PA++++ 2pcs',
    priceMin: 142_000,
    note: PROMO,
  },
  'true-to-skin-matcha-oat-gentle-cleanser': {
    was: 'True to Skin Matcha Oat Gentle Cleanser',
    title: 'True to Skin Matcha Oat Gentle Cleanser 2pcs',
    priceMin: 168_000,
    note: PROMO,
  },
  'emina-bright-stuff-facewash': {
    was: 'Emina Bright Stuff Face Wash 100ml',
    title: 'Emina Bright Stuff Face Wash Anti-Pollutant 100ml 3pcs',
    priceMin: 94_576,
  },
  'wardah-uv-shield-aqua-fresh-essence-spf50-pa': {
    was: 'Wardah UV Shield Aqua Fresh Essence SPF50 PA++++',
    title: 'Wardah UV Shield Collagen Peptide Sunscreen Serum SPF50 PA++++',
    priceMin: 55_040,
    note: 'Foto kami menampilkan "Aqua Fresh Sunscreen Serum", berbeda dari nama di toko. Cek fotonya di Shopee sebelum membeli',
  },
  'emina-bright-stuff-cream': {
    was: 'Emina Bright Stuff Moisturizing Cream 20ml',
    title: 'Emina Acne Clear Moisturizing Cream 20ml',
    priceMin: 23_000,
  },
  'hada-labo-hydrating-cleanser': {
    was: 'Hada Labo Gokujyun Hyaluronic Acid Face Wash 100g',
    title: 'Hada Labo Gokujyun / Shirojyun Ultimate Face Wash 50g & 100g',
    priceMin: 23_700,
    priceMax: 35_550,
    note: 'Gokujyun (putih) dan Shirojyun (biru) adalah varian berbeda. Cek varian dan ukuran yang kamu pilih',
  },
  'azarine-mild-purifying-toner': {
    was: 'Azarine Mild Purifying Toner',
    title: 'Azarine Face Toner Series 90ml (Pilih Varian)',
    priceMin: 47_900,
    note: 'Ada 5 varian di toko, termasuk toner eksfoliasi. Cek varian yang kamu pilih',
  },
  'npure-centella-asiatica-face-toner': {
    was: 'NPURE Centella Asiatica Face Toner',
    title: 'NPURE Centella Asiatica Face Toner 30ml, 80ml, 150ml',
    priceMin: 32_200,
    priceMax: 121_000,
  },
  'hanasui-power-bright-serum': {
    was: 'Hanasui Power Bright Expert Serum Niacinamide 10%',
    title: 'Hanasui Power Bright Expert Serum Niacinamide 10% 20ml',
    priceMin: 34_287,
    priceMax: 160_718,
    note: 'Toko menjual isi 1, 3, dan 5. Cek jumlah yang kamu pilih',
  },
  'glad2glow-3pcs-serum-bundle': {
    was: 'Glad2Glow 3PCS Serum Bundle — Niacinamide + AHA + Retinol',
    title: 'Glad2Glow Serum 3pcs (Pilih 1 dari 7 Varian)',
    priceMin: 99_750,
    note: 'Isinya 3 botol dari varian yang sama, bukan campuran. Cek bahan aktif varian yang kamu pilih',
  },
  'skintific-niacinamide-10-serum': {
    was: 'Skintific Niacinamide 10% Brightening Face Serum',
    title: 'Skintific Niacinamide 10% Brightening Face Serum 50ml',
    priceMin: 267_000,
    note: PROMO,
  },
  'somethinc-niacinamide-serum': {
    was: 'Somethinc Niacinamide + Moisture Beet Serum 20ml',
    title: 'Somethinc 5% Niacinamide + Moisture Sabi Beet Serum 20ml',
    priceMin: 115_500,
    note: 'Stok di toko yang kami tautkan tinggal 2 saat kami cek pada 1 Januari 2027',
  },
  'azarine-hydrasoothe-spf45': {
    was: 'Azarine Hydrasoothe Sunscreen Gel SPF45 PA++++ 50ml',
    title: 'Azarine Hydrasoothe Sunscreen Gel SPF45 PA++++ 50ml',
    priceMin: 45_000,
    note: PROMO,
  },
  'whitelab-niacinamide-10-serum': {
    was: 'Whitelab Niacinamide 10% Serum',
    title: 'Whitelab Niacinamide 10% Serum N10-Dose+ 2.0',
    priceMin: 79_000,
    note: `${PROMO}. Toko juga menjual varian Hyperbright, jadi cek varian yang kamu pilih`,
  },
  'skintific-5x-ceramide-barrier-moisturizer-gel': {
    was: 'SKINTIFIC 5X Ceramide Barrier Moisturizer Gel',
    title: 'SKINTIFIC 5X Ceramide Barrier Moisturizer Gel 30g',
    priceMin: 124_200,
    note: PROMO,
  },
  'hada-labo-gokujyun-ultimate-moisturizing-lotion': {
    was: 'Hada Labo Gokujyun Ultimate Moisturizing Lotion',
    title: 'Hada Labo Gokujyun Ultimate Moisturizing Lotion 100ml',
    priceMin: 46_530,
  },
}

/** Products that cannot be bought at their link, whose link sells something else, or that
 *  repeat another product. Saving a new link shows them again. */
export const HIDDEN_SLUGS = new Set([
  'true-to-skin-caffeine-eye-cream', // link sells an AHA/BHA/PHA peeling gel
  'garnier-bright-eye-cream', // link is a free gift, not for sale
  'skintific-barrier-cream', // product gone
  'whitelab-uv-shield-tank-sunscreen-gel-spf50-pa', // product gone
  'bioaqua-nicotinamide-eye-cream', // product gone
  'dear-me-beauty-skin-barrier-water-essence', // link sells the water cream, archived
  'avoskin-the-great-shield-sunscreen-spf50-pa', // product gone
  'emina-bright-stuff-essence-toner', // product gone
  'serum-anti-aging-botox-effect', // archived by the seller
  'garnier-vit-c-booster-serum', // sold out
  'garnier-bright-vit-c-serum', // same link as the booster serum, sold out
  'scarlett-brightening-serum', // link sells Bye Dull Skin Serum, sold out
  'somethinc-aha-bha-toner', // sold out
  'somethinc-5-niacinamide-barrier-serum', // product gone
  'the-originote-retinol-b3-serum', // product gone
  'hanasui-brightening-serum', // archived, same serum as hanasui-power-bright-serum
  'avoskin-your-skin-bae-glow-concentrate-treatment', // archived by the seller
  'true-to-skin-mugwort-cica-moisturizer', // archived by the seller
  'whitelab-cera-mug-barrier-moisturizing-gel', // archived by the seller
  'dear-me-beauty-skin-barrier-sunscreen-spf50-pa', // sold out
  'somethinc-holyshield-uv-watery-sunscreen-gel-spf50', // sold out
  'hada-labo-gokujyun-ultimate-moisturizing-face-wash', // sold out
  'the-originote-ceraluronic-essence-toner', // sold out
  'isntree-hyaluronic-acid-toner', // sold out
  'nacific-fresh-herb-origin-eye-cream', // sold out
  'azarine-c-white-lightening-eye-serum', // link has no eye product
  'joylab-eye-on-diet-caffeine-eye-cream', // link sells repacked 2 to 5 ml portions
  'skintific-10-niacinamide-brightening-serum', // repeats skintific-niacinamide-10-serum
  'whitelab-n10-niacinamide-serum', // repeats whitelab-niacinamide-10-serum
  'azarine-hydrasoothe-sunscreen-gel-spf45-pa', // repeats azarine-hydrasoothe-spf45
])

interface ProductRow {
  slug: string
  title: string
  categorySlug: string
  priceMin: number
  priceMax: number | null
  affiliateUrl: string
  updatedAt: Date
}

export function isHidden(product: Pick<ProductRow, 'slug' | 'affiliateUrl' | 'updatedAt'>): boolean {
  return (
    HIDDEN_SLUGS.has(product.slug) &&
    resolveAffiliateUrl(product.slug, product) === specificAffiliateLinks[product.slug]
  )
}

/** Database rows as visitors should see them. */
export function applyProductFixes<T extends ProductRow>(rows: T[]): (T & { note?: string })[] {
  return rows
    .filter((row) => !isHidden(row))
    .map((row) => {
      const fix = Object.hasOwn(PRODUCT_FIXES, row.slug) ? PRODUCT_FIXES[row.slug] : undefined
      if (!fix || fix.was !== row.title) return row
      return {
        ...row,
        title: fix.title,
        priceMin: fix.priceMin,
        priceMax: fix.priceMax ?? null,
        categorySlug: fix.categorySlug ?? row.categorySlug,
        note: fix.note,
        updatedAt: FIXED_AT,
      }
    })
}

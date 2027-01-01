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
const VOUCHER =
  'Harga ini sudah memakai voucher toko saat kami cek pada 1 Januari 2027, jadi bisa lebih mahal tanpa voucher'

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
  'glad2glow-aha-bha-pha-peeling': {
    was: 'Glad2Glow AHA BHA PHA Intensive Peeling Solution Serum',
    title: 'Glad2Glow AHA BHA PHA Intensive Peeling Solution 15ml',
    priceMin: 40_500,
    note: PROMO,
  },
  'cosrx-aloe-soothing-sun-cream-spf50-pa': {
    was: 'COSRX Aloe Soothing Sun Cream SPF50 PA+++',
    title: 'COSRX Aloe Soothing Sun Cream SPF50 PA+++ 50ml',
    priceMin: 203_000,
  },
  'cosrx-advanced-snail-92-all-in-one-cream': {
    was: 'COSRX Advanced Snail 92 All in One Cream',
    title: 'COSRX Advanced Snail 92 All in One Cream 100ml',
    priceMin: 213_850,
    note: PROMO,
  },
  'joylab-gotta-matcha-hydrating-cleanser': {
    was: 'Joylab Gotta Matcha Hydrating Cleanser',
    title: 'Joylab Gotta Matcha Hydrating Cleanser 100g',
    priceMin: 116_100,
    note: PROMO,
  },
  'glow-fx-glow-bomb-serum': {
    was: 'GLOW FX Glow Bomb Serum 20ml — 19% Brightening Power',
    title: 'GLOW FX Glow Bomb Serum 20ml — 19% Brightening Power',
    priceMin: 90_000,
    note: PROMO,
  },
  'wardah-crystal-secret-dark-spot-brightening-serum': {
    was: 'Wardah Crystal Secret Dark Spot Brightening Serum',
    title: 'Wardah Crystal Secret Dark Spot Brightening Serum',
    priceMin: 105_225,
    note: VOUCHER,
  },
  'skintific-4d-hyaluronic-acid-barrier-essence-toner': {
    was: 'SKINTIFIC 4D Hyaluronic Acid Barrier Essence Toner',
    title: 'SKINTIFIC 4D Hyaluronic Acid Barrier Essence Toner 100ml',
    priceMin: 124_400,
    note: PROMO,
  },
  'glowfx-serum-bundle': {
    was: 'GLOWFX Bundle Serum — Glow Bomb + Acne Pure',
    title: 'GLOWFX Bundle Serum — Glow Bomb + Acne Pure',
    priceMin: 123_000,
    note: VOUCHER,
  },
  'erha-acneact-acne-moisturizer': {
    was: 'ERHA AcneAct Acne Moisturizer',
    title: 'ERHA AcneAct Gentle Acne Moisturizer 30g',
    priceMin: 103_000,
    note: VOUCHER,
  },
  'somethinc-low-ph-gentle-jelly-cleanser': {
    was: 'Somethinc Low pH Gentle Jelly Cleanser',
    title: 'Somethinc Low pH Gentle Jelly Cleanser 100ml / 350ml',
    priceMin: 91_000,
    priceMax: 183_300,
    note: PROMO,
  },
  'originote-niacinamide-10-serum': {
    was: 'The Originote Niacinamide 10% Brightening Serum',
    title: 'The Originote Niacinamide 10% Brightening Serum 20ml',
    priceMin: 42_000,
    priceMax: 118_000,
    note: `${PROMO}. Toko menjual beberapa pilihan kemasan, jadi cek isi yang kamu pilih`,
  },
  'wardah-aloe-vera-gel': {
    was: 'Wardah Aloe Vera Gel 100ml',
    title: 'Wardah Aloe Hydramild Multifunction Gel 100ml',
    priceMin: 41_400,
    note: VOUCHER,
  },
  'nutrishe-intensive-bright-glow-serum': {
    was: 'Nutrishe Intensive Bright & Glow Serum (Halal)',
    title: 'Nutrishe Intensive Bright & Glow Serum (Halal) 20ml / 30ml',
    priceMin: 105_300,
    priceMax: 138_580,
    note: PROMO,
  },
  'somethinc-calm-down-skinpair-r-cover-cream': {
    was: 'Somethinc Calm Down Skinpair R-Cover Cream',
    title: 'Somethinc Calm Down Skinpair R-Cover Cream 25g / 50ml',
    priceMin: 103_700,
    priceMax: 159_800,
    note: `${PROMO}. Toko juga menjual isi ulang 50ml, jadi cek varian yang kamu pilih`,
  },
  'biore-uv-aqua-rich-watery-essence-spf50-pa': {
    was: 'Biore UV Aqua Rich Watery Essence SPF50 PA++++',
    title: 'Biore UV Aqua Rich Watery Essence SPF50 PA++++',
    priceMin: 67_500,
    note: `${PROMO}. Yang dijual adalah kemasan edisi terbatas`,
  },
  'skintific-5x-ceramide-serum-sunscreen-spf50-pa': {
    was: 'SKINTIFIC 5X Ceramide Serum Sunscreen SPF50 PA++++',
    title: 'SKINTIFIC 5X Ceramide Serum Sunscreen SPF50 PA++++ 50g',
    priceMin: 86_400,
    note: PROMO,
  },
  'cetaphil-gentle-skin-cleanser': {
    was: 'Cetaphil Gentle Skin Cleanser',
    title: 'Cetaphil Gentle Skin Cleanser 1000ml',
    priceMin: 324_400,
    note: VOUCHER,
  },
  'bioderma-atoderm-creme-ultra': {
    was: 'Bioderma Atoderm Creme Ultra',
    title: 'Bioderma Atoderm Creme Ultra 500ml',
    priceMin: 322_000,
    categorySlug: 'bodycare', // sold for face and body
    note: VOUCHER,
  },
  'cetaphil-gentle-cleanser': {
    was: 'Cetaphil Gentle Skin Cleanser 250ml',
    title: 'Cetaphil Gentle Skin Cleanser 250ml',
    priceMin: 158_053,
    note: PROMO,
  },
  'senka-perfect-whip-fresh': {
    was: 'Senka Perfect Whip Fresh',
    title: 'Senka Perfect Whip Fresh 100g',
    priceMin: 75_350,
  },
  'avoskin-miraculous-refining-toner-aha-bha-pha': {
    was: 'Avoskin Miraculous Refining Toner AHA BHA PHA',
    title: 'Avoskin Miraculous Refining Toner AHA BHA PHA 100ml',
    priceMin: 158_000,
    note: `${VOUCHER}. Toko juga menjual paket, jadi cek varian yang kamu pilih`,
  },
  'erha-acneact-witch-hazel-toner': {
    was: 'ERHA AcneAct Witch Hazel Toner',
    title: 'ERHA AcneAct Witch Hazel & Chamomile Acne Blemish Toner 100ml',
    priceMin: 103_000,
    note: VOUCHER,
  },
  'avoskin-natural-sublime-facial-cleanser': {
    was: 'Avoskin Natural Sublime Facial Cleanser',
    title: 'Avoskin Natural Sublime Facial Cleanser 100ml',
    priceMin: 106_000,
    note: `${PROMO}. Toko juga menjual paket, jadi cek varian yang kamu pilih`,
  },
  'nacific-fresh-herb-origin-toner': {
    was: 'Nacific Fresh Herb Origin Toner',
    title: 'Nacific Fresh Herb Origin Toner 150ml',
    priceMin: 146_280,
    note: `${PROMO}. Toko juga menjual paket, jadi cek varian yang kamu pilih`,
  },
  'hada-labo-gokujyun-ultimate-moisturizing-milk': {
    was: 'Hada Labo Gokujyun Ultimate Moisturizing Milk',
    title: 'Hada Labo Gokujyun Ultimate Moisturizing Milk 100ml',
    priceMin: 58_900,
    note: PROMO,
  },
  'scarlett-brightening-facial-wash': {
    was: 'Scarlett Brightening Facial Wash',
    title: 'Scarlett Brightening Facial Wash',
    priceMin: 58_200,
    note: `${VOUCHER}. Toko juga menjual isi 2 dan isi 3, jadi cek varian yang kamu pilih`,
  },
  'cosrx-low-ph-good-morning-gel-cleanser': {
    was: 'COSRX Low pH Good Morning Gel Cleanser',
    title: 'COSRX Low pH Good Morning Gel Cleanser 150ml',
    priceMin: 100_750,
    note: `${PROMO}. Harga normalnya Rp 155.000`,
  },
  'cosrx-aha-bha-clarifying-treatment-toner': {
    was: 'COSRX AHA BHA Clarifying Treatment Toner',
    title: 'COSRX AHA BHA Clarifying Treatment Toner 150ml',
    priceMin: 140_000,
    note: PROMO,
  },
  'wardah-crystal-secret-facial-wash': {
    was: 'Wardah Crystal Secret Facial Wash',
    title: 'Wardah Crystal Secret Foaming Cleanser 100ml',
    priceMin: 41_500,
    note: PROMO,
  },
  'whitelab-ph-balanced-facial-cleanser': {
    was: 'Whitelab pH-Balanced Facial Cleanser',
    title: 'Whitelab pH-Balanced Facial Cleanser',
    priceMin: 50_350,
    note: PROMO,
  },
  'emina-bright-stuff-face-wash': {
    was: 'Emina Bright Stuff Face Wash',
    title: 'Emina Bright Stuff Face Wash 50ml',
    priceMin: 21_500,
  },
  'emina-ms-pimple-acne-solution-moisturizing-gel': {
    was: 'Emina Ms Pimple Acne Solution Moisturizing Gel',
    title: 'Emina Ms Pimple Acne Solution Moisturizing Gel 20ml',
    priceMin: 28_000,
    note: VOUCHER,
  },
  'cosrx-advanced-snail-peptide-eye-cream': {
    was: 'COSRX Advanced Snail Peptide Eye Cream',
    title: 'COSRX Advanced Snail Peptide Eye Cream 25ml',
    priceMin: 323_477,
    note: PROMO,
  },
  'avoskin-advanced-action-eye-ampoule': {
    was: 'Avoskin Advanced Action Eye Ampoule',
    title: 'Avoskin Advanced Action Eye Ampoule 12ml',
    priceMin: 209_237,
    note: `${VOUCHER}. Stok di toko tinggal 2 saat itu`,
  },
  'wardah-crystal-secret-pure-treatment-essence': {
    was: 'Wardah Crystal Secret Pure Treatment Essence',
    title: 'Wardah Crystal Secret Pure Treatment Essence 30ml / 50ml / 100ml',
    priceMin: 102_400,
    note: `${PROMO}. Toko menjual tiga ukuran, jadi cek harga untuk ukuran yang kamu pilih`,
  },
  'some-by-mi-aha-bha-pha-30-days-miracle-toner': {
    was: 'Some By Mi AHA BHA PHA 30 Days Miracle Toner',
    title: 'Some By Mi AHA BHA PHA 30 Days Miracle Toner 150ml',
    priceMin: 148_520,
    note: `${VOUCHER}. Toko juga menjual isi 2, jadi cek varian yang kamu pilih`,
  },
  'whitelab-brightening-face-toner': {
    was: 'Whitelab Brightening Face Toner',
    title: 'Whitelab N-Dose+ 2.0 Intensive Brightening Essence Toner',
    priceMin: 47_010,
    note: VOUCHER,
  },
  'innisfree-jeju-orchid-eye-cream': {
    was: 'Innisfree Jeju Orchid Eye Cream',
    title: 'Innisfree Jeju Orchid Eye Cream 30ml',
    priceMin: 250_000,
    note: PROMO,
  },
  'whitelab-eye-cream': {
    was: 'Whitelab Eye Cream',
    title: 'Whitelab Eye Cream',
    priceMin: 57_000,
    note: `${PROMO}. Harga normalnya Rp 152.000`,
  },
  'lacoco-intensive-treatment-eye-serum': {
    was: 'Lacoco Intensive Treatment Eye Serum',
    title: 'Lacoco Intensive Treatment Eye Serum 15ml',
    priceMin: 134_000,
    note: `${PROMO}. Toko juga menjual paket, jadi cek varian yang kamu pilih`,
  },
  'pyunkang-yul-essence-toner': {
    was: 'Pyunkang Yul Essence Toner',
    title: 'Pyunkang Yul Essence Toner 200ml',
    priceMin: 146_200,
    note: VOUCHER,
  },
  'avoskin-your-skin-bae-niacinamide-12-centella': {
    was: 'Avoskin Your Skin Bae Niacinamide 12% + Centella',
    title: 'Avoskin Your Skin Bae Niacinamide 12% + Centella',
    priceMin: 103_340,
    note: `${VOUCHER}. Stok dengan harga diskon tinggal 2 saat itu`,
  },
  'azarine-radiant-luminous-serum': {
    was: 'Azarine Radiant Luminous Serum',
    title: 'Azarine Radiant Luminous Serum 20ml',
    priceMin: 43_000,
    note: VOUCHER,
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
  'wardah-uv-shield-spf30', // product gone
  'dear-me-beauty-skin-barrier-water-cream', // sold out
  'facetology-triple-care-sunscreen-spf40-pa', // sold out
  'nivea-sun-triple-protect-extra-radiance-spf50', // sold out, and it is a body sunscreen
  'skintific-amino-acid-ultra-gentle-cleansing-mousse', // sold out
  'benton-aloe-bha-skin-toner', // sold out
  'cetaphil-moisturizing-cream', // archived by the seller
  'dear-me-beauty-30-seconds-meltaway-cleansing-balm', // private seller, inactive for weeks, nothing sold
  'scarlett-shower-scrub', // product gone
  'wardah-renew-you-anti-aging-eye-cream', // archived by the seller
  'somethinc-glow-maker-aha-bha-pha-clarifying-treatment-toner', // sold out
  'true-to-skin-mugwort-cica-essence-toner', // sold out
  'hada-labo-gokujyun-ultimate-moisturizing-eye-cream', // sold out
  'somethinc-game-changer-tripeptide-eye-concentrate-gel', // sold out
  'skintific-360-crystal-massager-lifting-eye-cream', // repeats skintific-vit-c-eye-cream, which is cheaper
  'benton-air-fit-uv-defense-sun-cream-spf50', // link sells Skin Fit Mineral Sun Cream, sold out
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

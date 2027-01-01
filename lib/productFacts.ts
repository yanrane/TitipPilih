// Facts copied from the sources linked in each entry, checked on FACTS_CHECKED_AT.
// Add a product only after opening its BPOM record and its ingredient source, and after
// checking that the pack in our product photo is the same product.

export const FACTS_CHECKED_AT = '1 Januari 2027'

export interface Source {
  label: string
  url: string
}

export interface ProductFacts {
  /** Name, holder and pack sizes as registered at BPOM. */
  officialName: string
  holder: string
  /** Newest first. Older numbers can still be on packs in shops. */
  bpom: Source[]
  packs: string
  /** INCI list, items separated by ", ". Leave out when it may be another formula. */
  ingredients?: { list: string; source: Source }
  /** Replaces the general advice for the category. */
  usage?: { text: string; source: Source }
  /** Short answers to what people search for. Only what the sources above support. */
  questions?: { q: string; a: string }[]
}

const bpom = (label: string, id: string): Source => ({
  label,
  url: `https://cekbpom.pom.go.id/produk/${id}/01/detail`,
})

export const PRODUCT_FACTS: Partial<Record<string, ProductFacts>> = {
  'azarine-hydrasoothe-spf45': {
    officialName: 'Hydrasoothe Sunscreen Gel SPF 45 PA ++++',
    holder: 'WAHANA KOSMETIKA INDONESIA, PT',
    bpom: [bpom('NA18221701516', 'MAZA-3583192010')],
    packs: 'Tube 30 ml sampai 500 ml, termasuk 50 ml',
    ingredients: {
      list: 'Aqua, Glycerin, Propanediol, Ethylhexyl methoxycinnamate, Butyl methoxydibenzoylmethane, Aloe barbadensis juice extract, Portulaca oleracea extract, Sodium hyaluronate, Niacinamide, Cucumis sativus fruit extract, Tea camelia sinensis extract, Punica granatum fruit extract, Phenoxyethanol, Octocrylene, Butylene glycol, Sodium acrylates/C10-30 alkyl acrylates crosspolymer, Propolis, Piscea abies extract, Allantoin, Xanthan gum, Panthenol, Disodium EDTA, Lecithin',
      source: { label: 'Watsons Indonesia', url: 'https://www.watsons.co.id/id/azarine-azarine-hydrasoothe-sunscreen-gel-spf45-pa-50ml/p/BP_36163' },
    },
    questions: [
      {
        q: 'Apakah Azarine Hydrasoothe SPF45 memakai filter kimia atau fisik?',
        a: 'Filter yang tercantum adalah ethylhexyl methoxycinnamate, butyl methoxydibenzoylmethane, dan octocrylene. Ketiganya filter kimia (organik). Zinc oxide dan titanium dioxide tidak ada di daftar.',
      },
      {
        q: 'Apakah mengandung pewangi atau alkohol?',
        a: 'Daftar bahannya tidak mencantumkan fragrance, parfum, atau alkohol (ethanol). Ada beberapa ekstrak tumbuhan dan propolis, jadi tetap coba dulu di area kecil bila kulitmu sensitif.',
      },
    ],
  },
  'dear-me-beauty-skin-barrier-sunscreen-spf50-pa': {
    officialName: 'Skin Barrier Sunscreen Gel SPF 50+ PA++++',
    holder: 'GARLAND CANTIK INDONESIA, PT',
    bpom: [bpom('NA18251703327', 'MAZA-3583561515')],
    packs: 'Tube 10, 15, 20, 25, dan 40 ml, atau 10, 15, 20, 35, dan 40 g',
    ingredients: {
      list: 'Water, Zinc Oxide, Titanium Dioxide, Glycerin, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Aloe Ferox Leaf Juice Extract, Acrylates/Polytrimethylsiloxymethacrylate Copolymer, Polyquaternium-7, Propanediol, Isohexadecane, Sodium Hyaluronate, Ceramide NP, Chlorphenesin, Polysorbate 60, Acrylates Crosspolymer, Phenoxyethanol, Allantoin, Panthenol, Laureth-1 Phosphate, Ectoin, Potassium Hydroxide',
      source: { label: 'Skincarisma', url: 'https://www.skincarisma.com/products/dear-me-beauty/skin-barrier-sunscreen-gel-spf50-pa' },
    },
  },
  'cosrx-aloe-soothing-sun-cream-spf50-pa': {
    officialName: 'Aloe Soothing Sun Cream SPF50+ PA+++',
    holder: 'SOCIAL BELLA INDONESIA, PT',
    bpom: [bpom('NA26251700120', 'MAZA-3583555740'), bpom('NA26201700026', 'MAZA-263023')],
    packs: 'Tube 50 ml',
    ingredients: {
      list: 'Aqua/Water, Ethylhexyl Methoxycinnamate, Glycerin, Propylene Glycol, Dimethicone, Phenylbenzimidazole Sulfonic Acid, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Dicaprylyl Carbonate, Isoamyl p-Methoxycinnamate, Potassium Cetyl Phosphate, Alcohol, Butylene Glycol, Glyceryl Stearate, Titanium Dioxide, C14-22 Alcohols, Polymethyl Methacrylate, Cetearyl Alcohol, PEG-100 Stearate, Aloe Barbadensis Leaf Extract, Arginine, Silica, Sodium Hydroxide, C12-20 Alkyl Glucoside, Aluminum Hydroxide, Stearic Acid, Dimethicone/Vinyl Dimethicone Crosspolymer, Parfum/Fragrance, Phenoxyethanol, Caprylyl Glycol, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Carbomer, Dipotassium Glycyrrhizate, Xanthan Gum, Limonene, Tocopheryl Acetate, Disodium EDTA, Hexyl Cinnamal, Linalool, Benzyl Salicylate, Geraniol, Citronellol, Benzyl Benzoate, Citral, Benzyl Alcohol, Tocopherol',
      source: { label: 'K-Beauty Facts', url: 'https://kbeautyfacts.com/products/cosrx-aloe-soothing-sun-cream/' },
    },
  },
  'erha-acneact-witch-hazel-toner': {
    officialName: 'AcneAct Witch Hazel & Chamomile Acne Blemish Toner',
    holder: 'GENERO PHARMACEUTICALS, PT',
    bpom: [bpom('NA18221202277', 'MAZA-3583160613'), bpom('NA18231209329', 'MAZA-3583307642')],
    packs: 'Botol 100 ml dan 30 ml',
    ingredients: {
      list: 'Aqua, Glycerin, PEG-40 Hydrogenated Castor Oil, Zinc Gluconate, Allantoin, Methyl Gluceth-20, Panthenol, Propylene Glycol, Salicylic Acid, Xanthan Gum, Hamamelis Virginiana Extract, Methylparaben, Sodium Hydroxide, Disodium EDTA, Butylene Glycol, Ethanol, Fragrance, Aloe Barbadensis Leaf Extract, Matricaria (Chamomilla Recutita) Extract',
      source: { label: 'INKEEDecoder', url: 'https://inkeedecoder.com/products/erha-acne-act-witch-hazel-and-chamomile-acne-blemish-toner' },
    },
    usage: {
      text: 'Tuang ke telapak tangan yang bersih atau kapas, lalu tepuk perlahan di wajah yang sudah dibersihkan sampai meresap. Pakai pagi dan malam.',
      source: { label: 'ERHA Store', url: 'https://www.erhastore.co.id/brand/erha-acneact-witch-hazel-chamomile-acne-blemish-toner-100-ml-toner-wajah-jerawat' },
    },
  },
  'innisfree-jeju-orchid-eye-cream': {
    officialName: 'Jeju Orchid Eye Cream',
    holder: 'LANEIGE INDONESIA PACIFIC, PT',
    bpom: [bpom('NA26232000071', 'MAZA-3583320692')],
    packs: 'Pot 30, 10, dan 5 ml, serta sachet 1 ml',
    ingredients: {
      list: 'Water / Aqua / Eau, Butylene Glycol, Glycerin, Squalane, Cetyl Ethylhexanoate, Limnanthes Alba (Meadowfoam) Seed Oil, Copernicia Cerifera (Carnauba) Wax / Copernicia Cerifera Cera / Cire De Carnauba, Niacinamide, Cyclopentasiloxane, Butyrospermum Parkii (Shea) Butter, Glyceryl Stearate, Cyclohexasiloxane, C14-22 Alcohols, 1,2-Hexanediol, Arachidyl Alcohol, Palmitic Acid, Stearic Acid, Cetearyl Alcohol, PEG-100 Stearate, Propanediol, Behenyl Alcohol, Polyacrylate-13, C12-20 Alkyl Glucoside, Arachidyl Glucoside, Fragrance / Parfum, Polyisobutene, Hydrogenated Lecithin, Glyceryl Caprylate, Polyglyceryl-3 Methylglucose Distearate, Ethylhexylglycerin, Xanthan Gum, Disodium EDTA, Adenosine, Polysorbate 20, Sorbitan Isostearate, Avena Sativa (Oat) Kernel Extract, Caffeine, Hyaluronic Acid, Mannitol, Hexyl Cinnamal, Linalool, Betaine, Myristic Acid, Glucose, Orchid Extract, Lauric Acid, Phenoxyethanol, Copper Tripeptide-1, Tocopherol, Acetyl Tetrapeptide-5, Acetyl Tetrapeptide-11',
      source: { label: 'Innisfree Australia', url: 'https://au.innisfree.com/products/jeju-orchid-eye-cream-30ml-1' },
    },
    usage: {
      text: 'Pakai setelah krim wajah dan, di pagi hari, sebelum sunscreen. Tepuk pelan di sekitar mata dengan jari manis.',
      source: { label: 'Innisfree Australia', url: 'https://au.innisfree.com/products/jeju-orchid-eye-cream-30ml-1' },
    },
  },
  'isntree-hyaluronic-acid-toner': {
    officialName: 'Hyaluronic Acid Toner',
    holder: 'FAST BEAUTY INDONESIA, PT',
    bpom: [bpom('NA26261200979', 'MAZA-3583704747'), bpom('NA26230100556', 'MAZA-3583292332')],
    packs: 'Botol 200 ml dan 20 ml',
    ingredients: {
      list: 'Water, Propanediol, Pentylene Glycol, 1,2-Hexanediol, Sodium Hyaluronate, Trehalose, Caprylyl Glycol, Panthenol, Sodium PCA, Butylene Glycol, Betula Alba Juice, Portulaca Oleracea Extract, Glycerin, Hyaluronic Acid, Althaea Rosea Root Extract, Aloe Barbadensis Leaf Extract, Beta-Glucan, Hydrolyzed Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Sodium Hyaluronate Crosspolymer',
      source: { label: 'Isntree', url: 'https://isntree-global.com/products/isntree-hyaluronic-acid-toner-200ml' },
    },
    usage: {
      text: 'Setelah mencuci muka, tuang secukupnya ke kapas dan usapkan ke kulit. Tepuk pelan sampai meresap.',
      source: { label: 'Isntree', url: 'https://isntree-global.com/products/isntree-hyaluronic-acid-toner-200ml' },
    },
  },
  'joylab-gotta-matcha-hydrating-cleanser': {
    officialName: 'Gotta Matcha Hydrating + Low pH Cleanser',
    holder: 'AURA BEAUTY ASIA, PT',
    bpom: [bpom('NA18241208648', 'MAZA-3583457323')],
    packs: 'Tube 100 ml dan 10 ml, atau 100 g dan 10 g',
    // No ingredient list: the one we found lacks the betaine printed on the current pack.
    usage: {
      text: 'Ambil kira-kira seukuran koin dan ratakan dengan air di telapak tangan. Pijat ringan ke wajah, bilas, lalu keringkan.',
      source: { label: 'Nihonmart', url: 'https://nihonmart.id/joylab-gotta-matcha-facial-wash-100ml' },
    },
  },
  'somethinc-niacinamide-serum': {
    officialName: '5% Niacinamide+Moisture Sabi Beet Serum',
    holder: 'ROYAL PESONA INDONESIA, PT',
    bpom: [bpom('NA18200107871', 'MAZA-299824')],
    packs: 'Botol 1,5 ml sampai 40 ml, termasuk 20 ml, serta sachet 1,5 ml',
    ingredients: {
      list: 'Centella Asiatica Water, Niacinamide, Methylpropanediol, Betaine, Water, Glycerin, Polysorbate 20, Ammonium Acryloyldimethyltaurate/VP Copolymer, Polyglyceryl-10 Laurate, Tetrahydrocurcumin, Butylene Glycol, Xanthan Gum, Ethylhexylglycerin, Adenosine, Anthemis Nobilis Flower Extract, Beta Vulgaris (Beet) Root Extract, Allantoin, Caffeine, Tocopherol, 1,2-Hexanediol',
      source: { label: 'INCIDecoder (diunggah pengguna)', url: 'https://incidecoder.com/products/somethinc-5-niacinamide-moisture-sabi-beet-serum' },
    },
    questions: [
      {
        q: 'Berapa persen niacinamide di serum Somethinc ini?',
        a: '5%, sesuai nama yang terdaftar di BPOM. Somethinc juga mendaftarkan versi 10% dengan nama 10% Niacinamide + Moisture Sabi Beet Max Brightening Serum, jadi cek angka di botol sebelum membeli.',
      },
      {
        q: 'Apakah mengandung pewangi atau alkohol?',
        a: 'Daftar bahan yang kami temukan tidak mencantumkan fragrance, parfum, atau alkohol (ethanol). Ada ekstrak bunga chamomile, jadi hati-hati bila kamu alergi tanaman sejenisnya.',
      },
    ],
  },
  'skintific-5x-ceramide-barrier-moisturizer-gel': {
    officialName: '5X Ceramide Barrier Moisture Gel',
    holder: 'MAY SUN YVAN, PT',
    bpom: [
      bpom('NA18260108650', 'MAZA-3583657521'),
      bpom('NA11250100769', 'MAZA-3583552903'),
      bpom('NA18240108476', 'MAZA-3583419201'),
      bpom('NA11230100349', 'MAZA-3583293178'),
    ],
    packs: 'Pot 6 g sampai 100 g, termasuk 30 g',
    ingredients: {
      list: 'Aqua, Butylene Glycol, Hydrogenated Polyisobutene, Dimethicone, Glycerin, Propylene Glycol, 1,2-Hexanediol, Hydroxyacetophenone, PEG-400, Ammonium Acryloyldimethyltaurate/VP Copolymer, Hydrogenated Lecithin, Panthenol, Phytosteryl/Octyldodecyl Lauroyl Glutamate, Carbomer, Allantoin, PCA, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Squalane, Ceramide NP, Ceramide NS, Ceramide NG, Ceramide AS, Ceramide EOP, Ceramide AP, Sodium Hyaluronate, Hydrolyzed Collagen, Centella Asiatica Extract, Sodium Hydroxide, Hamamelis Virginiana (Witch Hazel) Extract, Trehalose, Ectoin, Sophora Flavescens Root Extract, Opuntia Ficus-Indica Stem Extract, Ophiopogon Japonicus Root Extract, Yeast Polysaccharides, Pentylene Glycol, Disodium EDTA-Copper, Polysorbate 60, T-Butyl Alcohol, Citrus Aurantium Amara (Bitter Orange) Flower Oil, Sorbitan Isostearate, Citrus Aurantium Bergamia (Bergamot) Fruit Oil, Citrus Medica Limonum (Lemon) Peel Oil',
      source: { label: 'INCIDecoder (diunggah pengguna)', url: 'https://incidecoder.com/products/skintific-5x-ceramide-barrier-moisturizer-gel' },
    },
    questions: [
      {
        q: 'Apa beda versi biasa dan Light Texture?',
        a: 'Keduanya terdaftar terpisah di BPOM dan daftar bahannya berbeda. Di kemasan, versi Light Texture ditujukan untuk kulit normal sampai berminyak. Data BPOM dan daftar bahan di halaman ini untuk versi biasa.',
      },
      {
        q: 'Apakah aman untuk kulit sensitif?',
        a: 'Kami tidak bisa memastikannya. Daftar bahannya memuat tiga minyak jeruk (bitter orange, bergamot, dan lemon) yang bisa mengiritasi sebagian orang. Coba dulu di area kecil.',
      },
    ],
  },
  // The pack on sale says Corrector; the older Dark Spot & Brightening Serum is another record.
  'wardah-crystal-secret-dark-spot-brightening-serum': {
    officialName: 'Crystal Secret Dark Spot Corrector Serum',
    holder: 'PARAGON TECHNOLOGY AND INNOVATION, PT',
    bpom: [bpom('NA18261903181', 'MAZA-3583699437')],
    packs: 'Botol pump 20 ml',
    ingredients: {
      list: 'Aqua, Glycerin, Cyclopentasiloxane, Niacinamide, Dimethicone, Butylene Glycol, Aluminum Starch Octenylsuccinate, Pentylene Glycol, Trehalose, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Polymethyl Methacrylate, Phenoxyethanol, Cetearyl Dimethicone Crosspolymer, Bisabolol, Chlorphenesin, Glyceryl Polyacrylate, Disodium EDTA, Sodium Hydroxide, Fragrance, 1,2-Hexanediol, Caprylyl Glycol, Tranexamoyl Dipeptide-23, Alpha-Arbutin, Leontopodium Alpinum Extract, Citric Acid, Potassium Sorbate, Sodium Benzoate',
      source: { label: 'INCIDecoder (diunggah pengguna)', url: 'https://incidecoder.com/products/wardah-crystal-secret-dark-spot-corrector-serum' },
    },
    questions: [
      {
        q: 'Apa beda Dark Spot Corrector dan Dark Spot & Brightening Serum?',
        a: 'BPOM mencatat keduanya sebagai produk terpisah. Kemasan yang dijual di toko yang kami tautkan bertuliskan Dark Spot Corrector Serum, jadi data di halaman ini memakai versi itu. Cocokkan nama di botol saat barang datang.',
      },
      {
        q: 'Apa bahan pencerahnya?',
        a: 'Daftar bahannya memuat niacinamide, tranexamoyl dipeptide-23, alpha-arbutin, dan ekstrak edelweiss (Leontopodium alpinum).',
      },
      {
        q: 'Apakah flek bisa hilang dalam 7 hari?',
        a: 'Jangan jadikan patokan. Angka itu klaim di gambar toko, dan kami belum menemukan atau memeriksa buktinya. Hasil tiap orang berbeda, dan sunscreen tetap perlu dipakai setiap pagi.',
      },
    ],
  },
  'some-by-mi-aha-bha-pha-30-days-miracle-toner': {
    officialName: 'AHA-BHA-PHA 30 Days Miracle Toner',
    holder: 'JNB COSMAP INDONESIA, PT',
    bpom: [bpom('NA26261200002 (Ver2)', 'MAZA-3583588089'), bpom('NA26231200917', 'MAZA-3583311417')],
    packs: 'Botol 6, 30, 100, dan 150 ml, serta sachet 1,5 ml',
    // No ingredient list: the one we found is from 2020, before the Ver2 registration.
    questions: [
      {
        q: 'Apa beda versi lama dan Ver2?',
        a: 'BPOM mencatat dua pendaftaran, dan yang terbaru bernama Ver2. Kami belum menemukan penjelasan resmi tentang perbedaan isinya. Cocokkan nomor BPOM dan daftar bahan di botol yang kamu terima.',
      },
      {
        q: 'Apakah kulit membaik dalam 30 hari?',
        a: '"30 Days Miracle" adalah nama produk, bukan jaminan hasil. Kami belum menguji produk ini.',
      },
    ],
  },
  // Added through the admin form; the slug comes from the product name typed there.
  'hanasui-pdrn-bright-c-sunscreen-serum-spf-50-pa-30ml': {
    officialName: 'Bright-C Sunscreen Serum',
    holder: 'Eka Jaya Internasional, PT',
    bpom: [bpom('NA18261701118', 'MAZA-3583629714')],
    packs: 'Tube 30 ml sampai 110 ml',
    ingredients: {
      list: 'Aqua, Ethylhexyl Methoxycinnamate, Niacinamide, Centella Asiatica Extract, Titanium Dioxide, Butyl Methoxydibenzoylmethane, Neopentyl Glycol Diheptanoate, Propylene Glycol, Phenoxyethanol, Butylene Glycol, Glycerin, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol, Polyglyceryl-10 Isostearate, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Sodium Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Biosaccharide gum-1, C15-19 Alkane, Allantoin, Aluminum Hydroxide, Bisabolol, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Octocrylene, Undecylenoyl Xanthan Gum, Triethoxycaprylylsilane, Polyester-7, Tocopheryl Acetate, Disodium EDTA, Ethylhexyl Triazone, Silica, Ethylhexylglycerin, Decyl Glucoside, C13-16 Isoparaffin, Lauryl Glucoside, Methyl Methacrylate Crosspolymer, Heptyl Undecylenate, Lecithin, Ethoxydiglycol, Glyceryl Caprylate, Simethicone, Thermus Thermophillus Ferment, PEG-40 Hydrogenated Castor Oil, Ascorbyl Glucoside, Xanthan Gum, 1,2-Hexanediol, Dioscorea Japonica Root Extract, Hibiscus Sabdariffa Flower Extract, Mentha Haplocalix Extract, Viola Mandshurica Flower Extract, Benzyl Alcohol, Ferulic Acid, Sodium DNA, Pisum Sativum Seed Extract, Chondrus Crispus Extract, Triticum Vulgare Germ Extract, Chenopodium Quinoa Seed Extract, Benzoic Acid, Dehydroacetic Acid, Potassium Sorbate, Sodium Benzoate, Citric Acid',
      source: { label: 'Watsons Indonesia', url: 'https://www.watsons.co.id/en/hanasui-pdrn-bright-c-sunscreen-serum-30ml/p/BP_78889' },
    },
  },
}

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

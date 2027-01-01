'use client'

import { useState, useMemo } from 'react'
import type { ProductCardProps } from '@/types'
import { SidebarFilter, type FilterState } from './SidebarFilter'
import { SortBar, type SortOption } from './SortBar'
import { ProductGrid } from './ProductGrid'

// Each option matches words in the product title, the only product text we have.
const SUB_KATEGORI: Record<string, RegExp> = {
  Niacinamide: /niacinamide|nicotinamide/i,
  'Vitamin C': /vitamin\s*c|vit\s*c/i,
  Retinol: /retinol/i,
  'AHA/BHA/PHA': /\b(aha|bha|pha)\b/i,
  Ceramide: /ceramide|cera-/i,
  'Hyaluronic Acid': /hyaluronic/i,
  'Centella / Cica': /centella|cica\b/i,
  Mugwort: /mugwort|cera-mug/i,
  Brightening: /bright|glow|lightening|whitening/i,
  Acne: /acne|pimple/i,
  Gel: /\bgel\b/i,
  Gentle: /gentle/i,
  'SPF50+': /SPF\s?50/i,
  'PA++++': /PA\+{4}/,
}

const PRICE_STEP = 5_000

interface KategoriContentProps {
  products: ProductCardProps[]
}

export function KategoriContent({ products }: KategoriContentProps) {
  // Only offer options that narrow this category down.
  const subKategoriOptions = Object.keys(SUB_KATEGORI).filter((label) => {
    const count = products.filter((p) => SUB_KATEGORI[label].test(p.title)).length
    return count > 0 && count < products.length
  })
  const maxPrice =
    Math.ceil(Math.max(PRICE_STEP, ...products.map((p) => p.priceMin)) / PRICE_STEP) * PRICE_STEP

  const [filters, setFilters] = useState<FilterState>({
    subKategori: [],
    priceMin: 0,
    priceMax: maxPrice,
  })
  const [sort, setSort] = useState<SortOption>('terbaru')

  const filtered = useMemo(() => {
    let result = products.filter(
      (p) =>
        p.priceMin >= filters.priceMin &&
        p.priceMin <= filters.priceMax &&
        (filters.subKategori.length === 0 ||
          filters.subKategori.some((label) => SUB_KATEGORI[label].test(p.title))),
    )
    // 'terbaru' is the source order: the query sorts by createdAt, newest first.
    if (sort === 'harga_terendah') {
      result = [...result].sort((a, b) => a.priceMin - b.priceMin)
    } else if (sort === 'harga_tertinggi') {
      result = [...result].sort((a, b) => b.priceMin - a.priceMin)
    }
    return result
  }, [products, filters, sort])

  return (
    <div className="flex flex-col gap-4">
      <SortBar
        sort={sort}
        onSortChange={setSort}
        totalCount={filtered.length}
      />

      <div className="flex gap-6 items-start">
        {/* Desktop sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <SidebarFilter
            subKategoriOptions={subKategoriOptions}
            filters={filters}
            onFilterChange={setFilters}
            maxPrice={maxPrice}
          />
        </div>

        {/* Main content area */}
        <div className="flex flex-col gap-6 flex-1 min-w-0">
          {/* Mobile filter trigger */}
          <div className="lg:hidden">
            <SidebarFilter
              subKategoriOptions={subKategoriOptions}
              filters={filters}
              onFilterChange={setFilters}
            maxPrice={maxPrice}
              mobile
            />
          </div>

          <ProductGrid products={filtered} />
        </div>
      </div>
    </div>
  )
}

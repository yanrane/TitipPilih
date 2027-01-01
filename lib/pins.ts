import type { Guide } from '@/lib/guides'
import type { CategorySlug } from '@/types'

// Pinterest reads one RSS feed per board and turns new items into Pins by itself, so the feed
// decides the pace: an item appears only once its slot has passed.

const BASE_URL = 'https://titippilih.id'
const PER_DAY = 3
/** 08:00 WIB. Move this to the day the feeds are connected, or the backlog goes out at once. */
export const PINS_START = new Date('2027-01-09T01:00:00Z')

export const BOARDS = {
  serum: 'Serum',
  sunscreen: 'Sunscreen',
  perawatan: 'Pelembap & Pembersih',
  panduan: 'Panduan Skincare',
} as const
export type Board = keyof typeof BOARDS

/** Pages Google already shows, so people are looking for them. */
const FIRST = [
  'somethinc-niacinamide-serum',
  'skintific-5x-ceramide-barrier-moisturizer-gel',
  'wardah-crystal-secret-dark-spot-brightening-serum',
  'some-by-mi-aha-bha-pha-30-days-miracle-toner',
  'azarine-hydrasoothe-spf45',
]

interface PinProduct {
  slug: string
  title: string
  category: CategorySlug
}

export interface Pin {
  slug: string
  title: string
  description: string
  board: Board
  date: Date
}

export const boardOf = (category: CategorySlug): Board =>
  category === 'serum' || category === 'sunscreen' ? category : 'perawatan'

/**
 * Guides first, then the searched products, then the rest.
 * ponytail: dates follow list order, so a new guide delays later pins by one slot. Store dates
 * in the database if the order ever has to be fixed.
 */
export function schedulePins(
  guides: Pick<Guide, 'slug' | 'title' | 'description'>[],
  products: PinProduct[],
): Pin[] {
  const rank = ({ slug }: PinProduct) => (FIRST.includes(slug) ? FIRST.indexOf(slug) : FIRST.length)
  const sorted = [...products].sort((a, b) => rank(a) - rank(b) || a.slug.localeCompare(b.slug))

  return [
    ...guides.map(({ slug, title, description }) => ({ slug, title, description, board: 'panduan' as Board })),
    ...sorted.map(({ slug, title, category }) => ({
      slug,
      title,
      description: `${title}: cek kandungan, harga satuan, cara pakai, dan pembandingnya. Disusun dari data, belum kami uji.`,
      board: boardOf(category),
    })),
  ].map((pin, index) => ({
    ...pin,
    date: new Date(PINS_START.getTime() + (Math.floor(index / PER_DAY) * 24 + (index % PER_DAY) * 5) * 3_600_000),
  }))
}

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function pinFeed(board: Board, pins: Pin[], now: Date): string {
  const items = pins
    .filter((pin) => pin.board === board && pin.date <= now)
    .map((pin) => {
      const page = `${BASE_URL}/review/${pin.slug}`
      const link = `${page}?utm_source=pinterest&utm_medium=social&utm_campaign=pin-${board}`
      return `<item>
<title>${escapeXml(pin.title)}</title>
<link>${escapeXml(link)}</link>
<guid isPermaLink="false">${page}</guid>
<pubDate>${pin.date.toUTCString()}</pubDate>
<description>${escapeXml(`${pin.description} Halaman memuat link afiliasi.`)}</description>
<enclosure url="${BASE_URL}/pin/${pin.slug}" type="image/png" length="0"/>
</item>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${escapeXml(`TitipPilih: ${BOARDS[board]}`)}</title>
<link>${BASE_URL}</link>
<description>Skincare dibandingkan dari kandungan dan harga.</description>
<language>id</language>
${items.join('\n')}
</channel></rss>`
}

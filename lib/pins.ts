import type { Guide } from '@/lib/guides'
import type { CategorySlug } from '@/types'

// Pinterest reads one RSS feed per board and turns new items into Pins by itself, so the feed
// decides the pace: an item appears only once its slot has passed.

const BASE_URL = 'https://titippilih.id'
const PER_DAY = 3
/** 08:00 WIB, three days before the feeds were connected so that each one starts with a pin. */
export const PINS_START = new Date('2026-12-30T01:00:00Z')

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

/** Pinned on 1 January 2027, then pushed out of the feed by newer guides. Listing them again would pin them twice. */
const ALREADY_PINNED = [
  'wardah-crystal-secret-dark-spot-brightening-serum',
  'some-by-mi-aha-bha-pha-30-days-miracle-toner',
  'azarine-hydrasoothe-spf45',
  'avoskin-advanced-action-eye-ampoule',
]

/**
 * Place in the queue for guides added once pinning had begun (0 = PINS_START, three a day).
 * Give each new guide a slot that is still in the future, so published pins keep their dates.
 */
export const GUIDE_SLOTS: Partial<Record<string, number>> = {
  'sunscreen-kulit-berminyak': 9,
  'rangkaian-skincare-hemat': 10,
}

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
 * Guides first, then the searched products, then the rest; guides with a slot go to that slot.
 * ponytail: dates follow list order, so a product added or hidden still moves the pins after it.
 * Store dates in the database if products start changing often.
 */
export function schedulePins(
  guides: Pick<Guide, 'slug' | 'title' | 'description'>[],
  products: PinProduct[],
): Pin[] {
  const rank = ({ slug }: PinProduct) => (FIRST.includes(slug) ? FIRST.indexOf(slug) : FIRST.length)
  const sorted = products.filter((p) => !ALREADY_PINNED.includes(p.slug)).sort((a, b) => rank(a) - rank(b) || a.slug.localeCompare(b.slug))

  const guidePins = guides.map(({ slug, title, description }) => ({ slug, title, description, board: 'panduan' as Board }))

  const queue = [
    ...guidePins.filter((pin) => GUIDE_SLOTS[pin.slug] === undefined),
    ...sorted.map(({ slug, title, category }) => ({
      slug,
      title,
      description: `${title}: cek kandungan, harga satuan, cara pakai, dan pembandingnya. Disusun dari data, belum kami uji.`,
      board: boardOf(category),
    })),
  ]
  for (const pin of guidePins) {
    const slot = GUIDE_SLOTS[pin.slug]
    if (slot !== undefined) queue.splice(slot, 0, pin)
  }

  return queue.map((pin, index) => ({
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

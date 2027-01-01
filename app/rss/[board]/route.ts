import { getAllProducts } from '@/lib/db/products'
import { GUIDES } from '@/lib/guides'
import { BOARDS, pinFeed, schedulePins, type Board } from '@/lib/pins'

// Per request, like the sitemap: items appear on time and a DB outage gives a 500, not an empty feed.
export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ board: string }> }) {
  const { board } = await params
  if (!Object.hasOwn(BOARDS, board)) return new Response('Not found', { status: 404 })

  const pins = schedulePins(GUIDES, await getAllProducts())
  return new Response(pinFeed(board as Board, pins, new Date()), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}

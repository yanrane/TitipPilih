import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { findReviewBySlug } from '@/lib/db/reviews'
import { getGuide } from '@/lib/guides'
import { boardOf } from '@/lib/pins'
import { getCategoryNoun } from '@/lib/productNotes'
import type { CategorySlug } from '@/types'

// Pinterest image. Drawn, not photographed: no shop photos, prices that go stale, or promised results.

// ImageResponse cannot read woff2, so these are static cuts of app/fonts/PlusJakartaSans.woff2.
const fonts = Promise.all([
  readFile(join(process.cwd(), 'app/fonts/PlusJakartaSans-Medium.ttf')),
  readFile(join(process.cwd(), 'app/fonts/PlusJakartaSans-Bold.ttf')),
])

const COLORS = { serum: '#D9435E', sunscreen: '#E07B1A', perawatan: '#1F8577', panduan: '#5B4690' }

/** Generic packs in the shape the category usually comes in, without any brand. */
function Pack({ category, color }: { category: CategorySlug; color: string }) {
  const body = { fill: '#FFF8F5' }
  const cap = { fill: '#1E1B24' }
  if (category === 'serum' || category === 'toner') {
    return (
      <svg width="400" height="520" viewBox="0 0 400 520">
        <rect x="172" y="10" width="56" height="100" rx="26" {...cap} />
        <rect x="152" y="100" width="96" height="62" rx="10" {...cap} />
        <rect x="100" y="172" width="200" height="330" rx="36" {...body} />
        <rect x="150" y="330" width="100" height="14" rx="7" fill={color} />
        <rect x="165" y="362" width="70" height="14" rx="7" fill={color} opacity="0.5" />
      </svg>
    )
  }
  if (category === 'sunscreen' || category === 'cleanser') {
    return (
      <svg width="400" height="520" viewBox="0 0 400 520">
        <path d="M92 20H308L282 420H118Z" {...body} />
        <rect x="92" y="20" width="216" height="30" fill="#1E1B24" opacity="0.15" />
        <rect x="126" y="420" width="148" height="86" rx="14" {...cap} />
        <rect x="150" y="200" width="100" height="14" rx="7" fill={color} />
        <rect x="165" y="232" width="70" height="14" rx="7" fill={color} opacity="0.5" />
      </svg>
    )
  }
  return (
    <svg width="400" height="520" viewBox="0 0 400 520">
      <rect x="40" y="170" width="320" height="96" rx="20" {...cap} />
      <path d="M56 274H344V440Q344 502 282 502H118Q56 502 56 440Z" {...body} />
      <rect x="150" y="360" width="100" height="14" rx="7" fill={color} />
      <rect x="165" y="392" width="70" height="14" rx="7" fill={color} opacity="0.5" />
    </svg>
  )
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = getGuide(slug)
  const review = guide ? null : await findReviewBySlug(slug)
  if (!guide && !review) return new Response('Not found', { status: 404 })

  const [medium, bold] = await fonts
  const title = guide?.title ?? review!.title
  const category = guide?.category ?? review!.category
  const color = COLORS[guide ? 'panduan' : boardOf(category)]
  const active = review?.ingredients[0]
  const point = guide
    ? guide.description
    : active
      ? `${active.name}: ${active.what}`
      : `Cek kandungan, harga satuan, dan ${getCategoryNoun(category)} pembandingnya.`

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#FFF8F5', color: '#1E1B24', fontFamily: 'Jakarta' }}>
        <div style={{ display: 'flex', height: 640, alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 50, background: color }}>
          <Pack category={category} color={color} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between', padding: '56px 70px 60px' }}>
          <div style={{ display: 'flex', fontSize: title.length > 60 ? 64 : 78, lineHeight: 1.12, fontWeight: 800, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: 'flex', fontSize: 38, lineHeight: 1.4 }}>{point}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', fontSize: 48, fontWeight: 800, color }}>titippilih.id</div>
            <div style={{ display: 'flex', fontSize: 28, color: '#5B5563' }}>Ilustrasi. Dari data, belum diuji</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1000,
      height: 1500,
      fonts: [
        { name: 'Jakarta', data: medium, weight: 500, style: 'normal' },
        { name: 'Jakarta', data: bold, weight: 800, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=86400' },
    },
  )
}

import assert from 'node:assert/strict'
import { GUIDES } from '../lib/guides'
import { GUIDE_SLOTS, pinFeed, PINS_START, schedulePins } from '../lib/pins'

const guides = [{ slug: 'g', title: 'Panduan <A> & B', description: 'Isi' }]
const products = [
  { slug: 'a-toner', title: 'A Toner', category: 'toner' as const },
  { slug: 'b-serum', title: 'B Serum', category: 'serum' as const },
  { slug: 'somethinc-niacinamide-serum', title: 'Somethinc', category: 'serum' as const },
]
const pins = schedulePins(guides, products)
assert.deepEqual(pins.map((p) => p.slug), ['g', 'somethinc-niacinamide-serum', 'a-toner', 'b-serum'])
assert.deepEqual(pins.map((p) => p.board), ['panduan', 'serum', 'perawatan', 'serum'])

// Three a day: the fourth pin waits for the next morning.
const hours = pins.map((p) => (p.date.getTime() - PINS_START.getTime()) / 3_600_000)
assert.deepEqual(hours, [0, 5, 10, 24])

const count = (xml: string) => xml.split('<item>').length - 1
assert.equal(count(pinFeed('serum', pins, new Date(PINS_START.getTime() - 1))), 0)
assert.equal(count(pinFeed('serum', pins, new Date(PINS_START.getTime() + 6 * 3_600_000))), 1)
assert.equal(count(pinFeed('serum', pins, new Date(PINS_START.getTime() + 24 * 3_600_000))), 2)

const guideXml = pinFeed('panduan', pins, PINS_START)
assert.match(guideXml, /Panduan &lt;A&gt; &amp; B/)
assert.match(guideXml, /utm_source=pinterest&amp;utm_medium=social/)
assert.match(guideXml, /link afiliasi/)

// Published pins keep their dates: later guides take their slot, and nothing is pinned twice.
const many = Array.from({ length: 12 }, (_, i) => ({ slug: `p${i + 10}`, title: 'P', category: 'serum' as const }))
const live = schedulePins(GUIDES, [...many, { slug: 'azarine-hydrasoothe-spf45', title: 'A', category: 'sunscreen' }])
assert.ok(live.every((pin) => pin.slug !== 'azarine-hydrasoothe-spf45'))
for (const { slug } of GUIDES.slice(7)) {
  assert.ok(GUIDE_SLOTS[slug] !== undefined, `${slug} needs a slot in GUIDE_SLOTS`)
  assert.equal(live.findIndex((pin) => pin.slug === slug), GUIDE_SLOTS[slug])
}
console.log('pins ok')

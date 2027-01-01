// Menambah produk dari daftar JSON ke katalog lewat POST /api/products.
//   npx tsx scripts/tambah-produk.ts <daftar.json>            periksa saja
//   npx tsx scripts/tambah-produk.ts <daftar.json> --tayang   kirim ke situs
// Token dibaca dari env TITIPILIH_API_TOKEN, atau Keychain "TitipPilih admin".
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { isAllowedImageHost } from '../lib/imageHosts'
import { createProductSchema } from '../lib/productSchema'

const AFFILIATE_ID = '11350100934'
// ponytail: batas tetap supaya daftar yang keliru tidak membanjiri katalog; naikkan bila perlu
const MAX_ITEMS = 10

export interface Existing { title: string; affiliateUrl: string }

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** Shop and item ID from a full Shopee product link, or null. */
export function shopeeIds(link: string): { ids: string; name: string } | null {
  try {
    const url = new URL(link)
    if (url.protocol !== 'https:' || url.hostname !== 'shopee.co.id') return null
    const match = decodeURIComponent(url.pathname).match(/^\/(.+)-i\.(\d+)\.(\d+)$/)
    return match && { name: match[1], ids: `${match[2]}/${match[3]}` }
  } catch {
    return null
  }
}

/** Shopee's documented self-built link: https://help.shopee.sg/portal/10/article/171184 */
export function affiliateLink(ids: string): string {
  const params = new URLSearchParams({
    origin_link: `https://shopee.co.id/product/${ids}`,
    affiliate_id: AFFILIATE_ID,
  })
  return `https://s.shopee.co.id/an_redir?${params}`
}

/** Returns the API body, or the reasons this item is held back. */
export function prepare(item: unknown, existing: Existing[]): { body: object; title: string; ids: string; image: string } | { errors: string[] } {
  if (typeof item !== 'object' || item === null) return { errors: ['bukan objek'] }
  const { nama, harga, rating, kategori, gambar, link } = item as Record<string, unknown>
  const product = shopeeIds(String(link ?? ''))
  if (!product) return { errors: ['link harus link produk Shopee lengkap: https://shopee.co.id/Nama-Produk-i.123.456'] }

  const errors: string[] = []
  // The schema defaults a missing category and allows no image; an unattended run must not.
  if (!kategori) errors.push('kategori wajib diisi')
  if (!gambar) errors.push('gambar wajib diisi')

  const parsed = createProductSchema.safeParse({
    nama, harga, rating, img: gambar, categorySlug: kategori, affiliateUrl: affiliateLink(product.ids),
  })
  if (!parsed.success) {
    errors.push(...parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`))
    return { errors }
  }

  const title = parsed.data.nama
  if (!normalize(product.name).includes(normalize(title.split(/\s+/)[0]))) {
    errors.push(`merek "${title.split(/\s+/)[0]}" tidak ada di nama produk pada link`)
  }
  const sameItem = new RegExp(`\\D${product.ids.replace('/', '[/.]')}(?!\\d)`)
  const twin = existing.find(
    (p) => normalize(p.title) === normalize(title) || sameItem.test(decodeURIComponent(p.affiliateUrl)),
  )
  if (twin) errors.push(`sudah ada di katalog: ${twin.title}`)

  return errors.length ? { errors } : { body: parsed.data, title, ids: product.ids, image: parsed.data.img! }
}

/** A well-formed image address can still be dead, which would publish a product without a photo. */
export async function imageError(image: string, base: string, get: typeof fetch = fetch): Promise<string | null> {
  try {
    // Check the address as fetch resolves it, and never follow it elsewhere.
    const url = new URL(image, base)
    const trusted = url.origin === new URL(base).origin || (url.protocol === 'https:' && isAllowedImageHost(url.hostname))
    if (!trusted) return 'gambar dari situs yang tidak diizinkan'
    const response = await get(url, { redirect: 'error', signal: AbortSignal.timeout(20_000) })
    await response.body?.cancel()
    const type = response.headers.get('content-type') ?? ''
    return response.ok && type.startsWith('image/') ? null : `gambar tidak bisa dibuka (${response.status} ${type})`
  } catch {
    return 'gambar tidak bisa dibuka'
  }
}

function readToken(): string {
  if (process.env.TITIPILIH_API_TOKEN) return process.env.TITIPILIH_API_TOKEN
  return execFileSync('security', ['find-generic-password', '-s', 'TitipPilih admin', '-w'], { encoding: 'utf8' }).trim()
}

async function main() {
  const file = process.argv[2]
  const publish = process.argv.includes('--tayang')
  const base = process.env.TITIPPILIH_URL ?? 'https://titippilih.id'
  const items: unknown = JSON.parse(readFileSync(file, 'utf8'))
  if (!Array.isArray(items) || items.length > MAX_ITEMS) throw new Error(`Daftar harus array berisi maksimal ${MAX_ITEMS} produk`)

  const headers = { Authorization: `Bearer ${readToken()}`, 'Content-Type': 'application/json' }
  // An empty body is refused with 400 only after the token is accepted; GET would answer either way.
  const probe = await fetch(`${base}/api/products`, { method: 'POST', headers, body: '{}' })
  if (probe.status !== 400) throw new Error(`Token ditolak atau situs bermasalah (${probe.status})`)
  const catalog = await (await fetch(`${base}/api/products?limit=500`, { headers })).json()
  const existing: Existing[] = catalog.products
  // The API caps the list at 500; past that a duplicate could go unseen.
  if (!Array.isArray(existing) || existing.length >= 500) throw new Error('Katalog tidak terbaca lengkap')

  let held = 0
  for (const [index, item] of items.entries()) {
    const label = `${index + 1}. ${(item as { nama?: string } | null)?.nama ?? '(tanpa nama)'}`
    const result = prepare(item, existing)
    const badImage = 'errors' in result ? null : await imageError(result.image, base)
    if ('errors' in result || badImage) {
      held++
      console.log(`DITAHAN ${label}: ${'errors' in result ? result.errors.join('; ') : badImage}`)
      continue
    }
    existing.push({ title: result.title, affiliateUrl: affiliateLink(result.ids) })
    if (!publish) {
      console.log(`LOLOS ${label}`)
      continue
    }
    const response = await fetch(`${base}/api/products`, { method: 'POST', headers, body: JSON.stringify(result.body) })
    const data = await response.json()
    if (data.ok) console.log(`TAYANG ${label}: ${base}/review/${data.slug}`)
    else {
      held++
      console.log(`GAGAL ${label}: ${data.message}`)
    }
  }
  process.exitCode = held ? 1 : 0
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error: Error) => {
    console.error(`BERHENTI: ${error.message}`)
    process.exitCode = 1
  })
}

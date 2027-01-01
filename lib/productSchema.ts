import { z } from 'zod'
import { isAllowedImageHost } from '@/lib/imageHosts'

export const CATEGORY_SLUGS = [
  'serum', 'moisturizer', 'sunscreen', 'cleanser', 'toner', 'eyecare', 'bodycare',
] as const

const MARKETPLACE_DOMAINS = ['shopee.co.id', 'tokopedia.com', 'tokopedia.link', 'lazada.co.id']

function parseHttps(value: string): URL | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

const affiliateUrl = z
  .string()
  .trim()
  .refine((value) => {
    const host = parseHttps(value)?.hostname
    return MARKETPLACE_DOMAINS.some((domain) => host === domain || host?.endsWith(`.${domain}`))
  }, 'Harus URL https Shopee, Tokopedia, atau Lazada, mis. https://s.shopee.co.id/xxxx')

const image = z
  .string()
  .trim()
  .refine((value) => {
    if (value === '' || /^\/(?!\/)[^\\\x00-\x1f]*$/.test(value)) return true
    const url = parseHttps(value)
    return url !== null && isAllowedImageHost(url.hostname)
  }, 'Harus path lokal (/product-images/...) atau URL https dari host di lib/imageHosts.ts')

// Upper bound is Postgres INTEGER, which stores the price.
const rupiah = z.number().int().positive().max(2_147_483_647)

const fields = {
  nama: z.string().trim().min(3).max(200),
  harga: rupiah,
  hargaMax: rupiah.nullable(),
  rating: z.number().min(0).max(5), // caller scale 0–5, stored as 0–10
  affiliateUrl,
  img: image,
  categorySlug: z.enum(CATEGORY_SLUGS),
  trending: z.boolean(),
}

/** `url` is the original field name; keep accepting it as an alias of `affiliateUrl`. */
function acceptUrlAlias(body: unknown): unknown {
  if (typeof body !== 'object' || body === null || !('url' in body)) return body
  const { url, ...rest } = body
  return { affiliateUrl: url, ...rest }
}

export const createProductSchema = z.preprocess(
  acceptUrlAlias,
  z
    .object({
      ...fields,
      hargaMax: fields.hargaMax.optional(),
      img: fields.img.optional(),
      categorySlug: fields.categorySlug.default('serum'),
      trending: fields.trending.optional(),
    })
    .refine((p) => p.hargaMax == null || p.hargaMax >= p.harga, {
      path: ['hargaMax'],
      message: 'hargaMax tidak boleh lebih kecil dari harga',
    }),
)

export const updateProductSchema = z.preprocess(
  acceptUrlAlias,
  z
    .object(fields)
    .partial()
    .refine((p) => Object.values(p).some((value) => value !== undefined), {
      message: `Isi minimal satu field: ${Object.keys(fields).join(', ')}`,
    }),
)

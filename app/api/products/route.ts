import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import type { Product } from '@prisma/client'
import type { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { isBearerTokenAuthorized } from '@/lib/productApiAuth'
import { createProductSchema, updateProductSchema } from '@/lib/productSchema'
import { applyProductFixes } from '@/lib/productFixes'
import { toPublicProduct } from '@/lib/publicProduct'

// ─── helpers ────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

function isAuthorized(req: NextRequest): boolean {
  return isBearerTokenAuthorized(
    req.headers.get('authorization'),
    req.headers.get('x-admin-token'),
  )
}

async function parseBody<T extends z.ZodType>(
  req: NextRequest,
  schema: T,
): Promise<{ data: z.output<T> } | { error: NextResponse }> {
  let json: unknown
  try {
    json = await req.json()
  } catch {
    return {
      error: NextResponse.json({ ok: false, message: 'Body tidak valid (JSON required)' }, { status: 400 }),
    }
  }
  const result = schema.safeParse(json)
  if (result.success) return { data: result.data }

  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || '(body)',
    message: issue.message,
  }))
  return {
    error: NextResponse.json(
      { ok: false, message: errors.map((e) => `${e.field}: ${e.message}`).join('; '), errors },
      { status: 400 },
    ),
  }
}

// ─── POST /api/products ──────────────────────────────────────────────────────
// Creates a product, or updates it when the affiliateUrl is already in the catalog.

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }

  const parsed = await parseBody(req, createProductSchema)
  if ('error' in parsed) return parsed.error
  const { nama, harga, hargaMax, rating, affiliateUrl, img, categorySlug, trending } = parsed.data
  const normalizedRating = rating * 2

  try {
    // Upsert by affiliateUrl
    const existing = await prisma.product.findFirst({ where: { affiliateUrl } })

    if (existing) {
      const updated = await updateProduct(existing, {
        priceMin: harga,
        rating: normalizedRating,
        ...(hargaMax !== undefined && { priceMax: hargaMax }),
        ...(trending !== undefined && { trending }),
      })
      if (!updated) return invalidPriceRange()
      return NextResponse.json({
        ok: true,
        action: 'updated' as const,
        id: updated.id,
        slug: updated.slug,
        message: `Produk "${updated.title}" berhasil diperbarui`,
      })
    }

    const categoryExists = await prisma.category.findUnique({ where: { slug: categorySlug } })
    if (!categoryExists) {
      return NextResponse.json(
        { ok: false, message: `Category "${categorySlug}" tidak ditemukan` },
        { status: 422 },
      )
    }

    // Generate unique slug
    const baseSlug = slugify(nama) || 'produk'
    let slug = baseSlug
    let attempt = 1
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${attempt++}`
    }

    const created = await prisma.product.create({
      data: {
        slug,
        title: nama,
        image: img ?? '',
        categorySlug,
        rating: normalizedRating,
        priceMin: harga,
        priceMax: hargaMax,
        affiliateUrl,
        trending,
      },
    })
    revalidatePath('/', 'layout')

    return NextResponse.json(
      {
        ok: true,
        action: 'created' as const,
        id: created.id,
        slug: created.slug,
        message: `Produk "${created.title}" berhasil ditambahkan`,
      },
      { status: 201 },
    )
  } catch (err) {
    console.error('[POST /api/products]', err)
    return NextResponse.json({ ok: false, message: 'Internal server error' }, { status: 500 })
  }
}

// ─── DELETE /api/products?id=xxx ────────────────────────────────────────────

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ ok: false, message: 'Parameter id wajib diisi' }, { status: 400 })
  }

  try {
    const product = await prisma.product.findUnique({ where: { id } })
    if (!product) {
      return NextResponse.json({ ok: false, message: 'Produk tidak ditemukan' }, { status: 404 })
    }
    await prisma.product.delete({ where: { id } })
    revalidatePath('/', 'layout')
    return NextResponse.json({ ok: true, message: `Produk "${product.title}" berhasil dihapus` })
  } catch (err) {
    console.error('[DELETE /api/products]', err)
    return NextResponse.json({ ok: false, message: 'Internal server error' }, { status: 500 })
  }
}

// ─── PATCH /api/products?slug=xxx (or ?id=xxx) ───────────────────────────────

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  const slug = searchParams.get('slug')
  if (!id && !slug) {
    return NextResponse.json({ ok: false, message: 'Parameter slug atau id wajib diisi' }, { status: 400 })
  }

  const parsed = await parseBody(req, updateProductSchema)
  if ('error' in parsed) return parsed.error
  const { nama, harga, hargaMax, rating, affiliateUrl, img, categorySlug, trending } = parsed.data

  try {
    const product = await prisma.product.findUnique({ where: id ? { id } : { slug: slug! } })
    if (!product) {
      return NextResponse.json({ ok: false, message: 'Produk tidak ditemukan' }, { status: 404 })
    }

    // Prisma skips undefined fields, so only what was sent is written.
    const updated = await updateProduct(product, {
      title: nama,
      priceMin: harga,
      priceMax: hargaMax,
      rating: rating === undefined ? undefined : rating * 2,
      affiliateUrl,
      image: img,
      categorySlug,
      trending,
    })
    if (!updated) return invalidPriceRange()

    return NextResponse.json({
      ok: true,
      id: updated.id,
      slug: updated.slug,
      message: `Produk "${updated.title}" berhasil diperbarui`,
    })
  } catch (err) {
    console.error('[PATCH /api/products]', err)
    return NextResponse.json({ ok: false, message: 'Internal server error' }, { status: 500 })
  }
}

interface ProductChanges {
  title?: string
  priceMin?: number
  priceMax?: number | null
  rating?: number
  affiliateUrl?: string
  image?: string
  categorySlug?: string
  trending?: boolean
}

/**
 * Updates a product plus the price/link copies on its Review row, which is what the
 * review page renders. Returns null when the resulting price range would be inverted.
 */
async function updateProduct(product: Product, changes: ProductChanges): Promise<Product | null> {
  const priceMin = changes.priceMin ?? product.priceMin
  const priceMax = changes.priceMax === undefined ? product.priceMax : changes.priceMax
  if (priceMax !== null && priceMax < priceMin) return null

  const { priceMin: newMin, priceMax: newMax, affiliateUrl } = changes
  const [updated] = await prisma.$transaction([
    prisma.product.update({ where: { id: product.id }, data: changes }),
    prisma.review.updateMany({
      where: { OR: [{ productId: product.id }, { slug: product.slug }] },
      data: { priceMin: newMin, priceMax: newMax, affiliateUrl },
    }),
  ])
  // The homepage is prerendered; category and review pages are already dynamic.
  revalidatePath('/', 'layout')
  return updated
}

function invalidPriceRange(): NextResponse {
  return NextResponse.json(
    { ok: false, message: 'hargaMax lebih kecil dari harga. Kirim harga dan hargaMax bersamaan (hargaMax boleh null).' },
    { status: 400 },
  )
}

// ─── GET /api/products ───────────────────────────────────────────────────────
// With a valid token the response also carries id and affiliateUrl, for /admin/produk.

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const trending = searchParams.get('trending')
  const rawLimit = searchParams.get('limit')
  const limit = Math.min(Math.max(1, parseInt(rawLimit ?? '20', 10) || 20), isAuthorized(req) ? 500 : 100)

  try {
    if (!isAuthorized(req)) {
      const rows = await prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        include: { category: { select: { slug: true, label: true } } },
      })
      const labels = new Map(rows.map((row) => [row.categorySlug, row.category]))
      const products = applyProductFixes(rows)
        .filter((p) => (!category || p.categorySlug === category) && (trending !== 'true' || p.trending))
        .slice(0, limit)
        .map((p) => toPublicProduct({ ...p, category: labels.get(p.categorySlug) ?? null }))
      return NextResponse.json({ ok: true, products })
    }

    const products = await prisma.product.findMany({
      where: {
        ...(category ? { categorySlug: category } : {}),
        ...(trending === 'true' ? { trending: true } : {}),
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { slug: true, label: true } } },
    })

    return NextResponse.json({ ok: true, products })
  } catch (err) {
    console.error('[GET /api/products]', err)
    return NextResponse.json({ ok: false, message: 'Internal server error' }, { status: 500 })
  }
}

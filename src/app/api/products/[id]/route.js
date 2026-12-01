import { NextResponse } from 'next/server'
import { getProductById, getProductBySlug } from '../../../../lib/catalog'

export async function GET(request, { params }) {
  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: 'Product identifier is required' }, { status: 400 })
  }

  let product = null
  const numericId = Number(id)
  if (Number.isFinite(numericId) && numericId > 0) {
    product = getProductById(numericId)
  }
  if (!product) {
    product = getProductBySlug(id)
  }

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json(
    {
      id: product.id,
      title: product.title,
      slug: product.slug,
      sku: product.sku || `KP-${product.id}`,
      price_sale: product.price_sale,
      price_regular: product.price_regular,
      featured_image_url: product.featured_image_url || product.images?.[0]?.original_url || '',
      images: product.images || [],
      is_in_stock: Boolean(product.is_in_stock),
      stage_label: product.stage_label || null,
      scale: product.scale || null,
      brand: product.brand || null,
      spec_badge: product.spec_badge || null,
      primary_category: product.primary_category || null,
      canonical_path: product.canonical_path || '/products',
      short_description_html: product.short_description_html || '',
      description_html: product.description_html || '',
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

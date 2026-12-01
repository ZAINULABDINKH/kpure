import { NextResponse } from 'next/server'
import { getCategoryCatalogData, getMasterCatalogData } from '../../../lib/catalog'
import { toCardProduct } from '../../../lib/cardProduct'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const categorySlug = (searchParams.get('category') || '').trim()

  let products
  if (categorySlug) {
    const catData = getCategoryCatalogData(categorySlug)
    if (!catData) {
      return NextResponse.json(
        { success: false, data: [], error: 'Category not found' },
        { status: 404 }
      )
    }
    products = catData.products
  } else {
    products = getMasterCatalogData().products
  }

  return NextResponse.json(
    { success: true, data: products.map(toCardProduct), error: null },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

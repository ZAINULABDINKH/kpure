import { notFound, permanentRedirect } from 'next/navigation'
import CategoryCatalogView from '../../../components/catalog/CategoryCatalogView'
import ProductPreviewView from '../../../components/catalog/ProductPreviewView'
import {
  getCategoryCatalogData,
  getProductBySlug,
  getStaticRouteParams,
  isSamePath,
} from '../../../lib/catalog'
import { generateCategoryMetadata, generateProductMetadata } from '../../../lib/seo'

export function generateStaticParams() {
  if (process.env.NODE_ENV === 'development') return []
  return getStaticRouteParams().depth2
}

export async function generateMetadata({ params }) {
  const { subcategory } = await params
  const catData = getCategoryCatalogData(subcategory)
  if (catData) return generateCategoryMetadata(catData.category)

  const product = getProductBySlug(subcategory)
  if (product) return generateProductMetadata(product)

  return { title: 'KPure RO Catalog | KPure Pakistan' }
}

export default async function SubcategoryPage({ params }) {
  const { category, subcategory } = await params
  const requestedPath = `/${category}/${subcategory}`

  const catData = getCategoryCatalogData(subcategory)
  if (catData) {
    if (!isSamePath(catData.category.path, requestedPath)) {
      permanentRedirect(catData.category.path)
    }
    return <CategoryCatalogView category={catData.category} products={catData.products} />
  }

  const product = getProductBySlug(subcategory)
  if (product) {
    if (product.canonical_path && !isSamePath(product.canonical_path, requestedPath)) {
      permanentRedirect(product.canonical_path)
    }
    return <ProductPreviewView product={product} />
  }

  notFound()
}

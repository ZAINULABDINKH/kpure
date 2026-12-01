import { notFound, permanentRedirect } from 'next/navigation'
import CategoryCatalogView from '../../../../components/catalog/CategoryCatalogView'
import ProductPreviewView from '../../../../components/catalog/ProductPreviewView'
import {
  getCategoryCatalogData,
  getProductBySlug,
  getStaticRouteParams,
  isSamePath,
} from '../../../../lib/catalog'
import { generateCategoryMetadata, generateProductMetadata } from '../../../../lib/seo'

export function generateStaticParams() {
  if (process.env.NODE_ENV === 'development') return []
  return getStaticRouteParams().depth3
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const catData = getCategoryCatalogData(slug)
  if (catData) return generateCategoryMetadata(catData.category)

  const product = getProductBySlug(slug)
  if (product) return generateProductMetadata(product)

  return { title: 'KPure RO Catalog | KPure Pakistan' }
}

export default async function DeepCatalogOrProductPage({ params }) {
  const { category, subcategory, slug } = await params
  const requestedPath = `/${category}/${subcategory}/${slug}`

  const catData = getCategoryCatalogData(slug)
  if (catData) {
    if (!isSamePath(catData.category.path, requestedPath)) {
      permanentRedirect(catData.category.path)
    }
    return <CategoryCatalogView category={catData.category} products={catData.products} />
  }

  const product = getProductBySlug(slug)
  if (product) {
    if (product.canonical_path && !isSamePath(product.canonical_path, requestedPath)) {
      permanentRedirect(product.canonical_path)
    }
    return <ProductPreviewView product={product} />
  }

  notFound()
}

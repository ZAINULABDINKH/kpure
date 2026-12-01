import { notFound, permanentRedirect } from 'next/navigation'
import CategoryCatalogView from '../../components/catalog/CategoryCatalogView'
import {
  getCategoryCatalogData,
  getProductBySlug,
  getStaticRouteParams,
  isSamePath,
} from '../../lib/catalog'
import { generateCategoryMetadata } from '../../lib/seo'

export function generateStaticParams() {
  if (process.env.NODE_ENV === 'development') return []
  return getStaticRouteParams().depth1
}

export async function generateMetadata({ params }) {
  const { category } = await params
  const data = getCategoryCatalogData(category)
  if (data) return generateCategoryMetadata(data.category)
  return { title: 'KPure RO Catalog | KPure Pakistan' }
}

export default async function RootCategoryPage({ params }) {
  const { category } = await params

  const data = getCategoryCatalogData(category)
  if (data) {
    if (data.category.depth > 1 && !isSamePath(data.category.path, `/${category}`)) {
      permanentRedirect(data.category.path)
    }
    return <CategoryCatalogView category={data.category} products={data.products} />
  }

  const legacyProduct = getProductBySlug(category)
  if (legacyProduct && legacyProduct.canonical_path) {
    const requestedPath = `/${category}`
    if (!isSamePath(legacyProduct.canonical_path, requestedPath)) {
      permanentRedirect(legacyProduct.canonical_path)
    }
  }

  notFound()
}

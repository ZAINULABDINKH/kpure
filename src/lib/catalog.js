import catalogData from '../data/catalog.json' with { type: 'json' }
import { extractSecondaryGalleryUrls } from './galleryImages.mjs'
import { getProductSaleInfo, isProductInOffers, OFFERS_CATEGORY_SLUG } from './cardProduct.js'

export { SITE_INFO } from './siteInfo.js'

const PREFERRED_ROOT_ORDER = ['ro-plant']

export function normalizeSlugOrPath(value) {
  const raw = String(value || '')
    .trim()
    .replace(/%e2%80%b3/gi, '')
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // malformed escape sequence: fall back to raw
  }
  return decoded
    .replace(/[\u2033\u2032"']/g, '')
    .toLowerCase()
    .replace(/\/+$/, '')
}

export function isSamePath(a, b) {
  return normalizeSlugOrPath(a) === normalizeSlugOrPath(b)
}

const FLAT_CATEGORIES = (catalogData.flat_categories || []).filter(
  (c) => c.slug !== 'uncategorized'
)
const FULL_PRODUCTS = catalogData.products || []

function buildSummaryItem(p) {
  const relGalleryUrls = extractSecondaryGalleryUrls(p)
  const saleInfo = getProductSaleInfo(p)
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    canonical_path: p.canonical_path,
    sku: p.sku,
    brand: p.brand,
    stage_label: p.stage_label,
    spec_badge: p.spec_badge,
    scale: p.scale,
    is_in_stock: p.is_in_stock !== false,
    on_sale: saleInfo.isOnSale,
    price_regular: p.price_regular,
    price_sale: p.price_sale,
    currency: p.currency || 'PKR',
    primary_category: p.primary_category,
    category_slugs: p.category_slugs || [],
    featured_image: p.featured_image,
    featured_image_url: p.featured_image_url,
    card_summary: p.card_summary || p.short_description,
    short_description: p.short_description,
    ...(relGalleryUrls.length > 0 ? { gallery_urls: relGalleryUrls } : {}),
  }
}

const SUMMARY_PRODUCTS = FULL_PRODUCTS.map(buildSummaryItem)

const CATEGORY_BY_SLUG = new Map()
const CATEGORY_BY_ID = new Map()
for (const cat of FLAT_CATEGORIES) {
  CATEGORY_BY_SLUG.set(normalizeSlugOrPath(cat.slug), cat)
  CATEGORY_BY_ID.set(cat.id, cat)
}

const PRODUCT_BY_SLUG = new Map()
const PRODUCT_BY_ID = new Map()
const RELATED_BY_CAT_ID = new Map()

for (const p of FULL_PRODUCTS) {
  PRODUCT_BY_SLUG.set(normalizeSlugOrPath(p.slug), p)
  PRODUCT_BY_ID.set(Number(p.id), p)

  const summaryItem = buildSummaryItem(p)
  const catId = p.primary_category?.id
  if (catId) {
    let list = RELATED_BY_CAT_ID.get(catId)
    if (!list) {
      list = []
      RELATED_BY_CAT_ID.set(catId, list)
    }
    list.push(summaryItem)
  }
}

const CACHED_ROOT_CATEGORIES = [...(catalogData.root_categories || [])].sort(
  (a, b) => {
    const idxA = PREFERRED_ROOT_ORDER.indexOf(a.slug)
    const idxB = PREFERRED_ROOT_ORDER.indexOf(b.slug)
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB)
  }
)

let CACHED_STATIC_PARAMS = null
const CACHED_CATEGORY_CATALOG = new Map()

export function getRootCategories() {
  return CACHED_ROOT_CATEGORIES
}

export function getCategoryTree() {
  return getRootCategories()
}

export function getFlatCategories() {
  return FLAT_CATEGORIES
}

export function getCategoryBySlug(slug) {
  if (!slug) return null
  return CATEGORY_BY_SLUG.get(normalizeSlugOrPath(slug)) || null
}

function buildFacets(products) {
  const brandCounts = {}
  const stageCounts = {}
  const scaleCounts = {}
  let minPrice = Infinity
  let maxPrice = 0

  for (const p of products) {
    if (p.brand) brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1
    if (p.stage_label) stageCounts[p.stage_label] = (stageCounts[p.stage_label] || 0) + 1
    if (p.scale) scaleCounts[p.scale] = (scaleCounts[p.scale] || 0) + 1
    const price = p.price_sale || p.price_regular || 0
    if (price > 0) {
      if (price < minPrice) minPrice = price
      if (price > maxPrice) maxPrice = price
    }
  }

  return {
    brands: Object.entries(brandCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    stages: Object.entries(stageCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => parseInt(a.name, 10) - parseInt(b.name, 10)),
    scales: Object.entries(scaleCounts).map(([name, count]) => ({ name, count })),
    minPrice: minPrice === Infinity ? 0 : minPrice,
    maxPrice,
  }
}

export function getCategoryCatalogData(categorySlug) {
  const category = getCategoryBySlug(categorySlug)
  if (!category) return null

  const cached = CACHED_CATEGORY_CATALOG.get(category.slug)
  if (cached) return cached

  const isOffers = category.slug === OFFERS_CATEGORY_SLUG
  const products = SUMMARY_PRODUCTS.filter((p) =>
    isOffers ? isProductInOffers(p) : p.category_slugs?.includes(category.slug)
  )

  let siblingCategories = []
  if (category.parent_id) {
    const parentCat = CATEGORY_BY_ID.get(category.parent_id)
    siblingCategories = Array.isArray(parentCat?.subcategories)
      ? parentCat.subcategories
      : []
  }

  const result = {
    category,
    products,
    siblingCategories,
    facets: buildFacets(products),
  }
  CACHED_CATEGORY_CATALOG.set(category.slug, result)
  return result
}

export function getMasterCatalogData() {
  return {
    rootCategories: getRootCategories(),
    products: SUMMARY_PRODUCTS,
    facets: buildFacets(SUMMARY_PRODUCTS),
  }
}

export function getAllProducts(options = {}) {
  const {
    categorySlug,
    brand,
    scale,
    stage,
    inStockOnly = false,
    limit = 100,
    offset = 0,
    search,
  } = options

  let list = [...SUMMARY_PRODUCTS]

  if (inStockOnly) {
    list = list.filter((p) => p.is_in_stock)
  }
  if (brand) {
    list = list.filter((p) => (p.brand || '').toLowerCase() === brand.toLowerCase())
  }
  if (scale) {
    list = list.filter((p) => p.scale === scale)
  }
  if (stage) {
    list = list.filter((p) => p.stage_label === stage)
  }
  if (categorySlug) {
    list = list.filter((p) => p.category_slugs?.includes(categorySlug))
  }
  if (search) {
    const q = search.toLowerCase().trim()
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.spec_badge && p.spec_badge.toLowerCase().includes(q))
    )
  }

  const total = list.length
  const paginated = list.slice(offset, offset + limit)
  return { total, products: paginated }
}

export function getProductPriceById(id) {
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) return null
  const product = getProductById(numericId)
  if (!product) return null
  return {
    id: product.id,
    sku: product.sku || '',
    title: product.title || '',
    price: Number(product.price_sale || product.price_regular) || 0,
  }
}

export function getProductById(id) {
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) return null
  return PRODUCT_BY_ID.get(numericId) || null
}

export function getProductBySlug(slug) {
  if (!slug) return null
  const product = PRODUCT_BY_SLUG.get(normalizeSlugOrPath(slug)) || null
  if (!product) return null

  const catProducts = RELATED_BY_CAT_ID.get(product.primary_category?.id) || []
  const related = catProducts.filter((p) => p.id !== product.id).slice(0, 4)

  return {
    ...product,
    related_products: related,
  }
}

export function searchProducts(query, limit = 12) {
  if (!query || typeof query !== 'string') return []
  const q = query.toLowerCase().trim()
  if (q.length < 2) return []

  const matches = []
  for (const p of SUMMARY_PRODUCTS) {
    let score = 0
    const titleLower = p.title.toLowerCase()
    const brandLower = (p.brand || '').toLowerCase()

    if (titleLower === q) score += 100
    else if (titleLower.startsWith(q)) score += 50
    else if (titleLower.includes(q)) score += 20

    if (brandLower === q) score += 40
    else if (brandLower.includes(q)) score += 15

    if (score > 0) matches.push({ product: p, score })
  }

  matches.sort((a, b) => b.score - a.score)
  return matches.slice(0, limit).map((m) => m.product)
}

export function getStaticRouteParams() {
  if (CACHED_STATIC_PARAMS) return CACHED_STATIC_PARAMS

  const depth1 = FLAT_CATEGORIES.filter((c) => c.depth === 1).map((c) => ({
    category: c.slug,
  }))

  const depth2 = FLAT_CATEGORIES.filter((c) => c.depth === 2).map((c) => ({
    category: c.segments[0],
    subcategory: c.segments[1],
  }))

  const depth3Categories = FLAT_CATEGORIES.filter((c) => c.depth === 3).map((c) => ({
    category: c.segments[0],
    subcategory: c.segments[1],
    slug: c.segments[2],
  }))

  const productParams = SUMMARY_PRODUCTS.map((p) => {
    const segs = p.canonical_path.split('/').filter(Boolean)
    return {
      category: segs[0] || 'ro-plant',
      subcategory: segs[1] || 'domestic-ro-plant',
      slug: segs[2] || p.slug,
    }
  })

  CACHED_STATIC_PARAMS = {
    depth1,
    depth2,
    depth3: [...depth3Categories, ...productParams],
  }
  return CACHED_STATIC_PARAMS
}

/**
 * Current catalog highlights KPure exclusively; structured so future brand expansions
 * plug directly into this registry without changing consumer views.
 */
export function getBrandsList() {
  const products = SUMMARY_PRODUCTS
  const partners = [
    {
      name: 'KPure',
      origin: 'Vietnam (Assembled by Kaizen Hitech)',
      specialty: '100 GPD 7-Stage Domestic RO Plants (Stand & Wall Hanging)',
      tier: 'Flagship Brand',
    },
    {
      name: 'Kaizen Hitech',
      origin: 'Vietnam',
      specialty: 'Single-Facility Reverse Osmosis Manufacturing & QA',
      tier: 'Manufacturing Partner',
    },
  ]

  return partners.map((entry) => {
    const matched = products.filter(
      (p) => (p.brand || '').toLowerCase() === entry.name.toLowerCase()
    ).length
    return {
      ...entry,
      product_count: matched || products.length,
    }
  })
}

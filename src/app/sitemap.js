import { getFlatCategories, getAllProducts, SITE_INFO } from '../lib/catalog'
import { getAllGuides } from '../lib/guides'

export default function sitemap() {
  const baseUrl = SITE_INFO.domain
  const now = new Date()

  const staticRoutes = [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/brands`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/services/request`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/support`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/quotation`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/warranty-terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.65 },
    { url: `${baseUrl}/shipping-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.65 },
    { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
  ]

  const guideRoutes = getAllGuides().map((g) => ({
    url: `${baseUrl}/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }))

  const categories = getFlatCategories().map((cat) => ({
    url: `${baseUrl}${cat.path}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: cat.depth === 1 ? 0.9 : 0.85,
  }))

  const { products } = getAllProducts({ limit: 100 })
  const productRoutes = products.map((p) => ({
    url: `${baseUrl}${p.canonical_path}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }))

  return [...staticRoutes, ...categories, ...productRoutes, ...guideRoutes]
}

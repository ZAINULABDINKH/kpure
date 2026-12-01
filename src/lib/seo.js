import { SITE_INFO } from './siteInfo.js'
import { r2ImageUrl } from './r2Image.mjs'

const BASE_URL = SITE_INFO.domain

export const BRAND_LOGO_URL = `${BASE_URL}/images/logo/kpure-logo.png`
export const DEFAULT_OG_IMAGE_URL = `${BASE_URL}/images/og/kpure-og.png`

export const DEFAULT_OG_IMAGE = {
  url: DEFAULT_OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: 'KPure Pakistan — 7-Stage Reverse Osmosis Water Systems',
}

function toAbsoluteSeoUrl(url) {
  if (!url) return DEFAULT_OG_IMAGE_URL
  const resolved = r2ImageUrl(url, 960)
  if (!resolved) return DEFAULT_OG_IMAGE_URL
  if (/^https?:\/\//i.test(resolved)) return resolved
  return `${BASE_URL}${resolved.startsWith('/') ? '' : '/'}${resolved}`
}

export const BRAND_LOGO_SCHEMA = {
  '@type': 'ImageObject',
  '@id': `${BASE_URL}/#logo`,
  url: BRAND_LOGO_URL,
  contentUrl: BRAND_LOGO_URL,
  width: 512,
  height: 512,
  caption: SITE_INFO.brandFull,
}

export const ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: SITE_INFO.brandFull,
  alternateName: ['KPure', 'KPure Water Filtration'],
  url: BASE_URL,
  logo: BRAND_LOGO_SCHEMA,
  image: { '@id': `${BASE_URL}/#logo` },
  email: SITE_INFO.email,
  telephone: '+92-304-8205829',
  description:
    'KPure Pakistan offers Vietnam-manufactured 7-stage domestic reverse osmosis systems, distributed and supported from our Lahore branch with nationwide delivery.',
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE_INFO.branch.address,
    addressLocality: 'Lahore',
    addressRegion: 'Punjab',
    addressCountry: 'PK',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+92-304-8205829',
      contactType: 'customer service',
      areaServed: 'PK',
      availableLanguage: ['English', 'Urdu'],
    },
  ],
}

export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION_SCHEMA,
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: SITE_INFO.brandFull,
        alternateName: ['KPure', 'KPure Water Filtration'],
        publisher: { '@id': `${BASE_URL}/#organization` },
        inLanguage: 'en-PK',
      },
    ],
  }
}

export function generateCategoryMetadata(category) {
  if (!category) {
    return {
      title: 'KPure RO Systems & Domestic Water Plants | KPure Pakistan',
      description:
        'Explore KPure 100 GPD 7-stage domestic reverse osmosis water plants in Pakistan with free delivery and Lahore branch support.',
    }
  }

  const rawName = category.name
  const title = `${rawName} Price in Pakistan | KPure Pakistan`
  const description =
    category.short_summary && category.short_summary.length > 50
      ? category.short_summary.slice(0, 158)
      : `Compare genuine ${rawName} models from KPure Pakistan with 7-stage filtration, 1-year booster pump warranty, and nationwide courier delivery.`

  const canonicalUrl = `${BASE_URL}${category.path}`
  const ogImage = category.image?.src ? toAbsoluteSeoUrl(category.image.src) : DEFAULT_OG_IMAGE_URL

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_INFO.brandFull,
      locale: 'en_PK',
      type: 'website',
      images: [{ url: ogImage, width: 960, height: 960, alt: category.image?.alt || rawName }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

export function buildCategoryJsonLd(category, products = []) {
  if (!category) return null
  const canonicalUrl = `${BASE_URL}${category.path}`

  const breadcrumbElements = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
  ]
  let pos = 2
  for (const anc of category.ancestors || []) {
    breadcrumbElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: anc.name,
      item: `${BASE_URL}${anc.path}`,
    })
  }
  breadcrumbElements.push({
    '@type': 'ListItem',
    position: pos,
    name: category.name,
    item: canonicalUrl,
  })

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: breadcrumbElements,
  }

  const itemListElements = products.slice(0, 24).map((p, idx) => {
    const productUrl = `${BASE_URL}${p.canonical_path}`
    const price = p.price_sale || p.price_regular || 0
    const productItem = {
      '@type': 'Product',
      name: p.title,
      url: productUrl,
      sku: p.sku || `KP-${p.id}`,
      image: toAbsoluteSeoUrl(p.featured_image_url),
      brand: { '@type': 'Brand', name: p.brand || 'KPure' },
    }

    if (price > 0) {
      productItem.offers = {
        '@type': 'Offer',
        url: productUrl,
        priceCurrency: 'PKR',
        price: String(price),
        availability: p.is_in_stock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          '@id': `${BASE_URL}/#organization`,
          name: SITE_INFO.brandFull,
          url: BASE_URL,
        },
      }
    }

    return { '@type': 'ListItem', position: idx + 1, item: productItem }
  })

  const collectionSchema = {
    '@type': 'CollectionPage',
    '@id': canonicalUrl,
    url: canonicalUrl,
    name: category.name,
    description: category.short_summary || `${category.name} by KPure Pakistan`,
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      name: SITE_INFO.brandFull,
      url: BASE_URL,
    },
    breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: itemListElements,
    },
  }

  const graph = [breadcrumbSchema, collectionSchema]
  if (Array.isArray(category.faqs) && category.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: category.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

export function generateProductMetadata(product) {
  if (!product) {
    return { title: 'Product Not Found | KPure Pakistan' }
  }

  const price = product.price_sale || product.price_regular || 0
  const priceText = price > 0 ? `Rs. ${price.toLocaleString('en-PK')}` : 'Custom Quote'
  const title = product.meta_title || `${product.title} — ${priceText} | KPure Pakistan`
  const description =
    product.meta_description ||
    `Order ${product.title} (${priceText}) in Pakistan with free courier shipping, 1-year booster pump warranty, and Lahore branch service.`

  const canonicalUrl = `${BASE_URL}${product.canonical_path}`
  const productOgImages = Array.isArray(product.images)
    ? product.images
        .filter((img) => img.original_url || img.local_path)
        .map((img) => ({
          url: toAbsoluteSeoUrl(img.original_url || img.local_path),
          alt: img.alt || product.title,
        }))
    : []
  const ogImages =
    productOgImages.length > 0
      ? productOgImages
      : [
          product.featured_image_url
            ? { url: toAbsoluteSeoUrl(product.featured_image_url), alt: product.title }
            : DEFAULT_OG_IMAGE,
        ]

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_INFO.brandFull,
      locale: 'en_PK',
      type: 'website',
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImages[0]?.url],
    },
  }
}

export function buildProductJsonLd(product) {
  if (!product) return null

  const canonicalUrl = `${BASE_URL}${product.canonical_path}`
  const price = product.price_sale || product.price_regular || 0
  const allImages = (product.images || [])
    .map((img) => toAbsoluteSeoUrl(img.original_url || img.local_path))
    .filter(Boolean)

  const breadcrumbElements = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
  ]
  let pos = 2
  if (product.primary_category?.root_slug) {
    breadcrumbElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: product.primary_category.root_name || product.primary_category.name,
      item: `${BASE_URL}/${product.primary_category.root_slug}`,
    })
  }
  if (product.primary_category?.path) {
    breadcrumbElements.push({
      '@type': 'ListItem',
      position: pos++,
      name: product.primary_category.name,
      item: `${BASE_URL}${product.primary_category.path}`,
    })
  }
  breadcrumbElements.push({
    '@type': 'ListItem',
    position: pos,
    name: product.title,
    item: canonicalUrl,
  })

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: breadcrumbElements,
  }

  const productSchema = {
    '@type': 'Product',
    '@id': `${canonicalUrl}#product`,
    name: product.title,
    url: canonicalUrl,
    sku: product.sku || `KP-${product.id}`,
    mpn: product.sku || `KP-${product.id}`,
    image:
      allImages.length > 0
        ? allImages
        : product.featured_image_url
        ? [toAbsoluteSeoUrl(product.featured_image_url)]
        : [DEFAULT_OG_IMAGE_URL],
    description: product.short_description || product.meta_description || product.title,
    brand: { '@type': 'Brand', name: product.brand || 'KPure' },
    category: product.primary_category?.name || 'Domestic 7-Stage RO Plants',
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'PKR',
      price: price > 0 ? String(price) : '0',
      availability: product.is_in_stock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#organization`,
        name: SITE_INFO.brandFull,
        url: BASE_URL,
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'PKR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
      },
    },
  }

  const graph = [breadcrumbSchema, productSchema]
  if (Array.isArray(product.faqs) && product.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: product.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

export function generateGuideMetadata(guide) {
  if (!guide) {
    return { title: 'Water Filtration Guides | KPure Pakistan' }
  }

  const canonicalUrl = `${BASE_URL}/guides/${guide.slug}`
  const title = guide.metaTitle || `${guide.title} | KPure Pakistan`
  const description = guide.metaDescription || guide.summary

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_INFO.brandFull,
      locale: 'en_PK',
      type: 'article',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE_URL],
    },
  }
}

export function buildGuideJsonLd(guide) {
  if (!guide) return null
  const canonicalUrl = `${BASE_URL}/guides/${guide.slug}`

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Water Guides', item: `${BASE_URL}/guides` },
      { '@type': 'ListItem', position: 3, name: guide.shortTitle || guide.title, item: canonicalUrl },
    ],
  }

  const articleSchema = {
    '@type': 'TechArticle',
    '@id': `${canonicalUrl}#article`,
    headline: guide.title,
    description: guide.metaDescription || guide.summary,
    url: canonicalUrl,
    datePublished: '2026-08-01',
    dateModified: guide.updatedAt || '2026-11-15',
    author: {
      '@type': 'Organization',
      name: 'KPure Technical Desk — Lahore',
      url: BASE_URL,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_INFO.brandFull,
      url: BASE_URL,
      logo: BRAND_LOGO_SCHEMA,
    },
  }

  const graph = [breadcrumbSchema, articleSchema]
  if (Array.isArray(guide.faqs) && guide.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: guide.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

import { r2KeyFor } from './r2Image.mjs'

export function resolveImageUrl(img) {
  if (!img) return ''
  if (typeof img === 'string') return img.trim()
  return String(img.original_url || img.src || img.url || '').trim()
}

export function getCanonicalImageKey(url) {
  const trimmed = String(url || '').trim()
  if (!trimmed) return ''
  return r2KeyFor(trimmed) || trimmed.split(/[?#]/)[0]
}

export function normalizeGalleryImages(images = [], fallbackUrl = '', title = '') {
  const list = []
  const seen = new Set()

  if (Array.isArray(images)) {
    for (const img of images) {
      const url = resolveImageUrl(img)
      const canonical = getCanonicalImageKey(url)
      if (!url || !canonical || seen.has(canonical)) continue
      seen.add(canonical)
      const isObj = img && typeof img === 'object'
      const thumb = (isObj ? String(img.thumbnail_url || '').trim() : '') || url
      const alt = (isObj ? String(img.alt || img.name || '').trim() : '') || title
      list.push({
        id: (isObj && img.id) || url,
        key: canonical,
        url,
        thumb,
        alt,
      })
    }
  }

  const fallback = String(fallbackUrl || '').trim()
  const fallbackKey = getCanonicalImageKey(fallback)
  if (list.length === 0 && fallback) {
    list.push({
      id: 'fallback',
      key: fallbackKey || fallback,
      url: fallback,
      thumb: fallback,
      alt: title,
    })
  }

  return list
}

export function extractSecondaryGalleryUrls(product) {
  if (!product) return []
  const seen = new Set()
  const featuredKey = getCanonicalImageKey(product.featured_image_url)
  const firstImageKey = getCanonicalImageKey(resolveImageUrl(product.images?.[0]))
  if (featuredKey) seen.add(featuredKey)
  if (firstImageKey) seen.add(firstImageKey)

  const urls = []
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      const url = resolveImageUrl(img)
      const canonical = getCanonicalImageKey(url)
      if (!url || !canonical || seen.has(canonical)) continue
      seen.add(canonical)
      urls.push(url)
    }
  }

  return urls
}

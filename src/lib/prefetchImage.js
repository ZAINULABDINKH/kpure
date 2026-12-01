'use client'

import { IMAGE_WIDTHS, r2ImageUrl, snapWidth } from './r2Image.mjs'
import { getNetworkProfile } from './network.js'
import { getCanonicalImageKey, resolveImageUrl } from './galleryImages.mjs'

export const HERO_IMAGE_SIZES = '(max-width: 960px) 100vw, 460px'
export const QUICK_VIEW_IMAGE_SIZES = '(max-width: 680px) 92vw, 310px'
export const THUMB_IMAGE_SIZES = '72px'
export const QUICK_VIEW_THUMB_SIZES = '54px'

const MAX_PREFETCH_CACHE = 400
const MAX_PREVIEW_CACHE = 120
const requested = new Set()
const cardPreviewUrls = new Map()

export function rememberCardPreview(srcOrKey, loadedUrl) {
  if (typeof window === 'undefined' || !srcOrKey || !loadedUrl) return
  const key = getCanonicalImageKey(srcOrKey) || String(srcOrKey).trim()
  if (!key) return
  if (cardPreviewUrls.size >= MAX_PREVIEW_CACHE && !cardPreviewUrls.has(key)) {
    const oldest = cardPreviewUrls.keys().next().value
    if (oldest !== undefined) cardPreviewUrls.delete(oldest)
  }
  cardPreviewUrls.set(key, loadedUrl)
}

export function getCardPreview(srcOrKey) {
  if (typeof window === 'undefined' || !srcOrKey) return ''
  const key = getCanonicalImageKey(srcOrKey) || String(srcOrKey).trim()
  return (key && cardPreviewUrls.get(key)) || ''
}

function rememberPrefetchKey(key) {
  if (requested.has(key)) return
  if (requested.size >= MAX_PREFETCH_CACHE) {
    const oldest = requested.values().next().value
    if (oldest !== undefined) requested.delete(oldest)
  }
  requested.add(key)
}

export function resolveHeroWidth(viewportWidth = 1440, dpr = 1) {
  const safeViewport =
    Number.isFinite(Number(viewportWidth)) && Number(viewportWidth) > 0
      ? Number(viewportWidth)
      : 1440
  const safeDpr = Math.max(1, Number(dpr) || 1)
  const slotCssWidth = safeViewport <= 960 ? safeViewport : 460
  return snapWidth(Math.ceil(slotCssWidth * safeDpr))
}

export function resolveQuickViewWidth(viewportWidth = 1440, dpr = 1) {
  const safeViewport =
    Number.isFinite(Number(viewportWidth)) && Number(viewportWidth) > 0
      ? Number(viewportWidth)
      : 1440
  const safeDpr = Math.max(1, Number(dpr) || 1)
  const slotCssWidth = safeViewport <= 680 ? Math.round(safeViewport * 0.92) : 310
  return snapWidth(Math.ceil(slotCssWidth * safeDpr))
}

export function buildR2SrcSet(src) {
  if (!src) return ''
  const entries = []
  const seen = new Set()
  for (const w of IMAGE_WIDTHS) {
    const url = r2ImageUrl(src, w)
    if (url && !seen.has(url)) {
      seen.add(url)
      entries.push(`${url} ${w}w`)
    }
  }
  return entries.join(', ')
}

export function prefetchImage(
  src,
  cssWidth = 0,
  { exactWidth = null, sizes = null, decode = true, fetchPriority = 'auto' } = {}
) {
  if (typeof window === 'undefined' || !src) return null
  const dpr = Math.max(1, window.devicePixelRatio || 1)
  const targetWidth = exactWidth
    ? snapWidth(exactWidth)
    : snapWidth(Math.ceil((cssWidth || 640) * dpr))
  const fallbackUrl = r2ImageUrl(src, targetWidth)
  if (!fallbackUrl) return null

  const canonicalKey = getCanonicalImageKey(src) || fallbackUrl
  const dedupeKey = sizes ? `${canonicalKey}|${sizes}` : fallbackUrl
  if (requested.has(dedupeKey)) return fallbackUrl
  rememberPrefetchKey(dedupeKey)

  const img = new window.Image()
  img.decoding = 'async'
  if (fetchPriority && 'fetchPriority' in img) {
    img.fetchPriority = fetchPriority
  }

  const clearOnError = () => requested.delete(dedupeKey)
  if (typeof img.addEventListener === 'function') {
    img.addEventListener('error', clearOnError, { once: true })
  } else {
    img.onerror = clearOnError
  }

  const srcset = sizes ? buildR2SrcSet(src) : ''
  if (sizes && srcset) {
    img.sizes = sizes
    img.srcset = srcset
  }
  img.src = fallbackUrl

  if (decode && typeof img.decode === 'function') {
    img.decode().catch(() => {})
  }
  return fallbackUrl
}

export function prefetchProductHero(src) {
  if (typeof window === 'undefined' || !src) return
  const exactWidth = resolveHeroWidth(window.innerWidth, window.devicePixelRatio || 1)
  prefetchImage(src, 0, { exactWidth, sizes: HERO_IMAGE_SIZES, fetchPriority: 'high' })
}

export function prefetchProductGallery(
  images,
  {
    quickView = false,
    includeHero = true,
    heroPriority = true,
    includeThumbs = true,
    allowConstrained = true,
  } = {}
) {
  if (typeof window === 'undefined' || !Array.isArray(images) || images.length === 0) return
  if (!allowConstrained && getNetworkProfile().isConstrained) return

  const dpr = Math.max(1, window.devicePixelRatio || 1)
  const exactWidth = quickView
    ? resolveQuickViewWidth(window.innerWidth, dpr)
    : resolveHeroWidth(window.innerWidth, dpr)
  const stageSizes = quickView ? QUICK_VIEW_IMAGE_SIZES : HERO_IMAGE_SIZES
  const thumbSizes = quickView ? QUICK_VIEW_THUMB_SIZES : THUMB_IMAGE_SIZES
  const thumbCssWidth = quickView ? 54 : 72

  images.forEach((entry, idx) => {
    if (!includeHero && idx === 0) return
    const url = resolveImageUrl(entry)
    if (url) {
      prefetchImage(url, 0, {
        exactWidth,
        sizes: stageSizes,
        fetchPriority: idx === 0 && includeHero && heroPriority ? 'high' : 'low',
      })
    }
    if (includeThumbs && images.length > 1) {
      const thumbUrl = (entry && typeof entry === 'object' && entry.thumb) || url
      if (thumbUrl) {
        prefetchImage(thumbUrl, thumbCssWidth, { sizes: thumbSizes, fetchPriority: 'low' })
      }
    }
  })
}

export function prefetchCardProductDetails(product) {
  if (typeof window === 'undefined' || !product) return
  if (product.featured_image_url) {
    prefetchProductHero(product.featured_image_url)
  }
  if (Array.isArray(product.gallery_urls) && product.gallery_urls.length > 0) {
    prefetchProductGallery(product.gallery_urls, { includeThumbs: false, heroPriority: false })
  }
}

export function collectSettledImageKeys(container, itemSelector, keyAttr) {
  if (!container) return []
  const imgs = container.querySelectorAll(`${itemSelector} img`)
  const ready = []
  imgs.forEach((imgEl) => {
    if (imgEl.complete && (imgEl.naturalWidth > 0 || Boolean(imgEl.currentSrc))) {
      const key = imgEl.closest(itemSelector)?.getAttribute(keyAttr)
      if (key) ready.push(key)
    }
  })
  return ready
}

export function prefetchCardImages(products, cssWidth = 280, { allowSlow = false } = {}) {
  if (typeof window === 'undefined' || !Array.isArray(products) || products.length === 0) return
  const { isConstrained, isSlow } = getNetworkProfile()
  if (isConstrained || (!allowSlow && isSlow)) return
  for (const p of products) {
    if (p?.featured_image_url) prefetchImage(p.featured_image_url, cssWidth)
  }
}

/**
 * Cloudflare R2 + local WebP image URL resolution shared across
 * next/image custom loader, client prefetch helpers, and sync scripts.
 *
 * Pre-optimized WebP variants exist at widths [160, 320, 640, 960, 1280].
 * - When NEXT_PUBLIC_R2_PUBLIC_URL is set, URLs serve directly from Cloudflare R2.
 * - When unset, URLs serve local pre-optimized variants under /images/products/.
 */

export const IMAGE_WIDTHS = [160, 320, 640, 960, 1280]

export function getR2Base() {
  return (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').trim().replace(/\/+$/, '')
}

export function snapWidth(width) {
  const num = Number(width) || 640
  return IMAGE_WIDTHS.find((w) => w >= num) || IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]
}

/**
 * Extracts a stable product media key prefix (e.g. `products/kpure/stand-gauge/01-complete-kit`)
 * or returns null for non-product static assets.
 */
export function r2KeyFor(src) {
  if (!src) return null
  let clean = String(src).split(/[?#]/)[0].trim()
  const r2Base = getR2Base()

  if (r2Base && clean.startsWith(`${r2Base}/`)) {
    clean = clean.slice(r2Base.length + 1)
  } else if (/^https?:\/\/[^/]+\.r2\.dev\//i.test(clean)) {
    clean = clean.replace(/^https?:\/\/[^/]+\.r2\.dev\//i, '')
  }

  if (/^https?:\/\//i.test(clean)) return null

  if (clean.startsWith('/images/products/')) {
    clean = clean.slice('/images/products/'.length)
  } else if (clean.startsWith('/products/')) {
    clean = clean.slice('/products/'.length)
  } else if (clean.startsWith('products/')) {
    clean = clean.slice('products/'.length)
  } else {
    return null
  }

  clean = clean.replace(/-(160|320|640|960|1280)\.(webp|avif|jpe?g|png)$/i, '')
  clean = clean.replace(/\.(webp|avif|jpe?g|png)$/i, '')

  const safe = clean
    .split('/')
    .filter(Boolean)
    .map((part) => part.replace(/[^A-Za-z0-9._-]+/g, '-'))
    .join('/')

  return safe ? `products/${safe}` : null
}

export function r2VariantKey(src, width, format = 'webp') {
  const key = r2KeyFor(src)
  return key ? `${key}-${snapWidth(width)}.${format}` : null
}

/**
 * Resolves the responsive image variant URL:
 * uses Cloudflare R2 when NEXT_PUBLIC_R2_PUBLIC_URL is set, otherwise local /images/products/.
 */
export function r2ImageUrl(src, width = 640, format = 'webp') {
  if (!src) return ''
  const variantKey = r2VariantKey(src, width, format)
  if (variantKey) {
    const r2Base = getR2Base()
    if (r2Base) {
      return `${r2Base}/${variantKey}`
    }
    return `/images/${variantKey}`
  }
  return src
}

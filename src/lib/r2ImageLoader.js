import { r2ImageUrl } from './r2Image.mjs'

/**
 * Global next/image loader configured via images.loaderFile.
 * Serves pre-optimized WebP width variants from Cloudflare R2 (when enabled)
 * or from local /images/products/ without server image re-encoding overhead.
 */
export default function r2ImageLoader({ src, width }) {
  const resolved = r2ImageUrl(src, width)
  if (!resolved || !width) return resolved
  if (!String(resolved).includes(String(width)) && !resolved.startsWith('data:')) {
    const sep = resolved.includes('?') ? '&' : '?'
    return `${resolved}${sep}w=${width}`
  }
  return resolved
}

import { extractSecondaryGalleryUrls } from './galleryImages.mjs'

export const OFFERS_CATEGORY_SLUG = 'special-offers'

export function isProductInOffers(product) {
  return getProductSaleInfo(product).isOnSale
}

export function getProductSaleInfo(product) {
  if (!product) {
    return {
      isOnSale: false,
      regularPrice: 0,
      salePrice: null,
      effectivePrice: 0,
      discountPct: 0,
    }
  }

  const rawReg = product.price_regular ?? product.regular_price ?? product.price ?? 0
  const regularPrice =
    Number.isFinite(Number(rawReg)) && Number(rawReg) > 0 ? Number(rawReg) : 0

  const rawSale = product.price_sale ?? product.sale_price
  const parsedSale =
    rawSale !== undefined && rawSale !== null && rawSale !== '' ? Number(rawSale) : null
  const hasValidSale = parsedSale !== null && Number.isFinite(parsedSale) && parsedSale > 0

  const isOnSale = Boolean(hasValidSale && regularPrice > 0 && parsedSale < regularPrice)
  const effectivePrice = isOnSale ? parsedSale : regularPrice || (hasValidSale ? parsedSale : 0)
  const discountPct = isOnSale
    ? Math.max(1, Math.round(((regularPrice - parsedSale) / regularPrice) * 100))
    : 0

  return {
    isOnSale,
    regularPrice,
    salePrice: isOnSale ? parsedSale : null,
    effectivePrice,
    discountPct,
  }
}

export function toCardProduct(p) {
  const saleInfo = getProductSaleInfo(p)
  const featuredImageUrl = p.featured_image_url || p.images?.[0]?.original_url || null
  const galleryUrls = extractSecondaryGalleryUrls({
    ...p,
    featured_image_url: featuredImageUrl,
  })
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    canonical_path: p.canonical_path,
    sku: p.sku,
    brand: p.brand,
    spec_badge: p.spec_badge,
    on_sale: saleInfo.isOnSale,
    price_regular: saleInfo.regularPrice,
    price_sale: saleInfo.salePrice,
    featured_image_url: featuredImageUrl,
    ...(galleryUrls.length > 0 ? { gallery_urls: galleryUrls } : {}),
  }
}

'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import IntentLink from '../common/IntentLink'
import { getProductSaleInfo } from '../../lib/cardProduct'
import { shouldPrefetchOnHover } from '../../lib/network'
import {
  prefetchCardProductDetails,
  prefetchProductHero,
  rememberCardPreview,
} from '../../lib/prefetchImage'
import AddToCartButton from '../cart/AddToCartButton'

const CARD_IMAGE_SIZES = '(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 280px'

export default function ProductCard({ product, eager = false, highPriority = false }) {
  const [loadedSrc, setLoadedSrc] = useState('')
  const imgRef = useRef(null)

  const { isOnSale, regularPrice, effectivePrice } = getProductSaleInfo(product)
  const formattedPrice = effectivePrice > 0 ? effectivePrice.toLocaleString('en-PK') : null
  const formattedRegular =
    isOnSale && regularPrice > 0 ? regularPrice.toLocaleString('en-PK') : null

  useEffect(() => {
    const src = product.featured_image_url
    if (!src) return
    const rafId = requestAnimationFrame(() => {
      const img = imgRef.current
      if (img && img.complete && (img.naturalWidth > 0 || Boolean(img.currentSrc))) {
        if (img.naturalWidth > 0) {
          rememberCardPreview(src, img.currentSrc || img.src)
        }
        setLoadedSrc(src)
      }
    })
    return () => cancelAnimationFrame(rafId)
  }, [product.featured_image_url])

  const warmDetailImage = () => {
    if (!product.featured_image_url) return
    prefetchProductHero(product.featured_image_url)
  }
  const warmOnCardHover = () => {
    if (!shouldPrefetchOnHover()) return
    warmDetailImage()
  }
  const warmProductDetails = () => prefetchCardProductDetails(product)

  const detailHref = product.canonical_path || '/products'
  const showShimmer = Boolean(product.featured_image_url) && loadedSrc !== product.featured_image_url

  return (
    <article
      className="catalog-product-card"
      onPointerEnter={warmOnCardHover}
      onTouchStart={warmOnCardHover}
    >
      <IntentLink
        href={detailHref}
        className={`catalog-product-media ${showShimmer ? 'is-img-loading' : ''}`}
        onIntent={warmDetailImage}
        onClick={warmProductDetails}
      >
        {isOnSale && <span className="kp-sale-badge catalog-sale-badge">SALE!</span>}
        {product.featured_image_url ? (
          <Image
            ref={imgRef}
            src={product.featured_image_url}
            alt={product.title}
            width={320}
            height={320}
            sizes={CARD_IMAGE_SIZES}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={highPriority ? 'high' : eager ? 'auto' : 'low'}
            decoding="async"
            onLoad={(e) => {
              rememberCardPreview(
                product.featured_image_url,
                e.currentTarget.currentSrc || e.currentTarget.src
              )
              setLoadedSrc(product.featured_image_url)
            }}
            onError={() => setLoadedSrc(product.featured_image_url)}
          />
        ) : (
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--gray-400)',
              textTransform: 'uppercase',
            }}
          >
            KPure Genuine
          </div>
        )}
      </IntentLink>

      <div className="catalog-product-body">
        <IntentLink
          href={detailHref}
          className="catalog-product-title-link"
          onIntent={warmDetailImage}
          onClick={warmProductDetails}
        >
          <h3 className="catalog-product-title">{product.title}</h3>
        </IntentLink>

        <div className="catalog-product-footer">
          <div className="catalog-product-price-row">
            {formattedPrice ? (
              <div className="catalog-product-price-group">
                <div className="catalog-product-price">
                  <span className="catalog-product-price-currency">PKR</span>
                  {formattedPrice}
                </div>
                {formattedRegular && (
                  <span
                    className="kp-price-cut catalog-price-original"
                    aria-label={`Original price PKR ${formattedRegular}`}
                  >
                    PKR {formattedRegular}
                  </span>
                )}
              </div>
            ) : (
              <div className="catalog-product-price" style={{ fontSize: '15px' }}>
                Custom Quote
              </div>
            )}
          </div>

          <div className="catalog-product-actions">
            <IntentLink
              href={detailHref}
              className="catalog-btn-view"
              onIntent={warmDetailImage}
              onClick={warmProductDetails}
            >
              View Details
            </IntentLink>
            <AddToCartButton
              product={product}
              label="+ Cart"
              className="catalog-btn-cart-icon"
            />
          </div>
        </div>
      </div>
    </article>
  )
}

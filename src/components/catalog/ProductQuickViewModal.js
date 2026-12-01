'use client'

import { useState, useEffect, useMemo, useRef, useId } from 'react'
import Image from 'next/image'
import IntentLink from '../common/IntentLink'
import { useCart } from '../../context/CartContext'
import { getProductSaleInfo } from '../../lib/cardProduct'
import { sanitizeGuideHtml } from '../../lib/htmlFragment'
import { normalizeGalleryImages } from '../../lib/galleryImages.mjs'
import {
  collectSettledImageKeys,
  prefetchProductGallery,
  QUICK_VIEW_IMAGE_SIZES,
  QUICK_VIEW_THUMB_SIZES,
} from '../../lib/prefetchImage'

function mergeReadyKeys(prev, keys) {
  if (!keys || keys.length === 0) return prev
  let next = null
  for (const key of keys) {
    if (!prev[key]) {
      next = next || { ...prev }
      next[key] = true
    }
  }
  return next || prev
}

export default function ProductQuickViewModal({ product, isOpen, onClose }) {
  const { items, addItem, updateQuantity } = useCart()
  const [details, setDetails] = useState(null)
  const [selection, setSelection] = useState({ productKey: '', index: 0 })
  const [loadedKeys, setLoadedKeys] = useState(() => ({}))
  const [loadedThumbKeys, setLoadedThumbKeys] = useState(() => ({}))
  const stageRef = useRef(null)
  const thumbsRef = useRef(null)
  const modalRef = useRef(null)
  const closeBtnRef = useRef(null)
  const previousFocusRef = useRef(null)
  const titleId = useId()

  const productKey = String(product?.id || product?.slug || '')

  const handleClose = () => {
    setSelection({ productKey: '', index: 0 })
    onClose()
    const opener = previousFocusRef.current
    if (opener && typeof opener.focus === 'function') opener.focus()
  }

  useEffect(() => {
    if (!isOpen || !product) return
    if (
      product.images &&
      product.images.length > 0 &&
      product.spec_badge &&
      product.short_description_html !== undefined
    ) {
      return
    }

    const controller = new AbortController()
    fetch(`/api/products/${encodeURIComponent(product.id || product.slug)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDetails(data)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [isOpen, product])

  useEffect(() => {
    if (!isOpen) return
    previousFocusRef.current = document.activeElement
    const focusTimer = requestAnimationFrame(() => closeBtnRef.current?.focus())

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setSelection({ productKey: '', index: 0 })
        onClose()
        return
      }
      if (e.key !== 'Tab' || !modalRef.current) return
      const focusables = modalRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      cancelAnimationFrame(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      const opener = previousFocusRef.current
      if (opener && typeof opener.focus === 'function') opener.focus()
    }
  }, [isOpen, onClose])

  const matchesDetails = Boolean(
    details && (String(details.id || '') === productKey || String(details.slug || '') === productKey)
  )
  const activeProduct = matchesDetails ? details : product

  const galleryImages = useMemo(() => {
    if (!activeProduct) return []
    return normalizeGalleryImages(
      activeProduct.images,
      activeProduct.featured_image_url || activeProduct.image || '',
      activeProduct.title || ''
    )
  }, [activeProduct])

  const rawIndex = selection.productKey === productKey ? selection.index : 0
  const safeIndex = galleryImages.length > 0 ? Math.max(0, Math.min(rawIndex, galleryImages.length - 1)) : 0
  const activeSlide = galleryImages[safeIndex] || null
  const activeSlideKey = activeSlide ? String(activeSlide.key || activeSlide.url) : ''
  const isMainLoading = Boolean(activeSlideKey && !loadedKeys[activeSlideKey])

  useEffect(() => {
    if (!isOpen || galleryImages.length === 0) return
    prefetchProductGallery(galleryImages, { quickView: true })

    const rafId = requestAnimationFrame(() => {
      const readySlides = collectSettledImageKeys(
        stageRef.current,
        '.qv-slide[data-slide-key]',
        'data-slide-key'
      )
      if (readySlides.length > 0) setLoadedKeys((prev) => mergeReadyKeys(prev, readySlides))

      const readyThumbs = collectSettledImageKeys(
        thumbsRef.current,
        '.qv-thumb-btn[data-thumb-key]',
        'data-thumb-key'
      )
      if (readyThumbs.length > 0) setLoadedThumbKeys((prev) => mergeReadyKeys(prev, readyThumbs))
    })

    return () => cancelAnimationFrame(rafId)
  }, [isOpen, galleryImages])

  if (!isOpen || !product) return null

  const markKeyLoaded = (key) => {
    if (!key) return
    setLoadedKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }))
  }
  const markThumbLoaded = (key) => {
    if (!key) return
    setLoadedThumbKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }))
  }

  const { isOnSale, regularPrice, effectivePrice } = getProductSaleInfo(activeProduct)
  const formattedPrice = effectivePrice > 0 ? `PKR ${effectivePrice.toLocaleString('en-PK')}` : 'Custom Quote'
  const formattedRegular =
    isOnSale && regularPrice > 0 ? `PKR ${regularPrice.toLocaleString('en-PK')}` : null

  const cartItem = items.find((i) => i.id === activeProduct.id)
  const inCartQty = cartItem ? cartItem.quantity : 0

  const specs = [
    activeProduct.primary_category?.name && {
      label: 'Category',
      value: activeProduct.primary_category.name,
    },
    activeProduct.spec_badge && { label: 'Capacity', value: activeProduct.spec_badge },
    activeProduct.stage_label && { label: 'Filtration Stages', value: activeProduct.stage_label },
    (activeProduct.scale || activeProduct.scale_label) && {
      label: 'Application',
      value: activeProduct.scale || activeProduct.scale_label,
    },
    activeProduct.brand && { label: 'Brand', value: activeProduct.brand },
    { label: 'Dispatch & Testing', value: '91-A Ferozpur Road, Lahore' },
  ].filter(Boolean)

  return (
    <div
      className="qv-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={handleClose}
    >
      <div ref={modalRef} className="qv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qv-header">
          <span className="qv-header-category">
            {activeProduct.primary_category?.name || 'KPure Pakistan'}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="qv-close-btn"
            onClick={handleClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="qv-body">
          <div className="qv-gallery">
            <div ref={stageRef} className={`qv-main-image-wrap ${isMainLoading ? 'is-img-loading' : ''}`}>
              {galleryImages.length > 0 ? (
                galleryImages.map((img, idx) => {
                  const slideKey = String(img.key || img.url)
                  const isActive = idx === safeIndex
                  const isLoaded = Boolean(loadedKeys[slideKey])
                  return (
                    <div
                      key={slideKey}
                      data-slide-key={slideKey}
                      className={`qv-slide ${isActive ? 'is-active' : ''} ${
                        idx > 0 ? 'is-secondary-slide' : ''
                      } ${isLoaded ? 'is-slide-loaded' : 'is-slide-loading'}`}
                      aria-hidden={!isActive}
                    >
                      <Image
                        src={img.url}
                        alt={img.alt || activeProduct.title}
                        width={640}
                        height={640}
                        sizes={QUICK_VIEW_IMAGE_SIZES}
                        loading="eager"
                        fetchPriority={idx === 0 ? 'high' : 'low'}
                        decoding="async"
                        onLoad={() => markKeyLoaded(slideKey)}
                        onError={() => markKeyLoaded(slideKey)}
                        className="qv-main-image"
                      />
                    </div>
                  )
                })
              ) : (
                <span style={{ color: 'var(--gray-400)', fontWeight: 700 }}>KPURE</span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div ref={thumbsRef} className="qv-thumbnails" role="group" aria-label="Product thumbnails">
                {galleryImages.map((img, idx) => {
                  const thumbKey = String(img.key || img.url)
                  const isThumbLoaded = Boolean(loadedThumbKeys[thumbKey])
                  return (
                    <button
                      key={thumbKey}
                      type="button"
                      data-thumb-key={thumbKey}
                      aria-pressed={idx === safeIndex}
                      className={`qv-thumb-btn ${idx === safeIndex ? 'active' : ''} ${
                        isThumbLoaded ? '' : 'is-img-loading'
                      }`}
                      onClick={() => setSelection({ productKey, index: idx })}
                      aria-label={`View photo ${idx + 1} of ${galleryImages.length}`}
                    >
                      <Image
                        src={img.thumb}
                        alt={img.alt || `${activeProduct.title} photo ${idx + 1}`}
                        width={160}
                        height={160}
                        sizes={QUICK_VIEW_THUMB_SIZES}
                        loading="eager"
                        fetchPriority={idx === 0 ? 'auto' : 'low'}
                        decoding="async"
                        onLoad={() => markThumbLoaded(thumbKey)}
                        onError={() => markThumbLoaded(thumbKey)}
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="qv-details">
            <div className="qv-sku">SKU: {activeProduct.sku || `KP-${activeProduct.id}`}</div>
            <h2 id={titleId} className="qv-title">
              {activeProduct.title}
            </h2>

            <div className="qv-price-row">
              <span className="qv-price-val">{formattedPrice}</span>
              {formattedRegular && (
                <span className="kp-price-cut qv-price-original">{formattedRegular}</span>
              )}
              {isOnSale && <span className="kp-sale-badge qv-sale-badge">SALE!</span>}
              <span className={`qv-stock-badge ${activeProduct.is_in_stock === false ? 'on-order' : ''}`}>
                {activeProduct.is_in_stock === false ? 'Available on Order' : 'In Stock · Free Shipping'}
              </span>
            </div>

            {activeProduct.short_description_html && (
              <div
                className="qv-short-desc"
                dangerouslySetInnerHTML={{
                  __html: sanitizeGuideHtml(activeProduct.short_description_html),
                }}
              />
            )}

            {specs.length > 0 && (
              <div className="qv-specs-table">
                {specs.map((s) => (
                  <div key={s.label} className="qv-specs-row">
                    <span className="qv-specs-label">{s.label}</span>
                    <span className="qv-specs-value">{s.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="qv-actions">
              <div className="qv-actions-row">
                {inCartQty > 0 ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'var(--gray-100)',
                      padding: '4px 10px',
                      borderRadius: '8px',
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)' }}>
                      In Cart:
                    </span>
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '4px',
                        border: '1px solid var(--gray-300)',
                        background: '#ffffff',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                      onClick={() => updateQuantity(activeProduct.id, inCartQty - 1)}
                    >
                      -
                    </button>
                    <strong style={{ fontSize: '13px', minWidth: '18px', textAlign: 'center' }}>
                      {inCartQty}
                    </strong>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '4px',
                        border: '1px solid var(--gray-300)',
                        background: '#ffffff',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                      onClick={() => updateQuantity(activeProduct.id, inCartQty + 1)}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="qv-btn-cart"
                    onClick={() => addItem(activeProduct, 1)}
                  >
                    Add to Cart
                  </button>
                )}
              </div>

              {activeProduct.canonical_path && (
                <IntentLink
                  href={activeProduct.canonical_path}
                  className="qv-btn-fullpage"
                  onClick={handleClose}
                >
                  View Full System Specifications &rarr;
                </IntentLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { normalizeGalleryImages } from '../../lib/galleryImages.mjs'
import {
  collectSettledImageKeys,
  getCardPreview,
  HERO_IMAGE_SIZES,
  prefetchProductGallery,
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

export default function ProductGallery({ images = [], fallbackUrl = '', title = '' }) {
  const galleryImages = useMemo(
    () => normalizeGalleryImages(images, fallbackUrl, title),
    [images, fallbackUrl, title]
  )

  const [activeIndex, setActiveIndex] = useState(0)
  const [loadedIds, setLoadedIds] = useState(() => ({}))
  const [loadedThumbs, setLoadedThumbs] = useState(() => ({}))
  const [heroPreviewUrl] = useState(() => {
    const first = galleryImages[0]
    return first ? getCardPreview(first.key || first.url) : ''
  })
  const touchStartX = useRef(null)
  const stageRef = useRef(null)
  const thumbsRef = useRef(null)

  const total = galleryImages.length
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0
  const activeSlide = galleryImages[safeIndex] || null
  const activeSlideKey = activeSlide ? String(activeSlide.key || activeSlide.url) : ''
  const isStageLoading = Boolean(activeSlideKey && !loadedIds[activeSlideKey])
  const isSecondaryLoading = Boolean(safeIndex > 0 && isStageLoading)

  useEffect(() => {
    if (galleryImages.length === 0) return
    prefetchProductGallery(galleryImages)

    const rafId = requestAnimationFrame(() => {
      const readySlideKeys = collectSettledImageKeys(
        stageRef.current,
        '.pdp-gallery-slide[data-slide-key]',
        'data-slide-key'
      )
      if (readySlideKeys.length > 0) {
        setLoadedIds((prev) => mergeReadyKeys(prev, readySlideKeys))
      }

      const readyThumbKeys = collectSettledImageKeys(
        thumbsRef.current,
        '.pdp-thumb-btn[data-thumb-key]',
        'data-thumb-key'
      )
      if (readyThumbKeys.length > 0) {
        setLoadedThumbs((prev) => mergeReadyKeys(prev, readyThumbKeys))
      }
    })

    return () => cancelAnimationFrame(rafId)
  }, [galleryImages])

  const markLoaded = (key) => {
    if (!key) return
    setLoadedIds((prev) => (prev[key] ? prev : { ...prev, [key]: true }))
  }

  const markThumbLoaded = (key) => {
    if (!key) return
    setLoadedThumbs((prev) => (prev[key] ? prev : { ...prev, [key]: true }))
  }

  const selectSlide = (idx) => {
    if (idx < 0 || idx >= total) return
    setActiveIndex(idx)
  }

  const goPrev = () => {
    if (total <= 1) return
    selectSlide((safeIndex - 1 + total) % total)
  }

  const goNext = () => {
    if (total <= 1) return
    selectSlide((safeIndex + 1) % total)
  }

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length > 0) touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches || e.changedTouches.length === 0) {
      return
    }
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(diff) > 40) {
      if (diff < 0) goNext()
      else goPrev()
    }
    touchStartX.current = null
  }

  if (total === 0) {
    return (
      <div className="pdp-gallery">
        <div className="pdp-gallery-stage">
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gray-400)' }}>
            KPure Pakistan
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="pdp-gallery">
      <div
        ref={stageRef}
        className={`pdp-gallery-stage ${
          isStageLoading && (safeIndex > 0 || !heroPreviewUrl) ? 'is-img-loading' : ''
        } ${isSecondaryLoading ? 'is-secondary-loading' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {total > 1 && (
          <button
            type="button"
            className="pdp-gallery-nav-btn prev"
            onClick={goPrev}
            aria-label="Previous product image"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <div className="pdp-gallery-viewport">
          {galleryImages.map((img, idx) => {
            const isActive = idx === safeIndex
            const slideKey = String(img.key || img.url)
            const isLoaded = Boolean(loadedIds[slideKey])
            return (
              <div
                key={slideKey}
                data-slide-key={slideKey}
                className={`pdp-gallery-slide ${isActive ? 'is-active' : ''} ${
                  idx > 0 ? 'is-secondary-slide' : ''
                } ${isLoaded ? 'is-slide-loaded' : 'is-slide-loading'}`}
                aria-hidden={!isActive}
              >
                {idx === 0 && !isLoaded && heroPreviewUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={heroPreviewUrl} alt="" aria-hidden="true" className="pdp-gallery-preview-img" />
                )}
                <Image
                  src={img.url}
                  alt={img.alt || title}
                  width={960}
                  height={960}
                  sizes={HERO_IMAGE_SIZES}
                  loading="eager"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  decoding="async"
                  onLoad={() => markLoaded(slideKey)}
                  onError={() => markLoaded(slideKey)}
                  className="pdp-gallery-main-img"
                />
              </div>
            )
          })}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              className="pdp-gallery-nav-btn next"
              onClick={goNext}
              aria-label="Next product image"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="pdp-gallery-counter" aria-hidden="true">
              {safeIndex + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div ref={thumbsRef} className="pdp-gallery-thumbs" role="group" aria-label="Product images">
          {galleryImages.map((img, idx) => {
            const thumbKey = String(img.key || img.url)
            const isThumbLoaded = Boolean(loadedThumbs[thumbKey])
            return (
              <button
                key={thumbKey}
                type="button"
                data-thumb-key={thumbKey}
                aria-pressed={idx === safeIndex}
                aria-label={`View image ${idx + 1} of ${total}`}
                className={`pdp-thumb-btn ${idx === safeIndex ? 'active' : ''} ${
                  isThumbLoaded ? '' : 'is-img-loading'
                }`}
                onClick={() => selectSlide(idx)}
              >
                <Image
                  src={img.thumb}
                  alt={img.alt || `${title} thumbnail ${idx + 1}`}
                  width={160}
                  height={160}
                  sizes="96px"
                  loading="eager"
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
  )
}

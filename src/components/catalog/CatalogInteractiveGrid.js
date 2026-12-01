'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import ProductCard from './ProductCard'
import { prefetchCardImages } from '../../lib/prefetchImage'
import { shouldPrefetchOnHover } from '../../lib/network'

const ITEMS_PER_PAGE = 12
const EAGER_CARD_COUNT = 8
const HIGH_PRIORITY_CARD_COUNT = 4

const catalogEndpointCache = new Map()

async function loadCatalogFromEndpoint(endpoint) {
  const existing = catalogEndpointCache.get(endpoint)
  if (existing) {
    return typeof existing.then === 'function' ? existing : existing
  }
  const pending = fetch(endpoint)
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => {
      const list = Array.isArray(json?.data) ? json.data : []
      catalogEndpointCache.set(endpoint, list)
      return list
    })
    .catch(() => {
      catalogEndpointCache.delete(endpoint)
      return []
    })
  catalogEndpointCache.set(endpoint, pending)
  return pending
}

export default function CatalogInteractiveGrid({
  products = null,
  initialProducts = [],
  totalCount = null,
  catalogEndpoint = null,
  categoryName = 'KPure Catalog',
  guideBtnLabel = null,
}) {
  const inlineProducts = Array.isArray(products) && products.length > 0 ? products : initialProducts
  const cachedFull = catalogEndpoint ? catalogEndpointCache.get(catalogEndpoint) : null
  const [fullProducts, setFullProducts] = useState(() =>
    Array.isArray(cachedFull) ? cachedFull : null
  )
  const [isLoadingFull, setIsLoadingFull] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [currentPage, setCurrentPage] = useState(1)
  const workspaceTopRef = useRef(null)

  const ensureFullCatalog = useCallback(
    async ({ silent = false } = {}) => {
      if (!catalogEndpoint) return inlineProducts
      if (fullProducts) return fullProducts

      const cached = catalogEndpointCache.get(catalogEndpoint)
      if (Array.isArray(cached)) {
        setFullProducts(cached)
        return cached
      }

      if (!silent) setIsLoadingFull(true)
      const list = await loadCatalogFromEndpoint(catalogEndpoint)
      if (list.length > 0) setFullProducts(list)
      if (!silent) setIsLoadingFull(false)
      return list.length > 0 ? list : inlineProducts
    },
    [catalogEndpoint, fullProducts, inlineProducts]
  )

  const activeSource = fullProducts || inlineProducts

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    const list = activeSource.filter((p) => {
      if (!q) return true
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.spec_badge || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      )
    })

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (a.price_sale || a.price_regular || 9999999) - (b.price_sale || b.price_regular || 9999999)
      )
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => (b.price_sale || b.price_regular || 0) - (a.price_sale || a.price_regular || 0)
      )
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''))
    }
    return list
  }, [activeSource, searchQuery, sortBy])

  const hasFullList = !catalogEndpoint || Boolean(fullProducts)
  const displayTotal =
    !hasFullList && !searchQuery.trim() && sortBy === 'featured' && typeof totalCount === 'number'
      ? Math.max(totalCount, filteredProducts.length)
      : filteredProducts.length

  const totalPages = Math.max(1, Math.ceil(displayTotal / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + ITEMS_PER_PAGE)

  const warmPageIntent = async (targetPage, fromTap = false) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === safePage) return
    if (!fromTap && !shouldPrefetchOnHover()) return
    const sourceList = hasFullList ? filteredProducts : await ensureFullCatalog({ silent: !fromTap })
    const nextStart = (targetPage - 1) * ITEMS_PER_PAGE
    prefetchCardImages(sourceList.slice(nextStart, nextStart + ITEMS_PER_PAGE), 280, {
      allowSlow: fromTap,
    })
  }

  const paginationItems = useMemo(() => {
    if (totalPages <= 3) return Array.from({ length: totalPages }, (_, i) => i + 1)
    let start = safePage - 1
    let end = safePage + 1
    if (safePage <= 1) {
      start = 1
      end = 3
    } else if (safePage >= totalPages) {
      start = totalPages - 2
      end = totalPages
    }
    const items = []
    for (let i = start; i <= end; i++) {
      if (i >= 1 && i <= totalPages) items.push(i)
    }
    return items
  }, [totalPages, safePage])

  const handlePageChange = async (pageNum, e) => {
    if (e) e.preventDefault()
    if (pageNum < 1 || pageNum > totalPages) return
    if (pageNum > 1 && !hasFullList) await ensureFullCatalog()
    setCurrentPage(pageNum)
    if (workspaceTopRef.current) {
      const y = workspaceTopRef.current.getBoundingClientRect().top + window.scrollY - 90
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }
  }

  const handleScrollToGuide = (e) => {
    e.preventDefault()
    document.getElementById('technical-guide')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="catalog-workspace" ref={workspaceTopRef}>
      <div className="catalog-toolbar">
        <div className="catalog-search-box">
          <svg
            className="catalog-search-icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            className="catalog-search-input"
            placeholder={`Filter ${categoryName}...`}
            value={searchQuery}
            onPointerEnter={() => { if (shouldPrefetchOnHover()) ensureFullCatalog() }}
            onFocus={() => ensureFullCatalog()}
            onChange={(e) => {
              ensureFullCatalog()
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            aria-label={`Search products in ${categoryName}`}
          />
        </div>

        <div className="catalog-toolbar-right">
          {guideBtnLabel && (
            <button
              type="button"
              onClick={handleScrollToGuide}
              className="catalog-guide-jump-btn"
              style={{ marginTop: 0 }}
            >
              {guideBtnLabel} &darr;
            </button>
          )}

          <span className="catalog-results-count">
            {isLoadingFull
              ? `Loading ${displayTotal} models…`
              : `Showing ${displayTotal === 0 ? 0 : startIdx + 1}${
                  displayTotal > 1 ? `–${Math.min(startIdx + ITEMS_PER_PAGE, displayTotal)}` : ''
                } of ${displayTotal}`}
          </span>

          <select
            className="catalog-sort-select"
            value={sortBy}
            onFocus={() => ensureFullCatalog()}
            onPointerEnter={() => { if (shouldPrefetchOnHover()) ensureFullCatalog() }}
            onChange={(e) => {
              ensureFullCatalog()
              setSortBy(e.target.value)
            }}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {paginatedProducts.length > 0 ? (
        <div
          className="catalog-products-grid"
          style={isLoadingFull ? { opacity: 0.72, transition: 'opacity 150ms ease' } : undefined}
        >
          {paginatedProducts.map((product, index) => (
            <ProductCard
              key={product.id || product.slug}
              product={product}
              eager={index < EAGER_CARD_COUNT}
              highPriority={index < HIGH_PRIORITY_CARD_COUNT}
            />
          ))}
        </div>
      ) : (
        <div className="catalog-empty-state">
          <p className="catalog-empty-title">
            {isLoadingFull ? 'Loading catalog…' : 'No matching KPure model found'}
          </p>
          <p className="catalog-empty-desc">
            {isLoadingFull
              ? 'Loading complete KPure systems catalog.'
              : 'Clear your filter term to view available KPure models.'}
          </p>
          {searchQuery && !isLoadingFull && (
            <button
              type="button"
              className="catalog-btn-view"
              onClick={() => {
                setSearchQuery('')
                setCurrentPage(1)
              }}
            >
              Reset Filter
            </button>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Catalog pagination">
          <button
            type="button"
            className={`catalog-page-btn prev-next ${safePage <= 1 ? 'disabled' : ''}`}
            onPointerEnter={() => warmPageIntent(safePage - 1)}
            onPointerDown={() => warmPageIntent(safePage - 1, true)}
            onFocus={() => warmPageIntent(safePage - 1)}
            onClick={(e) => handlePageChange(safePage - 1, e)}
            disabled={safePage <= 1}
            aria-disabled={safePage <= 1}
            aria-label="Previous page"
          >
            &larr; Prev
          </button>

          <div className="catalog-page-numbers">
            {paginationItems.map((pageNum) => {
              const isCurrent = pageNum === safePage
              return (
                <button
                  key={pageNum}
                  type="button"
                  className={`catalog-page-btn ${isCurrent ? 'active' : ''}`}
                  onPointerEnter={() => warmPageIntent(pageNum)}
                  onPointerDown={() => warmPageIntent(pageNum, true)}
                  onFocus={() => warmPageIntent(pageNum)}
                  onClick={(e) => handlePageChange(pageNum, e)}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {pageNum}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className={`catalog-page-btn prev-next ${safePage >= totalPages ? 'disabled' : ''}`}
            onPointerEnter={() => warmPageIntent(safePage + 1)}
            onPointerDown={() => warmPageIntent(safePage + 1, true)}
            onFocus={() => warmPageIntent(safePage + 1)}
            onClick={(e) => handlePageChange(safePage + 1, e)}
            disabled={safePage >= totalPages}
            aria-disabled={safePage >= totalPages}
            aria-label="Next page"
          >
            Next &rarr;
          </button>
        </nav>
      )}
    </div>
  )
}

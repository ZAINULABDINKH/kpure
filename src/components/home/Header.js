'use client'

import { useState, useEffect, useRef } from 'react'
import IntentLink from '../common/IntentLink'
import { useCart } from '../../context/CartContext'
import KPureCircularMark from '../common/KPureCircularMark'

const NAV_MENU = [
  { key: 'home', label: 'Home', href: '/', mobileOnly: true },
  {
    key: 'ro-systems',
    label: 'RO Systems',
    allHref: '/products',
    allLabel: 'All KPure RO Systems',
    children: [
      {
        label: 'Domestic 7-Stage RO Plants',
        href: '/ro-plant/domestic-ro-plant',
      },
      {
        label: '100 GPD Stand & Pressure Gauge',
        href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
      },
      {
        label: '100 GPD Wall Hanging Model',
        href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
      },
    ],
  },
  {
    key: 'services',
    label: 'Services',
    allHref: '/services',
    allLabel: 'Overview of Services',
    children: [
      { label: 'RO Maintenance & Care', href: '/services' },
      { label: 'Book a Service Visit', href: '/services/request' },
      { label: 'Technical Support', href: '/support' },
    ],
  },
  { key: 'guides', label: 'Guides', href: '/guides' },
  { key: 'brands', label: 'Brand', href: '/brands' },
  { key: 'about', label: 'About', href: '/about' },
  { key: 'contact', label: 'Contact', href: '/contact' },
]

export default function Header({ introSync = false } = {}) {
  const { itemCount, openDrawer } = useCart()
  const [hoveredKey, setHoveredKey] = useState(null)
  const [pinnedKey, setPinnedKey] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileExpandedKey, setMobileExpandedKey] = useState(null)
  const navRef = useRef(null)

  useEffect(() => {
    function handleDocumentClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setPinnedKey(null)
        setHoveredKey(null)
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setPinnedKey(null)
        setHoveredKey(null)
        setMobileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleDocumentClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const closeAllMenus = () => {
    setPinnedKey(null)
    setHoveredKey(null)
    setMobileOpen(false)
  }

  return (
    <header id="header" ref={navRef}>
      <div id="header-background" aria-hidden="true" />

      <IntentLink
        href="/"
        id="header-logo"
        className={introSync ? 'header-logo--intro-pending' : undefined}
        onClick={closeAllMenus}
        aria-label="KPure Pakistan Home"
      >
        <span className="header-logo-mark-slot">
          <span id="header-dock-ripple" aria-hidden="true" />
          <span className="header-logo-mark" data-kpure-dock-mark>
            <KPureCircularMark mode="static" />
          </span>
        </span>
        <span className="header-logo-wordmark">
          KPURE<span className="header-logo-dot">.</span>
        </span>
      </IntentLink>

      <div id="header-right">
        <nav aria-label="Main Navigation" className="kpure-desktop-nav">
          <ul id="header-nav">
            {NAV_MENU.filter((item) => !item.mobileOnly).map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0
              const isOpen =
                hasChildren &&
                (pinnedKey === item.key || (pinnedKey === null && hoveredKey === item.key))

              if (!hasChildren) {
                return (
                  <li key={item.key} className="header-nav-item">
                    <IntentLink href={item.href} className="header-nav-link" onClick={closeAllMenus}>
                      {item.label}
                    </IntentLink>
                  </li>
                )
              }

              return (
                <li
                  key={item.key}
                  className={`header-nav-item has-dropdown ${isOpen ? 'is-open' : ''}`}
                  onMouseEnter={() => {
                    setHoveredKey(item.key)
                    if (pinnedKey && pinnedKey !== item.key) setPinnedKey(null)
                  }}
                  onMouseLeave={() => setHoveredKey(null)}
                >
                  <button
                    type="button"
                    className={`header-nav-trigger ${pinnedKey === item.key ? 'is-pinned' : ''}`}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      if (pinnedKey === item.key) {
                        setPinnedKey(null)
                        setHoveredKey(null)
                      } else {
                        setPinnedKey(item.key)
                        setHoveredKey(item.key)
                      }
                    }}
                  >
                    <span>{item.label}</span>
                    <svg className="header-nav-chevron" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  <div className={`header-dropdown-wrap ${isOpen ? 'is-open' : ''}`} role="menu">
                    <div className="header-dropdown-card">
                      <ul className="header-dropdown-list">
                        {item.children.map((sub) => (
                          <li key={sub.href} className="header-dropdown-item">
                            <IntentLink href={sub.href} className="header-dropdown-link" onClick={closeAllMenus}>
                              <span>{sub.label}</span>
                            </IntentLink>
                          </li>
                        ))}
                      </ul>
                      {item.allHref && (
                        <div className="header-dropdown-footer">
                          <IntentLink href={item.allHref} className="header-dropdown-all-link" onClick={closeAllMenus}>
                            {item.allLabel} &rarr;
                          </IntentLink>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="header-cart-btn"
          onClick={() => {
            closeAllMenus()
            openDrawer()
          }}
          aria-label={`Open shopping cart (${itemCount} items)`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6zM3 6h18M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="header-cart-label">Cart</span>
          {itemCount > 0 && <span className="header-cart-badge">{itemCount}</span>}
        </button>

        <IntentLink href="/quotation" id="header-cta-btn" onClick={closeAllMenus}>
          Get a Quote
        </IntentLink>

        <button
          type="button"
          className="header-mobile-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="header-mobile-drawer">
          <ul className="header-mobile-list">
            {NAV_MENU.map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0
              const isExpanded = mobileExpandedKey === item.key

              if (!hasChildren) {
                return (
                  <li key={item.key} className="header-mobile-item">
                    <IntentLink href={item.href} className="header-mobile-link" onClick={closeAllMenus}>
                      {item.label}
                    </IntentLink>
                  </li>
                )
              }

              return (
                <li key={item.key} className="header-mobile-item">
                  <button
                    type="button"
                    className="header-mobile-trigger"
                    onClick={() => setMobileExpandedKey(isExpanded ? null : item.key)}
                  >
                    <span>{item.label}</span>
                    <span>{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <ul className="header-mobile-sublist">
                      {item.children.map((sub) => (
                        <li key={sub.href}>
                          <IntentLink href={sub.href} className="header-mobile-sublink" onClick={closeAllMenus}>
                            {sub.label}
                          </IntentLink>
                        </li>
                      ))}
                      {item.allHref && (
                        <li>
                          <IntentLink href={item.allHref} className="header-mobile-sublink all-link" onClick={closeAllMenus}>
                            {item.allLabel} &rarr;
                          </IntentLink>
                        </li>
                      )}
                    </ul>
                  )}
                </li>
              )
            })}
            <li className="header-mobile-item" style={{ borderBottom: 'none', paddingTop: 12 }}>
              <IntentLink href="/quotation" className="header-mobile-quote-link" onClick={closeAllMenus}>
                Request a Custom Quote &rarr;
              </IntentLink>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}

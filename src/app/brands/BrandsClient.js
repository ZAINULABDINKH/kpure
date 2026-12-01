'use client'

import { useState, useMemo } from 'react'
import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import { SITE_INFO } from '../../lib/siteInfo'
import './brands.css'

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Partners' },
  { id: 'systems', label: 'RO Systems' },
  { id: 'manufacturing', label: 'Manufacturing & QA' },
]

export default function BrandsClient({ allBrands }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return allBrands.filter((b) => {
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.specialty.toLowerCase().includes(q) ||
        b.origin.toLowerCase().includes(q)
      if (!matchesSearch) return false
      if (activeCategory === 'systems') return b.name === 'KPure'
      if (activeCategory === 'manufacturing') return b.name === 'Kaizen Hitech'
      return true
    })
  }, [allBrands, activeCategory, searchQuery])

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <div className="brands-page-wrapper">
      <Header />

      <main style={{ flex: 1 }}>
        <div className="brands-container">
          <nav className="brands-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="brands-breadcrumbs-sep">/</span>
            <span className="brands-breadcrumbs-current">Brand &amp; Manufacturing</span>
          </nav>
        </div>

        <section className="brands-hero">
          <div className="brands-container">
            <div className="brands-hero-tag">Vietnam-Manufactured RO Architecture</div>

            <h1 className="brands-hero-title">
              Built Around <span>KPure</span>.<br />
              Single-Factory Precision.
            </h1>

            <p className="brands-hero-desc">
              Today’s storefront features KPure’s dedicated 100 GPD 7-stage domestic reverse osmosis models, produced and quality-tested in Vietnam by Kaizen Hitech and supported directly by our Lahore team.
            </p>

            <div className="brands-stats-grid">
              <div className="brands-stat-item">
                <div className="brands-stat-num">100 GPD</div>
                <div className="brands-stat-label">RO Membrane Spec</div>
              </div>
              <div className="brands-stat-item">
                <div className="brands-stat-num accent">7 Stages</div>
                <div className="brands-stat-label">With Bio-Ceramic Finish</div>
              </div>
              <div className="brands-stat-item">
                <div className="brands-stat-num">Vietnam</div>
                <div className="brands-stat-label">Kaizen Hitech QA</div>
              </div>
              <div className="brands-stat-item">
                <div className="brands-stat-num">Lahore</div>
                <div className="brands-stat-label">Branch Testing &amp; Spares</div>
              </div>
            </div>
          </div>
        </section>

        <section className="brands-section">
          <div className="brands-container">
            <div className="brands-section-header">
              <h2 className="brands-section-title">Core KPure Engineering Pillars</h2>
              <p className="brands-section-sub">
                Consistent cartridges, validated pressure pumps, and dual installation layouts stocked at 91-A Ferozpur Road, Lahore.
              </p>
            </div>

            <div className="brands-spotlight-grid">
              <div className="brands-spotlight-card">
                <div>
                  <div className="brands-spotlight-top">
                    <span className="brands-spotlight-origin">KPure Flagship</span>
                    <span className="brands-spotlight-category">7-Stage Purification</span>
                  </div>
                  <h3 className="brands-spotlight-name">100 GPD RO Core</h3>
                  <p className="brands-spotlight-desc">
                    Rated for Pakistani tap and boring feed water up to 2000 ppm TDS, finished with coconut post-carbon, mineral media, and bio-ceramic conditioning.
                  </p>
                </div>
                <div className="brands-spotlight-footer">
                  <span className="brands-spotlight-spec">CE &amp; SGS Marked Stages</span>
                  <IntentLink href="/products" className="brands-spotlight-link">
                    Explore Models &rarr;
                  </IntentLink>
                </div>
              </div>

              <div className="brands-spotlight-card">
                <div>
                  <div className="brands-spotlight-top">
                    <span className="brands-spotlight-origin">Vietnam</span>
                    <span className="brands-spotlight-category">Unified Assembly</span>
                  </div>
                  <h3 className="brands-spotlight-name">Kaizen Hitech</h3>
                  <p className="brands-spotlight-desc">
                    Every filter cartridge, housing, storage tank fitting, and RO membrane originates inside a single controlled production facility in Vietnam.
                  </p>
                </div>
                <div className="brands-spotlight-footer">
                  <span className="brands-spotlight-spec">1-Year Booster Pump Warranty</span>
                  <IntentLink href="/warranty-terms" className="brands-spotlight-link">
                    Warranty Terms &rarr;
                  </IntentLink>
                </div>
              </div>

              <div className="brands-spotlight-card">
                <div>
                  <div className="brands-spotlight-top">
                    <span className="brands-spotlight-origin">Lahore Branch</span>
                    <span className="brands-spotlight-category">Local Service Desk</span>
                  </div>
                  <h3 className="brands-spotlight-name">91-A Ferozpur Road</h3>
                  <p className="brands-spotlight-desc">
                    Walk in with your raw kitchen or bore sample for free TDS and hardness screening before picking between Stand &amp; Gauge or Wall Hanging units.
                  </p>
                </div>
                <div className="brands-spotlight-footer">
                  <span className="brands-spotlight-spec">{SITE_INFO.whatsappDisplay}</span>
                  <IntentLink href="/contact" className="brands-spotlight-link">
                    Branch Details &rarr;
                  </IntentLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="directory" className="brands-toolbar">
          <div className="brands-container">
            <div className="brands-toolbar-row">
              <div className="brands-search-wrap">
                <input
                  type="text"
                  placeholder="Filter brand or manufacturing partner..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="brands-search-input"
                  aria-label="Filter brand partners"
                />
              </div>
              <div className="brands-count-badge">
                Showing <strong>{filteredBrands.length}</strong> brand entries
              </div>
            </div>

            <div className="brands-pills-row">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`brands-pill-btn ${activeCategory === cat.id ? 'active' : ''}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="brands-container">
          <div className="brands-directory-grid">
            {filteredBrands.map((brand) => (
              <div key={brand.name} className="brand-card">
                <div>
                  <div className="brand-card-top">
                    <span className="brand-card-tier">{brand.tier}</span>
                    <span className="brand-card-origin">{brand.origin}</span>
                  </div>
                  <h3 className="brand-card-name">{brand.name}</h3>
                  <p className="brand-card-desc">{brand.specialty}</p>
                </div>

                <div className="brand-card-footer">
                  <span className="brand-card-stock">Ready Stock · Lahore Hub</span>
                  <a
                    href={`${SITE_INFO.whatsappLink}?text=${encodeURIComponent(
                      `Hello KPure Lahore Desk, please share specifications for ${brand.name} RO models.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-card-inquire"
                  >
                    Ask Specifications &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="brands-container">
          <div className="brands-wholesale-box">
            <span className="brands-wholesale-tag">Lahore Trade &amp; Dealer Desk</span>
            <h2 className="brands-wholesale-title">
              Interested in Bulk KPure Units or Multi-Apartment Supply?
            </h2>
            <p className="brands-wholesale-desc">
              Speak directly with our Lahore branch team for housing projects, dealer pricing, and scheduled annual cartridge supply agreements.
            </p>
            <div className="brands-wholesale-actions">
              <a
                href={`${SITE_INFO.whatsappLink}?text=${encodeURIComponent(
                  'Hello KPure Lahore Desk, I would like bulk or dealer quotation details.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-solid"
              >
                WhatsApp Trade Desk
              </a>
              <IntentLink href="/quotation" className="btn-white-solid">
                Request Quotation
              </IntentLink>
            </div>
          </div>
        </section>
      </main>

      <Footer scrollToTop={scrollToTop} />
    </div>
  )
}

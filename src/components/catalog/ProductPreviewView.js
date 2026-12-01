import IntentLink from '../common/IntentLink'
import Header from '../home/Header'
import Footer from '../home/Footer'
import ProductCard from './ProductCard'
import ProductGallery from './ProductGallery'
import AddToCartButton from '../cart/AddToCartButton'
import BranchTestingSection from '../common/BranchTestingSection'
import { getProductSaleInfo } from '../../lib/cardProduct'
import { buildProductJsonLd } from '../../lib/seo'
import { sanitizeGuideHtml } from '../../lib/htmlFragment'
import '../../styles/catalog.css'

function toBullets(raw) {
  return String(raw || '')
    .split(/\n+/)
    .map((line) => line.replace(/^[-•*\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 3)
}

export default function ProductPreviewView({ product }) {
  const { isOnSale, regularPrice, effectivePrice } = getProductSaleInfo(product)
  const formattedPrice = effectivePrice > 0 ? effectivePrice.toLocaleString('en-PK') : null
  const formattedRegular =
    isOnSale && regularPrice > 0 ? regularPrice.toLocaleString('en-PK') : null
  const isInStock = product.is_in_stock !== false
  const whatItDoes = toBullets(product.what_it_does)
  const whereItIsUsed = toBullets(product.where_it_is_used)
  const jsonLd = buildProductJsonLd(product)

  const specRows = [
    product.primary_category?.name && {
      label: 'Category',
      value: product.primary_category.name,
    },
    product.spec_badge && {
      label: 'Capacity',
      value: product.spec_badge,
    },
    product.stage_label && {
      label: 'Stages',
      value: product.stage_label,
    },
    (product.scale || product.scale_label) && {
      label: 'Application',
      value: product.scale || product.scale_label,
    },
    product.brand && {
      label: 'Brand',
      value: product.brand,
    },
    {
      label: 'Branch & Dispatch',
      value: 'Lahore Hub · Nationwide Delivery',
    },
  ].filter(Boolean)

  return (
    <div className="catalog-page-wrapper">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <Header />

      <main style={{ flex: 1 }}>
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            {product.primary_category?.root_slug && (
              <>
                <span className="catalog-breadcrumbs-sep">/</span>
                <IntentLink href={`/${product.primary_category.root_slug}`}>
                  {product.primary_category.root_name}
                </IntentLink>
              </>
            )}
            {product.primary_category?.path &&
              product.primary_category.slug !== product.primary_category.root_slug && (
                <>
                  <span className="catalog-breadcrumbs-sep">/</span>
                  <IntentLink href={product.primary_category.path}>
                    {product.primary_category.name}
                  </IntentLink>
                </>
              )}
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">{product.title}</span>
          </nav>

          <section className="pdp-hero-section">
            <ProductGallery
              key={product.id || product.slug || product.canonical_path}
              images={product.images}
              fallbackUrl={product.featured_image_url || ''}
              title={product.title}
            />

            <div className="pdp-info-panel">
              <div className="pdp-top-row">
                <span className={`pdp-stock-pill ${isInStock ? '' : 'is-on-order'}`}>
                  {isInStock ? 'In Stock — Free Delivery' : 'Available on Order'}
                </span>
                {isOnSale && <span className="kp-sale-badge pdp-sale-pill">SALE!</span>}
              </div>

              <h1 className="pdp-title">{product.title}</h1>

              <div className="pdp-price-bar">
                <div className="pdp-price-value">
                  {formattedPrice ? `PKR ${formattedPrice}` : 'Price on Inquiry'}
                </div>
                {formattedRegular && (
                  <span
                    className="kp-price-cut pdp-price-original"
                    aria-label={`Original price PKR ${formattedRegular}`}
                  >
                    PKR {formattedRegular}
                  </span>
                )}
              </div>

              <div className="pdp-cta-group">
                <AddToCartButton product={product} className="pdp-btn-primary" />
              </div>

              {(whatItDoes.length > 0 || whereItIsUsed.length > 0) && (
                <div className="pdp-briefing">
                  {whatItDoes.length > 0 && (
                    <section className="pdp-briefing-block">
                      <h2 className="pdp-briefing-title">What it does</h2>
                      <ul className="pdp-briefing-list">
                        {whatItDoes.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {whereItIsUsed.length > 0 && (
                    <section className="pdp-briefing-block">
                      <h2 className="pdp-briefing-title">Where it is used</h2>
                      <ul className="pdp-briefing-list">
                        {whereItIsUsed.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}

              {specRows.length > 0 && (
                <div className="pdp-specs-card">
                  <h2 className="pdp-specs-heading">System Specifications</h2>
                  <div className="pdp-specs-grid">
                    {specRows.map((row) => (
                      <div key={row.label} className="pdp-spec-row">
                        <span className="pdp-spec-label">{row.label}</span>
                        <span className="pdp-spec-val">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {Array.isArray(product.related_products) && product.related_products.length > 0 && (
            <section className="pdp-related-section">
              <h2 className="pdp-related-title">
                Compare Related Model in {product.primary_category?.name || 'Domestic RO'}
              </h2>
              <div className="catalog-products-grid">
                {product.related_products.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </section>
          )}

          {product.description_html && (
            <section className="catalog-guide-section" style={{ borderTop: 'none', paddingTop: 0 }}>
              <div className="catalog-guide-card">
                <div className="catalog-guide-badge">
                  Complete System Breakdown &amp; Specifications
                </div>
                <div
                  className="catalog-editorial-prose catalog-guide-content"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeGuideHtml(product.description_html),
                  }}
                />
              </div>
            </section>
          )}

          {Array.isArray(product.faqs) && product.faqs.length > 0 && (
            <section className="catalog-faq-section" style={{ borderTop: 'none' }}>
              <div className="catalog-faq-header">
                <div className="catalog-guide-badge">Product Questions &amp; Answers</div>
                <h2 className="catalog-faq-title">Frequently Asked Questions</h2>
              </div>

              <div className="catalog-faq-list">
                {product.faqs.map((faq, idx) => (
                  <div key={idx} className="catalog-faq-item">
                    <h3 className="catalog-faq-q">
                      <span className="catalog-faq-q-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{faq.question}</span>
                    </h3>
                    <p className="catalog-faq-a">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

import IntentLink from '../common/IntentLink'
import Header from '../home/Header'
import Footer from '../home/Footer'
import CatalogInteractiveGrid from './CatalogInteractiveGrid'
import BranchTestingSection from '../common/BranchTestingSection'
import { buildCategoryJsonLd } from '../../lib/seo'
import { toCardProduct } from '../../lib/cardProduct'
import { balanceHtmlFragment } from '../../lib/htmlFragment'
import '../../styles/catalog.css'

export default function CategoryCatalogView({ category, products = [] }) {
  const jsonLd = buildCategoryJsonLd(category, products)
  const cardProducts = products.map(toCardProduct)
  const cleanCategoryName = String(category.name || '').trim()
  const hasGuide = Boolean(category.description_html)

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
            {(category.ancestors || []).map((anc) => (
              <span
                key={anc.id}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <span className="catalog-breadcrumbs-sep">/</span>
                <IntentLink href={anc.path}>{anc.name}</IntentLink>
              </span>
            ))}
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">{cleanCategoryName}</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">
              {category.hero_heading || cleanCategoryName}
            </h1>
            {(category.hero_subtitle || category.short_summary) && (
              <p className="catalog-clean-desc">
                {category.hero_subtitle || category.short_summary}
              </p>
            )}
          </header>

          <CatalogInteractiveGrid
            products={cardProducts.length <= 24 ? cardProducts : null}
            initialProducts={cardProducts.slice(0, 12)}
            totalCount={cardProducts.length}
            catalogEndpoint={
              cardProducts.length > 24
                ? `/api/catalog-cards?category=${encodeURIComponent(category.slug)}`
                : null
            }
            categoryName={cleanCategoryName}
            guideBtnLabel={hasGuide ? 'Technical Guide' : null}
          />

          {hasGuide && (
            <section className="catalog-guide-section" id="technical-guide">
              <div className="catalog-guide-card">
                <div className="catalog-guide-badge">
                  Technical Buying Guide &amp; Water Advisory
                </div>
                <div
                  className="catalog-editorial-prose catalog-guide-content"
                  dangerouslySetInnerHTML={{
                    __html: balanceHtmlFragment(category.description_html),
                  }}
                />
              </div>
            </section>
          )}

          {Array.isArray(category.faqs) && category.faqs.length > 0 && (
            <section className="catalog-faq-section">
              <div className="catalog-faq-header">
                <div className="catalog-guide-badge">Verified System Answers</div>
                <h2 className="catalog-faq-title">Frequently Asked Questions</h2>
              </div>

              <div className="catalog-faq-list">
                {category.faqs.map((faq, idx) => (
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

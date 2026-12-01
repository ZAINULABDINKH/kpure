import IntentLink from '@/components/common/IntentLink'
import { notFound } from 'next/navigation'
import Header from '../../../components/home/Header'
import Footer from '../../../components/home/Footer'
import ProductCard from '../../../components/catalog/ProductCard'
import BranchTestingSection from '../../../components/common/BranchTestingSection'
import { getGuideBySlug, getAllGuides, getProductsForGuide } from '../../../lib/guides'
import { buildGuideJsonLd, generateGuideMetadata } from '../../../lib/seo'
import '../../../styles/catalog.css'

export async function generateStaticParams() {
  return getAllGuides().map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) return {}
  return generateGuideMetadata(guide)
}

export default async function GuideDetailPage({ params }) {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) notFound()

  const jsonLd = buildGuideJsonLd(guide)
  const recommendedProducts = getProductsForGuide(guide)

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
            <span className="catalog-breadcrumbs-sep">/</span>
            <IntentLink href="/guides">Water Guides</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">{guide.shortTitle}</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">{guide.heroHeading || guide.title}</h1>
            <p className="catalog-clean-desc">{guide.heroSubtitle}</p>
          </header>

          <article className="catalog-guide-card" style={{ maxWidth: '920px', margin: '0 auto 40px' }}>
            <div className="catalog-guide-badge" style={{ marginBottom: '14px' }}>
              {guide.categoryTag} &middot; {guide.readingTime}
            </div>

            {Array.isArray(guide.quickTakeaways) && guide.quickTakeaways.length > 0 && (
              <div
                style={{
                  background: 'var(--gray-50)',
                  border: '1px solid var(--gray-200)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  marginBottom: '28px',
                }}
              >
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--primary)',
                    marginBottom: '8px',
                  }}
                >
                  Key Takeaways
                </div>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {guide.quickTakeaways.map((item, idx) => (
                    <li key={idx} style={{ fontSize: '13px', color: 'var(--gray-700)' }}>
                      <strong style={{ color: 'var(--primary)' }}>{item.label}:</strong> {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div
              className="catalog-editorial-prose catalog-guide-content"
              dangerouslySetInnerHTML={{ __html: guide.contentHtml }}
            />
          </article>
        </div>

        {recommendedProducts.length > 0 && (
          <section className="pdp-related-section">
            <div className="catalog-container">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                <h2 className="pdp-related-title" style={{ margin: 0 }}>
                  KPure Models Featured in This Guide
                </h2>
                {guide.relatedCategoryPath && (
                  <IntentLink href={guide.relatedCategoryPath} className="catalog-btn-view">
                    {guide.relatedCategoryName} &rarr;
                  </IntentLink>
                )}
              </div>

              <div className="catalog-products-grid">
                {recommendedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {Array.isArray(guide.faqs) && guide.faqs.length > 0 && (
          <section className="catalog-faq-section">
            <div className="catalog-container">
              <div className="catalog-faq-header">
                <div className="catalog-guide-badge">Verified Technical Answers</div>
                <h2 className="catalog-faq-title">Frequently Asked Questions</h2>
              </div>

              <div className="catalog-faq-list">
                {guide.faqs.map((faq, idx) => (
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
            </div>
          </section>
        )}

        <div className="catalog-container">
          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

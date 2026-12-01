import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { getAllGuides } from '../../lib/guides'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'KPure Water Filtration Buying Guides & TDS Advice | KPure Pakistan',
  description:
    'Clear guides tailored to Pakistani households: comparing Stand & Gauge vs Wall Hanging KPure RO units, reading Lahore TDS levels, and planning filter maintenance.',
  alternates: { canonical: `${SITE_INFO.domain}/guides` },
  openGraph: {
    title: 'KPure Water Filtration Knowledge Guides | KPure Pakistan',
    description:
      'Compare KPure 100 GPD 7-stage configurations, household TDS thresholds, and annual cartridge maintenance intervals.',
    url: `${SITE_INFO.domain}/guides`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KPure Water Filtration Knowledge Guides',
    description: 'Practical domestic RO buying and filter maintenance advice from KPure Lahore.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function GuidesHubPage() {
  const guides = getAllGuides()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KPure Water Filtration Buying Guides',
    url: `${SITE_INFO.domain}/guides`,
    description: 'Technical guides for selecting and maintaining KPure 7-stage RO plants in Pakistan.',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: g.title,
        url: `${SITE_INFO.domain}/guides/${g.slug}`,
      })),
    },
  }

  return (
    <div className="catalog-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Header />

      <main style={{ flex: 1 }}>
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Water Filtration Guides</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">
              KPure Water Filtration &amp; Maintenance Guides
            </h1>
            <p className="catalog-clean-desc">
              Straightforward reference notes written for Lahore and nationwide households choosing between stand-mounted and wall-hanging 7-stage RO units.
            </p>
          </header>

          <div className="catalog-workspace" style={{ display: 'block', width: '100%' }}>
            <div className="guides-hub-grid">
              {guides.map((guide) => (
                <article key={guide.slug} className="guide-card">
                  <div className="guide-card-meta">
                    <span>{guide.categoryTag}</span>
                    <span>&middot;</span>
                    <span>{guide.readingTime}</span>
                  </div>

                  <IntentLink href={`/guides/${guide.slug}`} className="catalog-product-title-link">
                    <h2 className="guide-card-title">{guide.title}</h2>
                  </IntentLink>

                  <p className="guide-card-summary">{guide.summary}</p>

                  {Array.isArray(guide.quickTakeaways) && (
                    <ul className="guide-card-takeaways">
                      {guide.quickTakeaways.map((item, idx) => (
                        <li key={idx}>
                          <strong>{item.label}:</strong> {item.text}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="guide-card-footer">
                    <IntentLink href={`/guides/${guide.slug}`} className="catalog-btn-view">
                      Read Full Guide &rarr;
                    </IntentLink>
                    {guide.relatedCategoryPath && (
                      <IntentLink href={guide.relatedCategoryPath} className="guide-card-cat-link">
                        {guide.relatedCategoryName}
                      </IntentLink>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

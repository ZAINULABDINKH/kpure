import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { SITE_INFO } from '../../lib/siteInfo'
import { BRAND_LOGO_SCHEMA, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'About KPure Pakistan — Lahore Water Filtration Hub',
  description:
    'Learn how KPure pairs Vietnam-manufactured 7-stage reverse osmosis engineering with local Lahore water testing, doorstep filter maintenance, and nationwide courier fulfillment.',
  alternates: { canonical: `${SITE_INFO.domain}/about` },
  openGraph: {
    title: 'About KPure Pakistan | 7-Stage Household RO Systems',
    description:
      'Handled from our Ferozpur Road, Lahore center — bringing Vietnam-assembled 100 GPD 7-stage RO systems across Pakistan.',
    url: `${SITE_INFO.domain}/about`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About KPure Pakistan',
    description: 'Vietnam-built 7-stage RO systems distributed and serviced from Lahore.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_INFO.domain },
          { '@type': 'ListItem', position: 2, name: 'About KPure', item: `${SITE_INFO.domain}/about` },
        ],
      },
      {
        '@type': 'AboutPage',
        url: `${SITE_INFO.domain}/about`,
        name: 'About KPure Pakistan',
        description:
          'KPure delivers 7-stage 100 GPD domestic reverse osmosis filtration supported by complimentary Lahore tap testing.',
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_INFO.domain}/#organization`,
        name: SITE_INFO.brandFull,
        url: SITE_INFO.domain,
        logo: BRAND_LOGO_SCHEMA,
        email: SITE_INFO.email,
        telephone: '+92-304-8205829',
        description: 'KPure showroom, water testing desk, and nationwide RO dispatch from Lahore.',
      },
    ],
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
            <span className="catalog-breadcrumbs-current">About KPure</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">
              Thoughtful Domestic Water Filtration From Lahore
            </h1>
            <p className="catalog-clean-desc">
              KPure focuses on clear engineering: complete 7-stage Vietnam reverse osmosis plants matched to your raw household TDS through honest water testing.
            </p>
          </header>

          <article className="catalog-guide-card" style={{ maxWidth: '880px', margin: '0 auto 40px' }}>
            <div className="catalog-editorial-prose catalog-guide-content">
              <h2>Built for Real Pakistani Tap &amp; Boring Water</h2>
              <p>
                Across Lahore neighbourhoods and nearby cities, household water shifts sharply between municipal supplies and deeper groundwater bores with elevated Total Dissolved Solids (TDS) and white scale. KPure keeps the decision straightforward by offering two complete <strong>100 GPD 7-Stage RO Plants</strong> manufactured in Vietnam by Kaizen Hitech: a freestanding <strong>Stand &amp; Pressure Gauge Model</strong> and a compact <strong>Wall Hanging Model</strong>.
              </p>

              <h2>Integrated Manufacturing With Stage-7 Bio-Ceramic Finish</h2>
              <p>
                Rather than mixing mismatched generic housings, KPure systems combine CE and SGS marked cartridges across a unified 7-stage flow path — starting with 5-micron sediment and dual carbon adsorption, continuing through a 100 GPD membrane rated up to 2000 ppm TDS, and concluding with post-carbon, mineral balancing, and a signature Stage-7 Bio-Ceramic conditioning cartridge.
              </p>

              <h2>Handled Directly by Our Lahore Team</h2>
              <ul>
                <li>
                  <strong>Complimentary Sample Screening:</strong> Bring your kitchen tap water to {SITE_INFO.branch.address} (Sat–Thu, 9 AM – 7 PM) for on-spot TDS, pH, and hardness readings.
                </li>
                <li>
                  <strong>Doorstep Installation &amp; Filter Service:</strong> Lahore homeowners can schedule installation or periodic cartridge replacements online or on WhatsApp ({SITE_INFO.whatsappDisplay}).
                </li>
                <li>
                  <strong>Free Nationwide Dispatch:</strong> Orders ship securely with complete tanks, dedicated faucets, food-grade tubing, and a 1-year KPure booster pump warranty.
                </li>
              </ul>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
                <IntentLink href="/products" className="catalog-btn-view" style={{ padding: '0 22px', minHeight: '42px' }}>
                  Compare Both KPure Models &rarr;
                </IntentLink>
                <IntentLink href="/services/request" className="catalog-btn-view" style={{ padding: '0 22px', minHeight: '42px' }}>
                  Book Lahore Service &rarr;
                </IntentLink>
                <IntentLink href="/contact" className="catalog-btn-view" style={{ padding: '0 22px', minHeight: '42px' }}>
                  Visit 91-A Ferozpur Road &rarr;
                </IntentLink>
              </div>
            </div>
          </article>

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

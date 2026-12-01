import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import QuotationForm from '../../components/quotation/QuotationForm'
import { SITE_INFO } from '../../lib/siteInfo'
import { BRAND_LOGO_URL, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'Contact KPure Lahore — 91-A Ferozpur Road Showroom & Water Lab',
  description:
    'Visit KPure at 91-A Ferozpur Road, Lahore for complimentary TDS water testing, genuine cartridges, or order consultation. Call or WhatsApp 0304-8205829.',
  alternates: { canonical: `${SITE_INFO.domain}/contact` },
  openGraph: {
    title: 'Contact KPure Lahore Branch | KPure Pakistan',
    description:
      'Walk into 91-A Ferozpur Road, Lahore for free tap water testing or message KPure support at 0304-8205829.',
    url: `${SITE_INFO.domain}/contact`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact KPure Lahore Branch',
    description: '91-A Ferozpur Road, Lahore · WhatsApp 0304-8205829 · 042-37502222.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function ContactPage() {
  const b = SITE_INFO.branch

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_INFO.domain },
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_INFO.domain}/contact` },
        ],
      },
      {
        '@type': 'ContactPage',
        url: `${SITE_INFO.domain}/contact`,
        name: 'Contact KPure Lahore Branch',
      },
      {
        '@type': 'Store',
        name: 'KPure Pakistan — Lahore Branch',
        image: BRAND_LOGO_URL,
        address: {
          '@type': 'PostalAddress',
          streetAddress: b.address,
          addressLocality: 'Lahore',
          addressRegion: 'Punjab',
          addressCountry: 'PK',
        },
        telephone: b.phones[0],
        url: `${SITE_INFO.domain}/contact`,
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
            <span className="catalog-breadcrumbs-current">Lahore Showroom &amp; Contact</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">KPure Lahore Showroom &amp; Water Lab</h1>
            <p className="catalog-clean-desc">
              Handled directly from 91-A Ferozpur Road, Lahore. Bring a sealed bottle of household water for free TDS testing or message our desk for product help and dispatch updates.
            </p>
          </header>

          <div className="guides-hub-grid" style={{ marginBottom: '44px' }}>
            <article className="guide-card">
              <div className="guide-card-meta">
                <span>{b.role}</span>
              </div>
              <h2 className="guide-card-title">{b.city}</h2>
              <ul className="guide-card-takeaways" style={{ marginTop: '8px' }}>
                <li>
                  <strong>Address:</strong> {b.address}
                </li>
                <li>
                  <strong>Phone &amp; Landline:</strong> {b.phones.join(' · ')}
                </li>
                <li>
                  <strong>Timings:</strong> {b.hours}
                </li>
                <li>
                  <strong>Email:</strong> {SITE_INFO.email}
                </li>
              </ul>

              <div className="guide-card-footer">
                <a
                  href={`${SITE_INFO.whatsappLink}?text=${encodeURIComponent(
                    'Assalam-o-Alaikum KPure Lahore Desk, I have a question about an RO system or water test.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="catalog-btn-view"
                >
                  WhatsApp {SITE_INFO.whatsappDisplay} &rarr;
                </a>
                <a
                  href={b.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="guide-card-cat-link"
                >
                  Google Maps Directions
                </a>
              </div>
            </article>

            <article className="guide-card">
              <div className="guide-card-meta">
                <span>Nationwide Dispatch &amp; Local Care</span>
              </div>
              <h2 className="guide-card-title">How We Assist Customers</h2>
              <ul className="guide-card-takeaways" style={{ marginTop: '8px' }}>
                <li>
                  <strong>Complimentary Sample Check:</strong> Walk into Ferozpur Road anytime Saturday to Thursday to test raw TDS, hardness, and pH for free.
                </li>
                <li>
                  <strong>Pakistan-Wide Courier Delivery:</strong> Safe foam-packed courier delivery included across all major cities on every KPure unit.
                </li>
                <li>
                  <strong>Lahore Field Technicians:</strong> Direct installation and filter cartridge replacement visits available across Lahore.
                </li>
              </ul>
              <div className="guide-card-footer">
                <IntentLink href="/services/request" className="catalog-btn-view">
                  Schedule Service Visit &rarr;
                </IntentLink>
                <IntentLink href="/products" className="guide-card-cat-link">
                  View KPure Models
                </IntentLink>
              </div>
            </article>
          </div>

          <section style={{ maxWidth: '1000px', margin: '0 auto 56px' }}>
            <QuotationForm
              heading="Send a Direct Product or Project Inquiry"
              subtitle="Share your contact info, city, and water requirement — our Lahore desk responds promptly on WhatsApp."
            />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

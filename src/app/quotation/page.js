import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import QuotationForm from '../../components/quotation/QuotationForm'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'Request a KPure Quotation | Lahore Branch Sales Desk',
  description:
    'Request pricing for single or bulk KPure 100 GPD 7-stage RO systems directly from our Lahore Ferozpur Road branch.',
  alternates: { canonical: `${SITE_INFO.domain}/quotation` },
  openGraph: {
    title: 'Request a KPure Quotation | KPure Pakistan',
    description:
      'Get direct pricing, installation availability, and multi-unit quotes for KPure RO units from our Lahore desk.',
    url: `${SITE_INFO.domain}/quotation`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Request a KPure Quotation | KPure Pakistan',
    description: 'Direct KPure quotation inquiry for homes, apartments, and offices.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function QuotationPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Request a KPure Quotation',
    url: `${SITE_INFO.domain}/quotation`,
    description: 'Direct quotation request form for KPure 7-stage RO plants in Pakistan.',
  }

  return (
    <div className="catalog-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Header />

      <main style={{ flex: 1 }}>
        <div className="quote-page-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Request Quotation</span>
          </nav>

          <header className="quote-clean-header">
            <h1 className="quote-clean-title">Request a Custom KPure Quotation</h1>
            <p className="quote-clean-desc">
              Share your unit count, water quality notes, and city. Our Lahore desk prepares clear written estimates and scheduling on WhatsApp.
            </p>
          </header>

          <section className="quote-form-section">
            <QuotationForm />
          </section>

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

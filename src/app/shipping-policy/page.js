import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'Shipping & Delivery Policy | KPure Pakistan',
  description:
    'Nationwide shipping policy for KPure 100 GPD 7-stage RO plants dispatched from our Lahore branch across Pakistan.',
  alternates: { canonical: `${SITE_INFO.domain}/shipping-policy` },
  openGraph: {
    title: 'Shipping & Delivery Policy | KPure Pakistan',
    description:
      'Free Pakistan-wide courier delivery on KPure 7-stage RO units, dispatch timelines, and advance payment terms.',
    url: `${SITE_INFO.domain}/shipping-policy`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shipping & Delivery Policy | KPure Pakistan',
    description: 'Delivery timelines and payment confirmation details across Pakistan.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function ShippingPolicyPage() {
  return (
    <div className="catalog-page-wrapper">
      <Header />

      <main style={{ flex: 1 }}>
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Shipping Policy</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">Shipping &amp; Nationwide Delivery Policy</h1>
            <p className="catalog-clean-desc">
              All KPure 7-stage domestic RO systems include free courier delivery across Pakistan from our Lahore warehouse.
            </p>
          </header>

          <article className="catalog-guide-card" style={{ maxWidth: '880px', margin: '0 auto 40px' }}>
            <div className="catalog-editorial-prose catalog-guide-content">
              <h2>1. Free Courier Shipping on KPure RO Plants</h2>
              <p>
                Both complete KPure 100 GPD 7-Stage RO models (Stand &amp; Pressure Gauge at PKR 36,000 and Wall Hanging Model at PKR 34,000) ship with <strong>free courier delivery nationwide across Pakistan</strong>.
              </p>

              <h2>2. Advance Confirmation &amp; Balance on Delivery</h2>
              <ul>
                <li><strong>Advance Confirmation:</strong> Complete RO plant orders require <strong>PKR 20,000 advance payment</strong> before dispatch.</li>
                <li><strong>Remaining Balance on Delivery:</strong> Settled upon arrival (PKR 16,000 for Stand &amp; Pressure Gauge; PKR 14,000 for Wall Hanging Model).</li>
                <li><strong>Showroom Pickup:</strong> Customers in Lahore can also pay upon inspection and collect directly from <strong>{SITE_INFO.branch.address}</strong> (Sat–Thu, 9 AM – 7 PM).</li>
              </ul>

              <h2>3. Estimated Transit Time</h2>
              <ul>
                <li><strong>Lahore &amp; Major Punjab Cities:</strong> Typically 1 to 2 working days after order confirmation.</li>
                <li><strong>Islamabad, Rawalpindi, Karachi, KPK &amp; Other Cities:</strong> Typically 2 to 4 working days via registered courier.</li>
              </ul>

              <h2>4. Inspection Before Handover</h2>
              <p>
                Every unit box is checked prior to sealing for membrane packaging, tank fittings, faucet hardware, and tubing. If any transit damage is noticed on the outer box upon arrival, contact <strong>{SITE_INFO.whatsappDisplay}</strong> immediately while with the courier.
              </p>
            </div>
          </article>

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

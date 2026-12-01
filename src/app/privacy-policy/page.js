import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'Privacy Policy | KPure Pakistan',
  description:
    'How KPure Pakistan handles contact details provided on orders, quotation inquiries, and Lahore RO service bookings.',
  alternates: { canonical: `${SITE_INFO.domain}/privacy-policy` },
  openGraph: {
    title: 'Privacy Policy | KPure Pakistan',
    description: 'Customer data privacy practices for KPure Pakistan orders and service bookings.',
    url: `${SITE_INFO.domain}/privacy-policy`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | KPure Pakistan',
    description: 'How KPure protects your delivery and service booking information.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function PrivacyPolicyPage() {
  return (
    <div className="catalog-page-wrapper">
      <Header />

      <main style={{ flex: 1 }}>
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Privacy Policy</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">Privacy Policy</h1>
            <p className="catalog-clean-desc">
              How KPure Pakistan uses contact and delivery information submitted through this website.
            </p>
          </header>

          <article className="catalog-guide-card" style={{ maxWidth: '880px', margin: '0 auto 40px' }}>
            <div className="catalog-editorial-prose catalog-guide-content">
              <h2>1. Information Submitted on Forms</h2>
              <p>
                When you place a guest order, request a quotation, or schedule an RO service ticket, we collect only your name, phone/WhatsApp number, city, delivery or site street address, and optional notes needed to fulfill your request.
              </p>

              <h2>2. Purpose of Use</h2>
              <ul>
                <li>Confirming order specifications, advance payment confirmation, and courier dispatch.</li>
                <li>Dispatching Lahore technicians for requested installation or filter replacement visits.</li>
                <li>Verifying KPure booster pump 1-year warranty periods from invoice date.</li>
              </ul>

              <h2>3. Zero Third-Party Commercial Sharing</h2>
              <p>
                KPure does not sell or rent customer phone numbers or addresses to outside marketers. Delivery address and contact telephone details are shared strictly with the domestic courier handling your shipment.
              </p>

              <h2>4. Cart &amp; Form Protection</h2>
              <p>
                Your shopping cart stays locally in your browser via <code>localStorage</code> so selections remain intact during checkout. Security verification on public forms may use Cloudflare Turnstile strictly to prevent automated spam.
              </p>

              <h2>5. Questions or Data Removal</h2>
              <p>
                Contact our Lahore branch desk at <strong>{SITE_INFO.whatsappDisplay}</strong> or email <strong>{SITE_INFO.email}</strong> to update or remove any inquiry record.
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

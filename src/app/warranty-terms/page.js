import IntentLink from '@/components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { SITE_INFO } from '../../lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'Warranty Terms & Booster Pump Coverage | KPure Pakistan',
  description:
    'Warranty terms for KPure 100 GPD 7-stage RO plants — covering the 1-year booster pump warranty and consumable cartridge guidelines.',
  alternates: { canonical: `${SITE_INFO.domain}/warranty-terms` },
  openGraph: {
    title: 'Warranty Terms | KPure Pakistan',
    description: '1-year KPure booster pump warranty coverage and consumable cartridge conditions.',
    url: `${SITE_INFO.domain}/warranty-terms`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Warranty Terms | KPure Pakistan',
    description: 'Understand 1-year booster pump coverage and consumable part terms for KPure units.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function WarrantyTermsPage() {
  return (
    <div className="catalog-page-wrapper">
      <Header />

      <main style={{ flex: 1 }}>
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Warranty Terms</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">KPure Warranty Terms &amp; Care Guidelines</h1>
            <p className="catalog-clean-desc">
              Clear separation between electrical pump coverage and water-dependent consumable filter stages.
            </p>
          </header>

          <article className="catalog-guide-card" style={{ maxWidth: '880px', margin: '0 auto 40px' }}>
            <div className="catalog-editorial-prose catalog-guide-content">
              <h2>1. 1-Year KPure Booster Pump Warranty</h2>
              <p>
                Every genuine KPure 100 GPD 7-Stage RO unit carries a <strong>1-year warranty on the KPure booster pump</strong> covering manufacturing electrical or pressure-head defects from your purchase slip date.
              </p>

              <h2>2. Consumable Cartridges &amp; RO Membrane</h2>
              <p>
                Sediment PPF, GAC, CTO, Post Carbon, Post Mineral, Bio-Ceramic cartridges, and the 100 GPD RO membrane are active consumable filtration media and are not covered against fouling once placed in water service, because longevity depends directly on local silt levels, feed TDS (up to 2000 ppm limit), and timely Stage-1 sediment replacement.
              </p>

              <h2>3. Keeping Pump &amp; Membrane Protected</h2>
              <ul>
                <li><strong>Feed Water TDS Cap:</strong> Operate within the 2000 ppm maximum design feed water TDS rating.</li>
                <li><strong>Timely Pre-Filter Replacement:</strong> Running a choked PPF sediment cartridge starves the booster pump and can overheat diaphragm components.</li>
                <li><strong>Electrical Supply &amp; Dry-Run Safety:</strong> Ensure continuous water supply pressure to the inlet feed line and avoid prolonged running against shut-off feed valves.</li>
              </ul>

              <h2>4. Claiming Service in Lahore or Nationwide</h2>
              <p>
                Keep your downloaded Order Slip reference number and contact our Lahore branch desk at <strong>{SITE_INFO.whatsappDisplay}</strong> or visit <strong>{SITE_INFO.branch.address}</strong> (Sat–Thu, 9 AM – 7 PM) for inspection and genuine pump service.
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

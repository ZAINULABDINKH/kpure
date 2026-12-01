import IntentLink from '../../components/common/IntentLink'
import Header from '../../components/home/Header'
import Footer from '../../components/home/Footer'
import CatalogInteractiveGrid from '../../components/catalog/CatalogInteractiveGrid'
import BranchTestingSection from '../../components/common/BranchTestingSection'
import { getMasterCatalogData, SITE_INFO } from '../../lib/catalog'
import { toCardProduct } from '../../lib/cardProduct'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '../../lib/seo'
import '../../styles/catalog.css'

export const metadata = {
  title: 'KPure 7-Stage Domestic RO Systems in Pakistan | Official Catalog',
  description:
    'Explore Vietnam-manufactured KPure 100 GPD 7-stage RO plants for homes across Pakistan — Stand & Pressure Gauge and Wall Hanging models with free nationwide shipping.',
  alternates: {
    canonical: `${SITE_INFO.domain}/products`,
  },
  openGraph: {
    title: 'KPure 7-Stage RO Plant Catalog | KPure Pakistan',
    description:
      'Compare official KPure 100 GPD domestic 7-stage RO units, backed by 1-year booster pump warranty and Lahore water testing.',
    url: `${SITE_INFO.domain}/products`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KPure 7-Stage RO Plant Catalog | KPure Pakistan',
    description:
      'Compare official KPure 100 GPD domestic 7-stage RO units with free nationwide delivery.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function MasterProductsPage() {
  const { products } = getMasterCatalogData()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KPure Pakistan Complete RO Catalog',
    url: `${SITE_INFO.domain}/products`,
    description:
      'Complete range of KPure 100 GPD 7-stage reverse osmosis systems offered in Pakistan from our Lahore showroom.',
    numberOfItems: products.length,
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
            <span className="catalog-breadcrumbs-current">KPure Systems</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">KPure 7-Stage Domestic RO Systems</h1>
            <p className="catalog-clean-desc">
              Clean household reverse osmosis systems engineered in Vietnam by Kaizen Hitech for feed water up to 2000 ppm TDS — stocked at our Lahore showroom with complimentary delivery nationwide.
            </p>
          </header>

          <CatalogInteractiveGrid
            products={products.map(toCardProduct)}
            initialProducts={products.map(toCardProduct)}
            totalCount={products.length}
            categoryName="KPure Systems"
          />

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

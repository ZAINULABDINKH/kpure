import { Suspense } from 'react'
import IntentLink from '@/components/common/IntentLink'
import Header from '@/components/home/Header'
import Footer from '@/components/home/Footer'
import ServiceRequestForm from '@/components/services/ServiceRequestForm'
import { SITE_INFO } from '@/lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '@/lib/seo'
import '@/styles/catalog.css'

export const metadata = {
  title: 'Book RO Service Visit | KPure Lahore',
  description:
    'Schedule doorstep cartridge replacement, 7-stage RO tune-up, or TDS fault diagnostics directly with KPure Lahore.',
  alternates: { canonical: `${SITE_INFO.domain}/services/request` },
  openGraph: {
    title: 'Book RO Service Visit | KPure Lahore',
    description:
      'Request KPure cartridge change, sanitization, or RO repair across Lahore.',
    url: `${SITE_INFO.domain}/services/request`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Book RO Service Visit | KPure Lahore',
    description: 'Schedule KPure RO maintenance online without waiting on phone lines.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

export default function ServiceRequestPage() {
  return (
    <div className="catalog-page-wrapper bg-[#f8fafb]">
      <Header />

      <main className="flex-1 pb-16">
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <IntentLink href="/services">RO Services</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Book Service Visit</span>
          </nav>

          <header className="catalog-clean-header mb-8 sm:mb-10">
            <h1 className="catalog-clean-title">Book KPure RO Servicing</h1>
            <p className="catalog-clean-desc">
              Pick the maintenance or repair option you need and submit your address to receive a reference number immediately.
            </p>
          </header>

          <Suspense
            fallback={
              <div className="py-10 text-center text-sm text-slate-500">
                Loading service booking form...
              </div>
            }
          >
            <ServiceRequestForm />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  )
}

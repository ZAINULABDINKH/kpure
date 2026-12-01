import Image from 'next/image'
import IntentLink from '@/components/common/IntentLink'
import Header from '@/components/home/Header'
import Footer from '@/components/home/Footer'
import BranchTestingSection from '@/components/common/BranchTestingSection'
import { SERVICE_OPTIONS } from '@/lib/tickets'
import { SITE_INFO } from '@/lib/siteInfo'
import { BRAND_LOGO_URL, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '@/lib/seo'
import { r2ImageUrl } from '@/lib/r2Image.mjs'
import '@/styles/catalog.css'

export const metadata = {
  title: 'RO Plant Maintenance & Filter Change Services | KPure Lahore',
  description:
    'Book doorstep 7-stage RO cartridge replacement, membrane sanitization, booster pump inspection, and TDS water diagnostics through KPure Lahore.',
  alternates: {
    canonical: `${SITE_INFO.domain}/services`,
  },
  openGraph: {
    title: 'RO Plant Maintenance & Filter Change Services | KPure Lahore',
    description:
      'Doorstep 7-stage RO filter servicing, pump diagnostics, and free sample TDS checks from KPure 91-A Ferozpur Road, Lahore.',
    url: `${SITE_INFO.domain}/services`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RO Plant Maintenance & Filter Change Services | KPure Lahore',
    description:
      'Schedule KPure cartridge changes, RO tune-ups, and TDS inspections from our Lahore division.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

const SERVICE_IMAGES = {
  filter_replacement: {
    src: '/images/services/filter-replacement.webp',
    alt: 'Domestic 7-stage RO sediment and carbon cartridge replacement',
  },
  ro_maintenance: {
    src: '/images/services/ro-maintenance.webp',
    alt: 'KPure domestic reverse osmosis tune-up and tank calibration',
  },
  other_issue: {
    src: '/images/services/ro-diagnostics.webp',
    alt: 'TDS meter inspection and RO pressure pump diagnostics',
  },
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Pick Service & Share Location',
    desc: 'Select cartridge change, annual tune-up, or fault diagnostics and get a confirmation reference immediately.',
  },
  {
    num: '02',
    title: 'Lahore Desk Scheduling',
    desc: 'Our service coordinator at 91-A Ferozpur Road confirms your visit window via phone or WhatsApp.',
  },
  {
    num: '03',
    title: 'On-Site Work & TDS Check',
    desc: 'Every visit concludes with raw vs. product TDS testing and stage flow verification.',
  },
]

export default function ServicesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_INFO.domain },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_INFO.domain}/services` },
        ],
      },
      {
        '@type': 'Service',
        name: 'KPure 7-Stage RO Maintenance & Cartridge Replacement',
        provider: {
          '@type': 'Organization',
          name: SITE_INFO.brandFull,
          url: SITE_INFO.domain,
          image: BRAND_LOGO_URL,
        },
        areaServed: 'Lahore & Nationwide Pakistan',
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
            <span className="catalog-breadcrumbs-current">RO Services &amp; Maintenance</span>
          </nav>

          <header className="catalog-clean-header">
            <h1 className="catalog-clean-title">KPure RO Servicing &amp; Filter Care</h1>
            <p className="catalog-clean-desc">
              Timely sediment and carbon cartridge replacement, annual 7-stage RO tune-ups, and pump or TDS diagnostics coordinated directly from {SITE_INFO.branch.address}.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 20 }}>
              <IntentLink
                href="/services/request"
                className="catalog-btn-view"
                style={{ padding: '0 22px', minHeight: 42, fontSize: 13 }}
              >
                Book Service Visit &rarr;
              </IntentLink>
              <IntentLink
                href="/support"
                className="catalog-guide-jump-btn"
                style={{ marginTop: 0, minHeight: 42 }}
              >
                Technical Support &amp; FAQs
              </IntentLink>
            </div>
          </header>

          {/* 3 Service Options */}
          <section aria-label="Available KPure Services" style={{ marginBottom: 42 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: 20,
              }}
            >
              {SERVICE_OPTIONS.map((service, idx) => {
                const media = SERVICE_IMAGES[service.id]
                return (
                  <article
                    key={service.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--gray-200)',
                      borderRadius: 14,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      {media && (
                        <div style={{ position: 'relative', aspectRatio: '16 / 10', background: 'var(--gray-50)' }}>
                          <Image
                            src={r2ImageUrl(media.src)}
                            alt={media.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 360px"
                            style={{ objectFit: 'cover' }}
                          />
                        </div>
                      )}
                      <div style={{ padding: '20px 18px 8px' }}>
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: 'var(--secondary-ink)',
                            marginBottom: 8,
                          }}
                        >
                          Service Option {String(idx + 1).padStart(2, '0')}
                        </div>
                        <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
                          {service.label}
                        </h2>
                        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--gray-600)' }}>
                          {service.desc}
                        </p>
                      </div>
                    </div>

                    <div style={{ padding: '14px 18px 20px' }}>
                      <IntentLink
                        href={`/services/request?type=${encodeURIComponent(service.id)}`}
                        className="catalog-btn-view"
                        style={{ width: '100%', minHeight: 40, fontSize: 12.5 }}
                      >
                        Request {service.shortLabel} &rarr;
                      </IntentLink>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          {/* 3-Step Workflow */}
          <section
            aria-label="How Service Scheduling Works"
            style={{
              background: 'var(--gray-50)',
              border: '1px solid var(--gray-200)',
              borderRadius: 14,
              padding: '22px 18px',
              marginBottom: 38,
            }}
          >
            <div style={{ marginBottom: 18 }}>
              <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>
                How Doorstep Servicing Works
              </h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--gray-500)' }}>
                Coordinated Monday–Thursday &amp; Saturday from our Lahore desk ({SITE_INFO.branch.hours}).
              </p>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
                gap: 16,
              }}
            >
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.num}
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--gray-200)',
                    borderRadius: 10,
                    padding: '16px',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--secondary-ink)', marginBottom: 6 }}>
                    STEP {step.num}
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: 'var(--primary)' }}>
                    {step.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--gray-600)' }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <BranchTestingSection />
        </div>
      </main>

      <Footer />
    </div>
  )
}

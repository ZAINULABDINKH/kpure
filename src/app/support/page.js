import IntentLink from '@/components/common/IntentLink'
import Header from '@/components/home/Header'
import Footer from '@/components/home/Footer'
import SupportInteractiveClient from '@/components/support/SupportInteractiveClient'
import { SITE_INFO } from '@/lib/siteInfo'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_URL } from '@/lib/seo'
import '@/styles/catalog.css'

export const metadata = {
  title: 'Technical Support, Help Center & Warranty Assistance | KPure Lahore',
  description:
    'Get fast technical help, pump warranty support, courier dispatch updates, and water TDS guidance from KPure 91-A Ferozpur Road, Lahore.',
  alternates: {
    canonical: `${SITE_INFO.domain}/support`,
  },
  openGraph: {
    title: 'Technical Support & Help Center | KPure Lahore',
    description:
      'Direct support from KPure Lahore for RO installation, 1-year pump warranty coverage, and parcel inquiries.',
    url: `${SITE_INFO.domain}/support`,
    siteName: SITE_INFO.brandFull,
    locale: 'en_PK',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Technical Support & Help Center | KPure Lahore',
    description:
      'Direct phone, landline, and WhatsApp technical assistance from 91-A Ferozpur Road, Lahore.',
    images: [DEFAULT_OG_IMAGE_URL],
  },
}

const SUPPORT_FAQS = [
  {
    question: 'How do I speak directly with the KPure Lahore technical desk?',
    answer:
      'Message WhatsApp 0304-8205829 using the floating button at bottom-right or call 042-37502222 during Saturday to Thursday, 9:00 AM – 7:00 PM PKT.',
  },
  {
    question: 'What is covered under KPure warranty terms?',
    answer:
      'Both KPure 100 GPD 7-stage RO plants include a 1-year service warranty on the booster pump and electrical components. Consumable sediments, carbon blocks, and membrane lifespan depend on feed-water TDS.',
  },
  {
    question: 'Can I book maintenance even if I bought my RO unit earlier or secondhand?',
    answer:
      'Yes. Visit Book Service Visit under Services to schedule filter cartridge swaps, sanitization, or flow troubleshooting for KPure and compatible domestic RO units.',
  },
  {
    question: 'How should I confirm dispatch or ask about a courier parcel?',
    answer:
      'Include your order reference (ORD-KP-...) in the form above or send your order slip PNG directly to WhatsApp 0304-8205829 for same-day Lahore dispatch status.',
  },
  {
    question: 'How does free tap or boring water testing at 91-A Ferozpur Road work?',
    answer:
      'Bring roughly 250 ml of household water in a clean sealed bottle to our Lahore showroom during working hours. We check TDS, pH, and hardness before you decide on a setup.',
  },
  {
    question: 'What details help solve flow or taste complaints faster?',
    answer:
      'Mention your city, raw water source (boring vs. municipal supply), tank fill speed, and whether pre-filters were replaced in the past 3 to 6 months.',
  },
]

export default function SupportPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        url: `${SITE_INFO.domain}/support`,
        name: 'KPure Technical Support & Warranty Help Center',
      },
      {
        '@type': 'FAQPage',
        mainEntity: SUPPORT_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  }

  return (
    <div className="catalog-page-wrapper bg-[#f8fafb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Header />

      <main className="flex-1">
        <div className="catalog-container">
          <nav className="catalog-breadcrumbs" aria-label="Breadcrumb">
            <IntentLink href="/">Home</IntentLink>
            <span className="catalog-breadcrumbs-sep">/</span>
            <span className="catalog-breadcrumbs-current">Technical Support &amp; FAQs</span>
          </nav>

          <header className="catalog-clean-header" style={{ marginBottom: 32 }}>
            <h1 className="catalog-clean-title">KPure Technical Support Desk</h1>
            <p className="catalog-clean-desc">
              Need help setting up your 7-stage RO plant, verifying warranty coverage, or coordinating a courier parcel from Lahore? Write to us below or reach 0304-8205829 directly.
            </p>
          </header>

          <SupportInteractiveClient faqs={SUPPORT_FAQS} />
        </div>
      </main>

      <Footer />
    </div>
  )
}

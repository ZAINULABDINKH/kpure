import IntentLink from '@/components/common/IntentLink'
import Header from '../components/home/Header'
import Footer from '../components/home/Footer'
import { SITE_INFO } from '../lib/siteInfo'

export const metadata = {
  title: 'Page Not Found (404) | KPure Pakistan',
  description:
    'The requested KPure water filtration page or RO system could not be located. Browse our 7-stage RO models or contact our Lahore branch.',
}

export default function NotFound() {
  return (
    <div className="catalog-page-wrapper">
      <Header />
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '96px 20px 80px',
          minHeight: '60vh',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--secondary-ink)',
              marginBottom: '12px',
            }}
          >
            404 — Page Not Found
          </span>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              color: 'var(--primary)',
              marginBottom: '16px',
              lineHeight: 1.2,
            }}
          >
            Find Your KPure 7-Stage RO System
          </h1>
          <p
            style={{
              fontSize: '15.5px',
              lineHeight: 1.65,
              color: 'var(--gray-600)',
              marginBottom: '32px',
            }}
          >
            The requested URL has moved or does not exist. Explore KPure’s domestic reverse osmosis systems or message our Lahore desk directly on WhatsApp.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
              marginBottom: '36px',
            }}
          >
            <IntentLink
              href="/products"
              className="catalog-btn-view"
              style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 700 }}
            >
              View All KPure Systems
            </IntentLink>
            <IntentLink
              href="/ro-plant/domestic-ro-plant"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '12px 20px',
                borderRadius: '8px',
                border: '1px solid var(--gray-300)',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--primary)',
                textDecoration: 'none',
                background: '#ffffff',
              }}
            >
              Compare 7-Stage Models
            </IntentLink>
            <IntentLink
              href="/guides"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '12px 20px',
                borderRadius: '8px',
                border: '1px solid var(--gray-300)',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--primary)',
                textDecoration: 'none',
                background: '#ffffff',
              }}
            >
              Water Guides
            </IntentLink>
          </div>

          <div
            style={{
              padding: '16px 20px',
              borderRadius: '10px',
              background: 'var(--gray-50)',
              border: '1px solid var(--gray-200)',
              display: 'inline-flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              fontSize: '14px',
              color: 'var(--gray-700)',
            }}
          >
            <span>Lahore Branch Desk ({SITE_INFO.branch.address}):</span>
            <a
              href={SITE_INFO.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#047857',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              WhatsApp {SITE_INFO.whatsappDisplay} →
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

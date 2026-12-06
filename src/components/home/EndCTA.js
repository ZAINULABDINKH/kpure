import IntentLink from '../common/IntentLink'
import { SITE_INFO } from '@/lib/siteInfo'
import { CrossIcon } from './Icons'
import WaterTableCanvas from './WaterTableCanvas'

export default function EndCTA() {
  return (
    <section id="end-section" className="section">
      <WaterTableCanvas />
      <div id="end-water-watermark" aria-hidden="true" />

      <div id="end-cross-tl" aria-hidden="true"><CrossIcon /></div>
      <div id="end-cross-tr" aria-hidden="true"><CrossIcon /></div>
      <div id="end-cross-br" aria-hidden="true"><CrossIcon /></div>
      <div id="end-cross-bl" aria-hidden="true"><CrossIcon /></div>

      <div id="end-section-outer">
        <div id="end-section-inner">
          <p id="end-tag">Direct Lahore Support</p>
          <h2 id="end-section-title">
            Clean Water Starts<br />
            <a href={SITE_INFO.whatsappLink} target="_blank" rel="noopener noreferrer">
              With a Test.
              <span id="end-title-line" />
            </a>
          </h2>
          <div id="end-actions">
            <a
              href={SITE_INFO.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              WhatsApp {SITE_INFO.whatsappDisplay}
            </a>
            <IntentLink href="/services/request" className="btn-ghost">
              Book Filter Service
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M1 6h10M6 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </IntentLink>
            <IntentLink href="/products" className="btn-ghost">
              View All Systems
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M1 6h10M6 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </IntentLink>
          </div>
          <p id="end-section-subtitle">
            {SITE_INFO.branch.address} &nbsp;|&nbsp; {SITE_INFO.branch.hours}
          </p>
        </div>
      </div>
    </section>
  )
}

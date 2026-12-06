import IntentLink from '../common/IntentLink'
import ReelDiorama from './ReelDiorama'

export default function Reel() {
  return (
    <section id="home-reel" className="section">
      <div id="reel-text-content">
        <p id="reel-tag">Two Vietnam Configurations</p>
        <h2 id="reel-title">
          Tailored for<br />Home Water.
        </h2>
        <p id="home-reel-desc">
          Two focused domestic RO configurations sharing identical 7-stage filtration, 100 GPD capacity up to 2000 ppm TDS, and mineral + bio-ceramic post-conditioning.
        </p>
        <div id="home-reel-cta">
          <IntentLink href="/ro-plant/domestic-ro-plant" className="btn-primary">
            Compare Both Models
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </IntentLink>
          <span id="reel-product-count">Stand &amp; Gauge or Wall Hanging</span>
        </div>
      </div>

      <ReelDiorama />
    </section>
  )
}

import IntentLink from '../common/IntentLink'

export default function Reel() {
  return (
    <section id="home-reel" className="section">
      <div id="reel-text-content">
        <h2 id="reel-title">
          Tailored for<br />Home Water.
        </h2>
        <p id="home-reel-desc">
          Two focused domestic RO configurations engineered to reduce dissolved salts, clarify boring supply, and finish drinking water with natural mineral &amp; bio-ceramic conditioning.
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

      <div id="reel-blob-wrap">
        <div id="reel-blob-shape">
          <div id="reel-blob-gradient" aria-hidden="true" />
          <IntentLink href="/products" id="reel-play-btn" aria-label="Compare KPure 7-stage systems">
            <span className="play-word">100 GPD</span>
            <div id="reel-play-circle">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            </div>
            <span className="play-word">7 STAGE</span>
          </IntentLink>
        </div>
      </div>

      <svg id="reel-ribbon-svg" viewBox="0 0 1440 650" preserveAspectRatio="none" aria-hidden="true">
        <path
          id="reel-ribbon-path"
          d="M-60,620 C180,600 280,140 580,210 C860,285 1020,560 1500,290"
          fill="none"
          stroke="rgba(143,188,176,0.28)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </section>
  )
}

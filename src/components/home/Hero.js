import IntentLink from '../common/IntentLink'
import { CrossIcon } from './Icons'
import HeroOpticalStage from './HeroOpticalStage'

export default function Hero() {
  return (
    <section id="home-hero" className="section">
      <div id="hero-grid" aria-hidden="true" />
      <div id="hero-cross-tl" aria-hidden="true"><CrossIcon /></div>
      <div id="hero-cross-tr" aria-hidden="true"><CrossIcon /></div>
      <div id="hero-cross-bl" aria-hidden="true"><CrossIcon /></div>

      <div className="hero-layout">
        <div id="hero-copy-col">
          <p id="hero-tag">Lahore Branch &middot; Vietnam-Built 7-Stage RO</p>

          <h1 id="home-hero-title">
            <span className="hero-line-mask"><span className="hero-line-word">Seven Stages.</span></span>
            <br />
            <span className="hero-line-mask"><span className="hero-line-word">Crisp Taste.</span></span>
            <br />
            <span className="hero-line-mask"><span className="hero-line-word">Daily Trust.</span></span>
          </h1>

          <p id="hero-sub">
            KPure 100 GPD domestic reverse osmosis systems built in Vietnam by Kaizen Hitech for feed water up to 2000 ppm TDS. Supplied and serviced from our Lahore hub with free nationwide delivery.
          </p>

          <div id="hero-actions">
            <IntentLink href="/products" className="btn-primary">
              Explore KPure RO Systems
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </IntentLink>
            <a href="#home-reel" className="btn-ghost">
              Compare Both Models
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M6 1v10M1 6l5 5 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        <div id="hero-stage-col">
          <HeroOpticalStage />
        </div>
      </div>

      <div id="hero-scroll-hint" aria-hidden="true">
        <div id="hero-scroll-line" />
        Scroll
      </div>
    </section>
  )
}

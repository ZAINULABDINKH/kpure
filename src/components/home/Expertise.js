import IntentLink from '../common/IntentLink'

const EXPERTISE_CARDS = [
  {
    num: '01',
    title: 'Stand & Gauge Unit',
    accent: 'PKR 36,000',
    desc: 'Freestanding 7-stage RO plant with integrated steel frame and front pressure gauge.',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
  },
  {
    num: '02',
    title: 'Wall Hanging Model',
    accent: 'PKR 34,000',
    desc: 'Compact wall-bracket 7-stage RO system keeping countertops and cabinet floors open.',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
  },
  {
    num: '03',
    title: 'Free TDS Testing',
    accent: 'Lahore Lab',
    desc: 'Walk in to 91-A Ferozpur Road with a water sample for complimentary TDS & pH readings.',
    href: '/contact',
  },
  {
    num: '04',
    title: 'Cartridge Servicing',
    accent: 'Doorstep Care',
    desc: 'Timely sediment, carbon, mineral, and bio-ceramic stage changes across Lahore.',
    href: '/services',
  },
  {
    num: '05',
    title: 'Buying Guides',
    accent: 'Water Science',
    desc: 'Clear comparison guides on kitchen layout sizing, TDS thresholds, and filter calendars.',
    href: '/guides',
  },
]

export default function Expertise() {
  return (
    <section id="expertise-section" className="section">
      <div id="expertise-header">
        <h2 id="expertise-title">
          Focused<br />Filtration.
        </h2>
        <p id="expertise-sub">
          Two purpose-built KPure 100 GPD models supported by transparent spares, water testing, and direct Lahore technical guidance.
        </p>
      </div>

      <div id="expertise-deck-container">
        <svg id="expertise-ribbon-svg" viewBox="0 0 800 700" aria-hidden="true">
          <path
            id="expertise-ribbon-path"
            d="M-60,700 C80,500 220,620 400,360 C580,100 740,230 860,40"
            fill="none"
            stroke="rgba(143, 188, 176, 0.45)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        <div id="expertise-deck">
          {EXPERTISE_CARDS.map((card, i) => (
            <IntentLink
              key={card.num}
              href={card.href}
              className="expertise-card"
              style={{ zIndex: [1, 2, 5, 2, 1][i], textDecoration: 'none' }}
            >
              <div className="expertise-card-inner">
                <div className="expertise-card-top">
                  <span className="expertise-card-num">{card.num}</span>
                  <span className="expertise-card-accent">{card.accent}</span>
                </div>
                <div className="expertise-card-title">{card.title}</div>
                <div className="expertise-card-desc">{card.desc}</div>
                <div className="expertise-card-footer">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </IntentLink>
          ))}
        </div>
      </div>
    </section>
  )
}

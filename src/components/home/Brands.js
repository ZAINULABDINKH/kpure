import IntentLink from '../common/IntentLink'

const SPEC_ROW_1 = [
  'KPure 100 GPD',
  'Kaizen Hitech Vietnam',
  '5u PPF Sediment',
  'GAC Carbon',
  'CTO Carbon Block',
  '2000 ppm Max TDS',
]

const SPEC_ROW_2 = [
  'Post Carbon Stage',
  'Mineral Balance',
  'Bio-Ceramic Finish',
  'CE Marked Cartridges',
  'SGS Tested',
  '1-Year Pump Warranty',
]

const ROWS = [
  { id: 'brand-track-0', items: SPEC_ROW_1 },
  { id: 'brand-track-1', items: SPEC_ROW_2 },
]

export default function Brands() {
  return (
    <section id="brands-section" className="section">
      <div id="brands-deco" aria-hidden="true">
        <div id="brands-deco-blob" />
      </div>

      <div id="brands-content">
        <p id="brands-tag">Engineering Specs</p>
        <h2 id="brand-title">
          Built Together.<br />Verified Clean.
        </h2>
        <p id="brands-sub">
          Every stage from pre-filtration housings to the 100 GPD membrane and bio-ceramic polish is manufactured and tested inside one facility by Kaizen Hitech in Vietnam.
        </p>
        <IntentLink href="/brands" id="brands-cta" className="btn-primary">
          Brand &amp; Manufacturing Story
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </IntentLink>
      </div>

      <div id="brands-rows" aria-label="KPure system highlights">
        {ROWS.map((row, ri) => (
          <div key={ri} className="brand-row">
            <div id={row.id} className="brand-track">
              {[...row.items, ...row.items, ...row.items, ...row.items].map((label, i) => (
                <span key={i} className="brand-item">
                  <span className="brand-name">{label}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

import IntentLink from '../common/IntentLink'
import { computeCylinderCardTransform } from '@/lib/opticalCapability'

const ENGINEERING_SPECS = [
  { code: 'S01', label: 'KPure 100 GPD', meta: 'Osmotic Element' },
  { code: 'MFR', label: 'Kaizen Hitech Vietnam', meta: 'Single-Factory Origin' },
  { code: 'ST1', label: '5μ PPF Sediment', meta: 'Monthly Silt Screen' },
  { code: 'ST2', label: 'GAC Carbon', meta: 'Chlorine & Odour' },
  { code: 'ST3', label: 'CTO Carbon Block', meta: 'Pre-Membrane Guard' },
  { code: 'TDS', label: '2000 ppm Max TDS', meta: 'Bore & Tap Feed' },
  { code: 'ST5', label: 'Post Carbon Stage', meta: 'Tank Taste Polish' },
  { code: 'ST6', label: 'Mineral Balance', meta: 'Trace Ions Restore' },
  { code: 'ST7', label: 'Bio-Ceramic Finish', meta: 'KPure Final Stage' },
  { code: 'CER', label: 'CE Marked Cartridges', meta: 'Compliance Verified' },
  { code: 'LAB', label: 'SGS Tested', meta: 'Material Safety' },
  { code: 'WAR', label: '1-Year Pump Warranty', meta: 'Lahore Desk Backed' },
]

export default function Brands() {
  return (
    <section id="brands-section" className="section">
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

      <div id="brands-cylinder-stage" aria-label="KPure engineering specification inspection cylinder">
        <div id="brands-cylinder-ring">
          {ENGINEERING_SPECS.map((spec, idx) => {
            const tx = computeCylinderCardTransform({
              index: idx,
              total: ENGINEERING_SPECS.length,
              angleOffsetDeg: 0,
              radius: 460,
            })

            return (
              <div
                key={spec.code}
                className={`brand-cyl-card ${tx.isFocal ? 'is-focal' : ''}`}
                data-cyl-index={idx}
                style={{
                  transform: `translate(-50%, -50%) rotateY(${tx.rotateYDeg}deg) translateZ(${tx.translateZ}px) scale(${tx.scale})`,
                  opacity: tx.opacity,
                  filter: tx.blurPx > 0 ? `blur(${tx.blurPx}px)` : 'none',
                }}
              >
                <span className="brand-cyl-code">{spec.code}</span>
                <span className="brand-cyl-title">{spec.label}</span>
                <span className="brand-cyl-meta">{spec.meta}</span>
              </div>
            )
          })}
        </div>

        <div id="brands-optical-loupe" aria-hidden="true">
          <div className="brands-loupe-reticle">
            <span className="brands-loupe-badge">VIETNAM FACTORY SPEC</span>
          </div>
        </div>
      </div>

      <div id="brands-mobile-grid" aria-label="KPure system highlights">
        {ENGINEERING_SPECS.map((spec) => (
          <div key={spec.code} className="brand-mobile-item">
            <span className="brand-cyl-code">{spec.code}</span>
            <span className="brand-cyl-title">{spec.label}</span>
            <span className="brand-cyl-meta">{spec.meta}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

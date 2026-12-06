import IntentLink from '../common/IntentLink'
import { computeRackFocusPortal } from '@/lib/opticalCapability'

const EXPERTISE_PORTALS = [
  {
    num: '01',
    title: 'Stand & Gauge Unit',
    accent: 'PKR 36,000',
    desc: 'Freestanding 7-stage RO plant with integrated steel frame and front pressure gauge.',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
    thumb: '/images/products/kpure/stand-gauge/01-complete-kit-640.webp',
    thumbAlt: 'Complete KPure Stand & Pressure Gauge unboxing kit',
  },
  {
    num: '02',
    title: 'Wall Hanging Model',
    accent: 'PKR 34,000',
    desc: 'Compact wall-bracket 7-stage RO system keeping countertops and cabinet floors open.',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    thumb: '/images/products/kpure/wall-hanging/01-complete-kit-640.webp',
    thumbAlt: 'Complete KPure Wall Hanging Model unboxing kit',
  },
  {
    num: '03',
    title: 'Free TDS Testing',
    accent: 'Lahore Lab',
    desc: 'Walk in to 91-A Ferozpur Road with a water sample for complimentary TDS & pH readings.',
    href: '/contact',
    thumb: '/images/services/ro-maintenance.webp',
    thumbAlt: 'Technician checking TDS meter and RO line pressure',
  },
  {
    num: '04',
    title: 'Cartridge Servicing',
    accent: 'Doorstep Care',
    desc: 'Timely sediment, carbon, mineral, and bio-ceramic stage changes across Lahore.',
    href: '/services',
    thumb: '/images/services/filter-replacement.webp',
    thumbAlt: 'Filter replacement maintenance kit',
  },
  {
    num: '05',
    title: 'Buying Guides',
    accent: 'Water Science',
    desc: 'Clear comparison guides on kitchen layout sizing, TDS thresholds, and filter calendars.',
    href: '/guides',
    thumb: '/images/products/kpure/stand-gauge/03-post-cartridges-640.webp',
    thumbAlt: 'Upper mineral and bio-ceramic post-treatment stages',
  },
]

export default function Expertise() {
  return (
    <section id="expertise-section" className="section">
      <div id="expertise-header">
        <div>
          <p id="expertise-tag">Choose Your Entry Point</p>
          <h2 id="expertise-title">
            Focused<br />Filtration.
          </h2>
        </div>
        <p id="expertise-sub">
          Two purpose-built KPure 100 GPD models supported by transparent spares, water testing, and direct Lahore technical guidance.
        </p>
      </div>

      <div id="expertise-portals-stage">
        <div id="expertise-portals-track">
          {EXPERTISE_PORTALS.map((portal, idx) => {
            const state = computeRackFocusPortal({
              index: idx,
              activeFloatIndex: 0,
              total: EXPERTISE_PORTALS.length,
            })

            return (
              <IntentLink
                key={portal.num}
                href={portal.href}
                className={`expertise-portal ${state.isActive ? 'is-focused' : ''}`}
                data-portal-index={idx}
                style={{
                  zIndex: state.zIndex,
                  opacity: state.opacity,
                  filter: state.blurPx > 0 ? `blur(${state.blurPx}px)` : 'none',
                  transform: `translate(-50%, -50%) translate3d(${state.translateXPercent}%, 0px, ${state.translateZ}px) rotateY(${state.rotateYDeg}deg)`,
                  textDecoration: 'none',
                }}
              >
                <div className="expertise-portal-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portal.thumb}
                    alt={portal.thumbAlt}
                    className="expertise-portal-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="expertise-portal-vignette" aria-hidden="true" />
                </div>

                <div className="expertise-portal-body">
                  <div className="expertise-card-top">
                    <span className="expertise-card-num">{portal.num}</span>
                    <span className="expertise-card-accent">{portal.accent}</span>
                  </div>
                  <div className="expertise-card-title">{portal.title}</div>
                  <div className="expertise-card-desc">{portal.desc}</div>
                  <div className="expertise-card-footer">
                    <span>Open Details</span>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 10h12M10 4l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </IntentLink>
            )
          })}
        </div>

        <div id="expertise-portal-tabs" role="group" aria-label="Focus portal card">
          {EXPERTISE_PORTALS.map((portal, idx) => (
            <button
              key={portal.num}
              type="button"
              aria-pressed={idx === 0}
              className={`expertise-portal-tab ${idx === 0 ? 'is-active' : ''}`}
              data-portal-tab={idx}
            >
              <span>{portal.num}</span>
              <span>{portal.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

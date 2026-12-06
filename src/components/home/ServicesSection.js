import IntentLink from '../common/IntentLink'
import { SERVICE_OPTIONS } from '@/lib/tickets'

const SERVICE_CARD_CONFIG = {
  filter_replacement: {
    image: '/images/services/filter-replacement.webp',
    imageAlt: 'Technician replacing sediment, carbon, and bio-ceramic RO cartridges',
    shortDesc: 'Scheduled PPF sediment, GAC, CTO, post-mineral, and bio-ceramic cartridge replacement in Lahore.',
    pills: ['All KPure Stages', 'Genuine Cartridges'],
    cta: 'Schedule Cartridge Care',
    chipLabel: 'Stages 1–7 OEM Media',
  },
  ro_maintenance: {
    image: '/images/services/ro-maintenance.webp',
    imageAlt: 'KPure complete RO system inspection and booster pump calibration',
    shortDesc: 'Complete housing sanitization, booster pressure inspection, and purified TDS check.',
    pills: ['Lahore Technician Team', 'Pump & Tank Care'],
    cta: 'Book Maintenance',
    chipLabel: '124 ppm & PSI Calibrated',
  },
  other_issue: {
    image: '/images/services/ro-diagnostics.webp',
    imageAlt: 'On-site reverse osmosis fault diagnostics and pressure gauge check',
    shortDesc: 'Targeted troubleshooting for slow flow, valve seepage, booster noise, or rising TDS.',
    pills: ['On-Site Diagnostics', 'OEM Spare Parts'],
    cta: 'Request Diagnostic Visit',
    chipLabel: 'Lahore Field Diagnostics',
  },
}

export default function ServicesSection() {
  return (
    <section id="services-section" className="section" aria-label="RO Maintenance and Servicing">
      <div className="services-home-inner">
        <div className="services-home-head">
          <div className="services-home-head-left">
            <p id="services-tag" className="services-home-tag">
              Lahore Field Service &amp; Maintenance
            </p>
            <h2 id="services-title" className="services-home-title">
              Cartridge Care &amp;<br />RO Support.
            </h2>
          </div>
          <div id="services-head-right" className="services-home-head-right">
            <p className="services-home-sub">
              Direct maintenance, filter replacement scheduling, and tap water testing handled by our Ferozpur Road technical desk.
            </p>
            <div className="services-home-actions">
              <IntentLink href="/services/request" className="btn-primary">
                Request Service Visit
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IntentLink>
              <IntentLink href="/support" className="btn-ghost">
                Support Desk
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M1 6h10M6 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IntentLink>
            </div>
          </div>
        </div>

        <div className="services-stack-list">
          {SERVICE_OPTIONS.map((service, idx) => {
            const meta = SERVICE_CARD_CONFIG[service.id] || {}
            const isMediaRight = idx % 2 === 1

            return (
              <div
                key={service.id}
                className="services-stack-item"
                style={{ '--stack-index': idx }}
              >
                <article
                  className={`services-stack-card ${isMediaRight ? 'is-media-right' : 'is-media-left'}`}
                  data-stack-card={idx}
                >
                  <div className="services-fresnel-glow" aria-hidden="true" />

                  <div className="services-stack-media">
                    <div className="services-stack-media-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meta.image}
                        alt={meta.imageAlt || service.label}
                        className="services-stack-photo"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="services-optical-glint" aria-hidden="true" />
                      {meta.chipLabel && (
                        <span className="services-shadowbox-chip" aria-hidden="true">
                          <span className="services-chip-dot" />
                          {meta.chipLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="services-stack-body">
                    <div className="services-stack-copy">
                      <h3 className="services-stack-title">{service.label}</h3>
                      <p className="services-stack-desc">{meta.shortDesc || service.desc}</p>
                      {Array.isArray(meta.pills) && meta.pills.length > 0 && (
                        <div className="services-stack-pills">
                          {meta.pills.map((pill) => (
                            <span key={pill} className="services-stack-pill">
                              {pill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="services-stack-foot">
                      <IntentLink
                        href={`/services/request?type=${encodeURIComponent(service.id)}`}
                        className="services-stack-cta"
                      >
                        <span>{meta.cta || 'Book Service'}</span>
                        <svg className="services-stack-cta-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </IntentLink>
                    </div>
                  </div>
                </article>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

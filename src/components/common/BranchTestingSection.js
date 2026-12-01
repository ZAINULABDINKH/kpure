import { SITE_INFO } from '../../lib/siteInfo'

export default function BranchTestingSection({ className = '' }) {
  return (
    <section
      className={`catalog-branches-standard ${className}`}
      id="catalog-branches"
      aria-label="Lahore Showroom and Free Water Testing"
    >
      <div className="catalog-branches-header">
        <h2 className="catalog-branches-title">
          Complimentary Water Testing at Our Lahore Center
        </h2>
        <p className="catalog-branches-desc">
          Bring a capped bottle of your household tap or boring water to {SITE_INFO.branch.address} for free on-spot TDS, pH, and hardness readings before selecting your RO configuration.
        </p>
      </div>

      <div className="catalog-branches-grid">
        {SITE_INFO.serviceHighlights.map((item) => (
          <div key={item.title} className="catalog-branch-card">
            <div className="catalog-branch-card-city">{item.title}</div>
            <div className="catalog-branch-card-addr">{item.detail}</div>
            <div className="catalog-branch-card-phones">{item.meta}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Stats() {
  const stats = [
    { target: 100, suffix: '', suffix2: ' GPD', label: 'Rated Daily Membrane Output', mode: 'meniscus' },
    { target: 7, suffix: '', suffix2: ' Stage', label: 'Filtration & Bio-Ceramic Finish', mode: 'stages' },
    { target: 2000, suffix: '+', suffix2: ' ppm', label: 'Feed Water TDS Handling', mode: 'turbidity' },
    { target: 1, suffix: '', suffix2: ' Yr', label: 'Booster Pump Warranty', mode: 'gauge' },
  ]

  return (
    <section id="home-stats" className="section">
      <div id="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className={`stat-item stat-sight-glass is-${s.mode}`}>
            <div className="stat-glass-sheen" aria-hidden="true" />

            {s.mode === 'meniscus' && (
              <div className="stat-meniscus-chamber" aria-hidden="true">
                <div className="stat-meniscus-fill">
                  <span className="stat-meniscus-crest" />
                </div>
              </div>
            )}

            {s.mode === 'stages' && (
              <div className="stat-stage-stack" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                  <span key={idx} className="stat-stage-slat" style={{ '--slat-idx': idx }} />
                ))}
              </div>
            )}

            {s.mode === 'turbidity' && (
              <div className="stat-turbidity-veil" aria-hidden="true" />
            )}

            {s.mode === 'gauge' && (
              <div className="stat-gauge-dial" aria-hidden="true">
                <svg viewBox="0 0 120 70" className="stat-gauge-svg">
                  <path
                    d="M 16 60 A 44 44 0 0 1 104 60"
                    fill="none"
                    stroke="rgba(13,33,55,0.12)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    className="stat-gauge-arc"
                    d="M 16 60 A 44 44 0 0 1 104 60"
                    fill="none"
                    stroke="#8FBCB0"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <g className="stat-gauge-needle">
                    <line x1="60" y1="60" x2="26" y2="38" stroke="#0D2137" strokeWidth="2.4" strokeLinecap="round" />
                    <circle cx="60" cy="60" r="4" fill="#0D2137" />
                  </g>
                </svg>
              </div>
            )}

            <div className={`stat-number-wrap ${s.mode === 'turbidity' ? 'has-turbidity-filter' : ''}`}>
              <div
                className="stat-number"
                data-target={s.target}
                data-suffix={s.suffix}
                data-suffix2={s.suffix2}
              >
                0{s.suffix}
                <span className="stat-suffix">{s.suffix2}</span>
              </div>
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

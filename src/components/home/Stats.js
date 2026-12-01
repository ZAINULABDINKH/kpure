export default function Stats() {
  const stats = [
    { target: 100, suffix: '', suffix2: ' GPD', label: 'Rated Daily Membrane Output' },
    { target: 7, suffix: '', suffix2: ' Stage', label: 'Filtration & Bio-Ceramic Finish' },
    { target: 2000, suffix: '+', suffix2: ' ppm', label: 'Feed Water TDS Handling' },
    { target: 1, suffix: '', suffix2: ' Yr', label: 'Booster Pump Warranty' },
  ]

  return (
    <section id="home-stats" className="section">
      <div id="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-item">
            <div
              className="stat-number"
              data-target={s.target}
              data-suffix={s.suffix}
              data-suffix2={s.suffix2}
            >
              0{s.suffix}
              <span className="stat-suffix">{s.suffix2}</span>
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

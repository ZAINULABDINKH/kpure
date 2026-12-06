import PureFiltrationTunnel from './PureFiltrationTunnel'

export default function PureSection() {
  return (
    <section id="pure-section" className="section">
      <PureFiltrationTunnel />

      <div id="pure-bg-text" aria-hidden="true">7 STAGES</div>
      <div id="pure-content">
        <p id="pure-tag">7-Stage Osmotic Purification</p>
        <h2 id="pure-heading">
          Single-Factory<br />Quality Control.
        </h2>
        <p id="pure-sub">
          From 5-micron sediment screening and coconut carbon polishing to the 100 GPD osmotic barrier and bio-ceramic finishing, every KPure cartridge and housing is assembled and pressure-checked in Vietnam.
        </p>
        <div id="pure-badges">
          <span className="pure-badge">CE Marked Cartridges</span>
          <span className="pure-badge">SGS Tested</span>
          <span className="pure-badge">Bio-Ceramic Stage 7</span>
          <span className="pure-badge">Made in Vietnam</span>
        </div>
      </div>
    </section>
  )
}

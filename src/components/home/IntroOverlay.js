'use client'

export { playKPureIntro } from './kpureIntroAnimation'

export default function IntroOverlay({ overlayRefs }) {
  const assign = (key) => (el) => {
    if (overlayRefs?.current) overlayRefs.current[key] = el
  }

  return (
    <div id="start-overlay" ref={assign('overlay')} aria-hidden="true">
      <div id="start-backdrop" ref={assign('backdrop')} />
      <div id="start-reveal-bloom" ref={assign('bloom')} />

      <div id="start-logo-flight" ref={assign('flightStage')}>
        <div id="start-collision-burst" ref={assign('burst')} />
        <div id="start-wordmark-group" ref={assign('wordGroup')}>
          <span id="start-letter-k" ref={assign('letterK')}>
            K
          </span>
          <span id="start-word-pure" ref={assign('wordPure')}>
            PURE
          </span>
        </div>
      </div>
    </div>
  )
}

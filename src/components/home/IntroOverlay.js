'use client'

export { playKPureIntro } from './kpureIntroAnimation'

export default function IntroOverlay({ overlayRefs }) {
  const assign = (key) => (el) => {
    if (overlayRefs?.current) overlayRefs.current[key] = el
  }

  return (
    <>
      {/* Shared sRGB optical SVG filter definitions used by Intro, Stats, and Brands loupe */}
      <svg
        id="kpure-optical-svg-defs"
        width="0"
        height="0"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter
            id="kpure-intro-meniscus-filter"
            x="-10%"
            y="-40%"
            width="120%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.04"
              numOctaves="2"
              seed="7"
              result="meniscusNoise"
            />
            <feColorMatrix
              in="meniscusNoise"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 0 0 0.5  0 0 0 1 0"
              result="meniscusMap"
            />
            <feDisplacementMap
              id="kpure-intro-disp"
              in="SourceGraphic"
              in2="meniscusMap"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter
            id="kpure-glass-loupe-filter"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014"
              numOctaves="2"
              seed="11"
              result="glassNoise"
            />
            <feColorMatrix
              in="glassNoise"
              type="matrix"
              values="0.55 0 0 0 0.22  0 0.55 0 0 0.22  0 0 0 0 1  0 0 0 1 0"
              result="glassNormal"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="glassNormal"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
              result="glassRefract"
            />
            <feSpecularLighting
              in="glassNormal"
              surfaceScale="3"
              specularConstant="0.75"
              specularExponent="22"
              lightingColor="#ffffff"
              result="glassSpec"
            >
              <fePointLight x="-80" y="-80" z="160" />
            </feSpecularLighting>
            <feComposite
              in="glassSpec"
              in2="glassRefract"
              operator="arithmetic"
              k1="0"
              k2="0.24"
              k3="1"
              k4="0"
            />
          </filter>

          <filter
            id="kpure-turbidity-filter"
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              id="kpure-stats-turb"
              type="fractalNoise"
              baseFrequency="0.048"
              numOctaves="3"
              seed="4"
              result="turbNoise"
            />
            <feDisplacementMap
              id="kpure-stats-disp"
              in="SourceGraphic"
              in2="turbNoise"
              scale="16"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div id="start-overlay" ref={assign('overlay')} aria-hidden="true">
        <div id="start-backdrop" ref={assign('backdrop')}>
          <div id="start-meniscus-seam" ref={assign('meniscus')} />
        </div>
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
    </>
  )
}

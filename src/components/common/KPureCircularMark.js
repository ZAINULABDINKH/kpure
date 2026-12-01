'use client'

import { useId } from 'react'

/**
 * Dual-Layer Real-Water KPure Circular Mark:
 * - Outer chamber renders the #0D2137 / #8FBCB0 water ring texture (/images/logo/kpure-water-ring.webp)
 * - Inner white seal renders a minimalist KPure emblem & tagline.
 */
export default function KPureCircularMark({
  mode = 'static',
  className = '',
  style,
  rimRef,
  waterLevelRef,
  sloshRef,
  counterTiltRef,
  counterYRef,
  shimmerRef,
  waveBackRef,
  waveFrontRef,
  glowRef,
  innerRef,
}) {
  const rawId = useId()
  const uid = `kp${rawId.replace(/[^a-zA-Z0-9]/g, '')}`

  const sloganArcId = `${uid}-slogan-arc`
  const crestGradId = `${uid}-crest-grad`
  const backCrestGradId = `${uid}-back-crest-grad`

  const backCrestPath =
    'M 0 18 Q 100 2 200 18 T 400 18 T 600 18 T 800 18 L 800 64 L 0 64 Z'
  const frontCrestPath =
    'M 0 22 Q 100 38 200 22 T 400 22 T 600 22 T 800 22 L 800 64 L 0 64 Z'
  const highlightStroke = 'M 0 22 Q 100 38 200 22 T 400 22 T 600 22 T 800 22'

  const renderInnerVector = () => (
    <svg viewBox="66 66 268 268" className="kpure-inner-svg" aria-hidden="true">
      <defs>
        <path id={sloganArcId} d="M 94,209 A 106,106 0 1,1 306,209" />
      </defs>

      <text
        fill="#0D2137"
        fontFamily="var(--font-sans), 'Inter', system-ui, sans-serif"
        fontSize="16.5"
        fontWeight="700"
        letterSpacing="1.1"
      >
        <textPath href={`#${sloganArcId}`} startOffset="50%" textAnchor="middle">
          7-STAGE PURE DRINKING WATER
        </textPath>
      </text>

      {/* Stylized Water Drop + Flow Wave */}
      <path
        d="M200 116 C174 150 156 171 156 192 C156 216 175 234 200 234 C225 234 244 216 244 192 C244 171 226 150 200 116 Z"
        fill="#0D2137"
      />
      <path
        d="M167 195 C182 183 198 203 215 190 C224 183 231 184 238 190 C235 213 219 229 200 229 C181 229 169 214 167 195 Z"
        fill="#8FBCB0"
      />

      <ellipse cx="200" cy="244" rx="74" ry="2" fill="#dce8e4" />

      <text
        x="200"
        y="280"
        textAnchor="middle"
        fill="#0D2137"
        fontFamily="var(--font-heading), 'Space Grotesk', system-ui, sans-serif"
        fontSize="36"
        fontWeight="800"
        letterSpacing="1.6"
      >
        KPURE
      </text>
    </svg>
  )

  if (mode === 'static') {
    return (
      <div className={`kpure-mark-shell is-static ${className}`.trim()} style={style} aria-hidden="true">
        <div className="kpure-outer-chamber is-static">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo/kpure-water-ring.webp"
            alt=""
            className="kpure-real-water-img"
            decoding="async"
          />
        </div>
        <div className="kpure-inner-badge">{renderInnerVector()}</div>
      </div>
    )
  }

  return (
    <div className={`kpure-mark-shell ${className}`.trim()} style={style} aria-hidden="true">
      <div className="kpure-outer-chamber">
        <div ref={rimRef} className="kpure-logo-rim" />

        <div ref={waterLevelRef} className="kpure-water-riser">
          <div ref={sloshRef} className="kpure-water-slosh">
            <div className="kpure-photo-clip">
              <div ref={counterTiltRef} className="kpure-counter-tilt">
                <div ref={counterYRef} className="kpure-counter-y">
                  <div className="kpure-photo-anchor">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/logo/kpure-water-ring.webp"
                      alt=""
                      className="kpure-real-water-img"
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      ref={shimmerRef}
                      src="/images/logo/kpure-water-ring.webp"
                      alt=""
                      className="kpure-real-water-shimmer"
                      loading="eager"
                      decoding="sync"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="kpure-wave-crest-wrap">
              <div ref={waveBackRef} className="kpure-wave-band is-back">
                <svg viewBox="0 0 800 64" preserveAspectRatio="none" className="kpure-wave-svg">
                  <defs>
                    <linearGradient id={backCrestGradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f0f9f6" stopOpacity="0.9" />
                      <stop offset="55%" stopColor="#8FBCB0" stopOpacity="0.58" />
                      <stop offset="100%" stopColor="#e2efeb" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={backCrestPath} fill={`url(#${backCrestGradId})`} />
                </svg>
              </div>
              <div ref={waveFrontRef} className="kpure-wave-band is-front">
                <svg viewBox="0 0 800 64" preserveAspectRatio="none" className="kpure-wave-svg">
                  <defs>
                    <linearGradient id={crestGradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                      <stop offset="45%" stopColor="#8FBCB0" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#e6f2ef" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={frontCrestPath} fill={`url(#${crestGradId})`} />
                  <path
                    d={highlightStroke}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.9"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div ref={glowRef} className="kpure-water-glow" />
      </div>

      <div ref={innerRef} className="kpure-inner-badge kpure-logo-inner">
        {renderInnerVector()}
      </div>
    </div>
  )
}

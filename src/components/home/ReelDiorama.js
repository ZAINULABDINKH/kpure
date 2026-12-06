'use client'

import { useState, useRef, useEffect } from 'react'
import IntentLink from '../common/IntentLink'

const loadGsap = () => import('gsap')

const MODEL_KEYS = ['stand', 'wall']

const ZONE_PRESETS = {
  upper: { nx: 50, ny: 26 },
  lower: { nx: 50, ny: 72 },
}

const MODELS = {
  stand: {
    sku: 'KP-2763',
    label: 'Stand & Gauge',
    price: 'PKR 36,000',
    mountNote: 'Freestanding Steel Frame · Front Pressure Gauge',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
    img: '/images/products/kpure/stand-gauge/02-front-stand-960.webp',
    alt: 'KPure 100 GPD 7 Stage RO Plant with metal stand and front pressure gauge',
    upperMacro: '/images/products/kpure/stand-gauge/03-post-cartridges-1280.webp',
    upperTag: 'Upper: Post Carbon · Mineral · Bio-Ceramic · 100G',
    lowerMacro: '/images/products/kpure/stand-gauge/04-rear-booster-1280.webp',
    lowerTag: 'Chassis: KPure Booster Pump · Stand Legs · Sumps',
  },
  wall: {
    sku: 'KP-2768',
    label: 'Wall Hanging',
    price: 'PKR 34,000',
    mountNote: 'Flush Wall Bracket · Open Under-Sink Floor Clearance',
    href: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    img: '/images/products/kpure/wall-hanging/02-front-wall-mount-960.webp',
    alt: 'KPure 100 GPD 7 Stage Wall Hanging RO Plant mounted flush above counter',
    upperMacro: '/images/products/kpure/wall-hanging/03-post-cartridges-1280.webp',
    upperTag: 'Upper: Post Carbon · Mineral · Bio-Ceramic · 100G',
    lowerMacro: '/images/products/kpure/wall-hanging/04-bracket-housings-1280.webp',
    lowerTag: 'Bracket: Made in VietNam Steel Plate · 3 Sumps',
  },
}

/**
 * CSS 3D architectural corner diorama comparing KP-2763 vs KP-2768 with a cursor-tracked
 * convex water inspection loupe revealing macro high-res component detail.
 */
export default function ReelDiorama() {
  const [selectedKey, setSelectedKey] = useState('stand')
  const [inspectZone, setInspectZone] = useState('upper')
  const [loupeActive, setLoupeActive] = useState(false)

  const inspectSurfaceRef = useRef(null)
  const loupeRef = useRef(null)
  const quickLoupeRef = useRef({ qx: null, qy: null })

  const applyLoupeCoords = (px, py, nx, ny) => {
    const loupe = loupeRef.current
    if (!loupe) return
    const lensInner = loupe.querySelector('.reel-loupe-zoom-layer')
    if (lensInner) {
      lensInner.style.backgroundPosition = `${nx.toFixed(1)}% ${ny.toFixed(1)}%`
    }
    const { qx, qy } = quickLoupeRef.current
    if (qx && qy) {
      qx(px - 82)
      qy(py - 82)
    } else {
      loupe.style.transform = `translate3d(${px - 82}px, ${py - 82}px, 0)`
    }
  }

  const focusZonePreset = (zone) => {
    setInspectZone(zone)
    setLoupeActive(true)
    const surface = inspectSurfaceRef.current
    const preset = ZONE_PRESETS[zone] || ZONE_PRESETS.upper
    if (!surface) return
    const rect = surface.getBoundingClientRect()
    const w = rect.width || 320
    const h = rect.height || 360
    applyLoupeCoords((preset.nx / 100) * w, (preset.ny / 100) * h, preset.nx, preset.ny)
  }

  const onTabKeyDown = (e, currentIdx) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const nextIdx = (currentIdx + dir + MODEL_KEYS.length) % MODEL_KEYS.length
    const nextKey = MODEL_KEYS[nextIdx]
    setSelectedKey(nextKey)
    document.getElementById(`reel-tab-${nextKey}`)?.focus()
  }

  useEffect(() => {
    const surface = inspectSurfaceRef.current
    const loupe = loupeRef.current
    if (!surface || !loupe) return undefined

    let isDisposed = false

    loadGsap()
      .then((m) => {
        if (isDisposed) return
        const gsap = m.gsap || m.default
        quickLoupeRef.current = {
          qx: gsap.quickTo(loupe, 'x', { duration: 0.16, ease: 'power3.out' }),
          qy: gsap.quickTo(loupe, 'y', { duration: 0.16, ease: 'power3.out' }),
        }
      })
      .catch(() => {})

    const onMove = (e) => {
      const rect = surface.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const nx = Math.max(0, Math.min(100, (px / rect.width) * 100))
      const ny = Math.max(0, Math.min(100, (py / rect.height) * 100))

      const nextZone = ny < 46 ? 'upper' : 'lower'
      setInspectZone((prev) => (prev === nextZone ? prev : nextZone))
      setLoupeActive(true)
      surface.style.setProperty('--diorama-tilt-y', `${(((nx - 50) / 50) * 6.5).toFixed(2)}deg`)
      surface.style.setProperty('--diorama-tilt-x', `${(-((ny - 50) / 50) * 5.0).toFixed(2)}deg`)
      applyLoupeCoords(px, py, nx, ny)
    }

    const onLeave = () => {
      setLoupeActive(false)
      surface.style.setProperty('--diorama-tilt-x', '0deg')
      surface.style.setProperty('--diorama-tilt-y', '0deg')
    }

    surface.addEventListener('mousemove', onMove, { passive: true })
    surface.addEventListener('mouseleave', onLeave, { passive: true })

    return () => {
      isDisposed = true
      quickLoupeRef.current = { qx: null, qy: null }
      surface.removeEventListener('mousemove', onMove)
      surface.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  const active = MODELS[selectedKey]
  const macroUrl = inspectZone === 'upper' ? active.upperMacro : active.lowerMacro
  const macroTag = inspectZone === 'upper' ? active.upperTag : active.lowerTag

  return (
    <div id="reel-diorama-wrap">
      <div className="reel-model-tabs" role="tablist" aria-label="Compare KPure mounting layout">
        {Object.entries(MODELS).map(([key, item], idx) => {
          const isSelected = selectedKey === key
          return (
            <button
              key={key}
              id={`reel-tab-${key}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="reel-diorama-stage"
              tabIndex={isSelected ? 0 : -1}
              className={`reel-model-tab ${isSelected ? 'is-active' : ''}`}
              onClick={() => setSelectedKey(key)}
              onKeyDown={(e) => onTabKeyDown(e, idx)}
            >
              <span className="reel-tab-sku">{item.sku}</span>
              <span className="reel-tab-name">{item.label}</span>
              <span className="reel-tab-price">{item.price}</span>
            </button>
          )
        })}
      </div>

      <div
        id="reel-diorama-stage"
        role="tabpanel"
        aria-labelledby={`reel-tab-${selectedKey}`}
      >
        <div
          id="reel-diorama-room"
          className={`is-focus-${selectedKey}`}
        >
          {/* Architectural CSS 3D Corner Walls & Plinth */}
          <div className="reel-room-floor" aria-hidden="true" />
          <div className="reel-room-grid-wall is-left-wall" aria-hidden="true" />
          <div className="reel-room-grid-wall is-right-wall" aria-hidden="true" />

          {/* Secondary Comparison Wall Plane */}
          <button
            type="button"
            className="reel-secondary-plane"
            onClick={() => setSelectedKey(selectedKey === 'stand' ? 'wall' : 'stand')}
            aria-label={`Switch focus to ${selectedKey === 'stand' ? 'Wall Hanging KP-2768' : 'Stand & Gauge KP-2763'}`}
          >
            <span className="reel-plane-badge">
              {selectedKey === 'stand' ? 'KP-2768 · PKR 34,000' : 'KP-2763 · PKR 36,000'}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedKey === 'stand' ? MODELS.wall.img : MODELS.stand.img}
              alt={selectedKey === 'stand' ? MODELS.wall.alt : MODELS.stand.alt}
              className="reel-secondary-img"
              loading="lazy"
              decoding="async"
            />
          </button>

          {/* Primary Active 2.5D Print + Interactive Convex Water Loupe */}
          <div
            ref={inspectSurfaceRef}
            className="reel-active-plane"
          >
            <div className="reel-active-shadow" aria-hidden="true" />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.img}
              alt={active.alt}
              className="reel-active-img"
              loading="lazy"
              decoding="async"
            />

            <div
              ref={loupeRef}
              className={`reel-water-loupe ${loupeActive ? 'is-visible' : ''}`}
              aria-hidden="true"
            >
              <div
                className="reel-loupe-zoom-layer"
                style={{ backgroundImage: `url(${macroUrl})` }}
              />
              <div className="reel-loupe-specular" />
              <div className="reel-loupe-rim" />
            </div>

            <div className="reel-inspect-hint">
              <span>{loupeActive ? macroTag : 'Hover lens to inspect cartridges & pump'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="reel-diorama-foot">
        <div className="reel-zone-toggles">
          <button
            type="button"
            aria-pressed={inspectZone === 'upper' && loupeActive}
            className={`reel-zone-pill ${inspectZone === 'upper' ? 'is-active' : ''}`}
            onClick={() => focusZonePreset('upper')}
          >
            Upper Post Stages
          </button>
          <button
            type="button"
            aria-pressed={inspectZone === 'lower' && loupeActive}
            className={`reel-zone-pill ${inspectZone === 'lower' ? 'is-active' : ''}`}
            onClick={() => focusZonePreset('lower')}
          >
            Booster &amp; Sumps
          </button>
        </div>

        <IntentLink href={active.href} className="reel-spec-link">
          Inspect {active.sku} Full Specs &rarr;
        </IntentLink>
      </div>
    </div>
  )
}

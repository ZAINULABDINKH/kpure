'use client'

import { useEffect, useRef } from 'react'
import { resolveClientOpticalTier } from '@/lib/opticalCapability'
import { mountHeroDepthStage } from '@/lib/webgl2Shaders'

const loadGsap = () => import('gsap')

/**
 * 2.5D depth-mapped Hero product stage with procedural mint water caustics,
 * normal-derived rim lighting, and foreground Z-axis bokeh droplets.
 */
export default function HeroOpticalStage() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const bokehRefs = useRef([])

  useEffect(() => {
    const stageEl = stageRef.current
    const canvasEl = canvasRef.current
    if (!stageEl || !canvasEl) return undefined

    const tierInfo = resolveClientOpticalTier()
    if (!tierInfo.allowWebGL) return undefined

    let isDisposed = false
    let isIntersecting = false
    let observer = null
    let quickHandlers = []
    let onPointerMove = null
    let onPointerLeave = null
    let onScrollUpdate = null
    let onVisibility = null
    let shaderCtrl = null

    const initStage = async () => {
      shaderCtrl = mountHeroDepthStage(canvasEl, {
        photoUrl: '/images/products/kpure/stand-gauge/02-front-stand-960.webp',
        depthUrl: '/images/products/kpure/stand-gauge/02-front-stand-depth-960.webp',
        maxDpr: tierInfo.maxDpr,
      })
      if (!shaderCtrl || isDisposed) {
        shaderCtrl?.destroy()
        shaderCtrl = null
        return
      }

      const gsapModule = await loadGsap()
      if (isDisposed) return
      const gsap = gsapModule.gsap || gsapModule.default

      quickHandlers = bokehRefs.current
        .filter(Boolean)
        .map((el, idx) => ({
          depth: idx % 2 === 0 ? 18 : 26,
          qx: gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3.out' }),
          qy: gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3.out' }),
        }))

      const parentHero = document.getElementById('home-hero') || stageEl
      onPointerMove = (e) => {
        const rect = parentHero.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
        shaderCtrl?.setPointer(nx, -ny)
        quickHandlers.forEach((h) => {
          h.qx(-nx * h.depth)
          h.qy(-ny * (h.depth * 0.65))
        })
      }

      onPointerLeave = () => {
        shaderCtrl?.setPointer(0, 0)
        quickHandlers.forEach((h) => {
          h.qx(0)
          h.qy(0)
        })
      }

      onScrollUpdate = () => {
        const heroH = parentHero.offsetHeight || window.innerHeight || 800
        const progress = Math.max(0, Math.min(1, (window.scrollY || 0) / heroH))
        shaderCtrl?.setScroll(progress)
      }

      onVisibility = () => {
        if (document.visibilityState === 'visible' && isIntersecting) {
          shaderCtrl?.resume()
        } else {
          shaderCtrl?.pause()
        }
      }

      parentHero.addEventListener('mousemove', onPointerMove, { passive: true })
      parentHero.addEventListener('mouseleave', onPointerLeave, { passive: true })
      window.addEventListener('scroll', onScrollUpdate, { passive: true })
      document.addEventListener('visibilitychange', onVisibility)

      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          ([entry]) => {
            isIntersecting = Boolean(entry?.isIntersecting)
            if (isIntersecting && document.visibilityState === 'visible') {
              shaderCtrl?.resume()
            } else {
              shaderCtrl?.pause()
            }
          },
          { rootMargin: '120px 0px' }
        )
        observer.observe(stageEl)
      } else {
        isIntersecting = true
      }
    }

    const rafHandle = requestAnimationFrame(() => {
      initStage().catch(() => {})
    })

    return () => {
      isDisposed = true
      cancelAnimationFrame(rafHandle)
      observer?.disconnect()
      const parentHero = document.getElementById('home-hero') || stageEl
      if (onPointerMove) parentHero.removeEventListener('mousemove', onPointerMove)
      if (onPointerLeave) parentHero.removeEventListener('mouseleave', onPointerLeave)
      if (onScrollUpdate) window.removeEventListener('scroll', onScrollUpdate)
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility)
      shaderCtrl?.destroy()
    }
  }, [])

  return (
    <div ref={stageRef} className="hero-stage-viewport">
      <div className="hero-caustic-halo" aria-hidden="true" />
      <div className="hero-depth-ring" aria-hidden="true" />

      <div className="hero-photo-plane">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/products/kpure/stand-gauge/02-front-stand-960.webp"
          alt="KPure 100 GPD 7-stage RO purifier with transparent PPF sediment filter and front pressure gauge"
          className="hero-stage-fallback-img"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <canvas ref={canvasRef} className="hero-depth-canvas" aria-hidden="true" />
      </div>

      <div className="hero-optical-chip is-gauge" aria-hidden="true">
        <span className="hero-chip-dot" />
        <span className="hero-chip-label">Live Pressure Gauge · KP-2763</span>
      </div>
      <div className="hero-optical-chip is-ppf" aria-hidden="true">
        <span className="hero-chip-dot" />
        <span className="hero-chip-label">Clear 5μ PPF Sump</span>
      </div>

      <span
        ref={(el) => { bokehRefs.current[0] = el }}
        className="hero-bokeh-drop is-d1"
        aria-hidden="true"
      />
      <span
        ref={(el) => { bokehRefs.current[1] = el }}
        className="hero-bokeh-drop is-d2"
        aria-hidden="true"
      />
      <span
        ref={(el) => { bokehRefs.current[2] = el }}
        className="hero-bokeh-drop is-d3"
        aria-hidden="true"
      />
      <span
        ref={(el) => { bokehRefs.current[3] = el }}
        className="hero-bokeh-drop is-d4"
        aria-hidden="true"
      />
    </div>
  )
}

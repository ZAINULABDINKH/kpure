'use client'

import { useEffect, useRef, useState } from 'react'
import { resolveClientOpticalTier, projectTunnelParticle } from '@/lib/opticalCapability'

const FILTRATION_STAGES = [
  {
    num: '01',
    name: '5μ PPF Sediment',
    role: 'Blocks sand, pipe scale, rust flakes & coarse silt',
    tdsReadout: '2000 → 1840 ppm',
    interval: 'Monthly Check',
  },
  {
    num: '02',
    name: 'GAC Granular Carbon',
    role: 'Adsorbs free chlorine, volatile organics & surface odour',
    tdsReadout: '1840 → 1650 ppm',
    interval: 'Every 3 Months',
  },
  {
    num: '03',
    name: 'CTO Carbon Block',
    role: 'Dense secondary chemical polishing protecting the membrane',
    tdsReadout: '1650 → 1580 ppm',
    interval: 'Every 3 Months',
  },
  {
    num: '04',
    name: '100 GPD RO Membrane',
    role: 'Osmotic barrier rejecting dissolved salts up to 2000 ppm feed TDS',
    tdsReadout: '1580 → 48 ppm',
    interval: 'Core Osmotic Stage',
  },
  {
    num: '05',
    name: 'Post Carbon Inline',
    role: 'Final clarity polish neutralizing pressurized tank taste',
    tdsReadout: '48 → 38 ppm',
    interval: 'Every 12 Months',
  },
  {
    num: '06',
    name: 'Post Mineral Stage',
    role: 'Restores balanced calcium & trace mineral drinking character',
    tdsReadout: '38 → 42 ppm',
    interval: 'Every 12 Months',
  },
  {
    num: '07',
    name: 'Bio-Ceramic Finish',
    role: 'KPure signature Stage-7 finishing cartridge engineered in Vietnam',
    tdsReadout: '42 ppm Crisp Water',
    interval: 'Every 12 Months',
  },
]

function createParticleField(count) {
  const particles = []
  for (let i = 0; i < count; i += 1) {
    const angle = (i * 2.399963) % (Math.PI * 2)
    const isContaminant = i % 3 !== 0
    const rad = isContaminant ? 0.24 + ((i * 7) % 100) / 170 : 0.04 + ((i * 11) % 100) / 360
    particles.push({
      x: Math.cos(angle) * rad,
      y: Math.sin(angle) * rad * 0.86,
      z: 0.4 + ((i * 17) % 680) / 100,
      speed: isContaminant ? 0.012 : 0.018,
      isContaminant,
    })
  }
  return particles
}

/**
 * Z-axis 7-membrane optical tunnel powered by 1/(z - cameraZ) perspective particles
 * and responsive stage telemetry synchronized to HomeEffects ScrollTrigger scrub.
 */
export default function PureFiltrationTunnel() {
  const [activeStage, setActiveStage] = useState(0)
  const canvasRef = useRef(null)
  const cameraZRef = useRef(0)
  const targetCameraZRef = useRef(0)
  const pointerOffsetRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const pureSection = document.getElementById('pure-section')
    const canvas = canvasRef.current
    if (!pureSection || !canvas) return undefined

    const tierInfo = resolveClientOpticalTier({ includeWebGL: false })

    const onTunnelEvent = (e) => {
      const progress = Math.max(0, Math.min(1, Number(e.detail?.progress ?? 0)))
      targetCameraZRef.current = progress * 5.4
      const stageIdx = Math.min(6, Math.max(0, Math.floor(progress * 6.99)))
      setActiveStage((prev) => (prev === stageIdx ? prev : stageIdx))
    }

    pureSection.addEventListener('kpure:tunnel-progress', onTunnelEvent)

    if (tierInfo.tier === 'lite') {
      return () => {
        pureSection.removeEventListener('kpure:tunnel-progress', onTunnelEvent)
      }
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return () => {
        pureSection.removeEventListener('kpure:tunnel-progress', onTunnelEvent)
      }
    }

    const particleTotal = tierInfo.tier === 'cinematic' ? tierInfo.particleCount : 75
    const particles = createParticleField(particleTotal)

    let isDisposed = false
    let isVisible = false
    let rafId = null
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, tierInfo.maxDpr)
      const w = Math.max(1, Math.round((canvas.clientWidth || 640) * dpr))
      const h = Math.max(1, Math.round((canvas.clientHeight || 520) * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(canvas)
    window.addEventListener('resize', resize)
    resize()

    const onPointerMove = (e) => {
      const r = pureSection.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      pointerOffsetRef.current = { x: nx * 0.08, y: ny * 0.06 }
    }

    const onPointerLeave = () => {
      pointerOffsetRef.current = { x: 0, y: 0 }
    }

    const drawFrame = () => {
      if (isDisposed || !isVisible || document.visibilityState === 'hidden') {
        rafId = null
        return
      }

      cameraZRef.current += (targetCameraZRef.current - cameraZRef.current) * 0.1
      const camZ = cameraZRef.current
      const w = canvas.width
      const h = canvas.height
      const vpX = w * (0.58 + pointerOffsetRef.current.x)
      const vpY = h * (0.5 + pointerOffsetRef.current.y)
      const fovScale = Math.min(w, h) * 0.44

      ctx.clearRect(0, 0, w, h)

      // Atmospheric center mineral-mist glow at tunnel vanishing core
      const coreGlow = ctx.createRadialGradient(vpX, vpY, 4 * dpr, vpX, vpY, fovScale * 1.15)
      coreGlow.addColorStop(0, 'rgba(143, 188, 176, 0.34)')
      coreGlow.addColorStop(0.45, 'rgba(143, 188, 176, 0.10)')
      coreGlow.addColorStop(1, 'rgba(13, 33, 55, 0)')
      ctx.fillStyle = coreGlow
      ctx.fillRect(0, 0, w, h)

      // Draw 7 translucent Z-depth membrane rings receding down the Z-axis
      for (let s = 0; s < 7; s += 1) {
        const ringWorldZ = 1.0 + s * 0.92
        const relZ = ringWorldZ - camZ * 0.72
        if (relZ <= 0.18) continue

        const radius = Math.min(w * 0.85, (1 / relZ) * fovScale * 0.92)
        const alpha = Math.max(0.06, Math.min(0.68, 1.15 - relZ * 0.16))
        const isStageFour = s === 3

        ctx.beginPath()
        ctx.arc(vpX, vpY, radius, 0, Math.PI * 2)
        ctx.lineWidth = (isStageFour ? 2.4 : 1.35) * dpr
        ctx.strokeStyle = isStageFour
          ? `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`
          : `rgba(143, 188, 176, ${(alpha * 0.7).toFixed(3)})`
        ctx.stroke()

        if (isStageFour) {
          ctx.beginPath()
          ctx.arc(vpX, vpY, radius * 0.96, 0, Math.PI * 2)
          ctx.lineWidth = 5 * dpr
          ctx.strokeStyle = `rgba(143, 188, 176, ${(alpha * 0.24).toFixed(3)})`
          ctx.stroke()
        }
      }

      // Update & project 1/(z - cameraZ) particles: 2000 ppm raw specks bounce outward at Stage 4
      const barrierZ = camZ * 0.72 + 3.2
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        p.z -= p.speed
        if (p.z <= 0.35) {
          p.z = 6.9
        }

        const proj = projectTunnelParticle(p, camZ * 0.22, barrierZ)
        const px = vpX + proj.screenX * fovScale
        const py = vpY + proj.screenY * fovScale
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue

        ctx.beginPath()
        ctx.arc(px, py, proj.radius * dpr, 0, Math.PI * 2)
        if (p.isContaminant) {
          const rejectDim = proj.isRejected ? 0.52 : 0.85
          ctx.fillStyle = `rgba(234, 179, 98, ${(proj.alpha * rejectDim).toFixed(3)})`
        } else {
          ctx.fillStyle = `rgba(196, 234, 224, ${(proj.alpha * 0.92).toFixed(3)})`
        }
        ctx.fill()
      }

      rafId = requestAnimationFrame(drawFrame)
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden' && rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      } else if (document.visibilityState === 'visible' && isVisible && !rafId) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisible = Boolean(entry?.isIntersecting)
          if (isVisible && document.visibilityState === 'visible' && !rafId) {
            rafId = requestAnimationFrame(drawFrame)
          } else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId)
            rafId = null
          }
        },
        { rootMargin: '140px 0px' }
      )
      io.observe(pureSection)
    } else {
      isVisible = true
      rafId = requestAnimationFrame(drawFrame)
    }

    pureSection.addEventListener('mousemove', onPointerMove, { passive: true })
    pureSection.addEventListener('mouseleave', onPointerLeave, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      isDisposed = true
      if (rafId) cancelAnimationFrame(rafId)
      ro?.disconnect()
      io?.disconnect()
      window.removeEventListener('resize', resize)
      pureSection.removeEventListener('kpure:tunnel-progress', onTunnelEvent)
      pureSection.removeEventListener('mousemove', onPointerMove)
      pureSection.removeEventListener('mouseleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const currentStage = FILTRATION_STAGES[activeStage] || FILTRATION_STAGES[0]

  const selectStageManually = (idx) => {
    setActiveStage(idx)
    targetCameraZRef.current = (idx / 6) * 5.4
  }

  return (
    <div id="pure-tunnel-stage">
      <canvas ref={canvasRef} id="pure-tunnel-canvas" aria-hidden="true" />

      <div id="pure-telemetry-hud">
        <div className="pure-hud-head">
          <span className="pure-hud-stage-badge">STAGE {currentStage.num} / 07</span>
          <span className="pure-hud-tds">{currentStage.tdsReadout}</span>
        </div>
        <div aria-live="polite">
          <div className="pure-hud-title">{currentStage.name}</div>
          <p className="pure-hud-role">{currentStage.role}</p>
          <div className="pure-hud-interval">{currentStage.interval}</div>
        </div>

        <div className="pure-stage-rail" role="group" aria-label="7 KPure Filtration Stages">
          {FILTRATION_STAGES.map((stage, idx) => (
            <button
              key={stage.num}
              type="button"
              aria-pressed={activeStage === idx}
              aria-label={`Stage ${stage.num}: ${stage.name}`}
              className={`pure-stage-pill ${activeStage === idx ? 'is-active' : ''}`}
              onClick={() => selectStageManually(idx)}
            >
              <span className="pure-stage-num">{stage.num}</span>
              <span className="pure-stage-label">{stage.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

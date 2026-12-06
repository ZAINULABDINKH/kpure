'use client'

import { useEffect, useRef } from 'react'
import { resolveClientOpticalTier } from '@/lib/opticalCapability'
import { mountWaterTableRipples } from '@/lib/webgl2Shaders'

/**
 * Interactive WebGL2 heightfield water-table ripple & mint caustic overlay for EndCTA.
 */
export default function WaterTableCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    const endSection = document.getElementById('end-section')
    if (!canvasEl || !endSection) return undefined

    const tierInfo = resolveClientOpticalTier()
    if (!tierInfo.allowWebGL) return undefined

    let isDisposed = false
    let isIntersecting = false
    let ctrl = null
    let io = null
    let pulseTimer = null
    let pulseIdx = 0
    let hasDroppedIntro = false
    let lastDropTs = 0
    let onPointerMove = null
    let onPointerClick = null
    let onVisibility = null

    const rafInit = requestAnimationFrame(() => {
      if (isDisposed) return
      ctrl = mountWaterTableRipples(canvasEl, { maxDpr: Math.min(tierInfo.maxDpr, 1.5) })
      if (!ctrl) return

      onPointerMove = (e) => {
        const now = performance.now()
        if (now - lastDropTs < 32) return
        lastDropTs = now
        const rect = endSection.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const u = (e.clientX - rect.left) / rect.width
        const v = (e.clientY - rect.top) / rect.height
        ctrl?.drop(u, v, 0.036, 0.032)
      }

      onPointerClick = (e) => {
        lastDropTs = performance.now()
        const rect = endSection.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const u = (e.clientX - rect.left) / rect.width
        const v = (e.clientY - rect.top) / rect.height
        ctrl?.drop(u, v, 0.062, 0.085)
      }

      onVisibility = () => {
        if (document.visibilityState === 'visible' && isIntersecting) {
          ctrl?.resume()
        } else {
          ctrl?.pause()
        }
      }

      endSection.addEventListener('mousemove', onPointerMove, { passive: true })
      endSection.addEventListener('click', onPointerClick, { passive: true })
      document.addEventListener('visibilitychange', onVisibility)

      pulseTimer = setInterval(() => {
        if (!isIntersecting || document.visibilityState !== 'visible') return
        if (performance.now() - lastDropTs <= 1400) return
        pulseIdx += 1
        ctrl?.drop(
          0.22 + ((pulseIdx * 0.29) % 0.56),
          0.3 + ((pulseIdx * 0.19) % 0.4),
          0.048,
          0.068
        )
      }, 2200)

      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(
          ([entry]) => {
            isIntersecting = Boolean(entry?.isIntersecting)
            if (isIntersecting && document.visibilityState === 'visible') {
              ctrl?.resume()
              if (!hasDroppedIntro) {
                hasDroppedIntro = true
                ctrl?.drop(0.42, 0.44, 0.055, 0.065)
              }
            } else {
              ctrl?.pause()
            }
          },
          { rootMargin: '120px 0px' }
        )
        io.observe(endSection)
      } else {
        isIntersecting = true
        ctrl.drop(0.42, 0.44, 0.055, 0.065)
      }
    })

    return () => {
      isDisposed = true
      cancelAnimationFrame(rafInit)
      if (pulseTimer) clearInterval(pulseTimer)
      io?.disconnect()
      if (onPointerMove) endSection.removeEventListener('mousemove', onPointerMove)
      if (onPointerClick) endSection.removeEventListener('click', onPointerClick)
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility)
      ctrl?.destroy()
    }
  }, [])

  return <canvas ref={canvasRef} id="end-water-canvas" aria-hidden="true" />
}

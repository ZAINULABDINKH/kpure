'use client'

import KPureCircularMark from '../common/KPureCircularMark'

function getActivePrimaryHex() {
  if (typeof window === 'undefined') return '#0D2137'
  return getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#0D2137'
}

function revealNavbarInstant(gsap) {
  const headerLogo = document.getElementById('header-logo')
  const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
  const wordmark = headerLogo?.querySelector('.header-logo-wordmark')

  if (headerLogo) headerLogo.classList.remove('header-logo--intro-pending')
  if (gsap) {
    if (dockMark) gsap.set(dockMark, { opacity: 1, scale: 1, clearProps: 'transform' })
    if (wordmark) gsap.set(wordmark, { opacity: 1, x: 0, clearProps: 'transform' })
  } else {
    if (dockMark) dockMark.style.opacity = '1'
    if (wordmark) wordmark.style.opacity = '1'
  }
}

export function playKPureIntro(gsap, refs, { onRevealHero, onComplete } = {}) {
  const {
    overlay,
    backdrop,
    bloom,
    flightStage,
    logoBox,
    inner,
    rim,
    slosh,
    waterLevel,
    counterTilt,
    counterY,
    shimmer,
    waveBack,
    waveFront,
    glow,
  } = refs || {}

  const isMobileViewport =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

  if (isMobileViewport || !overlay || !backdrop || !logoBox) {
    if (overlay) overlay.style.display = 'none'
    revealNavbarInstant(gsap)
    onRevealHero?.()
    onComplete?.()
    return { kill: () => {} }
  }

  let isKilled = false
  let dockTl = null
  const activePrimary = getActivePrimaryHex()

  gsap.set(overlay, { display: 'block', opacity: 1 })
  gsap.set(backdrop, { yPercent: 0, backgroundColor: activePrimary, force3D: true })
  gsap.set(bloom, { opacity: 0, scale: 0.7, force3D: true })
  gsap.set(flightStage, { opacity: 1 })
  gsap.set(logoBox, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, transformOrigin: 'center center', force3D: true })
  gsap.set(inner, { opacity: 0, scale: 0.74, y: 8, transformOrigin: 'center center', force3D: true })
  gsap.set(rim, { opacity: 0 })
  gsap.set(slosh, { rotation: 0, transformOrigin: 'center center', force3D: true })
  gsap.set(waterLevel, { yPercent: 86, force3D: true })
  if (counterTilt) gsap.set(counterTilt, { rotation: 0, transformOrigin: 'center center', force3D: true })
  if (counterY) gsap.set(counterY, { yPercent: -86, force3D: true })
  if (shimmer) gsap.set(shimmer, { opacity: 0.34, x: -4, rotation: -5, transformOrigin: 'center center', force3D: true })
  gsap.set(glow, { opacity: 0 })

  const waveBackLoop = gsap.fromTo(waveBack, { xPercent: -50, force3D: true }, { xPercent: 0, duration: 0.9, ease: 'none', repeat: -1, force3D: true })
  const waveFrontLoop = gsap.fromTo(waveFront, { xPercent: 0, force3D: true }, { xPercent: -50, duration: 0.7, ease: 'none', repeat: -1, force3D: true })

  const pauseWaterLoops = () => {
    waveBackLoop.pause()
    waveFrontLoop.pause()
  }

  const launchDockFlight = () => {
    if (isKilled) return
    const headerLogo = document.getElementById('header-logo')
    const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
    const wordmark = headerLogo?.querySelector('.header-logo-wordmark')
    const ripple = headerLogo?.querySelector('#header-dock-ripple')
    const targetEl = dockMark || headerLogo

    if (!targetEl) {
      dockTl = gsap.to(flightStage, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => {
          overlay.style.display = 'none'
          revealNavbarInstant(gsap)
          if (!isKilled) onComplete?.()
        },
      })
      return
    }

    const startRect = logoBox.getBoundingClientRect()
    const endRect = targetEl.getBoundingClientRect()
    const dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2)
    const dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2)
    const targetScale = startRect.width > 0 ? endRect.width / startRect.width : 0.18

    dockTl = gsap.timeline({
      onComplete: () => {
        overlay.style.display = 'none'
        if (dockMark) gsap.set(dockMark, { clearProps: 'transform,opacity' })
        if (wordmark) gsap.set(wordmark, { clearProps: 'transform,opacity' })
        if (!isKilled) onComplete?.()
      },
    })

    dockTl
      .to(logoBox, { x: dx, y: dy, scale: targetScale, duration: 0.56, ease: 'power3.inOut', force3D: true }, 0)
      .call(
        () => {
          if (isKilled) return
          if (dockMark) gsap.set(dockMark, { opacity: 0, scale: 1, force3D: true })
          if (wordmark) gsap.set(wordmark, { opacity: 0, x: -6, force3D: true })
          if (ripple) gsap.set(ripple, { opacity: 0 })
          if (headerLogo) headerLogo.classList.remove('header-logo--intro-pending')
        },
        null,
        0.42
      )

    if (wordmark) dockTl.to(wordmark, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', force3D: true }, 0.44)
    if (dockMark) dockTl.to(dockMark, { opacity: 1, duration: 0.16, ease: 'sine.out' }, 0.46)
    dockTl.to(logoBox, { opacity: 0, duration: 0.16, ease: 'sine.out' }, 0.48)
  }

  const startTl = gsap.timeline()
  startTl
    .to(inner, { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: 'back.out(1.6)', force3D: true }, 0.02)
    .to(rim, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.08)
    .to(waterLevel, { yPercent: 0, duration: 0.9, ease: 'power2.inOut', force3D: true }, 0.14)

  if (counterY) {
    startTl.to(counterY, { yPercent: 0, duration: 0.9, ease: 'power2.inOut', force3D: true }, 0.14)
  }

  const sloshSteps = [
    { angle: -6, duration: 0.22, ease: 'sine.inOut', at: 0.16 },
    { angle: 5, duration: 0.24, ease: 'sine.inOut', at: 0.38 },
    { angle: -2.5, duration: 0.22, ease: 'sine.inOut', at: 0.62 },
    { angle: 0, duration: 0.16, ease: 'power2.out', at: 0.84 },
  ]

  for (const { angle, duration, ease, at } of sloshSteps) {
    startTl.to(slosh, { rotation: angle, duration, ease, force3D: true }, at)
    if (counterTilt) startTl.to(counterTilt, { rotation: -angle, duration, ease, force3D: true }, at)
  }

  if (shimmer) {
    startTl
      .to(shimmer, { x: 4, rotation: 5, duration: 0.44, ease: 'sine.inOut', force3D: true }, 0.14)
      .to(shimmer, { x: 0, rotation: 0, opacity: 0, duration: 0.22, ease: 'power2.out', force3D: true }, 0.84)
  }

  startTl
    .to(glow, { opacity: 0.75, duration: 0.12, ease: 'power2.out' }, 1.0)
    .to(glow, { opacity: 0, duration: 0.18, ease: 'power2.inOut' }, 1.12)
    .call(pauseWaterLoops, null, 1.08)
    .to(bloom, { opacity: 0.22, scale: 1.12, duration: 0.16, ease: 'power2.out', force3D: true }, 1.08)
    .to(bloom, { opacity: 0, duration: 0.22, ease: 'power2.inOut' }, 1.24)
    .to(backdrop, { yPercent: -100, duration: 0.5, ease: 'power4.inOut', force3D: true }, 1.12)
    .call(() => { if (!isKilled) onRevealHero?.() }, null, 1.24)
    .call(launchDockFlight, null, 1.28)

  return {
    kill: () => {
      isKilled = true
      waveBackLoop.kill()
      waveFrontLoop.kill()
      startTl.kill()
      dockTl?.kill()
    },
  }
}

export default function IntroOverlay({ overlayRefs }) {
  const assign = (key) => (el) => {
    if (overlayRefs?.current) overlayRefs.current[key] = el
  }

  return (
    <div id="start-overlay" ref={assign('overlay')} aria-hidden="true">
      <div id="start-backdrop" ref={assign('backdrop')} />
      <div id="start-reveal-bloom" ref={assign('bloom')} />

      <div id="start-logo-flight" ref={assign('flightStage')}>
        <div id="start-logo-box" ref={assign('logoBox')}>
          <KPureCircularMark
            mode="intro"
            innerRef={assign('inner')}
            rimRef={assign('rim')}
            sloshRef={assign('slosh')}
            waterLevelRef={assign('waterLevel')}
            counterTiltRef={assign('counterTilt')}
            counterYRef={assign('counterY')}
            shimmerRef={assign('shimmer')}
            waveBackRef={assign('waveBack')}
            waveFrontRef={assign('waveFront')}
            glowRef={assign('glow')}
          />
        </div>
      </div>
    </div>
  )
}

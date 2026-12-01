'use client'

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

function revealNavbarGradual(gsap, timeline, at, isKilledRef) {
  const headerLogo = document.getElementById('header-logo')
  const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
  const wordmark = headerLogo?.querySelector('.header-logo-wordmark')

  timeline.call(
    () => {
      if (isKilledRef()) return
      if (dockMark) gsap.set(dockMark, { opacity: 0, scale: 0.9, force3D: true })
      if (wordmark) gsap.set(wordmark, { opacity: 0, y: 6, force3D: true })
      if (headerLogo) headerLogo.classList.remove('header-logo--intro-pending')
    },
    null,
    at
  )

  if (dockMark) {
    timeline.to(
      dockMark,
      { opacity: 1, scale: 1, duration: 0.28, ease: 'power3.out', force3D: true },
      at + 0.02
    )
  }
  if (wordmark) {
    timeline.to(
      wordmark,
      { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out', force3D: true },
      at + 0.04
    )
  }
}

export function playKPureIntro(gsap, refs, { onRevealHero, onComplete } = {}) {
  const {
    overlay,
    backdrop,
    bloom,
    flightStage,
    burst,
    wordGroup,
    letterK,
    wordPure,
  } = refs || {}

  const isMobileViewport =
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (
    isMobileViewport ||
    prefersReducedMotion ||
    !overlay ||
    !backdrop ||
    !wordGroup ||
    !letterK ||
    !wordPure
  ) {
    if (overlay) overlay.style.display = 'none'
    revealNavbarInstant(gsap)
    onRevealHero?.()
    onComplete?.()
    return { kill: () => {} }
  }

  let isKilled = false
  const activePrimary = getActivePrimaryHex()
  const vw = window.innerWidth || 1280
  const vh = window.innerHeight || 800

  // Forcefully launch K from off-screen left and PURE from off-screen right.
  const leftStartX = -Math.round(vw * 0.72)
  const rightStartX = Math.round(vw * 0.75)
  const exitUpY = -Math.round(vh * 0.78)
  const seamOffsetX = Math.round(letterK.offsetWidth - wordGroup.offsetWidth / 2)

  gsap.set(overlay, { display: 'block', opacity: 1 })
  gsap.set(backdrop, { yPercent: 0, backgroundColor: activePrimary, force3D: true })
  if (bloom) gsap.set(bloom, { opacity: 0, scale: 0.65, force3D: true })
  if (burst) gsap.set(burst, { x: seamOffsetX, y: 0, opacity: 0, scale: 0.22, force3D: true })
  if (flightStage) gsap.set(flightStage, { opacity: 1 })

  gsap.set(wordGroup, {
    x: 0,
    y: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    transformOrigin: 'center center',
    force3D: true,
  })
  gsap.set(letterK, {
    x: leftStartX,
    y: 0,
    skewX: -14,
    scaleX: 1.16,
    opacity: 1,
    transformOrigin: 'right center',
    force3D: true,
  })
  gsap.set(wordPure, {
    x: rightStartX,
    y: 0,
    skewX: 14,
    scaleX: 1.14,
    opacity: 1,
    transformOrigin: 'left center',
    force3D: true,
  })

  const tl = gsap.timeline({
    onComplete: () => {
      overlay.style.display = 'none'
      const headerLogo = document.getElementById('header-logo')
      const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
      const wordmark = headerLogo?.querySelector('.header-logo-wordmark')
      if (dockMark) gsap.set(dockMark, { clearProps: 'transform,opacity' })
      if (wordmark) gsap.set(wordmark, { clearProps: 'transform,opacity' })
      if (!isKilled) onComplete?.()
    },
  })

  // Phase 1 (0.02s -> 0.44s): Forceful inward acceleration from left and right edges.
  tl.to(letterK, { x: 0, duration: 0.42, ease: 'power3.in', force3D: true }, 0.02)
    .to(wordPure, { x: 0, duration: 0.42, ease: 'power3.in', force3D: true }, 0.02)

    // Phase 2 (0.44s): Center collision physics (upright snap, compression & spring rebound).
    .to(letterK, { skewX: 0, scaleX: 1, duration: 0.14, ease: 'power4.out', force3D: true }, 0.44)
    .to(wordPure, { skewX: 0, scaleX: 1, duration: 0.14, ease: 'power4.out', force3D: true }, 0.44)
    .to(
      wordGroup,
      { scaleX: 0.9, scaleY: 1.08, duration: 0.06, ease: 'power2.out', force3D: true },
      0.44
    )
    .to(
      wordGroup,
      { scaleX: 1, scaleY: 1, duration: 0.28, ease: 'back.out(2.6)', force3D: true },
      0.5
    )

  if (burst) {
    tl.to(burst, { opacity: 0.95, duration: 0.04 }, 0.44).to(
      burst,
      { scale: 2.2, opacity: 0, duration: 0.44, ease: 'power3.out', force3D: true },
      0.45
    )
  }

  if (bloom) {
    tl.to(
      bloom,
      { opacity: 0.34, scale: 1.05, duration: 0.16, ease: 'power2.out', force3D: true },
      0.44
    ).to(
      bloom,
      { opacity: 0, scale: 1.25, duration: 0.28, ease: 'power2.inOut', force3D: true },
      0.6
    )
  }

  // Phase 3 (0.82s -> 1.44s): Unified KPURE lifts upward and exits the screen, followed by backdrop curtain.
  tl.to(wordGroup, { y: exitUpY, duration: 0.54, ease: 'power4.inOut', force3D: true }, 0.82)
    .to(backdrop, { yPercent: -100, duration: 0.54, ease: 'power4.inOut', force3D: true }, 0.88)
    .call(() => {
      if (!isKilled) onRevealHero?.()
    }, null, 1.02)

  revealNavbarGradual(gsap, tl, 1.18, () => isKilled)

  return {
    kill: () => {
      isKilled = true
      tl.kill()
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

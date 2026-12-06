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
    if (wordmark) gsap.set(wordmark, { opacity: 1, y: 0, x: 0, clearProps: 'transform' })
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
  const overlay = refs?.overlay || document.getElementById('start-overlay')
  const backdrop = refs?.backdrop || document.getElementById('start-backdrop')
  const bloom = refs?.bloom || document.getElementById('start-reveal-bloom')
  const meniscus = refs?.meniscus || document.getElementById('start-meniscus-seam')
  const flightStage = refs?.flightStage || document.getElementById('start-logo-flight')
  const burst = refs?.burst || document.getElementById('start-collision-burst')
  const wordGroup = refs?.wordGroup || document.getElementById('start-wordmark-group')
  const letterK = refs?.letterK || document.getElementById('start-letter-k')
  const wordPure = refs?.wordPure || document.getElementById('start-word-pure')
  const meniscusDisp = document.getElementById('kpure-intro-disp')

  if (!overlay || !backdrop || !wordGroup || !letterK || !wordPure) {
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

  gsap.set(overlay, { display: 'block', opacity: 1 })
  document.getElementById('header-logo')?.classList?.add('header-logo--intro-pending')
  gsap.set(backdrop, { yPercent: 0, backgroundColor: activePrimary, force3D: true })
  if (flightStage) gsap.set(flightStage, { opacity: 1 })
  if (bloom) gsap.set(bloom, { opacity: 0, scale: 0.65, force3D: true })
  if (meniscus) gsap.set(meniscus, { opacity: 0, scaleY: 0.5, force3D: true })

  gsap.set(wordGroup, {
    x: 0,
    y: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    transformOrigin: 'center center',
    force3D: true,
  })
  gsap.set([letterK, wordPure], { x: 0, y: 0, skewX: 0, scaleX: 1, opacity: 1, force3D: true })

  const groupRect = wordGroup.getBoundingClientRect()
  const kRect = letterK.getBoundingClientRect()
  const pureRect = wordPure.getBoundingClientRect()

  const hasLayoutRect = groupRect.width > 0 && kRect.width > 0 && pureRect.width > 0
  const leftStartX = hasLayoutRect ? -Math.ceil(kRect.right + 48) : -Math.round(vw * 0.56)
  const rightStartX = hasLayoutRect ? Math.ceil(vw - pureRect.left + 48) : Math.round(vw * 0.58)
  const exitUpY = hasLayoutRect ? -Math.ceil(groupRect.bottom + 90) : -Math.round(vh * 0.8)
  const seamOffsetX = hasLayoutRect
    ? Math.round(kRect.right - (groupRect.left + groupRect.width / 2))
    : 0

  if (burst) gsap.set(burst, { x: seamOffsetX, y: 0, opacity: 0, scale: 0.22, force3D: true })

  gsap.set(letterK, {
    x: leftStartX,
    y: 0,
    skewX: -14,
    scaleX: 1.14,
    visibility: 'visible',
    opacity: 1,
    transformOrigin: 'right center',
    force3D: true,
  })
  gsap.set(wordPure, {
    x: rightStartX,
    y: 0,
    skewX: 14,
    scaleX: 1.12,
    visibility: 'visible',
    opacity: 1,
    transformOrigin: 'left center',
    force3D: true,
  })

  const tl = gsap.timeline({
    onComplete: () => {
      if (isKilled) return
      overlay.style.display = 'none'
      const headerLogo = document.getElementById('header-logo')
      const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
      const wordmark = headerLogo?.querySelector('.header-logo-wordmark')
      if (dockMark) gsap.set(dockMark, { clearProps: 'transform,opacity' })
      if (wordmark) gsap.set(wordmark, { clearProps: 'transform,opacity' })
      onComplete?.()
    },
  })

  tl.to(letterK, { x: 0, duration: 0.48, ease: 'power2.in', force3D: true }, 0.1)
    .to(wordPure, { x: 0, duration: 0.48, ease: 'power2.in', force3D: true }, 0.1)
    .to(letterK, { skewX: 0, scaleX: 1, duration: 0.14, ease: 'power4.out', force3D: true }, 0.58)
    .to(wordPure, { skewX: 0, scaleX: 1, duration: 0.14, ease: 'power4.out', force3D: true }, 0.58)
    .to(
      wordGroup,
      { scaleX: 0.86, scaleY: 1.12, duration: 0.06, ease: 'power2.out', force3D: true },
      0.58
    )
    .to(
      wordGroup,
      { scaleX: 1, scaleY: 1, duration: 0.34, ease: 'back.out(3.0)', force3D: true },
      0.64
    )

  if (burst) {
    tl.to(burst, { opacity: 0.95, duration: 0.04 }, 0.58).to(
      burst,
      { scale: 2.35, opacity: 0, duration: 0.5, ease: 'power3.out', force3D: true },
      0.59
    )
  }

  if (bloom) {
    tl.to(
      bloom,
      { opacity: 0.38, scale: 1.05, duration: 0.16, ease: 'power2.out', force3D: true },
      0.58
    ).to(
      bloom,
      { opacity: 0, scale: 1.28, duration: 0.32, ease: 'power2.inOut', force3D: true },
      0.74
    )
  }

  if (meniscus) {
    tl.to(
      meniscus,
      { opacity: 0.95, scaleY: 1.25, duration: 0.24, ease: 'power2.out', force3D: true },
      1.06
    ).to(
      meniscus,
      { opacity: 0, scaleY: 0.7, duration: 0.32, ease: 'power2.in', force3D: true },
      1.36
    )
  }

  if (meniscusDisp) {
    tl.to(
      meniscusDisp,
      { attr: { scale: 26 }, duration: 0.24, ease: 'power2.out' },
      1.08
    ).to(
      meniscusDisp,
      { attr: { scale: 0 }, duration: 0.32, ease: 'power2.inOut' },
      1.34
    )
  }

  tl.to(wordGroup, { y: exitUpY, duration: 0.56, ease: 'power4.inOut', force3D: true }, 1.06)
    .to(backdrop, { yPercent: -100, duration: 0.56, ease: 'power4.inOut', force3D: true }, 1.12)
    .call(() => {
      if (!isKilled) onRevealHero?.()
    }, null, 1.26)

  revealNavbarGradual(gsap, tl, 1.34, () => isKilled)

  return {
    kill: () => {
      isKilled = true
      tl.kill()
      if (meniscusDisp?.setAttribute) meniscusDisp.setAttribute('scale', '0')
      if (overlay?.style) overlay.style.display = 'none'
      const headerLogo = document.getElementById('header-logo')
      headerLogo?.classList?.remove('header-logo--intro-pending')
    },
  }
}

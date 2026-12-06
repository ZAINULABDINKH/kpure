'use client'

import { useEffect, useRef } from 'react'
import IntroOverlay from './IntroOverlay'
import { playKPureIntro } from './kpureIntroAnimation'
import {
  resolveClientOpticalTier,
  computeCylinderCardTransform,
  computeRackFocusPortal,
} from '@/lib/opticalCapability'

const loadGsap = () => import('gsap')
const loadSplitType = () => import('split-type')
const loadScrollTrigger = () => import('gsap/ScrollTrigger')
const loadLenis = () => import('lenis')

function revealHeaderAndHeroInstant() {
  const overlay = document.getElementById('start-overlay')
  if (overlay) overlay.style.display = 'none'

  const headerLogo = document.getElementById('header-logo')
  if (headerLogo) headerLogo.classList.remove('header-logo--intro-pending')

  const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
  const wordmark = headerLogo?.querySelector('.header-logo-wordmark')
  if (dockMark) dockMark.style.opacity = '1'
  if (wordmark) wordmark.style.opacity = '1'

  ;['#hero-tag', '#hero-sub', '#hero-actions', '#hero-scroll-hint', '#hero-stage-col'].forEach((sel) => {
    const el = document.querySelector(sel)
    if (el) {
      el.style.opacity = '1'
      el.style.transform = 'none'
    }
  })
}

function setStatText(el, val) {
  const suffix = el.dataset.suffix || ''
  const suffix2 = el.dataset.suffix2 || ''
  const span = document.createElement('span')
  span.className = 'stat-suffix'
  span.textContent = suffix2
  el.replaceChildren(document.createTextNode(`${Math.round(val)}${suffix}`), span)
}

function splitTitleWords(SplitType, el, extraCleanups) {
  if (!el) return null
  const split = new SplitType(el, { types: 'words', wordClass: 'word' })
  const wraps = []
  split.words.forEach((w) => {
    const wrap = document.createElement('span')
    wrap.className = 'word-wrap'
    w.parentNode.insertBefore(wrap, w)
    wrap.appendChild(w)
    wraps.push({ wrap, word: w })
  })
  extraCleanups.push(() => {
    wraps.forEach(({ wrap, word }) => {
      if (wrap.parentNode) wrap.parentNode.insertBefore(word, wrap)
      wrap.remove()
    })
    split.revert()
  })
  return split.words
}

function animateHero(gsap, splitWords) {
  if (splitWords && splitWords.length > 0) {
    gsap.to(splitWords, { y: '0%', duration: 0.9, ease: 'power4.out', stagger: 0.06, force3D: true })
  }
  gsap.to('#hero-tag', { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', force3D: true })
  gsap.to('#hero-sub', { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', delay: 0.2, force3D: true })
  gsap.to('#hero-actions', { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', delay: 0.34, force3D: true })
  gsap.to('#hero-stage-col', { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: 0.15, force3D: true })
  gsap.to('#hero-scroll-hint', { opacity: 1, duration: 0.6, ease: 'power2.out', delay: 0.65 })
  gsap.to('#hero-scroll-line', { scaleX: 1, duration: 0.9, ease: 'power3.inOut', delay: 0.75, force3D: true })
}

function applyPortalCardLayout(portalCards, portalTabs, floatIdx) {
  const maxIdx = Math.max(0, portalCards.length - 1)
  const nearest = Math.round(Math.max(0, Math.min(maxIdx, floatIdx)))
  portalCards.forEach((card, idx) => {
    const st = computeRackFocusPortal({
      index: idx,
      activeFloatIndex: floatIdx,
      total: portalCards.length,
    })
    card.style.zIndex = String(st.zIndex)
    card.style.opacity = String(st.opacity)
    card.style.filter = st.blurPx > 0 ? `blur(${st.blurPx}px)` : 'none'
    card.style.transform = `translate(-50%, -50%) translate3d(${st.translateXPercent}%, 0px, ${st.translateZ}px) rotateY(${st.rotateYDeg}deg)`
    card.classList.toggle('is-focused', idx === nearest)
  })
  portalTabs.forEach((tab, idx) => {
    const isActive = idx === nearest
    tab.classList.toggle('is-active', isActive)
    tab.setAttribute('aria-pressed', isActive ? 'true' : 'false')
  })
}

function initLiteOrBalanced(state, { markHomeLite = false } = {}) {
  if (markHomeLite) {
    document.documentElement.dataset.intro = 'skip'
    document.documentElement.dataset.homeLite = '1'
  }
  revealHeaderAndHeroInstant()

  document.querySelectorAll('.stat-number').forEach((el) => {
    const target = parseInt(el.dataset.target, 10) || 0
    setStatText(el, target)
  })

  const header = document.getElementById('header')
  const syncHeaderScroll = () => {
    header?.classList.toggle('--scrolled', (window.scrollY || 0) > 60)
  }
  syncHeaderScroll()
  window.addEventListener('scroll', syncHeaderScroll, { passive: true })
  state.extraCleanups.push(() => window.removeEventListener('scroll', syncHeaderScroll))

  const portalCards = Array.from(document.querySelectorAll('.expertise-portal'))
  const portalTabs = Array.from(document.querySelectorAll('.expertise-portal-tab'))
  if (portalCards.length === 0) return

  const focusPortal = (idx) => applyPortalCardLayout(portalCards, portalTabs, idx)
  portalTabs.forEach((tab, idx) => {
    const onTabClick = () => focusPortal(idx)
    tab.addEventListener('click', onTabClick)
    state.extraCleanups.push(() => tab.removeEventListener('click', onTabClick))
  })
  portalCards.forEach((card, idx) => {
    const onCardFocus = () => focusPortal(idx)
    card.addEventListener('focusin', onCardFocus)
    state.extraCleanups.push(() => card.removeEventListener('focusin', onCardFocus))
  })
}

function setupBrandsCylinder(state, { lenisInstance = null, gsapObj }) {
  const stage = document.getElementById('brands-cylinder-stage')
  const cards = Array.from(document.querySelectorAll('.brand-cyl-card'))
  if (!stage || cards.length === 0) return

  let angleDeg = 0
  let dir = -1
  let scrollBoost = 0
  let isPaused = false
  let isVisible = false
  const stepDeg = 360 / cards.length

  const renderCylinder = () => {
    const compactRadius = window.innerWidth <= 1120 ? 340 : 460
    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i]
      const tx = computeCylinderCardTransform({
        index: i,
        total: cards.length,
        angleOffsetDeg: angleDeg,
        radius: compactRadius,
      })
      card.style.transform = `translate(-50%, -50%) rotateY(${tx.rotateYDeg}deg) translateZ(${tx.translateZ}px) scale(${tx.scale})`
      card.style.opacity = String(tx.opacity)
      card.style.filter = tx.blurPx > 0 ? `blur(${tx.blurPx}px)` : 'none'
      card.classList.toggle('is-focal', tx.isFocal)
    }
  }

  if (lenisInstance) {
    lenisInstance.on('scroll', ({ velocity }) => {
      if (velocity > 0.08) dir = -1
      else if (velocity < -0.08) dir = 1
      scrollBoost = Math.min(Math.abs(velocity) * 0.28, 1.4)
    })
  }

  const onEnter = () => {
    isPaused = true
    angleDeg = Math.round(angleDeg / stepDeg) * stepDeg
    renderCylinder()
  }
  const onLeave = () => { isPaused = false }
  stage.addEventListener('mouseenter', onEnter)
  stage.addEventListener('mouseleave', onLeave)
  state.extraCleanups.push(() => {
    stage.removeEventListener('mouseenter', onEnter)
    stage.removeEventListener('mouseleave', onLeave)
  })

  state.cylTicker = () => {
    if (!isVisible || isPaused || document.visibilityState === 'hidden') return
    const dt = Math.min(2.5, gsapObj.ticker.deltaRatio?.(60) || 1)
    scrollBoost *= Math.pow(0.92, dt)
    angleDeg = (angleDeg + (0.095 + scrollBoost) * dir * dt) % 360
    renderCylinder()
  }
  gsapObj.ticker.add(state.cylTicker)

  if (typeof IntersectionObserver !== 'undefined') {
    state.cylObserver = new IntersectionObserver(
      ([entry]) => { isVisible = Boolean(entry?.isIntersecting) },
      { rootMargin: '140px 0px' }
    )
    state.cylObserver.observe(stage)
  } else {
    isVisible = true
  }

  renderCylinder()
}

function setupServicesDepth(state, gsap, tierInfo) {
  const stackList = document.querySelector('.services-stack-list')
  const stackCards = Array.from(document.querySelectorAll('.services-stack-card'))
  if (!stackList || stackCards.length === 0) return

  const staticLayout = (window.innerHeight || 800) <= 640 || (window.innerWidth || 1280) <= 360
  if (stackCards.length > 1 && !staticLayout) {
    const getMetrics = () => {
      const compact = window.innerWidth <= 900
      return { baseTop: compact ? 78 : 96, stepOffset: compact ? 14 : 20 }
    }

    const stackTl = gsap.timeline({
      scrollTrigger: {
        trigger: stackList,
        start: () => `top ${getMetrics().baseTop}px`,
        end: () => {
          const { baseTop, stepOffset } = getMetrics()
          const lastHeight = stackCards[stackCards.length - 1]?.offsetHeight || 420
          return `bottom ${baseTop + (stackCards.length - 1) * stepOffset + lastHeight}px`
        },
        scrub: true,
        invalidateOnRefresh: true,
      },
    })

    for (let step = 0; step < stackCards.length - 1; step += 1) {
      for (let i = 0; i <= step; i += 1) {
        const depth = step - i + 1
        stackTl.to(
          stackCards[i],
          {
            scale: 1 - depth * 0.042,
            y: -depth * 10,
            filter: `blur(${depth * 1.1}px) brightness(${1 - depth * 0.05})`,
            ease: 'none',
            duration: 1,
            force3D: true,
          },
          step
        )
      }
    }
  }

  if (!tierInfo.allowCss3D) return

  stackCards.forEach((card) => {
    const chipLayer = card.querySelector('.services-shadowbox-chip')
    const glowEl = card.querySelector('.services-fresnel-glow')
    const qRotX = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' })
    const qRotY = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e) => {
      const rect = card.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      qRotY(nx * 4.2)
      qRotX(-ny * 3.4)
      if (chipLayer) gsap.to(chipLayer, { x: nx * 12, y: ny * 9, duration: 0.45, ease: 'power3.out' })
      if (glowEl) {
        glowEl.style.setProperty('--spot-x', `${((e.clientX - rect.left) / rect.width) * 100}%`)
        glowEl.style.setProperty('--spot-y', `${((e.clientY - rect.top) / rect.height) * 100}%`)
      }
    }

    const onLeave = () => {
      qRotX(0)
      qRotY(0)
      if (chipLayer) gsap.to(chipLayer, { x: 0, y: 0, duration: 0.5, ease: 'power3.out' })
    }

    card.addEventListener('mousemove', onMove, { passive: true })
    card.addEventListener('mouseleave', onLeave, { passive: true })
    state.extraCleanups.push(() => {
      card.removeEventListener('mousemove', onMove)
      card.removeEventListener('mouseleave', onLeave)
    })
  })
}

function setupStatsReveal(state, gsap, ScrollTrigger) {
  let statsPlayed = false
  ScrollTrigger.create({
    trigger: '#home-stats',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      if (statsPlayed) return
      statsPlayed = true

      document.querySelectorAll('.stat-item').forEach((item, i) => {
        gsap.to(item, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: i * 0.09 })
      })

      gsap.to('.stat-meniscus-fill', { scaleY: 0.78, duration: 1.35, ease: 'power3.out', delay: 0.15 })
      gsap.to('.stat-stage-slat', {
        opacity: 1,
        scaleX: 1,
        stagger: 0.06,
        duration: 0.65,
        ease: 'power2.out',
        delay: 0.2,
      })

      const statsDisp = document.getElementById('kpure-stats-disp')
      if (statsDisp) {
        gsap.to(statsDisp, { attr: { scale: 0 }, duration: 1.5, ease: 'power2.out', delay: 0.18 })
      }
      gsap.to('.stat-turbidity-veil', { opacity: 0, duration: 1.4, ease: 'power2.out', delay: 0.22 })
      gsap.to('.stat-gauge-arc', { strokeDashoffset: 0, duration: 1.3, ease: 'power3.out', delay: 0.25 })
      gsap.to('.stat-gauge-needle', {
        rotation: 124,
        transformOrigin: '60px 60px',
        duration: 1.35,
        ease: 'back.out(1.4)',
        delay: 0.25,
      })

      document.querySelectorAll('.stat-number').forEach((el) => {
        const target = parseInt(el.dataset.target, 10) || 0
        const counter = { val: 0 }
        setStatText(el, 0)
        gsap.to(counter, {
          val: target,
          duration: 1.5,
          ease: 'power2.out',
          onUpdate() { setStatText(el, counter.val) },
          onComplete() { setStatText(el, target) },
        })
      })
    },
  })

  document.querySelectorAll('.stat-sight-glass').forEach((col) => {
    const onStatMove = (e) => {
      const r = col.getBoundingClientRect()
      if (!r.width) return
      col.style.setProperty('--hx', `${((e.clientX - r.left) / r.width) * 100}%`)
    }
    col.addEventListener('mousemove', onStatMove, { passive: true })
    state.extraCleanups.push(() => col.removeEventListener('mousemove', onStatMove))
  })
}

function setupExpertiseRack(state, gsap, SplitType, ScrollTrigger, tierInfo) {
  const expertWords = splitTitleWords(SplitType, document.getElementById('expertise-title'), state.extraCleanups)
  ScrollTrigger.create({
    trigger: '#expertise-section',
    start: 'top 74%',
    once: true,
    onEnter() {
      gsap.to('#expertise-tag', { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' })
      if (expertWords?.length) {
        gsap.to(expertWords, { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.07 })
      }
      gsap.to('#expertise-sub', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.22 })
    },
  })

  const portalCards = Array.from(document.querySelectorAll('.expertise-portal'))
  const portalTabs = Array.from(document.querySelectorAll('.expertise-portal-tab'))
  if (portalCards.length === 0 || !tierInfo.allowCss3D) return

  let lockedPortalIdx = null
  const rackState = { index: 0 }
  const focusPortal = (idx) => {
    lockedPortalIdx = idx
    gsap.to(rackState, {
      index: idx,
      duration: 0.45,
      ease: 'power3.out',
      onUpdate: () => applyPortalCardLayout(portalCards, portalTabs, rackState.index),
    })
  }

  portalTabs.forEach((tab, idx) => {
    const onTabInteract = () => focusPortal(idx)
    tab.addEventListener('click', onTabInteract)
    tab.addEventListener('mouseenter', onTabInteract)
    state.extraCleanups.push(() => {
      tab.removeEventListener('click', onTabInteract)
      tab.removeEventListener('mouseenter', onTabInteract)
    })
  })

  portalCards.forEach((card, idx) => {
    const onCardFocusIn = () => focusPortal(idx)
    card.addEventListener('focusin', onCardFocusIn)
    state.extraCleanups.push(() => card.removeEventListener('focusin', onCardFocusIn))
  })

  const stageEl = document.getElementById('expertise-portals-stage')
  if (stageEl) {
    const onStageMouseLeave = () => { lockedPortalIdx = null }
    const onStageFocusOut = (e) => {
      if (!stageEl.contains(e.relatedTarget)) lockedPortalIdx = null
    }
    stageEl.addEventListener('mouseleave', onStageMouseLeave)
    stageEl.addEventListener('focusout', onStageFocusOut)
    state.extraCleanups.push(() => {
      stageEl.removeEventListener('mouseleave', onStageMouseLeave)
      stageEl.removeEventListener('focusout', onStageFocusOut)
    })
  }

  ScrollTrigger.create({
    trigger: '#expertise-section',
    start: 'top 65%',
    end: 'bottom 35%',
    scrub: 1.1,
    onUpdate(self) {
      if (lockedPortalIdx !== null) return
      const targetIdx = self.progress * (portalCards.length - 1)
      rackState.index = targetIdx
      applyPortalCardLayout(portalCards, portalTabs, targetIdx)
    },
  })
}

function setupScrollChrome(state, gsap, ScrollTrigger, lenis) {
  const indicator = document.getElementById('scroll-indicator')
  const indicatorBar = document.getElementById('scroll-indicator-bar')
  let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const refreshMaxScroll = () => {
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  }
  window.addEventListener('resize', refreshMaxScroll, { passive: true })
  state.extraCleanups.push(() => window.removeEventListener('resize', refreshMaxScroll))

  const updateIndicator = (scrollY) => {
    if (indicatorBar) gsap.set(indicatorBar, { y: (scrollY / cachedMaxScroll) * 56 })
    if (indicator) gsap.to(indicator, { opacity: scrollY > 40 ? 1 : 0, duration: 0.35, ease: 'power2.out' })
  }

  if (lenis) {
    lenis.on('scroll', ({ scroll }) => updateIndicator(scroll))
  } else {
    const onNativeScroll = () => updateIndicator(window.scrollY || 0)
    window.addEventListener('scroll', onNativeScroll, { passive: true })
    state.extraCleanups.push(() => window.removeEventListener('scroll', onNativeScroll))
  }

  const header = document.getElementById('header')
  ScrollTrigger.create({
    start: 60,
    onEnter: () => header?.classList.add('--scrolled'),
    onLeaveBack: () => header?.classList.remove('--scrolled'),
  })
}

function setupReelAndTunnel(state, gsap, SplitType, ScrollTrigger, tierInfo) {
  const reelWords = splitTitleWords(SplitType, document.getElementById('reel-title'), state.extraCleanups)
  ScrollTrigger.create({
    trigger: '#home-reel',
    start: 'top 74%',
    once: true,
    onEnter() {
      gsap.to('#reel-tag', { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' })
      if (reelWords?.length) gsap.to(reelWords, { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.06 })
      gsap.to('#home-reel-desc', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.25 })
      gsap.to('#home-reel-cta', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.4 })
    },
  })

  const dioramaRoom = document.getElementById('reel-diorama-room')
  if (dioramaRoom && tierInfo.allowCss3D) {
    ScrollTrigger.create({
      trigger: '#home-reel',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.4,
      onUpdate(self) {
        const p = self.progress
        gsap.set(dioramaRoom, { rotationY: -9 + p * 16, rotationX: 3.5 - p * 3.0, force3D: true })
      },
    })
  }

  const pureSectionEl = document.getElementById('pure-section')
  ScrollTrigger.create({
    trigger: '#pure-section',
    start: 'top 68%',
    once: true,
    onEnter() {
      gsap.to('#pure-heading', { opacity: 1, y: 0, duration: 1.0, ease: 'power4.out' })
      gsap.to('#pure-sub', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.22 })
      gsap.to('.pure-badge', { opacity: 1, y: 0, duration: 0.75, stagger: 0.1, ease: 'power3.out', delay: 0.35 })
    },
  })

  if (pureSectionEl) {
    ScrollTrigger.create({
      trigger: pureSectionEl,
      start: tierInfo.allowPinning ? 'top top' : 'top 80%',
      end: tierInfo.allowPinning ? '+=185%' : 'bottom 20%',
      pin: tierInfo.allowPinning,
      anticipatePin: tierInfo.allowPinning ? 1 : 0,
      scrub: 0.85,
      onUpdate(self) {
        pureSectionEl.dispatchEvent(new CustomEvent('kpure:tunnel-progress', { detail: { progress: self.progress } }))
      },
    })
  }
}

function setupEndAndBrandsCopy(state, gsap, SplitType, ScrollTrigger, tierInfo, lenis) {
  const brandWords = splitTitleWords(SplitType, document.getElementById('brand-title'), state.extraCleanups)
  ScrollTrigger.create({
    trigger: '#brands-section',
    start: 'top 74%',
    once: true,
    onEnter() {
      if (brandWords?.length) gsap.to(brandWords, { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.06 })
      gsap.to('#brands-tag', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
      gsap.to('#brands-sub', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.2 })
      gsap.to('#brands-cta', { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', delay: 0.32 })
    },
  })
  if (tierInfo.allowCss3D) {
    setupBrandsCylinder(state, { lenisInstance: lenis, gsapObj: gsap })
  }

  const endWords = splitTitleWords(SplitType, document.getElementById('end-section-title'), state.extraCleanups)
  ScrollTrigger.create({
    trigger: '#end-section',
    start: 'top 74%',
    once: true,
    onEnter() {
      if (endWords?.length) gsap.to(endWords, { y: '0%', duration: 1.0, ease: 'power4.out', stagger: 0.06 })
      gsap.to('#end-tag', { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', delay: 0.08 })
      gsap.to('#end-actions', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.35 })
    },
  })

  ScrollTrigger.create({
    trigger: '#end-section',
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1,
    onUpdate(self) {
      const p = self.progress
      gsap.set('#end-cross-tl', { x: -16 + p * 16, y: -16 + p * 16, opacity: p * 0.16 })
      gsap.set('#end-cross-tr', { x: 16 - p * 16, y: -16 + p * 16, opacity: p * 0.16 })
      gsap.set('#end-cross-br', { x: 16 - p * 16, y: 16 - p * 16, opacity: p * 0.16 })
      gsap.set('#end-cross-bl', { x: -16 + p * 16, y: 16 - p * 16, opacity: p * 0.16 })
    },
  })
}

function initBelowFold(state, tierInfo, gsap, SplitType, ScrollTriggerModule, LenisModule) {
  const ScrollTrigger = ScrollTriggerModule.ScrollTrigger
  state.ScrollTrigger = ScrollTrigger
  gsap.registerPlugin(ScrollTrigger)

  const Lenis = LenisModule?.default || null
  if (Lenis && tierInfo.tier === 'cinematic') {
    state.lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
    })
    state.lenis.on('scroll', ScrollTrigger.update)
    state.lenisTicker = (time) => { state.lenis?.raf(time * 1000) }
    gsap.ticker.add(state.lenisTicker)
  }
  gsap.ticker.lagSmoothing(0)

  state.ctx = gsap.context(() => {
    setupScrollChrome(state, gsap, ScrollTrigger, state.lenis)
    setupReelAndTunnel(state, gsap, SplitType, ScrollTrigger, tierInfo)
    setupStatsReveal(state, gsap, ScrollTrigger)

    const servicesWords = splitTitleWords(SplitType, document.getElementById('services-title'), state.extraCleanups)
    ScrollTrigger.create({
      trigger: '#services-section',
      start: 'top 76%',
      once: true,
      onEnter() {
        gsap.to('#services-tag', { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', force3D: true })
        if (servicesWords?.length) gsap.to(servicesWords, { y: '0%', duration: 0.9, ease: 'power4.out', stagger: 0.06, force3D: true })
        gsap.to('#services-head-right', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.18, force3D: true })
      },
    })
    setupServicesDepth(state, gsap, tierInfo)
    setupEndAndBrandsCopy(state, gsap, SplitType, ScrollTrigger, tierInfo, state.lenis)
    setupExpertiseRack(state, gsap, SplitType, ScrollTrigger, tierInfo)
  })

  ScrollTrigger.refresh()
}

async function resolveDeferredModules(deferredPromise, state, tierInfo, gsap, SplitType) {
  let loaded = null
  try {
    loaded = await deferredPromise
  } catch (err) {
    console.error(err)
    if (!state.isCancelled) initLiteOrBalanced(state, { markHomeLite: true })
    return
  }
  if (state.isCancelled || !document.getElementById('page-container')) return
  const [ScrollTriggerModule, LenisModule] = loaded
  initBelowFold(state, tierInfo, gsap, SplitType, ScrollTriggerModule, LenisModule)
}

async function bootstrapHomeEffects(state, tierInfo, introOverlayRefs) {
  delete document.documentElement.dataset.intro
  delete document.documentElement.dataset.homeLite

  const [gsapModule, SplitTypeModule] = await Promise.all([loadGsap(), loadSplitType()])
  if (state.isCancelled || !document.getElementById('page-container')) return

  const gsap = gsapModule.gsap || gsapModule.default
  state.gsapInstance = gsap
  const SplitType = SplitTypeModule.default
  gsap.config({ nullTargetWarn: false })

  if (tierInfo.tier === 'balanced' && (window.innerWidth || 1280) <= 767) {
    state.startTl = playKPureIntro(gsap, introOverlayRefs.current, {
      onRevealHero: () => { if (!state.isCancelled) animateHero(gsap, null) },
      onComplete: () => { if (!state.isCancelled) initLiteOrBalanced(state) },
    })
    return
  }

  const deferredPromise = Promise.all([
    loadScrollTrigger(),
    tierInfo.tier === 'cinematic' ? loadLenis() : Promise.resolve(null),
  ])

  const heroSplitWords = splitTitleWords(SplitType, document.getElementById('home-hero-title'), state.extraCleanups)
  state.startTl = playKPureIntro(gsap, introOverlayRefs.current, {
    onRevealHero: () => { if (!state.isCancelled) animateHero(gsap, heroSplitWords) },
    onComplete: () => {
      requestAnimationFrame(() => {
        if (state.isCancelled) return
        resolveDeferredModules(deferredPromise, state, tierInfo, gsap, SplitType)
      })
    },
  })
}

function runHomeEffectsMount(introOverlayRefs) {
  const state = {
    isCancelled: false,
    lenis: null,
    ctx: null,
    ScrollTrigger: null,
    gsapInstance: null,
    startTl: null,
    cylTicker: null,
    lenisTicker: null,
    cylObserver: null,
    extraCleanups: [],
  }

  const tierInfo = resolveClientOpticalTier()
  document.documentElement.dataset.opticalTier = tierInfo.tier
  document.documentElement.dataset.svgGlass = tierInfo.allowSvgBackdropFilter ? '1' : '0'

  if (tierInfo.tier === 'lite') {
    initLiteOrBalanced(state, { markHomeLite: true })
    return () => {
      state.isCancelled = true
      state.extraCleanups.forEach((fn) => fn())
    }
  }

  bootstrapHomeEffects(state, tierInfo, introOverlayRefs).catch((err) => {
    console.error(err)
    if (state.isCancelled) return
    initLiteOrBalanced(state, { markHomeLite: true })
  })

  return () => {
    state.isCancelled = true
    state.startTl?.kill()
    if (state.ScrollTrigger) state.ScrollTrigger.getAll().forEach((st) => st.kill())
    state.ctx?.revert()
    state.extraCleanups.forEach((fn) => fn())
    state.cylObserver?.disconnect()
    state.lenis?.destroy()
    if (state.gsapInstance) {
      if (state.lenisTicker) state.gsapInstance.ticker.remove(state.lenisTicker)
      if (state.cylTicker) state.gsapInstance.ticker.remove(state.cylTicker)
    }
  }
}

export default function HomeEffects() {
  const introOverlayRefs = useRef({})

  useEffect(() => runHomeEffectsMount(introOverlayRefs), [])

  return <IntroOverlay overlayRefs={introOverlayRefs} />
}

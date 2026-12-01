'use client'

import { useEffect, useRef } from 'react'
import IntroOverlay from './IntroOverlay'
import { playKPureIntro } from './kpureIntroAnimation'

function revealHeaderAndHeroInstant() {
  const overlay = document.getElementById('start-overlay')
  if (overlay) overlay.style.display = 'none'

  const headerLogo = document.getElementById('header-logo')
  if (headerLogo) headerLogo.classList.remove('header-logo--intro-pending')

  const dockMark = headerLogo?.querySelector('[data-kpure-dock-mark]')
  const wordmark = headerLogo?.querySelector('.header-logo-wordmark')
  if (dockMark) dockMark.style.opacity = '1'
  if (wordmark) wordmark.style.opacity = '1'

  ;['#hero-tag', '#hero-sub', '#hero-actions', '#hero-scroll-hint'].forEach((sel) => {
    const el = document.querySelector(sel)
    if (el) {
      el.style.opacity = '1'
      el.style.transform = 'none'
    }
  })
}

export default function HomeEffects() {
  const introOverlayRefs = useRef({})

  useEffect(() => {
    let isCancelled = false
    let lenis, ctx, ScrollTrigger, gsapInstance, startTl
    let fluidAnimId = null
    let handleResize = null
    let brandTicker = null
    const brandRowCleanups = []
    const extraCleanups = []
    let lenisTicker = null
    let brandsObserver = null

    function initBrandsMarquee({ lenisInstance = null, gsapObj = null } = {}) {
      const brandTracks = [
        document.getElementById('brand-track-0'),
        document.getElementById('brand-track-1'),
      ]

      const isRowPaused = [false, false]
      document.querySelectorAll('.brand-row').forEach((rowEl, i) => {
        const onEnter = () => { isRowPaused[i] = true }
        const onLeave = () => { isRowPaused[i] = false }
        rowEl.addEventListener('mouseenter', onEnter)
        rowEl.addEventListener('mouseleave', onLeave)
        brandRowCleanups.push(() => {
          rowEl.removeEventListener('mouseenter', onEnter)
          rowEl.removeEventListener('mouseleave', onLeave)
        })
      })

      const brandCurrentX = [0, -360]
      const speedFactors = [0.78, 1.1]
      let brandTargetDir = 1
      let brandCurrentDir = 1
      let brandScrollBoost = 0
      let isBrandsVisible = false

      brandTracks.forEach((track, i) => {
        if (!track) return
        if (gsapObj) gsapObj.set(track, { x: brandCurrentX[i] })
        else track.style.transform = `translate3d(${brandCurrentX[i]}px, 0, 0)`
      })

      let brandHalfWidths = brandTracks.map((t) => t?.scrollWidth / 2 || 2400)
      const refreshBrandWidths = () => {
        brandHalfWidths = brandTracks.map((t) => t?.scrollWidth / 2 || 2400)
      }
      window.addEventListener('resize', refreshBrandWidths, { passive: true })
      extraCleanups.push(() => window.removeEventListener('resize', refreshBrandWidths))

      if (lenisInstance) {
        lenisInstance.on('scroll', ({ velocity }) => {
          if (velocity > 0.05) brandTargetDir = 1
          else if (velocity < -0.05) brandTargetDir = -1
          brandScrollBoost = Math.min(Math.abs(velocity) * 1.4, 8)
        })
      } else {
        let lastBrandY = window.scrollY || 0
        const onBrandNativeScroll = () => {
          const y = window.scrollY || 0
          const dy = y - lastBrandY
          lastBrandY = y
          if (dy > 1) brandTargetDir = 1
          else if (dy < -1) brandTargetDir = -1
          brandScrollBoost = Math.min(Math.abs(dy) * 0.25, 8)
        }
        window.addEventListener('scroll', onBrandNativeScroll, { passive: true })
        extraCleanups.push(() => window.removeEventListener('scroll', onBrandNativeScroll))
      }

      const stepBrands = (dtScale = 1) => {
        brandCurrentDir += (brandTargetDir - brandCurrentDir) * 0.08
        brandScrollBoost *= 0.92

        brandTracks.forEach((track, i) => {
          if (!track || isRowPaused[i]) return
          const factor = speedFactors[i] || 0.8
          const moveBy = (0.68 + brandScrollBoost) * brandCurrentDir * factor * dtScale
          const halfW = brandHalfWidths[i] || 2400
          brandCurrentX[i] += moveBy
          while (brandCurrentX[i] > 0) brandCurrentX[i] -= halfW
          while (brandCurrentX[i] < -halfW) brandCurrentX[i] += halfW
          if (gsapObj) gsapObj.set(track, { x: brandCurrentX[i] })
          else track.style.transform = `translate3d(${brandCurrentX[i]}px, 0, 0)`
        })
      }

      let mobileRafId = null
      let lastFrameTs = 0
      const runMobileLoop = (ts) => {
        if (!isBrandsVisible || isCancelled) {
          mobileRafId = null
          lastFrameTs = 0
          return
        }
        const dtScale = lastFrameTs ? Math.min(2, Math.max(0.5, (ts - lastFrameTs) / 16.667)) : 1
        lastFrameTs = ts
        stepBrands(dtScale)
        mobileRafId = requestAnimationFrame(runMobileLoop)
      }

      if (gsapObj) {
        brandTicker = () => {
          if (isBrandsVisible) stepBrands(1)
        }
        gsapObj.ticker.add(brandTicker)
      } else {
        extraCleanups.push(() => {
          if (mobileRafId) cancelAnimationFrame(mobileRafId)
          mobileRafId = null
        })
      }

      const brandsSectionEl = document.getElementById('brands-section')
      if (brandsSectionEl && typeof IntersectionObserver !== 'undefined') {
        brandsObserver = new IntersectionObserver(
          ([entry]) => {
            isBrandsVisible = Boolean(entry?.isIntersecting)
            if (!gsapObj) {
              if (isBrandsVisible && !mobileRafId) {
                lastFrameTs = 0
                mobileRafId = requestAnimationFrame(runMobileLoop)
              } else if (!isBrandsVisible && mobileRafId) {
                cancelAnimationFrame(mobileRafId)
                mobileRafId = null
              }
            }
          },
          { rootMargin: '120px 0px' }
        )
        brandsObserver.observe(brandsSectionEl)
      } else {
        isBrandsVisible = true
        if (!gsapObj) mobileRafId = requestAnimationFrame(runMobileLoop)
      }
    }

    function initMobileLightweight({ markHomeLite = false } = {}) {
      if (markHomeLite) {
        document.documentElement.dataset.intro = 'skip'
        document.documentElement.dataset.homeLite = '1'
      }
      revealHeaderAndHeroInstant()

      document.querySelectorAll('.stat-number').forEach((el) => {
        const target = el.dataset.target || '0'
        const suffix = el.dataset.suffix || ''
        const suffix2 = el.dataset.suffix2 || ''
        const span = document.createElement('span')
        span.className = 'stat-suffix'
        span.textContent = suffix2
        el.replaceChildren(document.createTextNode(`${target}${suffix}`), span)
      })

      const header = document.getElementById('header')
      const syncHeaderScroll = () => {
        header?.classList.toggle('--scrolled', (window.scrollY || 0) > 60)
      }
      syncHeaderScroll()
      window.addEventListener('scroll', syncHeaderScroll, { passive: true })
      extraCleanups.push(() => window.removeEventListener('scroll', syncHeaderScroll))

      initBrandsMarquee()
    }

    function splitTitleWords(SplitType, el) {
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

    function prepareHeroSplit(SplitType) {
      try {
        return splitTitleWords(SplitType, document.getElementById('home-hero-title'))
      } catch {
        return null
      }
    }

    function animateHero(gsap, splitWords) {
      if (splitWords && splitWords.length > 0) {
        gsap.to(splitWords, { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.07, force3D: true })
      }
      gsap.to('#hero-tag', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', force3D: true })
      gsap.to('#hero-sub', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.25, force3D: true })
      gsap.to('#hero-actions', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.42, force3D: true })
      gsap.to('#hero-scroll-hint', { opacity: 1, duration: 0.7, ease: 'power2.out', delay: 0.75 })
      gsap.to('#hero-scroll-line', { scaleX: 1, duration: 1.0, ease: 'power3.inOut', delay: 0.9, force3D: true })
    }

    function initBelowFold(gsap, SplitType, ScrollTriggerModule, LenisModule) {
      ScrollTrigger = ScrollTriggerModule.ScrollTrigger
      gsap.registerPlugin(ScrollTrigger)

      const Lenis = LenisModule?.default || null
      if (Lenis) {
        lenis = new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          smoothWheel: true,
          wheelMultiplier: 0.9,
        })
        lenis.on('scroll', ScrollTrigger.update)
        lenisTicker = (time) => { lenis?.raf(time * 1000) }
        gsap.ticker.add(lenisTicker)
      }
      gsap.ticker.lagSmoothing(0)

      ctx = gsap.context(() => {
        const indicator = document.getElementById('scroll-indicator')
        const indicatorBar = document.getElementById('scroll-indicator-bar')
        let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const refreshMaxScroll = () => {
          cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        }
        window.addEventListener('resize', refreshMaxScroll, { passive: true })
        extraCleanups.push(() => window.removeEventListener('resize', refreshMaxScroll))

        const updateIndicator = (scrollY) => {
          if (indicatorBar) gsap.set(indicatorBar, { y: (scrollY / cachedMaxScroll) * 56 })
          if (indicator) gsap.to(indicator, { opacity: scrollY > 40 ? 1 : 0, duration: 0.4, ease: 'power2.out' })
        }

        if (lenis) {
          lenis.on('scroll', ({ scroll }) => updateIndicator(scroll))
        } else {
          const onNativeScroll = () => updateIndicator(window.scrollY || 0)
          window.addEventListener('scroll', onNativeScroll, { passive: true })
          extraCleanups.push(() => window.removeEventListener('scroll', onNativeScroll))
        }

        const header = document.getElementById('header')
        ScrollTrigger.create({
          start: 60,
          onEnter: () => header?.classList.add('--scrolled'),
          onLeaveBack: () => header?.classList.remove('--scrolled'),
        })

        const isCompactReel = window.innerWidth <= 1120
        gsap.set('#reel-blob-wrap', {
          x: isCompactReel ? '0%' : '-44%',
          y: isCompactReel ? '10%' : '20%',
          rotation: isCompactReel ? 0 : -17,
          scale: isCompactReel ? 0.88 : 0.52,
        })
        gsap.set('#reel-blob-shape', {
          borderRadius: isCompactReel ? '20px' : '65% 35% 55% 45% / 48% 52% 48% 52%',
        })

        ScrollTrigger.create({
          trigger: '#home-reel',
          start: 'top 88%',
          end: 'center center',
          scrub: 2.2,
          onUpdate(self) {
            const p = self.progress
            const ep = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
            const compact = window.innerWidth <= 1120
            gsap.set('#reel-blob-wrap', {
              x: compact ? '0%' : `${-44 + 44 * ep}%`,
              y: compact ? `${10 - 10 * ep}%` : `${20 - 20 * ep}%`,
              rotation: compact ? 0 : -17 + 17 * ep,
              scale: compact ? 0.88 + 0.12 * ep : 0.52 + 0.48 * ep,
            })
            const r = compact ? 16 : Math.round(Math.max(18, 65 - 47 * ep))
            const el = document.getElementById('reel-blob-shape')
            if (el) el.style.borderRadius = `${r}px`
          },
        })

        const reelRibbon = document.getElementById('reel-ribbon-path')
        if (reelRibbon) {
          const len = reelRibbon.getTotalLength ? reelRibbon.getTotalLength() : 1200
          gsap.set(reelRibbon, { strokeDasharray: len, strokeDashoffset: len })
          ScrollTrigger.create({
            trigger: '#home-reel',
            start: 'top 55%',
            end: 'bottom 15%',
            scrub: 2.8,
            onUpdate(self) {
              gsap.set(reelRibbon, { strokeDashoffset: len * (1 - self.progress) })
            },
          })
        }

        const reelWords = splitTitleWords(SplitType, document.getElementById('reel-title'))
        if (reelWords) {
          ScrollTrigger.create({
            trigger: '#home-reel',
            start: 'top 72%',
            onEnter() {
              gsap.to(reelWords, { y: '0%', duration: 1.0, ease: 'power4.out', stagger: 0.07 })
              gsap.to('#home-reel-desc', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.3 })
              gsap.to('#home-reel-cta', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.5 })
            },
          })
        }

        let statsPlayed = false
        ScrollTrigger.create({
          trigger: '#home-stats',
          start: 'top 80%',
          once: true,
          onEnter: () => {
            if (statsPlayed) return
            statsPlayed = true

            document.querySelectorAll('.stat-item').forEach((item, i) => {
              gsap.to(item, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: i * 0.1 })
            })

            document.querySelectorAll('.stat-number').forEach((el) => {
              const target = parseInt(el.dataset.target, 10) || 0
              const suffix = el.dataset.suffix || ''
              const suffix2 = el.dataset.suffix2 || ''
              const counter = { val: 0 }

              el.innerHTML = `0${suffix}<span class="stat-suffix">${suffix2}</span>`
              gsap.to(counter, {
                val: target,
                duration: 1.8,
                ease: 'power2.out',
                onUpdate() {
                  el.innerHTML = `${Math.round(counter.val)}${suffix}<span class="stat-suffix">${suffix2}</span>`
                },
                onComplete() {
                  el.innerHTML = `${target}${suffix}<span class="stat-suffix">${suffix2}</span>`
                },
              })
            })
          },
        })

        const servicesWords = splitTitleWords(SplitType, document.getElementById('services-title'))
        ScrollTrigger.create({
          trigger: '#services-section',
          start: 'top 76%',
          once: true,
          onEnter() {
            gsap.to('#services-tag', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', force3D: true })
            if (servicesWords?.length) {
              gsap.to(servicesWords, { y: '0%', duration: 0.95, ease: 'power4.out', stagger: 0.06, force3D: true })
            }
            gsap.to('#services-head-right', { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.2, force3D: true })
          },
        })

        const stackList = document.querySelector('.services-stack-list')
        const stackCards = Array.from(document.querySelectorAll('.services-stack-card'))
        if (stackList && stackCards.length > 1) {
          const getStackMetrics = () => {
            const compact = window.innerWidth <= 900
            return { baseTop: compact ? 78 : 96, stepOffset: compact ? 14 : 20 }
          }

          const stackTl = gsap.timeline({
            scrollTrigger: {
              trigger: stackList,
              start: () => `top ${getStackMetrics().baseTop}px`,
              end: () => {
                const { baseTop, stepOffset } = getStackMetrics()
                const lastHeight = stackCards[stackCards.length - 1]?.offsetHeight || 420
                const holdEl = stackList.querySelector('.services-stack-hold')
                const listGap = parseFloat(window.getComputedStyle(stackList).rowGap) || 0
                const holdSpace = holdEl && holdEl.offsetHeight > 0 ? holdEl.offsetHeight + listGap : 0
                return `bottom ${baseTop + (stackCards.length - 1) * stepOffset + lastHeight + holdSpace}px`
              },
              scrub: true,
              invalidateOnRefresh: true,
            },
          })

          for (let step = 0; step < stackCards.length - 1; step += 1) {
            for (let i = 0; i <= step; i += 1) {
              const depth = step - i + 1
              stackTl.to(stackCards[i], { scale: 1 - depth * 0.035, y: -depth * 6, ease: 'none', duration: 1, force3D: true }, step)
            }
          }
        }

        const pureSection = document.getElementById('pure-section')
        const canvas = document.getElementById('pure-canvas')
        if (pureSection && canvas) {
          let mouseX = 0
          let mouseY = 0
          let prevMouseX = 0
          let prevMouseY = 0
          let isHovering = false
          let velocity = 0
          let velDecay = 0
          let offscreen = null
          let off2d = null
          let isNarrowViewport = window.innerWidth <= 768

          const resizeCanvas = () => {
            isNarrowViewport = window.innerWidth <= 768
            const scaleFactor = isNarrowViewport ? 0.5 : 1
            canvas.width = Math.max(1, Math.round(pureSection.offsetWidth * scaleFactor))
            canvas.height = Math.max(1, Math.round(pureSection.offsetHeight * scaleFactor))
            if (!offscreen) {
              offscreen = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(canvas.width, canvas.height) : document.createElement('canvas')
              off2d = offscreen.getContext('2d')
            } else {
              offscreen.width = canvas.width
              offscreen.height = canvas.height
            }
            if (!isHovering) {
              mouseX = canvas.width / 2
              mouseY = canvas.height / 2
            }
          }
          resizeCanvas()
          handleResize = resizeCanvas
          window.addEventListener('resize', handleResize, { passive: true })

          pureSection.addEventListener('mousemove', (e) => {
            const r = pureSection.getBoundingClientRect()
            const scaleFactor = isNarrowViewport ? 0.5 : 1
            prevMouseX = mouseX
            prevMouseY = mouseY
            mouseX = (e.clientX - r.left) * scaleFactor
            mouseY = (e.clientY - r.top) * scaleFactor
            isHovering = true
            const dx = mouseX - prevMouseX
            const dy = mouseY - prevMouseY
            velocity = Math.min(Math.sqrt(dx * dx + dy * dy) / 200, 1)
          })
          pureSection.addEventListener('mouseleave', () => { isHovering = false; velocity = 0 })

          const c2d = canvas.getContext('2d')
          const NUM_BLOBS = isNarrowViewport ? 4 : 8
          const blobs = Array.from({ length: NUM_BLOBS }, () => ({
            x: canvas.width / 2,
            y: canvas.height / 2,
            size: (130 + Math.random() * 160) * (isNarrowViewport ? 0.5 : 1),
            spread: (60 + Math.random() * 120) * (isNarrowViewport ? 0.5 : 1),
            speed: 0.18 + Math.random() * 0.42,
            lag: 0.018 + Math.random() * 0.048,
          }))

          let lastFluidDraw = 0
          function drawFluid(ts) {
            if (isNarrowViewport && ts - lastFluidDraw < 30) {
              fluidAnimId = requestAnimationFrame(drawFluid)
              return
            }
            lastFluidDraw = ts
            velDecay += (velocity - velDecay) * 0.12
            velocity *= 0.82
            off2d.clearRect(0, 0, canvas.width, canvas.height)

            const baseSpread = (80 + velDecay * 180) * (isNarrowViewport ? 0.5 : 1)
            const cx = isHovering ? mouseX : canvas.width / 2 + Math.sin(ts * 0.00042) * (isNarrowViewport ? 40 : 80)
            const cy = isHovering ? mouseY : canvas.height / 2 + Math.cos(ts * 0.00033) * (isNarrowViewport ? 20 : 40)

            blobs.forEach((blob, i) => {
              const angle = ts * 0.001 * blob.speed + i * 0.8
              const spread = blob.spread + velDecay * baseSpread * 0.4
              blob.x += (cx + Math.cos(angle) * spread - blob.x) * blob.lag
              blob.y += (cy + Math.sin(angle * 0.65) * (spread * 0.52) - blob.y) * blob.lag

              const alpha0 = 0.45 + velDecay * 0.25
              const alpha1 = 0.18 + velDecay * 0.14
              const grad = off2d.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.size)
              grad.addColorStop(0, `rgba(143, 188, 176, ${alpha0})`)
              grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha1})`)
              grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

              off2d.save()
              off2d.globalCompositeOperation = 'screen'
              off2d.beginPath()
              off2d.arc(blob.x, blob.y, blob.size, 0, Math.PI * 2)
              off2d.fillStyle = grad
              off2d.fill()
              off2d.restore()
            })

            const fontSize = Math.round(canvas.width * (isNarrowViewport ? 0.28 : 0.3))
            off2d.globalCompositeOperation = 'destination-in'
            off2d.font = `900 ${fontSize}px sans-serif`
            off2d.textAlign = 'center'
            off2d.textBaseline = 'middle'
            off2d.fillStyle = isNarrowViewport ? 'rgba(255, 255, 255, 0.45)' : 'rgba(255, 255, 255, 0.78)'
            off2d.fillText('KPURE', canvas.width / 2, canvas.height / 2)

            c2d.clearRect(0, 0, canvas.width, canvas.height)
            c2d.drawImage(offscreen, 0, 0)
            fluidAnimId = requestAnimationFrame(drawFluid)
          }

          ScrollTrigger.create({
            trigger: '#pure-section',
            start: 'top 95%',
            end: 'bottom 0%',
            onEnter: () => { if (!fluidAnimId) fluidAnimId = requestAnimationFrame(drawFluid) },
            onLeave: () => { cancelAnimationFrame(fluidAnimId); fluidAnimId = null },
            onEnterBack: () => { if (!fluidAnimId) fluidAnimId = requestAnimationFrame(drawFluid) },
            onLeaveBack: () => { cancelAnimationFrame(fluidAnimId); fluidAnimId = null },
          })
        }

        ScrollTrigger.create({
          trigger: '#pure-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.3,
          onUpdate(self) { gsap.set('#pure-bg-text', { y: 110 - 220 * self.progress }) },
        })

        ScrollTrigger.create({
          trigger: '#pure-section',
          start: 'top 62%',
          onEnter() {
            gsap.to('#pure-heading', { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out' })
            gsap.to('#pure-sub', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.25 })
            gsap.to('.pure-badge', { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', delay: 0.45 })
          },
        })

        const brandWords = splitTitleWords(SplitType, document.getElementById('brand-title'))
        if (brandWords) {
          ScrollTrigger.create({
            trigger: '#brands-section',
            start: 'top 74%',
            onEnter() {
              gsap.to(brandWords, { y: '0%', duration: 1.0, ease: 'power4.out', stagger: 0.07 })
              gsap.to('#brands-tag', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
              gsap.to('#brands-sub', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.25 })
              gsap.to('#brands-cta', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.4 })
            },
          })
        }

        initBrandsMarquee({ lenisInstance: lenis, gsapObj: gsap })

        const expertCards = document.querySelectorAll('.expertise-card')
        if (window.innerWidth > 960) {
          expertCards.forEach((card) => gsap.set(card, { x: 0, rotation: 0, transformOrigin: 'bottom center' }))
        } else {
          gsap.set(expertCards, { clearProps: 'transform' })
        }

        const fanCfg = [
          { rot: -25, tx: -310, ty: -10 },
          { rot: -12, tx: -155, ty: -5 },
          { rot: 0, tx: 0, ty: 0 },
          { rot: 12, tx: 155, ty: -5 },
          { rot: 25, tx: 310, ty: -10 },
        ]

        ScrollTrigger.create({
          trigger: '#expertise-section',
          start: 'top 58%',
          end: 'center 28%',
          scrub: 2.5,
          onUpdate(self) {
            if (window.innerWidth <= 960) {
              gsap.set(expertCards, { clearProps: 'transform' })
              return
            }
            const p = self.progress
            const fanScale = Math.min(1, Math.max(0.65, (window.innerWidth - 360) / 860))
            expertCards.forEach((card, i) => {
              const c = fanCfg[i] || fanCfg[2]
              gsap.set(card, { x: c.tx * fanScale * p, y: c.ty * p, rotation: c.rot * fanScale * p })
            })
          },
        })

        const expertRibbon = document.getElementById('expertise-ribbon-path')
        if (expertRibbon) {
          const pLen = expertRibbon.getTotalLength ? expertRibbon.getTotalLength() : 900
          gsap.set(expertRibbon, { strokeDasharray: pLen, strokeDashoffset: pLen })
          ScrollTrigger.create({
            trigger: '#expertise-section',
            start: 'top 78%',
            end: 'center center',
            scrub: 2.2,
            onUpdate(self) { gsap.set(expertRibbon, { strokeDashoffset: pLen * (1 - self.progress) }) },
          })
        }

        const expertWords = splitTitleWords(SplitType, document.getElementById('expertise-title'))
        if (expertWords) {
          ScrollTrigger.create({
            trigger: '#expertise-section',
            start: 'top 73%',
            onEnter() {
              gsap.to(expertWords, { y: '0%', duration: 1.0, ease: 'power4.out', stagger: 0.08 })
              gsap.to('#expertise-sub', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.3 })
            },
          })
        }

        const endWords = splitTitleWords(SplitType, document.getElementById('end-section-title'))
        if (endWords) {
          ScrollTrigger.create({
            trigger: '#end-section',
            start: 'top 72%',
            onEnter() {
              gsap.to(endWords, { y: '0%', duration: 1.1, ease: 'power4.out', stagger: 0.06 })
              gsap.to('#end-tag', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.1 })
              gsap.to('#end-actions', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.45 })
            },
          })
        }

        ScrollTrigger.create({
          trigger: '#end-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
          onUpdate(self) {
            const p = self.progress
            gsap.set('#end-cross-tl', { x: -20 + p * 20, y: -20 + p * 20, opacity: p * 0.15 })
            gsap.set('#end-cross-tr', { x: 20 - p * 20, y: -20 + p * 20, opacity: p * 0.15 })
            gsap.set('#end-cross-br', { x: 20 - p * 20, y: 20 - p * 20, opacity: p * 0.15 })
            gsap.set('#end-cross-bl', { x: -20 + p * 20, y: 20 - p * 20, opacity: p * 0.15 })
          },
        })
      })
    }

    async function init() {
      const isMobileViewport = window.matchMedia('(max-width: 767px)').matches

      delete document.documentElement.dataset.intro
      delete document.documentElement.dataset.homeLite

      const [gsapModule, SplitTypeModule] = await Promise.all([
        import('gsap'),
        import('split-type'),
      ])

      if (isCancelled || !document.getElementById('page-container')) return

      const gsap = gsapModule.gsap || gsapModule.default
      gsapInstance = gsap
      const SplitType = SplitTypeModule.default
      gsap.config({ nullTargetWarn: false })

      if (isMobileViewport) {
        startTl = playKPureIntro(gsap, introOverlayRefs.current, {
          onRevealHero: () => { if (!isCancelled) animateHero(gsap, null) },
          onComplete: () => {
            if (!isCancelled) initMobileLightweight()
          },
        })
        return
      }

      const deferredModulesPromise = Promise.all([
        import('gsap/ScrollTrigger'),
        window.matchMedia('(pointer: coarse)').matches ? Promise.resolve(null) : import('lenis'),
      ])

      let belowFoldStarted = false
      const startBelowFold = async () => {
        if (belowFoldStarted || isCancelled) return
        belowFoldStarted = true
        try {
          const [ScrollTriggerModule, LenisModule] = await deferredModulesPromise
          if (isCancelled || !document.getElementById('page-container')) return
          initBelowFold(gsap, SplitType, ScrollTriggerModule, LenisModule)
        } catch (err) {
          console.error(err)
          initMobileLightweight({ markHomeLite: true })
        }
      }

      const heroSplitWords = prepareHeroSplit(SplitType)
      startTl = playKPureIntro(gsap, introOverlayRefs.current, {
        onRevealHero: () => { if (!isCancelled) animateHero(gsap, heroSplitWords) },
        onComplete: () => {
          requestAnimationFrame(() => { if (!isCancelled) startBelowFold() })
        },
      })
    }

    init().catch((err) => {
      console.error(err)
      initMobileLightweight({ markHomeLite: true })
    })

    return () => {
      isCancelled = true
      startTl?.kill()
      if (ScrollTrigger) ScrollTrigger.getAll().forEach((st) => st.kill())
      ctx?.revert()
      brandRowCleanups.forEach((fn) => fn())
      extraCleanups.forEach((fn) => fn())
      brandsObserver?.disconnect()
      lenis?.destroy()
      if (gsapInstance) {
        if (lenisTicker) gsapInstance.ticker.remove(lenisTicker)
        if (brandTicker) gsapInstance.ticker.remove(brandTicker)
      }
      if (fluidAnimId) cancelAnimationFrame(fluidAnimId)
      if (handleResize) window.removeEventListener('resize', handleResize)
    }
  }, [])

  return <IntroOverlay overlayRefs={introOverlayRefs} />
}

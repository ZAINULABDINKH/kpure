'use client'

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function NavigationProgressInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const searchKey = searchParams?.toString() || ''

  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const trickleRef = useRef(null)
  const hideRef = useRef(null)
  const safetyRef = useRef(null)
  const activeRef = useRef(false)

  const clearTimers = useCallback(() => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current)
      trickleRef.current = null
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current)
      hideRef.current = null
    }
    if (safetyRef.current) {
      clearTimeout(safetyRef.current)
      safetyRef.current = null
    }
  }, [])

  const done = useCallback(() => {
    if (!activeRef.current) return
    activeRef.current = false
    clearTimers()
    setProgress(100)
    hideRef.current = setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, 220)
  }, [clearTimers])

  const start = useCallback(() => {
    if (activeRef.current) return
    clearTimers()
    activeRef.current = true
    setVisible(true)
    setProgress((prev) => (prev > 18 && prev < 90 ? prev : 22))
    trickleRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 88) return p
        const step = p < 50 ? 9 : p < 75 ? 4 : 1.5
        return Math.min(88, Number((p + step).toFixed(1)))
      })
    }, 180)
    safetyRef.current = setTimeout(done, 12000)
  }, [clearTimers, done])

  useEffect(() => {
    done()
  }, [pathname, searchKey, done])

  useEffect(() => {
    const onStartEvent = () => start()

    const onDocumentClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      const anchor = e.target?.closest?.('a[href]')
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return
      const hrefAttr = anchor.getAttribute('href') || ''
      if (
        !hrefAttr ||
        hrefAttr.startsWith('#') ||
        hrefAttr.startsWith('mailto:') ||
        hrefAttr.startsWith('tel:')
      ) {
        return
      }
      try {
        const dest = new URL(anchor.href, window.location.href)
        if (dest.origin !== window.location.origin) return
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) return
        start()
      } catch {
        // Ignore malformed URLs
      }
    }

    window.addEventListener('kpure:nav-start', onStartEvent)
    document.addEventListener('click', onDocumentClick)
    return () => {
      window.removeEventListener('kpure:nav-start', onStartEvent)
      document.removeEventListener('click', onDocumentClick)
      clearTimers()
    }
  }, [start, clearTimers])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2.5px',
        zIndex: 99999,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, #0D2137 0%, #8FBCB0 75%, #b8ddd3 100%)',
          boxShadow: '0 0 10px rgba(143, 188, 176, 0.65)',
          transformOrigin: 'left center',
          transform: `scaleX(${progress / 100})`,
          transition: progress === 100 ? 'transform 160ms ease-out' : 'transform 180ms ease-out',
        }}
      />
    </div>
  )
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  )
}

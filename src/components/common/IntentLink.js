'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { shouldPrefetchOnHover } from '../../lib/network'

const prefetchedHrefs = new Set()

function getPrefetchTarget(href) {
  if (typeof href === 'string') {
    if (!href.startsWith('/') || href.startsWith('//')) return null
    return href.split('#')[0] || null
  }
  if (href && typeof href === 'object' && typeof href.pathname === 'string') {
    if (!href.pathname.startsWith('/')) return null
    const search = href.query ? `?${new URLSearchParams(href.query).toString()}` : ''
    return `${href.pathname}${search}`
  }
  return null
}

export default function IntentLink({
  href,
  prefetch,
  children,
  onIntent,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onTouchStart,
  onFocus,
  onClick,
  ...rest
}) {
  const router = useRouter()
  const [armed, setArmed] = useState(false)
  const hoverTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
      }
    }
  }, [])

  const target = getPrefetchTarget(href)

  const triggerWarm = (event, immediate = false) => {
    if (immediate && hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    if (onIntent) onIntent(event)
    if (!target) return
    if (!armed) setArmed(true)
    if (!prefetchedHrefs.has(target)) {
      prefetchedHrefs.add(target)
      router.prefetch(target)
    }
  }

  const handlePointerEnter = (e) => {
    onPointerEnter?.(e)
    if (!shouldPrefetchOnHover()) return
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null
      triggerWarm(e, false)
    }, 85)
  }

  const handlePointerLeave = (e) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    onPointerLeave?.(e)
  }

  const handlePointerDown = (e) => {
    onPointerDown?.(e)
    triggerWarm(e, true)
  }

  const handleTouchStart = (e) => {
    onTouchStart?.(e)
    triggerWarm(e, true)
  }

  const handleFocus = (e) => {
    onFocus?.(e)
    if (shouldPrefetchOnHover()) {
      triggerWarm(e, true)
    }
  }

  const handleClick = (e) => {
    onClick?.(e)
    if (
      !e.defaultPrevented &&
      target &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      typeof window !== 'undefined'
    ) {
      const current = `${window.location.pathname}${window.location.search}`
      if (target !== current) {
        window.dispatchEvent(new CustomEvent('kpure:nav-start'))
      }
    }
  }

  return (
    <Link
      href={href}
      prefetch={prefetch !== undefined ? prefetch : armed ? null : false}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onTouchStart={handleTouchStart}
      onFocus={handleFocus}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </Link>
  )
}

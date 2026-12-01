'use client'

import { useEffect, useRef } from 'react'

/**
 * Renders the Cloudflare Turnstile widget when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 * When unset (before API keys are added), it renders nothing so forms remain usable.
 */
export default function TurnstileWidget({ onVerify, onExpire }) {
  const siteKey = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '').trim()
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)

  useEffect(() => {
    if (!siteKey || !containerRef.current || typeof window === 'undefined') return

    let cancelled = false

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return
      if (widgetIdRef.current !== null) return
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'light',
        callback: (token) => onVerify?.(token),
        'expired-callback': () => {
          onVerify?.('')
          onExpire?.()
        },
        'error-callback': () => onVerify?.(''),
      })
    }

    if (window.turnstile) {
      renderWidget()
      return () => {
        cancelled = true
      }
    }

    const existing = document.querySelector('script[data-cf-turnstile="true"]')
    if (!existing) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.cfTurnstile = 'true'
      script.onload = renderWidget
      document.head.appendChild(script)
    } else {
      existing.addEventListener('load', renderWidget)
    }

    return () => {
      cancelled = true
      existing?.removeEventListener('load', renderWidget)
      if (widgetIdRef.current !== null && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // ignore cleanup issues
        }
        widgetIdRef.current = null
      }
    }
  }, [siteKey, onVerify, onExpire])

  if (!siteKey) return null

  return (
    <div
      ref={containerRef}
      style={{ minHeight: '65px', margin: '4px 0 8px' }}
      aria-label="Cloudflare security verification"
    />
  )
}

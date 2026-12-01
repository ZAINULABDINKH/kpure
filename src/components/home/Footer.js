'use client'

import { useState } from 'react'
import IntentLink from '../common/IntentLink'
import { SITE_INFO } from '@/lib/siteInfo'

export default function Footer({ scrollToTop }) {
  const [subEmail, setSubEmail] = useState('')
  const [subDone, setSubDone] = useState(false)

  const handleBackToTop = () => {
    if (typeof scrollToTop === 'function') {
      scrollToTop()
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!subEmail.trim()) return
    setSubDone(true)
    setSubEmail('')
  }

  return (
    <footer id="footer-section">
      <div id="footer-newsletter">
        <div>
          <h3>Filter Care &amp; Seasonal Reminders</h3>
          <p>
            Receive timely reminders on sediment pre-filter checks and annual bio-ceramic cartridge replacement from KPure Lahore.
          </p>
        </div>
        {subDone ? (
          <p style={{ color: '#8FBCB0', fontSize: '13px', fontWeight: 600 }}>
            Thanks — we have noted your email for seasonal water care notes.
          </p>
        ) : (
          <form id="footer-newsletter-form" onSubmit={handleSubscribe}>
            <input
              id="footer-newsletter-input"
              type="email"
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder="Enter email for care updates"
              aria-label="Email address for filter care updates"
              autoComplete="email"
            />
            <button type="submit" id="footer-newsletter-submit">
              Notify Me
            </button>
          </form>
        )}
      </div>

      <div id="footer-top">
        <div id="footer-brand">
          <IntentLink href="/" id="footer-logo">
            KPURE<span>.</span>
          </IntentLink>
          <p id="footer-tagline">
            Seven-stage 100 GPD domestic reverse osmosis water plants manufactured in Vietnam, stocked, tested, and serviced by our Lahore branch across Pakistan.
          </p>
          <a
            href={SITE_INFO.whatsappLink}
            id="footer-whatsapp"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            WhatsApp: {SITE_INFO.whatsappDisplay}
          </a>
        </div>

        <div className="footer-col">
          <h4>KPure Systems</h4>
          <ul>
            <li><IntentLink href="/products">All KPure Systems</IntentLink></li>
            <li><IntentLink href="/ro-plant">RO Systems Overview</IntentLink></li>
            <li><IntentLink href="/ro-plant/domestic-ro-plant">Domestic 7-Stage Plants</IntentLink></li>
            <li>
              <IntentLink href="/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge">
                Stand &amp; Pressure Gauge Model
              </IntentLink>
            </li>
            <li>
              <IntentLink href="/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging">
                Wall Hanging Model
              </IntentLink>
            </li>
            <li><IntentLink href="/brands">Manufacturing &amp; Brand</IntentLink></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Service &amp; Resources</h4>
          <ul>
            <li><IntentLink href="/services">RO Maintenance &amp; Servicing</IntentLink></li>
            <li><IntentLink href="/services/request">Book a Service Visit</IntentLink></li>
            <li><IntentLink href="/support">Technical Support Desk</IntentLink></li>
            <li><IntentLink href="/guides">Water Filtration Guides</IntentLink></li>
            <li><IntentLink href="/quotation">Bulk / Commercial Quote</IntentLink></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Lahore Branch</h4>
          <div className="footer-location">
            <h5>{SITE_INFO.branch.shortCity} Showroom &amp; Lab</h5>
            <p>
              {SITE_INFO.branch.address}
              <br />
              {SITE_INFO.branch.phones.join(' · ')}
              <br />
              {SITE_INFO.branch.hours}
            </p>
          </div>
          <div className="footer-location">
            <h5>Direct Inquiry Desk</h5>
            <p>{SITE_INFO.email}</p>
          </div>
        </div>
      </div>

      <div id="footer-bottom">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
          <p id="footer-copyright" style={{ margin: 0 }}>
            &copy; {new Date().getFullYear()} {SITE_INFO.brandFull}. All rights reserved.
          </p>
          <nav
            aria-label="Footer Company and Policy Links"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px' }}
          >
            <IntentLink href="/about" style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'none' }}>
              About KPure
            </IntentLink>
            <IntentLink href="/contact" style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'none' }}>
              Contact &amp; Showroom
            </IntentLink>
            <IntentLink href="/warranty-terms" style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'none' }}>
              Warranty Terms
            </IntentLink>
            <IntentLink href="/shipping-policy" style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'none' }}>
              Shipping Policy
            </IntentLink>
            <IntentLink href="/privacy-policy" style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'none' }}>
              Privacy Policy
            </IntentLink>
          </nav>
        </div>

        <button id="footer-bottom-up" onClick={handleBackToTop} aria-label="Scroll to top of page">
          Back to top
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M6 11V1M1 6l5-5 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </footer>
  )
}

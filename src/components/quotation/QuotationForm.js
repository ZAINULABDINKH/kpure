'use client'

import { useState } from 'react'
import { SITE_INFO } from '../../lib/siteInfo'
import { makeReference } from '../../lib/reference'
import TurnstileWidget from '../common/TurnstileWidget'

const CAPACITY_OPTIONS = [
  'KPure 100 GPD 7 Stage RO Plant (With Stand & Pressure Gauge)',
  'KPure 100 GPD 7 Stage RO Plant (Wall Hanging Model)',
  'Bulk / Multi-Unit Residential Order',
  'Commercial or Office Water Consultation',
  'Replacement Cartridges & Routine Maintenance',
]

export default function QuotationForm({
  heading = 'Request KPure Quotation',
  subtitle = 'Complete your details below and our Lahore sales desk will send a written price and delivery confirmation on WhatsApp.',
}) {
  const [customerName, setCustomerName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [capacityType, setCapacityType] = useState(CAPACITY_OPTIONS[0])
  const [requirement, setRequirement] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!customerName.trim() || !phone.trim() || !city.trim() || !requirement.trim()) {
      setErrorMsg('Please enter your Name, Phone Number, City, and Requirement details.')
      return
    }

    setErrorMsg('')
    setIsSubmitting(true)

    const quoteRef = makeReference('QT')
    const payload = {
      quoteRef,
      customerName: customerName.trim(),
      businessName: businessName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      capacityType,
      requirement: requirement.trim(),
      turnstileToken,
    }

    try {
      const res = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        if (body?.error && res.status === 400) {
          setErrorMsg(body.error)
          setIsSubmitting(false)
          return
        }
      }
    } catch {
      // Allow WhatsApp fallback if offline
    }

    const waText = [
      'Assalam-o-Alaikum KPure Lahore Desk, I would like a quotation:',
      '',
      `*Inquiry Ref:* ${quoteRef}`,
      `*Selection:* ${capacityType}`,
      `*Name:* ${payload.customerName}`,
      payload.businessName ? `*Organization / Project:* ${payload.businessName}` : null,
      `*Phone:* ${payload.phone}`,
      `*City / Area:* ${payload.city}`,
      '',
      '*Water Details & Notes:*',
      payload.requirement,
    ]
      .filter((line) => line !== null)
      .join('\n')

    const waUrl = `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(waText)}`

    setIsSubmitting(false)
    setSubmittedRef(quoteRef)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="quote-form-card">
      <h2 className="quote-form-title">{heading}</h2>
      <p className="quote-form-subtitle">{subtitle}</p>

      <form className="quote-form-grid" onSubmit={handleSubmit}>
        <div className="quote-field-row">
          <div className="quote-field">
            <label htmlFor="quote-name">Full Name *</label>
            <input
              id="quote-name"
              type="text"
              className="quote-input"
              placeholder="e.g. Tariq Mahmood"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              required
            />
          </div>

          <div className="quote-field">
            <label htmlFor="quote-phone">Phone / WhatsApp *</label>
            <input
              id="quote-phone"
              type="tel"
              className="quote-input"
              placeholder="0300-1234567"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              required
            />
          </div>
        </div>

        <div className="quote-field-row">
          <div className="quote-field">
            <label htmlFor="quote-city">City / Area *</label>
            <input
              id="quote-city"
              type="text"
              className="quote-input"
              placeholder="Lahore, Islamabad, Faisalabad..."
              value={city}
              onChange={(e) => {
                setCity(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              required
            />
          </div>

          <div className="quote-field">
            <label htmlFor="quote-business">Organization / Site Name (Optional)</label>
            <input
              id="quote-business"
              type="text"
              className="quote-input"
              placeholder="Home, Office, Clinic, or Apartment"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
        </div>

        <div className="quote-field">
          <label htmlFor="quote-capacity">System Model or Requirement *</label>
          <select
            id="quote-capacity"
            className="quote-select"
            value={capacityType}
            onChange={(e) => setCapacityType(e.target.value)}
          >
            {CAPACITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="quote-field">
          <label htmlFor="quote-req">Water Source, Approximate TDS &amp; Notes *</label>
          <textarea
            id="quote-req"
            rows={3}
            className="quote-textarea"
            placeholder="Share your water source (boring or municipal line), quantity needed, or questions for our team."
            value={requirement}
            onChange={(e) => {
              setRequirement(e.target.value)
              if (errorMsg) setErrorMsg('')
            }}
            required
          />
        </div>

        <TurnstileWidget onVerify={setTurnstileToken} />

        {errorMsg && <p className="quote-form-error">{errorMsg}</p>}

        {submittedRef && (
          <p className="quote-success-msg">
            Reference <strong>#{submittedRef}</strong> prepared and opened in WhatsApp for our Lahore desk.
          </p>
        )}

        <div className="quote-submit-row">
          <button type="submit" className="quote-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Sending Inquiry...' : 'Send Quotation on WhatsApp \u2192'}
          </button>
        </div>
      </form>
    </div>
  )
}

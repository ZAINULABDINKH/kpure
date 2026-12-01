'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AlertCircle, ArrowRight, Wrench } from 'lucide-react'
import TurnstileWidget from '@/components/common/TurnstileWidget'
import RequestConfirmationCard from '@/components/common/RequestConfirmationCard'
import { SERVICE_OPTIONS, makeRequestRef } from '@/lib/tickets'
import { isValidEmail, isValidPhone, normalizePhoneDigits } from '@/lib/validators'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0D2137] placeholder:text-slate-400 outline-none transition-all focus:border-[#0D2137] focus:ring-3 focus:ring-[#8FBCB0]/35'

const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-slate-700'

export default function ServiceRequestForm() {
  const searchParams = useSearchParams()
  const typeParam = searchParams.get('type')

  const validOptionIds = new Set(SERVICE_OPTIONS.map((opt) => opt.id))
  const urlCategory = validOptionIds.has(typeParam) ? typeParam : 'ro_maintenance'

  const [categoryOverride, setCategoryOverride] = useState(null)
  const category = categoryOverride ?? urlCategory
  const [relatedOrderRef, setRelatedOrderRef] = useState('')
  const [description, setDescription] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('Lahore')
  const [address, setAddress] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const selectedOption =
    SERVICE_OPTIONS.find((opt) => opt.id === category) || SERVICE_OPTIONS[0]

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const cleanName = fullName.trim()
    const cleanEmail = email.trim().toLowerCase()
    const cleanPhone = normalizePhoneDigits(phone)
    const cleanCity = city.trim()
    const cleanAddress = address.trim()
    const cleanDesc = description.trim()

    if (!cleanName) {
      setError('Please enter your Full Name.')
      return
    }
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setError('Please enter a valid Email Address or leave it blank.')
      return
    }
    if (!isValidPhone(cleanPhone)) {
      setError('Phone / WhatsApp Number must be strictly 11 digits (e.g. 03048205829).')
      return
    }
    if (!cleanCity) {
      setError('Please enter your City.')
      return
    }
    if (!cleanAddress) {
      setError('Please enter your Complete Service Address.')
      return
    }
    if (category === 'other_issue' && cleanDesc.length < 8) {
      setError('Please describe the RO issue (minimum 8 characters) for diagnostics.')
      return
    }

    setSubmitting(true)
    const requestRef = makeRequestRef('service')

    try {
      const res = await fetch('/api/services/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestRef,
          kind: 'service',
          category,
          relatedOrderRef: relatedOrderRef.trim(),
          description: cleanDesc,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
          customerCity: cleanCity,
          customerAddress: cleanAddress,
          companyWebsite: honeypot,
          turnstileToken,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success) {
        setError(json?.error || 'Could not submit service request. Please review your details.')
        return
      }
      setSubmittedRecord(json.data.request)
    } catch {
      setError('Network error submitting request. Please check your connection and retry.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleReset() {
    setSubmittedRecord(null)
    setDescription('')
    setRelatedOrderRef('')
    setError('')
  }

  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-[700px]">
        <RequestConfirmationCard
          record={submittedRecord}
          title="Service Visit Logged"
          subtitle="Share your reference on WhatsApp if you would like immediate slot confirmation from 91-A Ferozpur Road."
          onReset={handleReset}
          resetLabel="Book Another Visit"
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[780px]">
      <form
        onSubmit={handleSubmit}
        className="grid gap-7 rounded-2xl border border-[#cdd7d5] bg-white p-6 sm:p-8 shadow-sm"
      >
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          aria-hidden="true"
        />

        {/* Step 1: Select Service */}
        <section>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0D2137] text-xs font-bold text-white">
              1
            </span>
            <h2 className="m-0 text-base font-bold text-[#0D2137]">
              Select Required RO Service
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SERVICE_OPTIONS.map((opt) => {
              const active = category === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCategoryOverride(opt.id)
                    if (error) setError('')
                  }}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#0D2137] bg-[#8FBCB0]/15 ring-1 ring-[#0D2137]'
                      : 'border-slate-200 bg-white hover:border-[#8FBCB0]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D2137]">
                    <Wrench className="h-3.5 w-3.5 text-[#2c6b5e]" aria-hidden="true" />
                    <span>{opt.shortLabel}</span>
                  </span>
                  <span className="text-[13px] font-bold text-[#0D2137]">{opt.label}</span>
                  <span className="text-[11.5px] leading-relaxed text-slate-600">{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Step 2: Symptoms & Contact Info */}
        <section className="grid gap-4 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0D2137] text-xs font-bold text-white">
              2
            </span>
            <h2 className="m-0 text-base font-bold text-[#0D2137]">
              Service Location &amp; System Notes
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="srv-name" className={LABEL_CLASS}>
                Full Name *
              </label>
              <input
                id="srv-name"
                type="text"
                className={FIELD_CLASS}
                placeholder="e.g. Bilal Ahmed"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (error) setError('')
                }}
                required
              />
            </div>

            <div>
              <label htmlFor="srv-phone" className={LABEL_CLASS}>
                Phone / WhatsApp Number (11 Digits) *
              </label>
              <input
                id="srv-phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                pattern="\d{11}"
                className={`${FIELD_CLASS} tabular-nums`}
                placeholder="03048205829"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))
                  if (error) setError('')
                }}
                required
              />
            </div>

            <div>
              <label htmlFor="srv-city" className={LABEL_CLASS}>
                City *
              </label>
              <input
                id="srv-city"
                type="text"
                className={FIELD_CLASS}
                placeholder="Lahore"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value)
                  if (error) setError('')
                }}
                required
              />
            </div>

            <div>
              <label htmlFor="srv-order" className={LABEL_CLASS}>
                Order Ref / System Model (Optional)
              </label>
              <input
                id="srv-order"
                type="text"
                className={FIELD_CLASS}
                placeholder="e.g. ORD-KP-... or Wall Hanging 7-Stage"
                value={relatedOrderRef}
                onChange={(e) => setRelatedOrderRef(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="srv-email" className={LABEL_CLASS}>
                Email Address (Optional)
              </label>
              <input
                id="srv-email"
                type="email"
                className={FIELD_CLASS}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="srv-address" className={LABEL_CLASS}>
                Complete Street / Sector Address *
              </label>
              <textarea
                id="srv-address"
                rows={2}
                className={`${FIELD_CLASS} resize-none`}
                placeholder="House / Flat number, block, society or main road landmark"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value)
                  if (error) setError('')
                }}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="srv-desc" className={LABEL_CLASS}>
                {selectedOption.id === 'other_issue'
                  ? 'Describe Symptom or Issue * (Min 8 Characters)'
                  : 'Preferred Timing / Water Notes (Optional)'}
              </label>
              <textarea
                id="srv-desc"
                rows={3}
                className={`${FIELD_CLASS} resize-none`}
                placeholder="Share current TDS reading if known, last cartridge change date, or any low flow / pump observations."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  if (error) setError('')
                }}
                required={selectedOption.id === 'other_issue'}
              />
            </div>
          </div>
        </section>

        <TurnstileWidget onVerify={setTurnstileToken} />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="m-0 text-xs text-slate-500">
            Lahore branch field dispatch covers routine maintenance for KPure and compatible domestic RO units.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0D2137] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#8FBCB0] hover:text-[#0D2137] disabled:opacity-65 cursor-pointer"
          >
            <span>{submitting ? 'Submitting Request...' : 'Confirm Service Request'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  )
}

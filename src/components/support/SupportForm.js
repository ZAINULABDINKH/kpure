'use client'

import { useState } from 'react'
import { AlertCircle, ArrowRight, ChevronDown } from 'lucide-react'
import TurnstileWidget from '@/components/common/TurnstileWidget'
import { SUPPORT_TOPICS, makeRequestRef } from '@/lib/tickets'
import { isValidEmail, isValidPhone, normalizePhoneDigits } from '@/lib/validators'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0D2137] placeholder:text-slate-400 outline-none transition-all focus:border-[#0D2137] focus:ring-3 focus:ring-[#8FBCB0]/35'

const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-slate-700'

export default function SupportForm({ defaultTopic = 'technical_help', onSubmitted }) {
  const [category, setCategory] = useState(defaultTopic)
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

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const cleanName = fullName.trim()
    const cleanEmail = email.trim().toLowerCase()
    const cleanPhone = normalizePhoneDigits(phone)
    const cleanCity = city.trim()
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
    if (cleanDesc.length < 8) {
      setError('Please describe how our team can help (minimum 8 characters).')
      return
    }

    setSubmitting(true)
    const requestRef = makeRequestRef('support')

    try {
      const res = await fetch('/api/services/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestRef,
          kind: 'support',
          category,
          relatedOrderRef: relatedOrderRef.trim(),
          description: cleanDesc,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
          customerCity: cleanCity,
          customerAddress: address.trim(),
          companyWebsite: honeypot,
          turnstileToken,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success) {
        setError(json?.error || 'Could not submit inquiry. Please check your entries.')
        return
      }
      onSubmitted?.(json.data.request)
    } catch {
      setError('Network error submitting inquiry. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sup-topic" className={LABEL_CLASS}>
            Support Topic *
          </label>
          <div className="relative">
            <select
              id="sup-topic"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${FIELD_CLASS} appearance-none pr-9 cursor-pointer`}
            >
              {SUPPORT_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sup-order" className={LABEL_CLASS}>
            Order Reference (Optional)
          </label>
          <input
            id="sup-order"
            type="text"
            className={FIELD_CLASS}
            placeholder="e.g. ORD-KP-261201-ABCD"
            value={relatedOrderRef}
            onChange={(e) => setRelatedOrderRef(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sup-name" className={LABEL_CLASS}>
            Full Name *
          </label>
          <input
            id="sup-name"
            type="text"
            className={FIELD_CLASS}
            placeholder="e.g. Usman Tariq"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (error) setError('')
            }}
            required
          />
        </div>

        <div>
          <label htmlFor="sup-phone" className={LABEL_CLASS}>
            Phone / WhatsApp (11 Digits) *
          </label>
          <input
            id="sup-phone"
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
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sup-city" className={LABEL_CLASS}>
            City *
          </label>
          <input
            id="sup-city"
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
          <label htmlFor="sup-email" className={LABEL_CLASS}>
            Email Address (Optional)
          </label>
          <input
            id="sup-email"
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
      </div>

      <div>
        <label htmlFor="sup-address" className={LABEL_CLASS}>
          Area / Address (Optional)
        </label>
        <input
          id="sup-address"
          type="text"
          className={FIELD_CLASS}
          placeholder="Sector, colony, or delivery street"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="sup-desc" className={LABEL_CLASS}>
          How Can Our Desk Help? *
        </label>
        <textarea
          id="sup-desc"
          rows={3}
          className={`${FIELD_CLASS} resize-none`}
          placeholder="Describe your warranty question, installation issue, or courier concern (min 8 characters)."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value)
            if (error) setError('')
          }}
          required
        />
      </div>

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

      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D2137] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#8FBCB0] hover:text-[#0D2137] disabled:opacity-65 sm:w-auto cursor-pointer"
        >
          <span>{submitting ? 'Sending Inquiry...' : 'Submit Support Request'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

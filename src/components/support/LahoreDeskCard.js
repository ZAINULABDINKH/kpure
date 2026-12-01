'use client'

import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import IntentLink from '@/components/common/IntentLink'
import { SITE_INFO } from '@/lib/siteInfo'

function toTelHref(phoneDisplay) {
  const digits = String(phoneDisplay || '').replace(/\D/g, '')
  if (digits.startsWith('0')) {
    return `tel:+92${digits.slice(1)}`
  }
  return `tel:${digits}`
}

/**
 * Direct KPure Lahore Support Desk contact card for phone, landline, WhatsApp, and walk-in hours.
 */
export default function LahoreDeskCard() {
  const b = SITE_INFO.branch

  return (
    <div className="rounded-2xl border border-[#cdd7d5] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8FBCB0]/20 text-[#2c6b5e] ring-1 ring-[#8FBCB0]/40">
          <Phone className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="m-0 text-base font-bold text-[#0D2137]">KPure Lahore Support Desk</h2>
          <p className="mt-0.5 mb-0 text-xs text-slate-500">
            Direct assistance from our sales showroom &amp; water lab.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-[#f8fafb] p-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#2c6b5e]">
          {b.city}
        </div>
        <div className="mb-3 flex items-start gap-2 text-xs text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D2137]" aria-hidden="true" />
          <span className="leading-relaxed">{b.address}</span>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {b.phones.map((num) => (
            <a
              key={num}
              href={toTelHref(num)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0D2137] no-underline shadow-2xs transition-colors hover:border-[#0D2137] hover:bg-[#8FBCB0]/15 tabular-nums"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              <span>{num}</span>
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>{b.hours}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
        <a
          href={`${SITE_INFO.whatsappLink}?text=${encodeURIComponent(
            'Assalam-o-Alaikum KPure Lahore Support Desk, I need help with an RO system or order.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0D2137] px-4 py-2.5 text-xs font-bold text-white no-underline transition-colors hover:bg-[#8FBCB0] hover:text-[#0D2137]"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>WhatsApp {SITE_INFO.whatsappDisplay}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <a
          href={`mailto:${SITE_INFO.email}`}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:border-slate-300 hover:bg-slate-100/70"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#0D2137]" aria-hidden="true" />
            <span className="truncate">{SITE_INFO.email}</span>
          </span>
          <span className="text-[11px] font-bold text-[#2c6b5e]">Email</span>
        </a>

        <IntentLink
          href="/services/request"
          className="flex items-center justify-between rounded-xl border border-[#cdd7d5] bg-[#f8fafb] px-3.5 py-2.5 text-xs font-semibold text-[#0D2137] no-underline transition-colors hover:border-[#0D2137] hover:bg-[#8FBCB0]/15"
        >
          <span>Need doorstep RO maintenance?</span>
          <span className="inline-flex items-center gap-1 font-bold text-[#2c6b5e]">
            Book Visit
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </IntentLink>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Copy, MessageCircle, Plus } from 'lucide-react'
import IntentLink from '@/components/common/IntentLink'
import { SITE_INFO } from '@/lib/siteInfo'

/**
 * Shared confirmation card rendered after logging a service visit or support inquiry.
 */
export default function RequestConfirmationCard({
  record,
  title = 'Request Received',
  subtitle = 'Our KPure Lahore desk will confirm timing and assistance on WhatsApp shortly.',
  onReset,
  resetLabel = 'Submit Another Request',
  className = '',
}) {
  const [copied, setCopied] = useState(false)

  if (!record) return null

  const refCode = record.reference_number

  async function copyRef() {
    if (!refCode) return
    try {
      await navigator.clipboard.writeText(refCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard API restrictions
    }
  }

  const whatsappSummary = [
    `Assalam-o-Alaikum KPure Lahore Desk, I submitted a ${record.kind === 'support' ? 'support' : 'service'} request:`,
    '',
    `*Ref:* ${refCode}`,
    `*Topic:* ${record.category_label}`,
    `*Name:* ${record.customer_name}`,
    `*Phone:* ${record.customer_phone}`,
    `*City:* ${record.city}`,
    record.address ? `*Address:* ${record.address}` : null,
    record.related_order_ref ? `*Related Order:* ${record.related_order_ref}` : null,
    record.description ? `*Notes:* ${record.description}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const waUrl = `${SITE_INFO.whatsappLink}?text=${encodeURIComponent(whatsappSummary)}`

  return (
    <div
      className={`rounded-2xl border border-[#cdd7d5] bg-white p-6 sm:p-8 shadow-sm ${className}`.trim()}
    >
      <div className="mb-5 flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8FBCB0]/20 text-[#2c6b5e] ring-1 ring-[#8FBCB0]/50">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="m-0 text-xl font-bold tracking-tight text-[#0D2137]">{title}</h2>
          <p className="mt-1 mb-0 text-sm text-slate-600">{subtitle}</p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cdd7d5] bg-[#f8fafb] px-4 py-3.5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Reference Number
          </div>
          <div className="mt-0.5 text-lg font-extrabold tracking-tight text-[#0D2137] tabular-nums">
            {refCode}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-[#8FBCB0]/25 px-3 py-1 text-xs font-bold text-[#0D2137]">
            Logged with Lahore Desk
          </span>
          <button
            type="button"
            onClick={copyRef}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0D2137] hover:text-[#0D2137] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2c6b5e]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Ref
              </>
            )}
          </button>
        </div>
      </div>

      <dl className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-slate-500">Category</dt>
          <dd className="mt-0.5 font-bold text-[#0D2137]">{record.category_label}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">Customer Contact</dt>
          <dd className="mt-0.5 font-bold text-[#0D2137] tabular-nums">
            {record.customer_name} ({record.customer_phone})
          </dd>
        </div>
        <div className={record.related_order_ref ? '' : 'sm:col-span-2'}>
          <dt className="font-semibold text-slate-500">City &amp; Location</dt>
          <dd className="mt-0.5 font-medium text-slate-700">
            {record.city}
            {record.address ? ` — ${record.address}` : ''}
          </dd>
        </div>
        {record.related_order_ref && (
          <div>
            <dt className="font-semibold text-slate-500">Related Order</dt>
            <dd className="mt-0.5 font-bold text-[#0D2137] tabular-nums">
              {record.related_order_ref}
            </dd>
          </div>
        )}
        {record.description && (
          <div className="sm:col-span-2 border-t border-slate-100 pt-2.5">
            <dt className="font-semibold text-slate-500">Notes</dt>
            <dd className="mt-0.5 leading-relaxed text-slate-700">{record.description}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center gap-3">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D2137] px-5 py-3 text-xs font-bold text-white no-underline transition-colors hover:bg-[#8FBCB0] hover:text-[#0D2137]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Share Ref on WhatsApp</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        {typeof onReset === 'function' && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0D2137] hover:text-[#0D2137] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{resetLabel}</span>
          </button>
        )}

        <IntentLink
          href="/products"
          className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#2c6b5e] no-underline hover:underline"
        >
          View KPure Systems &rarr;
        </IntentLink>
      </div>
    </div>
  )
}

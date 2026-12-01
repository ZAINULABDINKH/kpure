'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import SupportForm from './SupportForm'
import LahoreDeskCard from './LahoreDeskCard'
import RequestConfirmationCard from '@/components/common/RequestConfirmationCard'

export default function SupportInteractiveClient({ faqs = [] }) {
  const [openFaq, setOpenFaq] = useState(0)
  const [submittedRecord, setSubmittedRecord] = useState(null)

  return (
    <>
      <section
        id="support-request-section"
        aria-label="Support Request Form and Lahore Contact Sidebar"
        className="mb-12 sm:mb-14 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8"
      >
        {/* Left Column (60%): Direct Support Form */}
        <div className="min-w-0 rounded-2xl border border-[#cdd7d5] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-slate-100 pb-5">
            <h2 className="m-0 text-xl font-bold tracking-tight text-[#0D2137]">
              Send a Technical or Order Support Request
            </h2>
            <p className="mt-1 mb-0 text-[13.5px] leading-relaxed text-slate-600">
              Share your system details, warranty question, or courier concern below. No login required — you get a confirmation reference immediately.
            </p>
          </div>

          {submittedRecord ? (
            <RequestConfirmationCard
              record={submittedRecord}
              title="Support Inquiry Received"
              subtitle="Our Lahore support team has your reference. Tap WhatsApp below if you want instant assistance."
              onReset={() => setSubmittedRecord(null)}
              resetLabel="Submit Another Inquiry"
              className="border-0 p-0 shadow-none sm:p-0"
            />
          ) : (
            <SupportForm onSubmitted={(record) => setSubmittedRecord(record)} />
          )}
        </div>

        {/* Right Column (40%): Lahore Desk Card */}
        <aside className="flex min-w-0 flex-col gap-5" aria-label="Direct Lahore Desk Contact">
          <LahoreDeskCard />
        </aside>
      </section>

      {/* Frequently Asked Questions */}
      {faqs.length > 0 && (
        <section className="pb-14 pt-2" aria-label="Frequently Asked Questions">
          <div className="mb-6">
            <div className="mb-2 inline-flex items-center rounded-full border border-[#8FBCB0]/60 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2c6b5e]">
              KPure Help Answers
            </div>
            <h2 className="m-0 text-2xl font-extrabold tracking-tight text-[#0D2137]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-[#cdd7d5] bg-white p-4 shadow-sm transition-colors hover:border-[#8FBCB0]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-start justify-between gap-3 border-none bg-transparent p-0 text-left"
                  >
                    <h3 className="m-0 flex items-start gap-2.5 text-[14px] font-bold leading-snug text-[#0D2137]">
                      <span className="mt-0.5 shrink-0 text-xs font-extrabold text-[#2c6b5e] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{faq.question}</span>
                    </h3>
                    <ChevronDown
                      className={`mt-0.5 h-4 w-4 shrink-0 text-[#0D2137] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 mb-0 pl-6 text-[13px] leading-relaxed text-slate-600">
                      {faq.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}

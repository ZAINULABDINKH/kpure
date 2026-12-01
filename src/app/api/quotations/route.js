import { NextResponse } from 'next/server'
import { getSupabase } from '@/lib/supabase'
import { verifyTurnstileToken } from '@/lib/cloudflare'
import {
  getClientIp,
  isRateLimited,
  isValidPhone,
  isValidReference,
  jsonError,
  makeReference,
  normalizePhoneDigits,
  readJsonBody,
} from '@/lib/apiGuard'

export const dynamic = 'force-dynamic'

function sanitizeText(val, maxLen = 300) {
  return String(val || '').trim().slice(0, maxLen)
}

export async function POST(request) {
  const clientIp = getClientIp(request)
  if (isRateLimited(`quotations:${clientIp}`)) {
    return jsonError('Too many requests. Please wait a few minutes and try again.', 429)
  }

  const body = await readJsonBody(request)
  if (!body) {
    return jsonError('Invalid request body.', 400)
  }

  if (body.companyWebsite) {
    return jsonError('Unable to process request.', 400)
  }

  const turnstile = await verifyTurnstileToken(body.turnstileToken, clientIp)
  if (!turnstile.ok) {
    return jsonError(turnstile.error || 'Security verification failed. Please retry.', 400)
  }

  try {
    const customerName = sanitizeText(body.customerName, 120)
    const businessName = sanitizeText(body.businessName, 160)
    const phone = normalizePhoneDigits(body.phone)
    const city = sanitizeText(body.city, 80)
    const capacityType = sanitizeText(body.capacityType, 140)
    const rawRequirement = sanitizeText(body.requirement, 1000)

    if (!customerName || !phone || !city || !rawRequirement) {
      return jsonError(
        'Please fill in your Name, Phone Number, City, and Water Requirement.',
        400
      )
    }

    if (!isValidPhone(phone)) {
      return jsonError(
        'Phone / WhatsApp number must be 11 digits (e.g. 03048205829).',
        400
      )
    }

    const fullRequirement = capacityType
      ? `[${capacityType}] ${rawRequirement}`
      : rawRequirement

    const quoteRef = isValidReference(body.quoteRef)
      ? String(body.quoteRef).trim().toUpperCase()
      : makeReference('QT')

    let savedToDb = false
    const supabase = getSupabase()
    if (supabase) {
      const { error } = await supabase.from('quotations').insert({
        quote_ref: quoteRef,
        customer_name: customerName,
        business_name: businessName || null,
        phone,
        city,
        requirement: fullRequirement,
        status: 'new',
      })
      if (error) {
        console.error('[kpure:quotations] Supabase insert skipped:', error.message)
      } else {
        savedToDb = true
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: { quoteRef, savedToDb },
        error: null,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    console.error('[kpure:quotations] Unexpected failure:', err)
    return jsonError('Unable to submit quotation request.', 500)
  }
}

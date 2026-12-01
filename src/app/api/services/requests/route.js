import { NextResponse } from 'next/server'
import { getSupabase } from '@/lib/supabase'
import { verifyTurnstileToken } from '@/lib/cloudflare'
import {
  getClientIp,
  isRateLimited,
  isValidEmail,
  isValidPhone,
  isValidReference,
  jsonError,
  normalizePhoneDigits,
  readJsonBody,
} from '@/lib/apiGuard'
import { SERVICE_OPTIONS, SUPPORT_TOPICS, makeRequestRef } from '@/lib/tickets'

export const dynamic = 'force-dynamic'

const ALL_CATEGORIES = [...SERVICE_OPTIONS, ...SUPPORT_TOPICS]
const CATEGORY_LABEL_MAP = Object.fromEntries(ALL_CATEGORIES.map((item) => [item.id, item.label]))

function cleanText(val, maxLen = 500) {
  return String(val || '').trim().slice(0, maxLen)
}

export async function POST(request) {
  const clientIp = getClientIp(request)
  if (isRateLimited(`service-request:${clientIp}`)) {
    return jsonError('Too many requests. Please wait a few minutes and try again.', 429)
  }

  const body = await readJsonBody(request)
  if (!body) {
    return jsonError('Invalid JSON payload.', 400)
  }

  if (body.companyWebsite) {
    return jsonError('Unable to process request.', 400)
  }

  const turnstile = await verifyTurnstileToken(body.turnstileToken, clientIp)
  if (!turnstile.ok) {
    return jsonError(turnstile.error || 'Security verification failed. Please retry.', 400)
  }

  try {
    const kind = body.kind === 'support' ? 'support' : 'service'
    const rawCategory = cleanText(body.category, 60)
    const fallbackCategory = kind === 'support' ? 'technical_help' : 'ro_maintenance'
    const category = CATEGORY_LABEL_MAP[rawCategory] ? rawCategory : fallbackCategory
    const description = cleanText(body.description, 1000)
    const relatedOrderRef = cleanText(body.relatedOrderRef, 40) || null

    if ((category === 'other_issue' || kind === 'support') && description.length < 8) {
      return jsonError(
        'Please describe your water issue or inquiry (minimum 8 characters) so our Lahore desk can assist.',
        400
      )
    }

    const customerName = cleanText(body.customerName, 120)
    const customerEmail = cleanText(body.customerEmail, 160).toLowerCase()
    const customerPhone = normalizePhoneDigits(body.customerPhone)
    const customerCity = cleanText(body.customerCity, 80)
    const customerAddress = cleanText(body.customerAddress, 400)

    if (!customerName) {
      return jsonError('Please enter your Full Name.', 400)
    }
    if (customerEmail && !isValidEmail(customerEmail)) {
      return jsonError('Please enter a valid Email Address.', 400)
    }
    if (!customerPhone || !isValidPhone(customerPhone)) {
      return jsonError(
        'Phone / WhatsApp Number must be strictly 11 digits (e.g. 03048205829).',
        400
      )
    }
    if (!customerCity) {
      return jsonError('Please enter your City.', 400)
    }
    if (kind === 'service' && !customerAddress) {
      return jsonError('Please enter your Service Address.', 400)
    }

    const referenceNumber = isValidReference(body.requestRef)
      ? String(body.requestRef).trim().toUpperCase()
      : makeRequestRef(kind)

    const requestRecord = {
      reference_number: referenceNumber,
      kind,
      category,
      category_label: CATEGORY_LABEL_MAP[category],
      description,
      related_order_ref: relatedOrderRef,
      customer_name: customerName,
      customer_email: customerEmail || null,
      customer_phone: customerPhone,
      city: customerCity,
      address: customerAddress || null,
      created_at: new Date().toISOString(),
    }

    let savedToDb = false
    const supabase = getSupabase()
    if (supabase) {
      const { error } = await supabase.from('service_requests').insert({
        reference_number: requestRecord.reference_number,
        kind: requestRecord.kind,
        category: requestRecord.category,
        description: requestRecord.description || null,
        related_order_ref: requestRecord.related_order_ref,
        customer_name: requestRecord.customer_name,
        customer_email: requestRecord.customer_email,
        customer_phone: requestRecord.customer_phone,
        city: requestRecord.city,
        address: requestRecord.address,
        status: 'new',
      })
      if (error) {
        console.error('[kpure:service-request] Supabase insert skipped:', error.message)
      } else {
        savedToDb = true
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          request: requestRecord,
          savedToDb,
        },
        error: null,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    console.error('[kpure:service-request] Unexpected failure:', err)
    return jsonError('Unable to submit service request.', 500)
  }
}

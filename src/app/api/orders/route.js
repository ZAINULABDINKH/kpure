import { NextResponse } from 'next/server'
import { getProductPriceById } from '@/lib/catalog'
import { getSupabase } from '@/lib/supabase'
import { verifyTurnstileToken } from '@/lib/cloudflare'
import {
  getClientIp,
  isRateLimited,
  isValidEmail,
  isValidPhone,
  isValidPostalCode,
  isValidReference,
  jsonError,
  normalizePhoneDigits,
  readJsonBody,
} from '@/lib/apiGuard'
import { makeOrderReference } from '@/lib/reference'

export const dynamic = 'force-dynamic'

function sanitizeText(val, maxLen = 250) {
  return String(val || '').trim().slice(0, maxLen)
}

const VALID_PAYMENT_METHODS = new Set(['cod', 'bank_transfer'])

export async function POST(request) {
  const clientIp = getClientIp(request)
  if (isRateLimited(`orders:${clientIp}`)) {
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
    const customerEmail = sanitizeText(body.customerEmail, 160).toLowerCase()
    const customerPhone = normalizePhoneDigits(body.customerPhone)
    const customerCity = sanitizeText(body.customerCity, 80)
    const customerPostalCode = sanitizeText(body.customerPostalCode || body.postalCode, 20)
    const customerAddress = sanitizeText(body.customerAddress, 400)
    const rawMethod = String(body.paymentMethod || '').trim().toLowerCase()
    const paymentMethod = VALID_PAYMENT_METHODS.has(rawMethod) ? rawMethod : 'cod'
    const transactionRef = sanitizeText(body.transactionRef, 80) || null
    const orderNotes = sanitizeText(body.orderNotes || body.notes, 500)
    const rawItems = Array.isArray(body.items) ? body.items : []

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
      return jsonError('Please enter your Delivery City.', 400)
    }
    if (!customerPostalCode || !isValidPostalCode(customerPostalCode)) {
      return jsonError('Please enter a valid Postal / ZIP Code (4–10 characters).', 400)
    }
    if (!customerAddress) {
      return jsonError('Please enter your Complete Delivery Address.', 400)
    }
    if (rawItems.length === 0) {
      return jsonError('Your cart is empty.', 400)
    }

    // Enforce server-side KPure catalog pricing (never trust client price values).
    const sanitizedItems = []
    for (const item of rawItems.slice(0, 50)) {
      const trusted = getProductPriceById(item?.id)
      if (!trusted) continue
      const quantity = Math.max(1, Math.min(99, Math.floor(Number(item?.quantity)) || 1))
      sanitizedItems.push({
        id: trusted.id,
        sku: trusted.sku,
        title: trusted.title,
        price: trusted.price,
        quantity,
      })
    }

    if (sanitizedItems.length === 0) {
      return jsonError('None of the selected KPure items could be verified. Please refresh your cart.', 400)
    }

    const totalAmount = sanitizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const orderNumber = isValidReference(body.orderNumber)
      ? String(body.orderNumber).trim().toUpperCase()
      : makeOrderReference()

    let savedToDb = false
    const supabase = getSupabase()
    if (supabase) {
      const { error } = await supabase.from('orders').insert({
        order_number: orderNumber,
        customer_name: customerName,
        customer_email: customerEmail || null,
        customer_phone: customerPhone,
        customer_city: customerCity,
        customer_postal_code: customerPostalCode,
        customer_address: customerAddress,
        payment_method: paymentMethod,
        transaction_ref: transactionRef,
        notes: orderNotes || null,
        items: sanitizedItems,
        total_amount: totalAmount,
        status: 'pending_confirmation',
      })
      if (error) {
        console.error('[kpure:orders] Supabase insert skipped:', error.message)
      } else {
        savedToDb = true
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          orderNumber,
          totalAmount,
          paymentMethod,
          transactionRef,
          items: sanitizedItems,
          savedToDb,
          createdAt: new Date().toISOString(),
        },
        error: null,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    console.error('[kpure:orders] Unexpected failure:', err)
    return jsonError('Unable to place order right now. Please try again.', 500)
  }
}

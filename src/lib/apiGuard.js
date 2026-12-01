import { NextResponse } from 'next/server'

const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 60
const MAX_JSON_BYTES = 128 * 1024
const MAX_TRACKED_IPS = 5000
const hits = new Map()

export function getClientIp(request) {
  const cfIp = request.headers.get('cf-connecting-ip')
  if (cfIp) return cfIp.trim()
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}

export function isRateLimited(key, now = Date.now()) {
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS)

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    hits.set(key, recent)
    return true
  }

  hits.set(key, [...recent, now])

  if (hits.size > MAX_TRACKED_IPS) {
    for (const [ip, stamps] of hits) {
      if (!stamps.some((t) => now - t < WINDOW_MS)) hits.delete(ip)
    }
  }
  return false
}

export function jsonError(message, status) {
  return NextResponse.json({ success: false, data: null, error: message }, { status })
}

export async function readJsonBody(request) {
  try {
    const rawText = await request.text()
    if (!rawText || Buffer.byteLength(rawText, 'utf8') > MAX_JSON_BYTES) {
      return null
    }
    const body = JSON.parse(rawText)
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}

export {
  normalizePhoneDigits,
  isValidPhone,
  isValidEmail,
  isValidPostalCode,
} from './validators.js'

export { makeReference, isValidReference } from './reference.js'

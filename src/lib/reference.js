/**
 * Collision-resistant reference number generators for KPure orders, quotations, and tickets.
 */

export function makeReference(prefix = 'KP') {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `${prefix}-${Date.now().toString().slice(-6)}${random}`
}

const REFERENCE_PATTERN = /^[A-Z]{2,4}-[A-Z0-9-]{4,24}$/i

export function isValidReference(value) {
  return REFERENCE_PATTERN.test(String(value || '').trim())
}

export function makeOrderReference() {
  const dt = new Date(Date.now() + 5 * 60 * 60 * 1000)
  const yy = String(dt.getUTCFullYear()).slice(-2)
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(dt.getUTCDate()).padStart(2, '0')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')
  return `ORD-KP-${yy}${mm}${dd}-${rand}`
}

/**
 * Shared client and server input validation helpers.
 */

export function normalizePhoneDigits(value) {
  return String(value || '').trim().replace(/[\s-]/g, '')
}

/** Accepts strictly 11-digit Pakistani mobile/WhatsApp numbers (03XXXXXXXXX). */
export function isValidPhone(value) {
  const digits = normalizePhoneDigits(value)
  return /^\d{11}$/.test(digits)
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim())
}

export function isValidPostalCode(value) {
  return /^[a-zA-Z0-9\s-]{4,10}$/.test(String(value || '').trim())
}

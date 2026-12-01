/**
 * Connection-aware prefetch gate so slow mobile networks stay responsive.
 */

export function getNetworkProfile() {
  if (typeof navigator === 'undefined') {
    return { isConstrained: false, isSlow: false }
  }
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (!conn) return { isConstrained: false, isSlow: false }

  const saveData = Boolean(conn.saveData)
  const effectiveType = String(conn.effectiveType || '').toLowerCase()
  const isSlow = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g'
  return {
    isConstrained: saveData || effectiveType === 'slow-2g' || effectiveType === '2g',
    isSlow,
  }
}

export function shouldPrefetchOnHover() {
  const { isConstrained, isSlow } = getNetworkProfile()
  return !isConstrained && !isSlow
}

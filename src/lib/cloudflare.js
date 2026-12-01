/**
 * Cloudflare integration utilities:
 * - R2 configuration check & S3-compatible endpoint derivation
 * - Turnstile server-side token verification (gracefully inactive until keys are set)
 * - Web Analytics beacon helper
 */

export function getCloudflareR2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim()
  const endpoint =
    (process.env.R2_ENDPOINT || '').trim() ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '')
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim()
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim()
  const bucket = (process.env.R2_BUCKET_NAME || '').trim()
  const publicBase = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').trim().replace(/\/+$/, '')

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !publicBase) {
    return null
  }
  return { accountId, endpoint, accessKeyId, secretAccessKey, bucket, publicBase }
}

export function getTurnstileSiteKey() {
  return (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '').trim()
}

export function isTurnstileConfigured() {
  return Boolean(getTurnstileSiteKey() && (process.env.TURNSTILE_SECRET_KEY || '').trim())
}

export function getCloudflareBeaconToken() {
  return (process.env.NEXT_PUBLIC_CLOUDFLARE_BEACON_TOKEN || '').trim()
}

/**
 * Verifies a Cloudflare Turnstile response token when TURNSTILE_SECRET_KEY is configured.
 * If Turnstile keys are not yet configured, returns `{ ok: true, skipped: true }`.
 */
export async function verifyTurnstileToken(token, remoteIp = '') {
  const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim()
  if (!secret) {
    return { ok: true, skipped: true }
  }

  const cleanToken = String(token || '').trim()
  if (!cleanToken) {
    return { ok: false, skipped: false, error: 'Please complete the security verification check.' }
  }

  try {
    const form = new URLSearchParams()
    form.set('secret', secret)
    form.set('response', cleanToken)
    if (remoteIp && remoteIp !== 'unknown') {
      form.set('remoteip', remoteIp)
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    })
    const data = await res.json().catch(() => null)
    if (res.ok && data?.success) {
      return { ok: true, skipped: false }
    }
    return {
      ok: false,
      skipped: false,
      error: 'Verification check expired or failed. Please try again.',
    }
  } catch {
    return {
      ok: false,
      skipped: false,
      error: 'Unable to verify Cloudflare security check right now.',
    }
  }
}

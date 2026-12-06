/**
 * Pure capability tiering and 2.5D / perspective math helpers for KPure landing optics.
 */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function isSafariOnlyUa(userAgent = '') {
  if (!userAgent) return false
  const ua = String(userAgent)
  const hasSafari = /Safari/i.test(ua)
  const isChromiumOrOther = /Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android/i.test(ua)
  return hasSafari && !isChromiumOrOther
}

/**
 * Resolves device optical rendering tier and fallback gates cleanly without mutating input.
 */
export function resolveOpticalTier(env = {}) {
  const width = Number.isFinite(env.width) ? env.width : 1280
  const cpuCores = Number.isFinite(env.hardwareConcurrency) ? env.hardwareConcurrency : 8
  const memGb = typeof env.deviceMemory === 'number' && Number.isFinite(env.deviceMemory)
    ? env.deviceMemory
    : 8
  const prefersReducedMotion = Boolean(env.prefersReducedMotion)
  const saveData = Boolean(env.saveData)
  const hasWebGL2 = env.hasWebGL2 !== false
  const allowSvgBackdropFilter = !isSafariOnlyUa(env.userAgent)

  if (prefersReducedMotion || saveData) {
    return {
      tier: 'lite',
      allowWebGL: false,
      allowPinning: false,
      allowCss3D: false,
      allowSvgBackdropFilter: false,
      maxDpr: 1,
      particleCount: 0,
    }
  }

  if (width <= 767 || cpuCores <= 4 || memGb <= 4 || !hasWebGL2) {
    return {
      tier: 'balanced',
      allowWebGL: false,
      allowPinning: false,
      allowCss3D: width > 560,
      allowSvgBackdropFilter: false,
      maxDpr: 1.25,
      particleCount: 0,
    }
  }

  return {
    tier: 'cinematic',
    allowWebGL: true,
    allowPinning: true,
    allowCss3D: true,
    allowSvgBackdropFilter,
    maxDpr: 1.75,
    particleCount: 220,
  }
}

/**
 * Checks whether the current browser can allocate a working WebGL2 context,
 * caching the probe result and immediately releasing the probe GPU context.
 */
let cachedWebGL2Support = null

export function detectWebGL2Support() {
  if (cachedWebGL2Support !== null) return cachedWebGL2Support
  if (typeof document === 'undefined') return false
  try {
    const probe = document.createElement('canvas')
    const gl = probe.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    cachedWebGL2Support = Boolean(gl)
    if (gl && typeof gl.getExtension === 'function') {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    return cachedWebGL2Support
  } catch {
    cachedWebGL2Support = false
    return false
  }
}

/**
 * Shared client helper to resolve the active device's optical tier cleanly.
 * Uses explicit `html[data-force-lite="1"]` rather than OS `prefers-reduced-motion`
 * (so Windows `MinAnimate=0` never silently disables brand animations).
 */
export function resolveClientOpticalTier({ includeWebGL = true } = {}) {
  if (typeof window === 'undefined') {
    return resolveOpticalTier({ hasWebGL2: false })
  }
  const nav = typeof navigator !== 'undefined' ? navigator : {}
  const forceLite =
    typeof document !== 'undefined' && document.documentElement?.dataset?.forceLite === '1'
  const rawCores = nav.hardwareConcurrency || 8
  const rawMem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8
  return resolveOpticalTier({
    width: window.innerWidth,
    hardwareConcurrency: rawCores > 2 ? Math.max(8, rawCores) : rawCores,
    deviceMemory: rawMem > 2 ? Math.max(8, rawMem) : rawMem,
    prefersReducedMotion: forceLite,
    saveData: false,
    hasWebGL2: includeWebGL ? detectWebGL2Support() : true,
    userAgent: nav.userAgent || '',
  })
}

/**
 * Projects a 3D tunnel particle using 1/(z - cameraZ) perspective math and
 * simulates Stage-4 osmotic radial rejection of 2000 ppm feed contaminants.
 */
export function projectTunnelParticle(particle, cameraZ = 0, barrierZ = 3.5) {
  const dz = Math.max(0.25, particle.z - cameraZ)
  const scale = 1 / dz
  const baseX = particle.x || 0
  const baseY = particle.y || 0
  const isContaminant = Boolean(particle.isContaminant)

  const hitsOsmoticBarrier = isContaminant && particle.z <= barrierZ
  let radialX = baseX
  let radialY = baseY

  if (hitsOsmoticBarrier) {
    const penetration = clamp(barrierZ - particle.z, 0, 3)
    const deflectFactor = 1.45 + penetration * 0.65
    if (Math.abs(baseX) < 1e-4 && Math.abs(baseY) < 1e-4) {
      radialX = 0.45 * deflectFactor
      radialY = 0.18 * deflectFactor
    } else {
      radialX = baseX * deflectFactor
      radialY = baseY * deflectFactor
    }
  }

  const baseRadius = isContaminant ? 3.4 : 2.6
  const radius = Math.max(1.1, baseRadius * scale)
  const fadeNear = clamp((dz - 0.25) / 0.85, 0, 1)
  const fadeFar = clamp((7.5 - dz) / 2.2, 0.1, 1)

  return {
    screenX: radialX * scale,
    screenY: radialY * scale,
    radius,
    scale,
    alpha: Number((fadeNear * fadeFar).toFixed(3)),
    radialX,
    radialY,
    isRejected: hitsOsmoticBarrier,
  }
}

/**
 * Computes normalized CSS 3D cylinder coordinates for a spec card around a vertical ring.
 */
export function computeCylinderCardTransform({
  index,
  total = 12,
  angleOffsetDeg = 0,
  radius = 480,
}) {
  const safeTotal = Math.max(1, total)
  const step = 360 / safeTotal
  const rawAngle = index * step + angleOffsetDeg
  const normalizedDeg = ((((rawAngle % 360) + 540) % 360) - 180)
  const absDeg = Math.abs(normalizedDeg)
  const isFocal = absDeg <= step * 0.5 + 0.001
  const cosAngle = Math.cos((normalizedDeg * Math.PI) / 180)

  const opacity = isFocal
    ? 1
    : absDeg > 105
      ? 0.08
      : Number(Math.max(0.16, Math.pow(Math.max(0, cosAngle), 0.78)).toFixed(3))

  const blurPx = isFocal
    ? 0
    : Number(clamp((absDeg - step * 0.5) * 0.042, 0.3, 4.8).toFixed(2))

  const scale = isFocal
    ? 1.04
    : Number(clamp(0.84 + Math.max(0, cosAngle) * 0.16, 0.82, 1).toFixed(3))

  return {
    rotateYDeg: normalizedDeg,
    translateZ: radius,
    opacity,
    blurPx,
    scale,
    isFocal,
  }
}

/**
 * Computes Z-axis cinema rack-focus transforms for an Expertise glass portal.
 */
export function computeRackFocusPortal({
  index,
  activeFloatIndex = 0,
  total = 5,
}) {
  const dist = index - activeFloatIndex
  const absDist = Math.abs(dist)
  const translateZ = Number((-absDist * 96).toFixed(2))
  const blurPx = absDist < 0.06 ? 0 : Number(clamp(absDist * 1.9, 0.2, 6.5).toFixed(2))
  const opacity = absDist < 0.06 ? 1 : Number(clamp(1 - absDist * 0.25, 0.28, 0.96).toFixed(3))
  const zIndex = Math.max(1, Math.round(total * 10 - absDist * 10))

  return {
    translateXPercent: Number((dist * 54).toFixed(2)),
    translateZ,
    rotateYDeg: Number(clamp(-dist * 10, -24, 24).toFixed(2)),
    blurPx,
    opacity,
    zIndex,
    isActive: absDist < 0.45,
  }
}

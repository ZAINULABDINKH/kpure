import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import {
  resolveOpticalTier,
  resolveClientOpticalTier,
  detectWebGL2Support,
  projectTunnelParticle,
  computeCylinderCardTransform,
  computeRackFocusPortal,
} from '../src/lib/opticalCapability.js'
import {
  mountHeroDepthStage,
  mountWaterTableRipples,
} from '../src/lib/webgl2Shaders.js'

const ROOT_DIR = process.cwd()
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const HOME_COMPONENTS_DIR = path.join(ROOT_DIR, 'src', 'components', 'home')

test('resolveOpticalTier classifies lite, balanced, cinematic, and Safari SVG fallback cleanly', () => {
  const input = {
    width: 1440,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    prefersReducedMotion: true,
    saveData: false,
    hasWebGL2: true,
    userAgent: 'Mozilla/5.0 Chrome/126.0',
  }
  const snapshot = { ...input }

  const reducedTier = resolveOpticalTier(input)
  assert.deepEqual(input, snapshot)
  assert.equal(reducedTier.tier, 'lite')
  assert.equal(reducedTier.allowWebGL, false)
  assert.equal(reducedTier.allowPinning, false)
  assert.equal(reducedTier.allowCss3D, false)
  assert.equal(reducedTier.particleCount, 0)

  const saveDataTier = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    saveData: true,
  })
  assert.equal(saveDataTier.tier, 'lite')
  assert.equal(saveDataTier.allowWebGL, false)

  const narrowBalanced = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    width: 390,
  })
  assert.equal(narrowBalanced.tier, 'balanced')
  assert.equal(narrowBalanced.allowWebGL, false)
  assert.equal(narrowBalanced.allowPinning, false)

  const lowCpuBalanced = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    hardwareConcurrency: 4,
  })
  assert.equal(lowCpuBalanced.tier, 'balanced')

  const lowMemBalanced = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    deviceMemory: 4,
  })
  assert.equal(lowMemBalanced.tier, 'balanced')

  const noGlBalanced = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    hasWebGL2: false,
  })
  assert.equal(noGlBalanced.tier, 'balanced')

  const chromeCinematic = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
  })
  assert.equal(chromeCinematic.tier, 'cinematic')
  assert.equal(chromeCinematic.allowWebGL, true)
  assert.equal(chromeCinematic.allowPinning, true)
  assert.equal(chromeCinematic.allowCss3D, true)
  assert.equal(chromeCinematic.maxDpr, 1.75)
  assert.equal(chromeCinematic.allowSvgBackdropFilter, true)

  const safariCinematic = resolveOpticalTier({
    ...input,
    prefersReducedMotion: false,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
  })
  assert.equal(safariCinematic.tier, 'cinematic')
  assert.equal(safariCinematic.allowSvgBackdropFilter, false)
})

test('projectTunnelParticle uses 1/(z - cameraZ) perspective and deflects contaminants at Stage 4 barrier', () => {
  const near = projectTunnelParticle(
    { x: 0.12, y: 0.04, z: 1.5, isContaminant: false },
    0,
    3.5
  )
  const far = projectTunnelParticle(
    { x: 0.12, y: 0.04, z: 4.5, isContaminant: false },
    0,
    3.5
  )
  assert.ok(near.radius > far.radius)
  assert.ok(Math.abs(near.screenX) > Math.abs(far.screenX))
  assert.equal(near.isRejected, false)

  const contaminant = { x: 0.08, y: 0.06, z: 3.2, isContaminant: true }
  const contaminantCopy = { ...contaminant }
  const deflected = projectTunnelParticle(contaminant, 0, 3.5)
  assert.deepEqual(contaminant, contaminantCopy)
  assert.equal(deflected.isRejected, true)
  assert.ok(Math.hypot(deflected.radialX, deflected.radialY) > Math.hypot(contaminant.x, contaminant.y))

  const purified = projectTunnelParticle(
    { x: 0.08, y: 0.06, z: 3.2, isContaminant: false },
    0,
    3.5
  )
  assert.equal(purified.isRejected, false)
})

test('computeCylinderCardTransform positions 12 cards at 30 deg steps and blurs rear cards', () => {
  const front = computeCylinderCardTransform({ index: 0, total: 12, angleOffsetDeg: 0, radius: 480 })
  const neighbor = computeCylinderCardTransform({ index: 1, total: 12, angleOffsetDeg: 0, radius: 480 })
  const rear = computeCylinderCardTransform({ index: 6, total: 12, angleOffsetDeg: 0, radius: 480 })

  assert.equal(front.rotateYDeg, 0)
  assert.equal(front.translateZ, 480)
  assert.equal(front.isFocal, true)
  assert.equal(front.opacity, 1)
  assert.equal(front.blurPx, 0)

  assert.equal(neighbor.rotateYDeg - front.rotateYDeg, 30)
  assert.equal(neighbor.isFocal, false)
  assert.ok(rear.opacity < front.opacity)
  assert.ok(rear.blurPx > 0)
})

test('computeRackFocusPortal focuses active portal and pushes distant portals into Z blur', () => {
  const active = computeRackFocusPortal({ index: 2, activeFloatIndex: 2, total: 5 })
  const distant = computeRackFocusPortal({ index: 4, activeFloatIndex: 2, total: 5 })

  assert.equal(active.blurPx, 0)
  assert.equal(active.translateZ, 0)
  assert.ok(active.zIndex > distant.zIndex)
  assert.ok(distant.translateZ < 0)
  assert.ok(distant.blurPx > 0)
  assert.ok(distant.opacity < active.opacity)
})

test('optical depth map WebP assets exist and retired template IDs are absent from home components', () => {
  const standDepth = path.join(PUBLIC_DIR, 'images', 'products', 'kpure', 'stand-gauge', '02-front-stand-depth-960.webp')
  const wallDepth = path.join(PUBLIC_DIR, 'images', 'products', 'kpure', 'wall-hanging', '02-front-wall-mount-depth-960.webp')

  assert.ok(fs.existsSync(standDepth), `Missing generated depth map ${standDepth}`)
  assert.ok(fs.existsSync(wallDepth), `Missing generated depth map ${wallDepth}`)
  assert.ok(fs.statSync(standDepth).size > 2000, 'Stand depth map must exceed 2000 bytes')
  assert.ok(fs.statSync(wallDepth).size > 2000, 'Wall mount depth map must exceed 2000 bytes')

  const retiredIds = [
    'reel-blob-shape',
    'reel-play-btn',
    'reel-ribbon-path',
    'expertise-ribbon-path',
    'brands-deco-blob',
  ]

  const files = fs.readdirSync(HOME_COMPONENTS_DIR).filter((f) => f.endsWith('.js'))
  for (const file of files) {
    const content = fs.readFileSync(path.join(HOME_COMPONENTS_DIR, file), 'utf8')
    for (const id of retiredIds) {
      assert.equal(content.includes(id), false, `Retired ID "${id}" still present in ${file}`)
    }
  }
})

function createMockGlHarness() {
  const stats = {
    getContextCalls: 0,
    loseContextCalls: 0,
    texturesCreated: 0,
    texturesDeleted: 0,
    fbosCreated: 0,
    fbosDeleted: 0,
    programsCreated: 0,
    programsDeleted: 0,
    vaosDeleted: 0,
    vbosDeleted: 0,
    contextLostFlag: false,
  }

  const gl = {
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    ARRAY_BUFFER: 0x8892,
    STATIC_DRAW: 0x88e4,
    FLOAT: 0x1406,
    TEXTURE_2D: 0x0de1,
    TEXTURE0: 0x84c0,
    TEXTURE1: 0x84c1,
    UNPACK_FLIP_Y_WEBGL: 0x9240,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_MAG_FILTER: 0x2800,
    CLAMP_TO_EDGE: 0x812f,
    LINEAR: 0x2601,
    RGBA: 0x1908,
    UNSIGNED_BYTE: 0x1401,
    FRAMEBUFFER: 0x8d40,
    COLOR_ATTACHMENT0: 0x8ce0,
    FRAMEBUFFER_COMPLETE: 0x8cd5,
    COLOR_BUFFER_BIT: 0x4000,
    TRIANGLES: 0x0004,
    isContextLost: () => stats.contextLostFlag,
    getExtension: (name) => (name === 'WEBGL_lose_context'
      ? { loseContext: () => { stats.loseContextCalls += 1 } }
      : null),
    createShader: () => ({}),
    shaderSource: () => {},
    compileShader: () => {},
    getShaderParameter: () => true,
    deleteShader: () => {},
    createProgram: () => {
      stats.programsCreated += 1
      return { id: stats.programsCreated }
    },
    attachShader: () => {},
    linkProgram: () => {},
    getProgramParameter: () => true,
    deleteProgram: () => { stats.programsDeleted += 1 },
    createVertexArray: () => ({}),
    bindVertexArray: () => {},
    deleteVertexArray: () => { stats.vaosDeleted += 1 },
    createBuffer: () => ({}),
    bindBuffer: () => {},
    bufferData: () => {},
    deleteBuffer: () => { stats.vbosDeleted += 1 },
    getAttribLocation: () => 0,
    enableVertexAttribArray: () => {},
    vertexAttribPointer: () => {},
    getUniformLocation: (_p, n) => n,
    createTexture: () => {
      stats.texturesCreated += 1
      return { id: stats.texturesCreated }
    },
    bindTexture: () => {},
    pixelStorei: () => {},
    texParameteri: () => {},
    texImage2D: () => {},
    deleteTexture: () => { stats.texturesDeleted += 1 },
    createFramebuffer: () => {
      stats.fbosCreated += 1
      return { id: stats.fbosCreated }
    },
    bindFramebuffer: () => {},
    framebufferTexture2D: () => {},
    checkFramebufferStatus: () => 0x8cd5,
    deleteFramebuffer: () => { stats.fbosDeleted += 1 },
    viewport: () => {},
    clearColor: () => {},
    clear: () => {},
    useProgram: () => {},
    activeTexture: () => {},
    uniform1i: () => {},
    uniform1f: () => {},
    uniform2f: () => {},
    drawArrays: () => {},
  }

  const createMockCanvas = () => {
    const listeners = new Map()
    return {
      width: 0,
      height: 0,
      clientWidth: 480,
      clientHeight: 560,
      dataset: {},
      getContext: (type) => {
        stats.getContextCalls += 1
        return type === 'webgl2' ? gl : null
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, new Set())
        listeners.get(ev).add(fn)
      },
      removeEventListener: (ev, fn) => {
        listeners.get(ev)?.delete(fn)
      },
      dispatchEvent: (ev) => {
        listeners.get(ev.type)?.forEach((fn) => fn(ev))
      },
    }
  }

  return { stats, createMockCanvas }
}

test('detectWebGL2Support caches result and releases probe context via WEBGL_lose_context', () => {
  const prevDoc = globalThis.document
  const { stats, createMockCanvas } = createMockGlHarness()
  globalThis.document = { createElement: () => createMockCanvas() }

  try {
    const first = detectWebGL2Support()
    const second = detectWebGL2Support()
    assert.equal(first, true)
    assert.equal(second, true)
    assert.equal(stats.getContextCalls, 1)
    assert.equal(stats.loseContextCalls, 1)
  } finally {
    globalThis.document = prevDoc
  }
})

test('mountHeroDepthStage cleans partial texture failure and handles context loss/restoration', async () => {
  const prevWin = globalThis.window
  const prevImg = globalThis.Image
  const prevRaf = globalThis.requestAnimationFrame
  const prevCaf = globalThis.cancelAnimationFrame
  const { stats, createMockCanvas } = createMockGlHarness()

  let rafSeq = 1
  globalThis.window = { devicePixelRatio: 1, addEventListener: () => {}, removeEventListener: () => {} }
  globalThis.requestAnimationFrame = () => rafSeq++
  globalThis.cancelAnimationFrame = () => {}

  class MockImagePartialFail {
    set src(url) {
      queueMicrotask(() => {
        if (url.includes('depth')) this.onerror?.(new Error('404'))
        else this.onload?.()
      })
    }
  }

  globalThis.Image = MockImagePartialFail
  try {
    const canvas = createMockCanvas()
    const partialCtrl = mountHeroDepthStage(canvas, { photoUrl: '/a.webp', depthUrl: '/a-depth.webp' })
    await new Promise((r) => setTimeout(r, 20))
    assert.equal(stats.texturesCreated, 1)
    assert.equal(stats.texturesDeleted, 1)
    assert.equal(canvas.dataset.shaderReady, undefined)
    partialCtrl.destroy()

    class MockImageOk {
      set src(_url) {
        queueMicrotask(() => this.onload?.())
      }
    }
    globalThis.Image = MockImageOk
    const liveCanvas = createMockCanvas()
    const ctrl = mountHeroDepthStage(liveCanvas, { photoUrl: '/a.webp', depthUrl: '/a-depth.webp' })
    await new Promise((r) => setTimeout(r, 20))
    assert.equal(liveCanvas.dataset.shaderReady, '1')

    let defaultPrevented = false
    stats.contextLostFlag = true
    liveCanvas.dispatchEvent({ type: 'webglcontextlost', preventDefault: () => { defaultPrevented = true } })
    assert.equal(defaultPrevented, true)
    assert.equal(liveCanvas.dataset.shaderReady, undefined)

    stats.contextLostFlag = false
    liveCanvas.dispatchEvent({ type: 'webglcontextrestored' })
    await new Promise((r) => setTimeout(r, 20))
    assert.equal(liveCanvas.dataset.shaderReady, '1')

    ctrl.destroy()
    assert.equal(liveCanvas.dataset.shaderReady, undefined)
  } finally {
    globalThis.window = prevWin
    globalThis.Image = prevImg
    globalThis.requestAnimationFrame = prevRaf
    globalThis.cancelAnimationFrame = prevCaf
  }
})

test('mountWaterTableRipples restores GL objects on webglcontextrestored and releases them on destroy', () => {
  const prevWin = globalThis.window
  const prevRaf = globalThis.requestAnimationFrame
  const prevCaf = globalThis.cancelAnimationFrame
  const { stats, createMockCanvas } = createMockGlHarness()

  let rafSeq = 1
  globalThis.window = { devicePixelRatio: 1, addEventListener: () => {}, removeEventListener: () => {} }
  globalThis.requestAnimationFrame = () => rafSeq++
  globalThis.cancelAnimationFrame = () => {}

  try {
    const canvas = createMockCanvas()
    const ctrl = mountWaterTableRipples(canvas)
    assert.equal(stats.programsCreated, 2)
    assert.equal(stats.fbosCreated, 2)

    stats.contextLostFlag = true
    canvas.dispatchEvent({ type: 'webglcontextlost', preventDefault: () => {} })
    stats.contextLostFlag = false
    canvas.dispatchEvent({ type: 'webglcontextrestored' })
    assert.equal(stats.programsCreated, 4)
    assert.equal(stats.fbosCreated, 4)

    ctrl.destroy()
    assert.equal(stats.programsDeleted, 2)
    assert.equal(stats.fbosDeleted, 2)
    assert.equal(stats.texturesDeleted, 2)
  } finally {
    globalThis.window = prevWin
    globalThis.requestAnimationFrame = prevRaf
    globalThis.cancelAnimationFrame = prevCaf
  }
})

test('resolveClientOpticalTier returns cinematic on desktop even when OS prefers-reduced-motion matches (Windows MinAnimate=0)', () => {
  const prevWin = globalThis.window
  const prevDoc = globalThis.document
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const { createMockCanvas } = createMockGlHarness()

  const dataset = {}
  globalThis.window = {
    innerWidth: 1440,
    matchMedia: (q) => ({ matches: q.includes('prefers-reduced-motion') }),
  }
  globalThis.document = {
    documentElement: { dataset },
    createElement: () => createMockCanvas(),
  }
  Object.defineProperty(globalThis, 'navigator', {
    value: {
      hardwareConcurrency: 8,
      deviceMemory: 8,
      userAgent: 'Mozilla/5.0 Chrome/126.0',
      connection: { saveData: false },
    },
    configurable: true,
  })

  try {
    const tierInfo = resolveClientOpticalTier()
    assert.equal(tierInfo.tier, 'cinematic')
    assert.equal(tierInfo.allowWebGL, true)
    assert.equal(tierInfo.allowPinning, true)
    assert.equal(tierInfo.allowCss3D, true)
    assert.ok(tierInfo.particleCount > 0)

    dataset.forceLite = '1'
    const forced = resolveClientOpticalTier()
    assert.equal(forced.tier, 'lite')
    assert.equal(forced.allowWebGL, false)
  } finally {
    globalThis.window = prevWin
    globalThis.document = prevDoc
    if (navDesc) Object.defineProperty(globalThis, 'navigator', navDesc)
    else delete globalThis.navigator
  }
})

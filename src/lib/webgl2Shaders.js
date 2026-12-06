/**
 * Lightweight zero-dependency WebGL2 GLSL ES 3.00 renderers for KPure Pakistan:
 *   1. mountHeroDepthStage     — 2.5D depth-map parallax, depth-normal lighting & caustic backdrop
 *   2. mountWaterTableRipples  — 192x192 ping-pong heightfield water waves & mint caustics
 */

const FULLSCREEN_VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

const HERO_DEPTH_FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uPhoto;
uniform sampler2D uDepth;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uScroll;
uniform float uReady;

in vec2 vUv;
out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float waterCaustic(vec2 uv, float t) {
  vec2 p = uv * 6.5;
  float v1 = sin(p.x * 1.4 + t * 0.95 + sin(p.y * 1.7 - t * 0.7));
  float v2 = sin(p.y * 1.6 - t * 0.85 + cos(p.x * 1.3 + t * 0.6));
  float c = abs(v1 + v2) * 0.5;
  return pow(max(0.0, 1.0 - c), 3.6);
}

void main() {
  if (uReady < 0.5) {
    outColor = vec4(0.0);
    return;
  }

  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 centered = vUv - 0.5;
  if (aspect > 1.0) centered.x *= aspect;
  else centered.y /= aspect;

  // Slightly zoom & anchor square product composition into studio frame
  vec2 texUv = centered * 0.96 + vec2(0.5, 0.5 - uScroll * 0.03);

  float inside = step(0.0, texUv.x) * step(texUv.x, 1.0) * step(0.0, texUv.y) * step(texUv.y, 1.0);
  vec2 safeUv = clamp(texUv, 0.002, 0.998);

  // Autonomous 2.5D depth orbit blends seamlessly with live pointer tilt when cursor is idle
  vec2 autoCam = vec2(sin(uTime * 0.75) * 0.38, cos(uTime * 0.55) * 0.26);
  vec2 cam = clamp(uPointer + autoCam * (1.0 - min(1.0, length(uPointer) * 1.3)), -1.15, 1.15);

  // First depth tap drives smooth 2.5D parallax shifted proportionally by camera & edge attenuation
  float d0 = texture(uDepth, safeUv).r;
  float edgeFade = smoothstep(0.0, 0.09, safeUv.x) * smoothstep(1.0, 0.91, safeUv.x)
                 * smoothstep(0.0, 0.09, safeUv.y) * smoothstep(1.0, 0.91, safeUv.y);

  vec2 parallaxOffset = (d0 - 0.28) * cam * vec2(-0.036, -0.025) * edgeFade;
  vec2 displacedUv = clamp(safeUv + parallaxOffset, 0.002, 0.998);

  vec4 photo = texture(uPhoto, displacedUv);
  float dCenter = texture(uDepth, displacedUv).r;

  // Central-difference normal reconstruction from smoothed grayscale depth map
  vec2 eps = vec2(0.004, 0.004);
  float dR = texture(uDepth, clamp(displacedUv + vec2(eps.x, 0.0), 0.0, 1.0)).r;
  float dL = texture(uDepth, clamp(displacedUv - vec2(eps.x, 0.0), 0.0, 1.0)).r;
  float dU = texture(uDepth, clamp(displacedUv + vec2(0.0, eps.y), 0.0, 1.0)).r;
  float dD = texture(uDepth, clamp(displacedUv - vec2(0.0, eps.y), 0.0, 1.0)).r;

  vec3 normal = normalize(vec3((dL - dR) * 14.0, (dD - dU) * 14.0, 1.0));
  vec3 lightDir = normalize(vec3(cam.x * 0.9 + 0.35, cam.y * 0.7 + 0.55, 1.0));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));

  float ndotl = max(0.0, dot(normal, lightDir));
  float spec = pow(max(0.0, dot(normal, halfVec)), 36.0);
  float fresnel = pow(1.0 - max(0.0, normal.z), 2.4);

  // Foreground mask isolates KPure purifier housings from neutral studio background
  float fgMask = smoothstep(0.14, 0.42, dCenter) * inside * edgeFade;

  // Apply crisp directional rim light & gentle Fresnel sheen strictly onto hardware geometry
  vec3 litPhoto = photo.rgb * (0.94 + ndotl * 0.12)
                + vec3(0.84, 0.96, 0.94) * spec * 0.28 * fgMask
                + vec3(0.561, 0.737, 0.690) * fresnel * 0.18 * fgMask;

  // Subtle upward micro-bubbles restricted to right-side transparent violet 5-micron PPF sump
  float sumpX = smoothstep(0.585, 0.61, displacedUv.x) * smoothstep(0.755, 0.725, displacedUv.x);
  float sumpY = smoothstep(0.12, 0.18, displacedUv.y) * smoothstep(0.51, 0.45, displacedUv.y);
  float sumpMask = sumpX * sumpY * fgMask;
  if (sumpMask > 0.01) {
    vec2 bubbleUv = vec2(displacedUv.x * 46.0, displacedUv.y * 28.0 - uTime * 1.45);
    vec2 cell = floor(bubbleUv);
    vec2 local = fract(bubbleUv) - 0.5;
    float rnd = hash21(cell);
    float distB = length(local - vec2((rnd - 0.5) * 0.45, 0.0));
    float bubble = smoothstep(0.22, 0.06, distB) * step(0.58, rnd);
    litPhoto += vec3(0.76, 0.92, 0.89) * bubble * sumpMask * 0.28;
  }

  // Soft studio surface & procedural #8FBCB0 underwater caustics in recessed plane
  vec2 bgCausticUv = vUv + cam * 0.015;
  float caustic = waterCaustic(bgCausticUv, uTime);
  vec3 studioBg = mix(vec3(1.0, 1.0, 1.0), vec3(0.953, 0.969, 0.969), vUv.y);
  vec3 mintCaustic = studioBg + vec3(0.561, 0.737, 0.690) * caustic * 0.32;

  // Grounded elliptical shadow beneath bottom rubber feet
  float shadowDist = length((vUv - vec2(0.5 + cam.x * 0.012, 0.09)) * vec2(1.9, 9.0));
  float contactShadow = exp(-shadowDist * shadowDist) * 0.16;
  mintCaustic *= (1.0 - contactShadow);

  // Vignette feathered blend between product studio crop & procedural caustic studio
  float boxBlend = fgMask;
  float studioMatch = inside * edgeFade * 0.42;
  float mixWeight = clamp(max(boxBlend, studioMatch), 0.0, 1.0);
  vec3 finalRgb = mix(mintCaustic, litPhoto, mixWeight);

  outColor = vec4(finalRgb, 1.0);
}
`

const WAVE_UPDATE_FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform vec2 uDrop;
uniform float uDropRadius;
uniform float uDropStrength;
uniform float uDamping;

in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 center = texture(uPrev, vUv);
  float cur = center.r - 0.5;
  float prev = center.g - 0.5;

  float n = texture(uPrev, clamp(vUv + vec2(0.0, uTexel.y), 0.002, 0.998)).r - 0.5;
  float s = texture(uPrev, clamp(vUv - vec2(0.0, uTexel.y), 0.002, 0.998)).r - 0.5;
  float e = texture(uPrev, clamp(vUv + vec2(uTexel.x, 0.0), 0.002, 0.998)).r - 0.5;
  float w = texture(uPrev, clamp(vUv - vec2(uTexel.x, 0.0), 0.002, 0.998)).r - 0.5;

  float nextH = ((n + s + e + w) * 0.5 - prev) * uDamping;

  if (uDropStrength > 0.0001) {
    float d = length(vUv - uDrop);
    float splash = cos(clamp(d / max(0.005, uDropRadius), 0.0, 1.0) * 1.5707963);
    nextH += splash * uDropStrength * step(d, uDropRadius);
  }

  nextH = clamp(nextH, -0.45, 0.45);
  outColor = vec4(nextH + 0.5, cur + 0.5, 0.0, 1.0);
}
`

const WATER_DISPLAY_FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uHeightMap;
uniform vec2 uTexel;

in vec2 vUv;
out vec4 outColor;

void main() {
  float hL = texture(uHeightMap, clamp(vUv - vec2(uTexel.x, 0.0), 0.0, 1.0)).r;
  float hR = texture(uHeightMap, clamp(vUv + vec2(uTexel.x, 0.0), 0.0, 1.0)).r;
  float hD = texture(uHeightMap, clamp(vUv - vec2(0.0, uTexel.y), 0.0, 1.0)).r;
  float hU = texture(uHeightMap, clamp(vUv + vec2(0.0, uTexel.y), 0.0, 1.0)).r;

  vec2 slope = vec2(hL - hR, hD - hU) * 16.0;
  vec3 normal = normalize(vec3(slope.x, slope.y, 1.0));
  vec3 lightDir = normalize(vec3(0.45, 0.65, 1.0));
  float spec = pow(max(0.0, dot(normal, lightDir)), 28.0);
  float slopeMag = length(slope);

  // Soft mint caustic focus & silver crest highlight over bright white page
  float caustic = clamp(slopeMag * 1.35, 0.0, 1.0);
  vec3 mint = vec3(0.561, 0.737, 0.690);
  vec3 deepTint = vec3(0.051, 0.129, 0.216);
  vec3 col = mix(mint, deepTint, 0.18) * caustic + vec3(1.0) * spec * 0.65;
  float alpha = clamp(caustic * 0.34 + spec * 0.36, 0.0, 0.52);

  outColor = vec4(col, alpha);
}
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }

  const prog = gl.createProgram()
  if (!prog) {
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

function createFullscreenQuad(gl, program) {
  const vao = gl.createVertexArray()
  const vbo = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  )
  const loc = gl.getAttribLocation(program, 'aPosition')
  if (loc >= 0) {
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  }
  gl.bindVertexArray(null)
  return { vao, vbo }
}

function loadTexture(gl, url, { flipY = true, shouldAbort, registerAbort } = {}) {
  return new Promise((resolve, reject) => {
    if (shouldAbort?.() || gl.isContextLost?.()) {
      reject(new Error('Aborted before load'))
      return
    }
    const img = new Image()
    img.decoding = 'async'
    const cancel = () => {
      img.onload = null
      img.onerror = null
      try {
        img.src = ''
      } catch {
        // ignore cleanup errors on detached Images
      }
    }
    registerAbort?.(cancel)

    img.onload = () => {
      if (shouldAbort?.() || gl.isContextLost?.()) {
        reject(new Error('Texture load aborted after decode'))
        return
      }
      const tex = gl.createTexture()
      if (!tex) {
        reject(new Error('Failed to create texture'))
        return
      }
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY ? 1 : 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      resolve(tex)
    }
    img.onerror = () => reject(new Error(`Failed to load shader image: ${url}`))
    img.src = url
  })
}

function syncCanvasResolution(canvas, maxDpr, fallbackWidth, fallbackHeight) {
  const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, maxDpr)
  const w = Math.max(1, Math.round((canvas.clientWidth || fallbackWidth) * dpr))
  const h = Math.max(1, Math.round((canvas.clientHeight || fallbackHeight) * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
}

/**
 * Mounts 2.5D depth-map parallax + caustic backdrop WebGL2 shader onto Hero canvas.
 */
export function mountHeroDepthStage(canvas, { photoUrl, depthUrl, maxDpr = 1.75 } = {}) {
  if (!canvas) return null
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return null

  const initResources = () => {
    const program = createProgram(gl, FULLSCREEN_VERTEX, HERO_DEPTH_FRAGMENT)
    if (!program) return null
    const quad = createFullscreenQuad(gl, program)
    const uniforms = {
      uPhoto: gl.getUniformLocation(program, 'uPhoto'),
      uDepth: gl.getUniformLocation(program, 'uDepth'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uPointer: gl.getUniformLocation(program, 'uPointer'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uScroll: gl.getUniformLocation(program, 'uScroll'),
      uReady: gl.getUniformLocation(program, 'uReady'),
    }
    return { program, quad, uniforms }
  }

  let res = initResources()
  if (!res) return null

  let disposed = false
  let contextLost = false
  let paused = false
  let ready = false
  let rafId = null
  let photoTex = null
  let depthTex = null
  let loadEpoch = 0
  let abortInflight = []
  let targetPtrX = 0
  let targetPtrY = 0
  let curPtrX = 0
  let curPtrY = 0
  let scrollProg = 0

  const cancelInflightLoads = () => {
    abortInflight.forEach((fn) => fn())
    abortInflight = []
  }

  const clearTextures = () => {
    if (photoTex) gl.deleteTexture(photoTex)
    if (depthTex) gl.deleteTexture(depthTex)
    photoTex = null
    depthTex = null
  }

  const resize = () => {
    if (disposed) return
    syncCanvasResolution(canvas, maxDpr, 480, 560)
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  ro?.observe(canvas)
  if (typeof window !== 'undefined') window.addEventListener('resize', resize)
  resize()

  const scheduleNextFrame = () => {
    if (!disposed && !contextLost && !paused && ready && !rafId) {
      rafId = requestAnimationFrame(renderLoop)
    }
  }

  const renderLoop = (ts) => {
    if (disposed || contextLost || paused) {
      rafId = null
      return
    }
    curPtrX += (targetPtrX - curPtrX) * 0.08
    curPtrY += (targetPtrY - curPtrY) * 0.08

    if (ready && photoTex && depthTex && res) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(res.program)
      gl.bindVertexArray(res.quad.vao)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, photoTex)
      gl.uniform1i(res.uniforms.uPhoto, 0)

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, depthTex)
      gl.uniform1i(res.uniforms.uDepth, 1)

      gl.uniform2f(res.uniforms.uResolution, canvas.width, canvas.height)
      gl.uniform2f(res.uniforms.uPointer, curPtrX, curPtrY)
      gl.uniform1f(res.uniforms.uTime, ts * 0.001)
      gl.uniform1f(res.uniforms.uScroll, scrollProg)
      gl.uniform1f(res.uniforms.uReady, 1.0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    rafId = requestAnimationFrame(renderLoop)
  }

  const loadTextures = () => {
    cancelInflightLoads()
    const epoch = ++loadEpoch
    const shouldAbort = () => disposed || contextLost || epoch !== loadEpoch
    const registerAbort = (fn) => abortInflight.push(fn)

    Promise.allSettled([
      loadTexture(gl, photoUrl, { shouldAbort, registerAbort }),
      loadTexture(gl, depthUrl, { shouldAbort, registerAbort }),
    ]).then(([photoResult, depthResult]) => {
      const stale = shouldAbort()
      const bothOk = photoResult.status === 'fulfilled' && depthResult.status === 'fulfilled'
      if (stale || !bothOk) {
        if (photoResult.status === 'fulfilled') gl.deleteTexture(photoResult.value)
        if (depthResult.status === 'fulfilled') gl.deleteTexture(depthResult.value)
        return
      }
      clearTextures()
      photoTex = photoResult.value
      depthTex = depthResult.value
      ready = true
      canvas.dataset.shaderReady = '1'
      scheduleNextFrame()
    })
  }

  const onContextLost = (e) => {
    e.preventDefault()
    contextLost = true
    ready = false
    delete canvas.dataset.shaderReady
    cancelInflightLoads()
    if (rafId) cancelAnimationFrame(rafId)
    rafId = null
  }

  const onContextRestored = () => {
    if (disposed) return
    contextLost = false
    photoTex = null
    depthTex = null
    res = initResources()
    if (!res) return
    resize()
    loadTextures()
  }

  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  loadTextures()

  return {
    setPointer(nx, ny) {
      targetPtrX = Math.max(-1, Math.min(1, nx))
      targetPtrY = Math.max(-1, Math.min(1, ny))
    },
    setScroll(p) {
      scrollProg = Math.max(0, Math.min(1, p))
    },
    pause() {
      paused = true
      if (rafId) cancelAnimationFrame(rafId)
      rafId = null
    },
    resume() {
      if (disposed) return
      paused = false
      scheduleNextFrame()
    },
    destroy() {
      disposed = true
      paused = true
      ready = false
      delete canvas.dataset.shaderReady
      cancelInflightLoads()
      if (rafId) cancelAnimationFrame(rafId)
      rafId = null
      ro?.disconnect()
      if (typeof window !== 'undefined') window.removeEventListener('resize', resize)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      clearTextures()
      if (res) {
        gl.deleteVertexArray(res.quad.vao)
        gl.deleteBuffer(res.quad.vbo)
        gl.deleteProgram(res.program)
        res = null
      }
    },
  }
}

function createSimTarget(gl, size) {
  const tex = gl.createTexture()
  if (!tex) return null
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const initial = new Uint8Array(size * size * 4)
  for (let i = 0; i < initial.length; i += 4) {
    initial[i] = 128
    initial[i + 1] = 128
    initial[i + 2] = 0
    initial[i + 3] = 255
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, initial)

  const fbo = gl.createFramebuffer()
  if (!fbo) {
    gl.deleteTexture(tex)
    return null
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  if (!complete) {
    gl.deleteTexture(tex)
    gl.deleteFramebuffer(fbo)
    return null
  }
  return { tex, fbo }
}

/**
 * Mounts an interactive 192x192 WebGL2 heightfield wave & caustic pass onto EndCTA canvas.
 */
export function mountWaterTableRipples(canvas, { maxDpr = 1.5 } = {}) {
  if (!canvas) return null
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return null

  const SIM_SIZE = 192

  const initWaterResources = () => {
    const updateProg = createProgram(gl, FULLSCREEN_VERTEX, WAVE_UPDATE_FRAGMENT)
    const displayProg = createProgram(gl, FULLSCREEN_VERTEX, WATER_DISPLAY_FRAGMENT)
    if (!updateProg || !displayProg) {
      if (updateProg) gl.deleteProgram(updateProg)
      if (displayProg) gl.deleteProgram(displayProg)
      return null
    }

    const t0 = createSimTarget(gl, SIM_SIZE)
    const t1 = t0 ? createSimTarget(gl, SIM_SIZE) : null
    if (!t0 || !t1) {
      if (t0) {
        gl.deleteTexture(t0.tex)
        gl.deleteFramebuffer(t0.fbo)
      }
      if (t1) {
        gl.deleteTexture(t1.tex)
        gl.deleteFramebuffer(t1.fbo)
      }
      gl.deleteProgram(updateProg)
      gl.deleteProgram(displayProg)
      return null
    }

    const quad = createFullscreenQuad(gl, updateProg)
    const uUpd = {
      uPrev: gl.getUniformLocation(updateProg, 'uPrev'),
      uTexel: gl.getUniformLocation(updateProg, 'uTexel'),
      uDrop: gl.getUniformLocation(updateProg, 'uDrop'),
      uDropRadius: gl.getUniformLocation(updateProg, 'uDropRadius'),
      uDropStrength: gl.getUniformLocation(updateProg, 'uDropStrength'),
      uDamping: gl.getUniformLocation(updateProg, 'uDamping'),
    }
    const uDisp = {
      uHeightMap: gl.getUniformLocation(displayProg, 'uHeightMap'),
      uTexel: gl.getUniformLocation(displayProg, 'uTexel'),
    }
    return { updateProg, displayProg, targets: [t0, t1], quad, uUpd, uDisp }
  }

  let res = initWaterResources()
  if (!res) return null

  let readIdx = 0
  let disposed = false
  let contextLost = false
  let paused = false
  let rafId = null
  const pendingDrops = []

  const resize = () => {
    if (disposed) return
    syncCanvasResolution(canvas, maxDpr, 960, 520)
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  ro?.observe(canvas)
  if (typeof window !== 'undefined') window.addEventListener('resize', resize)
  resize()

  const scheduleNextFrame = () => {
    if (!disposed && !contextLost && !paused && res && !rafId) {
      rafId = requestAnimationFrame(stepAndDraw)
    }
  }

  const onContextLost = (e) => {
    e.preventDefault()
    contextLost = true
    if (rafId) cancelAnimationFrame(rafId)
    rafId = null
  }

  const onContextRestored = () => {
    if (disposed) return
    contextLost = false
    readIdx = 0
    res = initWaterResources()
    if (!res) return
    resize()
    scheduleNextFrame()
  }

  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)

  const stepAndDraw = () => {
    if (disposed || contextLost || paused || !res) {
      rafId = null
      return
    }

    const writeIdx = 1 - readIdx
    const drop = pendingDrops.shift() || { x: 0.5, y: 0.5, radius: 0.04, strength: 0 }

    gl.bindFramebuffer(gl.FRAMEBUFFER, res.targets[writeIdx].fbo)
    gl.viewport(0, 0, SIM_SIZE, SIM_SIZE)
    gl.useProgram(res.updateProg)
    gl.bindVertexArray(res.quad.vao)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, res.targets[readIdx].tex)
    gl.uniform1i(res.uUpd.uPrev, 0)
    gl.uniform2f(res.uUpd.uTexel, 1 / SIM_SIZE, 1 / SIM_SIZE)
    gl.uniform2f(res.uUpd.uDrop, drop.x, 1 - drop.y)
    gl.uniform1f(res.uUpd.uDropRadius, drop.radius)
    gl.uniform1f(res.uUpd.uDropStrength, drop.strength)
    gl.uniform1f(res.uUpd.uDamping, 0.985)
    gl.drawArrays(gl.TRIANGLES, 0, 6)

    readIdx = writeIdx

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(res.displayProg)
    gl.bindVertexArray(res.quad.vao)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, res.targets[readIdx].tex)
    gl.uniform1i(res.uDisp.uHeightMap, 0)
    gl.uniform2f(res.uDisp.uTexel, 1 / SIM_SIZE, 1 / SIM_SIZE)
    gl.drawArrays(gl.TRIANGLES, 0, 6)

    rafId = requestAnimationFrame(stepAndDraw)
  }

  scheduleNextFrame()

  return {
    drop(uvX, uvY, radius = 0.038, strength = 0.045) {
      if (pendingDrops.length > 6) pendingDrops.shift()
      pendingDrops.push({
        x: Math.max(0.02, Math.min(0.98, uvX)),
        y: Math.max(0.02, Math.min(0.98, uvY)),
        radius,
        strength,
      })
    },
    pause() {
      paused = true
      if (rafId) cancelAnimationFrame(rafId)
      rafId = null
    },
    resume() {
      if (disposed) return
      paused = false
      scheduleNextFrame()
    },
    destroy() {
      disposed = true
      paused = true
      if (rafId) cancelAnimationFrame(rafId)
      rafId = null
      ro?.disconnect()
      if (typeof window !== 'undefined') window.removeEventListener('resize', resize)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      if (res) {
        res.targets.forEach((t) => {
          gl.deleteTexture(t.tex)
          gl.deleteFramebuffer(t.fbo)
        })
        gl.deleteVertexArray(res.quad.vao)
        gl.deleteBuffer(res.quad.vbo)
        gl.deleteProgram(res.updateProg)
        gl.deleteProgram(res.displayProg)
        res = null
      }
    },
  }
}

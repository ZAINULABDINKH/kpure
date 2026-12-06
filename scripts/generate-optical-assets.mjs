/**
 * Generates smooth 2.5D grayscale depth maps for KPure front product photographs
 * so WebGL2 depth-map parallax and surface-normal lighting follow real unit contours.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const SIZE = 960

function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function ellipseProfile(u, v, cx, cy, rx, ry) {
  const dx = (u - cx) / rx
  const dy = (v - cy) / ry
  const d2 = dx * dx + dy * dy
  if (d2 >= 1) return 0
  return Math.sqrt(1 - d2)
}

function cylinderXProfile(u, v, x0, x1, y0, y1) {
  if (u < x0 || u > x1 || v < y0 || v > y1) return 0
  const cx = (x0 + x1) * 0.5
  const rx = (x1 - x0) * 0.5
  const nx = (u - cx) / rx
  const capMask = smoothstep(y0, y0 + 0.025, v) * smoothstep(y1, y1 - 0.025, v)
  return Math.sqrt(Math.max(0, 1 - nx * nx)) * capMask
}

function cylinderYProfile(u, v, x0, x1, y0, y1) {
  if (u < x0 || u > x1 || v < y0 || v > y1) return 0
  const cy = (y0 + y1) * 0.5
  const ry = (y1 - y0) * 0.5
  const ny = (v - cy) / ry
  const endMask = smoothstep(x0, x0 + 0.025, u) * smoothstep(x1, x1 - 0.025, u)
  return Math.sqrt(Math.max(0, 1 - ny * ny)) * endMask
}

function computeForegroundCue(r, g, b, wallRgb) {
  const maxC = Math.max(r, g, b)
  const minC = Math.min(r, g, b)
  const sat = maxC - minC
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const dr = Math.abs(r - wallRgb.r)
  const dg = Math.abs(g - wallRgb.g)
  const db = Math.abs(b - wallRgb.b)
  const dist = Math.sqrt(dr * dr + dg * dg + db * db) / 255

  const chromaBoost = smoothstep(18, 62, sat)
  const whiteBoost = smoothstep(0.79, 0.9, lum)
  const darkBoost = smoothstep(0.36, 0.18, lum)
  const diffBoost = smoothstep(0.08, 0.22, dist)
  return clamp01(Math.max(chromaBoost, whiteBoost * 0.92, darkBoost, diffBoost * 0.85))
}

function buildStandDepthAt(u, v, fgCue) {
  // Floor / tabletop ground ramp near lower studio deck
  const tableDepth = v > 0.74 ? smoothstep(0.74, 0.99, v) * 0.18 : 0

  // Horizontal upper inline cartridges + 100G RO vessel
  const postTop = cylinderYProfile(u, v, 0.30, 0.72, 0.055, 0.13) * 0.84
  const postMid = cylinderYProfile(u, v, 0.31, 0.69, 0.132, 0.205) * 0.86
  const postBot = cylinderYProfile(u, v, 0.295, 0.67, 0.21, 0.285) * 0.88
  const membrane = cylinderYProfile(u, v, 0.285, 0.74, 0.29, 0.395) * 0.84

  // Front fascia plate and recessed steel chassis
  const fascia = u >= 0.23 && u <= 0.775 && v >= 0.395 && v <= 0.48 ? 0.82 : 0
  const gauge = ellipseProfile(u, v, 0.28, 0.425, 0.045, 0.045) * 1.0
  const frameCore = u >= 0.23 && u <= 0.76 && v >= 0.30 && v <= 0.94 ? 0.46 : 0

  // Three vertical lower cylindrical housings (CTO, GAC, clear violet PPF)
  const sump1 = cylinderXProfile(u, v, 0.25, 0.415, 0.48, 0.89) * 0.94
  const sump2 = cylinderXProfile(u, v, 0.42, 0.585, 0.48, 0.89) * 0.95
  const sump3 = cylinderXProfile(u, v, 0.59, 0.755, 0.48, 0.89) * 0.98

  const modelShape = Math.max(postTop, postMid, postBot, membrane, fascia, gauge, sump1, sump2, sump3)
  // Keep inner cartridge surfaces solid and smooth even where printed spec stickers sit
  const innerMask = modelShape > 0.25 ? Math.max(fgCue, smoothstep(0.25, 0.55, modelShape)) : fgCue
  const gatedBody = Math.max(modelShape * (0.25 + 0.75 * innerMask), frameCore * fgCue)
  return clamp01(Math.max(tableDepth, gatedBody))
}

function buildWallMountDepthAt(u, v, fgCue) {
  const shelfDepth = v > 0.41 ? smoothstep(0.41, 0.99, v) * 0.14 : 0

  const postTop = cylinderYProfile(u, v, 0.26, 0.70, 0.03, 0.105) * 0.84
  const postMid = cylinderYProfile(u, v, 0.26, 0.67, 0.11, 0.185) * 0.86
  const postBot = cylinderYProfile(u, v, 0.265, 0.66, 0.19, 0.268) * 0.88
  const membrane = cylinderYProfile(u, v, 0.27, 0.75, 0.272, 0.375) * 0.84

  const pump = u >= 0.48 && u <= 0.75 && v >= 0.375 && v <= 0.475 ? 0.78 : 0
  const bracketBar = u >= 0.21 && u <= 0.78 && v >= 0.47 && v <= 0.53 ? 0.88 : 0
  const backPlate = u >= 0.23 && u <= 0.76 && v >= 0.28 && v <= 0.52 ? 0.44 : 0

  const sump1 = cylinderXProfile(u, v, 0.23, 0.405, 0.525, 0.97) * 0.94
  const sump2 = cylinderXProfile(u, v, 0.41, 0.585, 0.525, 0.97) * 0.95
  const sump3 = cylinderXProfile(u, v, 0.59, 0.765, 0.525, 0.97) * 0.98

  const modelShape = Math.max(postTop, postMid, postBot, membrane, pump, bracketBar, sump1, sump2, sump3)
  const innerMask = modelShape > 0.25 ? Math.max(fgCue, smoothstep(0.25, 0.55, modelShape)) : fgCue
  const gatedBody = Math.max(modelShape * (0.25 + 0.75 * innerMask), backPlate * fgCue)
  return clamp01(Math.max(shelfDepth, gatedBody))
}

async function generateDepthAsset({ srcRel, dstRel, depthFn }) {
  const srcPath = path.join(ROOT, srcRel)
  const dstPath = path.join(ROOT, dstRel)

  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing source photograph: ${srcPath}`)
  }

  const { data, info } = await sharp(srcPath)
    .resize(SIZE, SIZE, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  // Sample neutral upper-left wall pixel as studio reference
  const wallIdx = (20 * info.width + 20) * 4
  const wallRgb = { r: data[wallIdx], g: data[wallIdx + 1], b: data[wallIdx + 2] }

  const depthGray = Buffer.alloc(info.width * info.height)

  for (let y = 0; y < info.height; y += 1) {
    const v = y / (info.height - 1)
    for (let x = 0; x < info.width; x += 1) {
      const u = x / (info.width - 1)
      const pIdx = (y * info.width + x) * 4
      const fgCue = computeForegroundCue(data[pIdx], data[pIdx + 1], data[pIdx + 2], wallRgb)
      const val = depthFn(u, v, fgCue)
      depthGray[y * info.width + x] = Math.round(val * 255)
    }
  }

  await sharp(depthGray, { raw: { width: info.width, height: info.height, channels: 1 } })
    .blur(5.5)
    .webp({ quality: 90, effort: 6 })
    .toFile(dstPath)

  const bytes = fs.statSync(dstPath).size
  console.log(`Generated ${dstRel} (${bytes} bytes)`)
}

async function main() {
  await generateDepthAsset({
    srcRel: 'public/images/products/kpure/stand-gauge/02-front-stand-1280.webp',
    dstRel: 'public/images/products/kpure/stand-gauge/02-front-stand-depth-960.webp',
    depthFn: buildStandDepthAt,
  })

  await generateDepthAsset({
    srcRel: 'public/images/products/kpure/wall-hanging/02-front-wall-mount-1280.webp',
    dstRel: 'public/images/products/kpure/wall-hanging/02-front-wall-mount-depth-960.webp',
    depthFn: buildWallMountDepthAt,
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

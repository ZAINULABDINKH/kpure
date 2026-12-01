/**
 * Generates KPure brand logos, multi-resolution favicons, water-ring texture,
 * and 1200x630 Open Graph card using brand colors #0D2137 & #8FBCB0.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const PUBLIC_DIR = path.join(ROOT, 'public')
const ICONS_DIR = path.join(PUBLIC_DIR, 'icons')
const LOGO_DIR = path.join(PUBLIC_DIR, 'images', 'logo')
const OG_DIR = path.join(PUBLIC_DIR, 'images', 'og')

const PRIMARY_HEX = '#0D2137'
const SECONDARY_HEX = '#8FBCB0'

const KPURE_LOGO_SVG = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="kp-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${PRIMARY_HEX}" />
      <stop offset="58%" stop-color="#173859" />
      <stop offset="100%" stop-color="${SECONDARY_HEX}" />
    </linearGradient>
    <linearGradient id="kp-wave" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${SECONDARY_HEX}" />
      <stop offset="100%" stop-color="#5d9e8f" />
    </linearGradient>
  </defs>

  <circle cx="512" cy="512" r="480" fill="#ffffff" />
  <circle cx="512" cy="512" r="460" fill="none" stroke="url(#kp-ring)" stroke-width="44" />
  <circle cx="512" cy="512" r="416" fill="none" stroke="${SECONDARY_HEX}" stroke-opacity="0.45" stroke-width="6" />

  <path
    d="M512 204 C512 204 684 398 684 528 C684 624 607 702 512 702 C417 702 340 624 340 528 C340 398 512 204 512 204 Z"
    fill="${PRIMARY_HEX}"
  />
  <path
    d="M368 552 C418 506, 476 588, 536 538 C590 494, 636 520, 666 558 C652 630, 588 682, 512 682 C436 682, 378 626, 368 552 Z"
    fill="url(#kp-wave)"
  />
  <path
    d="M454 392 L488 392 L488 476 L556 392 L598 392 L522 486 L602 590 L558 590 L488 498 L488 590 L454 590 Z"
    fill="#ffffff"
  />

  <text
    x="512"
    y="818"
    text-anchor="middle"
    fill="${PRIMARY_HEX}"
    font-family="'Segoe UI', Inter, Arial, sans-serif"
    font-size="116"
    font-weight="800"
    letter-spacing="10"
  >
    KPURE
  </text>
</svg>`

function encodeBmpDibEntry(rawRgba, size) {
  const headerSize = 40
  const xorSize = size * size * 4
  const andRowStride = Math.ceil(size / 32) * 4
  const andSize = andRowStride * size
  const totalSize = headerSize + xorSize + andSize
  const dib = Buffer.alloc(totalSize)

  dib.writeUInt32LE(headerSize, 0)
  dib.writeInt32LE(size, 4)
  dib.writeInt32LE(size * 2, 8)
  dib.writeUInt16LE(1, 12)
  dib.writeUInt16LE(32, 14)
  dib.writeUInt32LE(0, 16)
  dib.writeUInt32LE(xorSize + andSize, 20)

  const xorOffset = headerSize
  const andOffset = headerSize + xorSize

  for (let y = 0; y < size; y += 1) {
    const srcY = size - 1 - y
    for (let x = 0; x < size; x += 1) {
      const srcIdx = (srcY * size + x) * 4
      const dstIdx = xorOffset + (y * size + x) * 4
      const r = rawRgba[srcIdx]
      const g = rawRgba[srcIdx + 1]
      const b = rawRgba[srcIdx + 2]
      const a = rawRgba[srcIdx + 3]

      dib[dstIdx] = a === 0 ? 0 : b
      dib[dstIdx + 1] = a === 0 ? 0 : g
      dib[dstIdx + 2] = a === 0 ? 0 : r
      dib[dstIdx + 3] = a

      if (a < 128) {
        const andByteIdx = andOffset + y * andRowStride + Math.floor(x / 8)
        dib[andByteIdx] |= 1 << (7 - (x % 8))
      }
    }
  }
  return dib
}

function encodeIco(entries) {
  const headerSize = 6
  const dirEntrySize = 16
  const header = Buffer.alloc(headerSize)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)

  let currentOffset = headerSize + entries.length * dirEntrySize
  const dirBuffers = []
  const dataBuffers = []

  for (const entry of entries) {
    const dir = Buffer.alloc(dirEntrySize)
    dir[0] = entry.size >= 256 ? 0 : entry.size
    dir[1] = entry.size >= 256 ? 0 : entry.size
    dir[2] = 0
    dir[3] = 0
    dir.writeUInt16LE(1, 4)
    dir.writeUInt16LE(32, 6)
    dir.writeUInt32LE(entry.payload.length, 8)
    dir.writeUInt32LE(currentOffset, 12)
    dirBuffers.push(dir)
    dataBuffers.push(entry.payload)
    currentOffset += entry.payload.length
  }
  return Buffer.concat([header, ...dirBuffers, ...dataBuffers])
}

async function generateWaterRing() {
  const srcRing = (process.env.WATER_RING_TEMPLATE_PATH || '').trim()
  const outRing = path.join(LOGO_DIR, 'kpure-water-ring.webp')

  if (srcRing && fs.existsSync(srcRing)) {
    const { data, info } = await sharp(srcRing).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]
      if (a === 0) continue

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      let nr, ng, nb
      if (lum < 0.52) {
        const t = lum / 0.52
        nr = Math.round(13 + (143 - 13) * t)
        ng = Math.round(33 + (188 - 33) * t)
        nb = Math.round(55 + (176 - 55) * t)
      } else {
        const t = (lum - 0.52) / 0.48
        nr = Math.round(143 + (236 - 143) * t)
        ng = Math.round(188 + (246 - 188) * t)
        nb = Math.round(176 + (243 - 176) * t)
      }
      data[i] = nr
      data[i + 1] = ng
      data[i + 2] = nb
    }

    await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .webp({ quality: 88, effort: 6 })
      .toFile(outRing)
    console.log('Generated kpure-water-ring.webp')
    return
  }

  const fallbackSvg = `
  <svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ring" cx="50%" cy="50%" r="50%">
        <stop offset="68%" stop-color="#e7f3ef" />
        <stop offset="84%" stop-color="${SECONDARY_HEX}" />
        <stop offset="100%" stop-color="${PRIMARY_HEX}" />
      </radialGradient>
    </defs>
    <circle cx="256" cy="256" r="256" fill="url(#ring)" />
  </svg>`
  await sharp(Buffer.from(fallbackSvg)).webp({ quality: 88 }).toFile(outRing)
}

async function generateOgCard(masterPng) {
  const width = 1200
  const height = 630
  const logoSize = 330
  const haloX = 270
  const haloY = 315

  const ogSvg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${PRIMARY_HEX}" />
      <stop offset="100%" stop-color="#071524" />
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${SECONDARY_HEX}" />
      <stop offset="100%" stop-color="${PRIMARY_HEX}" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${SECONDARY_HEX}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${SECONDARY_HEX}" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bg)" />
  <rect x="0" y="0" width="${width}" height="8" fill="${SECONDARY_HEX}" />

  <circle cx="${haloX}" cy="${haloY}" r="340" fill="none" stroke="${SECONDARY_HEX}" stroke-opacity="0.12" stroke-width="2" />
  <circle cx="${haloX}" cy="${haloY}" r="430" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1.5" />
  <circle cx="${haloX}" cy="${haloY}" r="240" fill="url(#halo)" />
  <circle cx="${haloX}" cy="${haloY}" r="185" fill="#ffffff" />

  <rect x="525" y="155" width="320" height="36" rx="18" fill="${SECONDARY_HEX}" fill-opacity="0.16" stroke="${SECONDARY_HEX}" stroke-opacity="0.6" stroke-width="1.5" />
  <text x="685" y="179" text-anchor="middle" fill="${SECONDARY_HEX}" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="2">
    LAHORE DIVISION · PAKISTAN
  </text>

  <text x="525" y="264" fill="#ffffff" font-family="'Segoe UI', Arial, sans-serif" font-size="62" font-weight="800" letter-spacing="2">
    KPURE WATER
  </text>

  <rect x="525" y="290" width="580" height="4" rx="2" fill="url(#bar)" />

  <text x="525" y="348" fill="#e6f2ef" font-family="'Segoe UI', Arial, sans-serif" font-size="30" font-weight="600">
    7-Stage Domestic RO Filtration
  </text>
  <text x="525" y="392" fill="${SECONDARY_HEX}" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="600">
    Engineered in Vietnam · Serviced in Lahore
  </text>

  <text x="525" y="476" fill="rgba(255,255,255,0.72)" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="600">
    91-A Ferozpur Road, Lahore   |   0304-8205829
  </text>
</svg>`

  const resizedLogo = await sharp(masterPng).resize(logoSize, logoSize).png().toBuffer()
  await sharp(Buffer.from(ogSvg))
    .composite([
      {
        input: resizedLogo,
        left: Math.round(haloX - logoSize / 2),
        top: Math.round(haloY - logoSize / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(OG_DIR, 'kpure-og.png'))
  console.log('Generated kpure-og.png')
}

async function main() {
  fs.mkdirSync(ICONS_DIR, { recursive: true })
  fs.mkdirSync(LOGO_DIR, { recursive: true })
  fs.mkdirSync(OG_DIR, { recursive: true })

  const masterPng = await sharp(Buffer.from(KPURE_LOGO_SVG))
    .resize(1024, 1024)
    .png()
    .toBuffer()

  for (const [size, outPath] of [
    [48, path.join(ICONS_DIR, 'favicon-48x48.png')],
    [96, path.join(ICONS_DIR, 'favicon-96x96.png')],
    [192, path.join(ICONS_DIR, 'favicon-192x192.png')],
    [512, path.join(ICONS_DIR, 'favicon-512x512.png')],
    [512, path.join(LOGO_DIR, 'kpure-logo.png')],
  ]) {
    await sharp(masterPng).resize(size, size).png({ compressionLevel: 9 }).toFile(outPath)
  }

  for (const [canvasSize, innerSize, outPath] of [
    [180, 152, path.join(PUBLIC_DIR, 'apple-touch-icon.png')],
    [512, 400, path.join(ICONS_DIR, 'icon-512x512-maskable.png')],
  ]) {
    const pad = Math.floor((canvasSize - innerSize) / 2)
    const inner = await sharp(masterPng).resize(innerSize, innerSize).png().toBuffer()
    await sharp(inner)
      .extend({
        top: pad,
        bottom: canvasSize - innerSize - pad,
        left: pad,
        right: canvasSize - innerSize - pad,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .png({ compressionLevel: 9 })
      .toFile(outPath)
  }

  const icoEntries = []
  for (const size of [16, 32, 48]) {
    const raw = await sharp(masterPng).resize(size, size).ensureAlpha().raw().toBuffer()
    icoEntries.push({ size, payload: encodeBmpDibEntry(raw, size) })
  }
  const png256 = await sharp(masterPng).resize(256, 256).png({ compressionLevel: 9 }).toBuffer()
  icoEntries.push({ size: 256, payload: png256 })
  const icoBuffer = encodeIco(icoEntries)
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuffer)
  fs.writeFileSync(path.join(ROOT, 'src', 'app', 'favicon.ico'), icoBuffer)

  await generateWaterRing()
  await generateOgCard(masterPng)

  console.log('All KPure brand icons, water ring, logo, and OG image generated.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

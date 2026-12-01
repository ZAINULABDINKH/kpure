/**
 * Fetches pre-optimized WebP product image variants (160/320/640/960/1280)
 * for KPure products and copies unbranded service photography into public/.
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const R2_SOURCE_BASE = 'https://pub-7d0fac1090fa46f8ab624f9ef991555a.r2.dev/products/2026/08'
const WIDTHS = [160, 320, 640, 960, 1280]

const PRODUCT_MEDIA_MAP = [
  {
    sourcePrefix: 'IMG_0814-edited',
    targetPrefix: 'public/images/products/kpure/stand-gauge/01-complete-kit',
  },
  {
    sourcePrefix: 'IMG_0816-edited',
    targetPrefix: 'public/images/products/kpure/stand-gauge/02-front-stand',
  },
  {
    sourcePrefix: 'IMG_0818-edited',
    targetPrefix: 'public/images/products/kpure/stand-gauge/03-post-cartridges',
  },
  {
    sourcePrefix: 'IMG_0820-edited',
    targetPrefix: 'public/images/products/kpure/stand-gauge/04-rear-booster',
  },
  {
    sourcePrefix: 'IMG_0814-edited-1',
    targetPrefix: 'public/images/products/kpure/wall-hanging/01-complete-kit',
  },
  {
    sourcePrefix: 'IMG_0815-edited',
    targetPrefix: 'public/images/products/kpure/wall-hanging/02-front-wall-mount',
  },
  {
    sourcePrefix: 'IMG_0816-edited-1',
    targetPrefix: 'public/images/products/kpure/wall-hanging/03-post-cartridges',
  },
  {
    sourcePrefix: 'IMG_0818-edited-1',
    targetPrefix: 'public/images/products/kpure/wall-hanging/04-bracket-housings',
  },
]

async function downloadProductVariants() {
  for (const item of PRODUCT_MEDIA_MAP) {
    const outDir = path.dirname(path.join(ROOT, item.targetPrefix))
    fs.mkdirSync(outDir, { recursive: true })

    for (const width of WIDTHS) {
      const url = `${R2_SOURCE_BASE}/${item.sourcePrefix}-${width}.webp`
      const outPath = path.join(ROOT, `${item.targetPrefix}-${width}.webp`)
      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0) {
        continue
      }
      const res = await fetch(url, { headers: { 'User-Agent': 'KPureMediaSync/1.0' } })
      if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`)
      }
      const buf = Buffer.from(await res.arrayBuffer())
      fs.writeFileSync(outPath, buf)
      console.log(`Saved ${path.relative(ROOT, outPath)} (${buf.length} bytes)`)
    }
  }
}

function copyServicePhotos() {
  const sourceServicesDir = (process.env.SERVICES_MEDIA_SOURCE_DIR || '').trim()
  const destDir = path.join(ROOT, 'public', 'images', 'services')
  fs.mkdirSync(destDir, { recursive: true })

  for (const file of ['filter-replacement.webp', 'ro-maintenance.webp', 'ro-diagnostics.webp']) {
    const dst = path.join(destDir, file)
    if (!sourceServicesDir) continue
    const src = path.join(sourceServicesDir, file)
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst)
      console.log(`Copied ${path.relative(ROOT, dst)}`)
    }
  }
}

async function main() {
  await downloadProductVariants()
  copyServicePhotos()
  console.log('All KPure product & service media ready.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

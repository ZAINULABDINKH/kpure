import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import { r2KeyFor, r2ImageUrl } from '../src/lib/r2Image.mjs'
import { extractSecondaryGalleryUrls, normalizeGalleryImages } from '../src/lib/galleryImages.mjs'
import {
  OFFERS_CATEGORY_SLUG,
  getProductSaleInfo,
  isProductInOffers,
  toCardProduct,
} from '../src/lib/cardProduct.js'
import {
  getAllProducts,
  getBrandsList,
  getCategoryCatalogData,
  getProductBySlug,
  getProductPriceById,
  getStaticRouteParams,
} from '../src/lib/catalog.js'
import { getAllGuides, getGuideBySlug, getProductsForGuide } from '../src/lib/guides.js'
import { isValidEmail, isValidPhone, isValidPostalCode, normalizePhoneDigits } from '../src/lib/validators.js'
import { isValidReference, makeOrderReference, makeReference } from '../src/lib/reference.js'
import { SERVICE_OPTIONS, SUPPORT_TOPICS, makeRequestRef } from '../src/lib/tickets.js'
import { verifyTurnstileToken } from '../src/lib/cloudflare.js'
import { BRAND_LOGO_URL, DEFAULT_OG_IMAGE_URL } from '../src/lib/seo.js'

const ROOT_DIR = process.cwd()
const CATALOG_PATH = path.join(ROOT_DIR, 'src', 'data', 'catalog.json')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const NEXT_APP_DIR = path.join(ROOT_DIR, '.next', 'server', 'app')

test('KPure catalog contains only the 2 exact KPure 100 GPD products with local WebP assets', () => {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'))
  assert.equal(catalog.products.length, 2)

  const titles = catalog.products.map((p) => p.title)
  assert.deepEqual(titles, [
    'KPure 100 GPD 7 Stage RO Plant (With Stand & Pressure Gauge, Made in Vietnam)',
    'KPure 100 GPD 7 Stage RO Plant (Wall Hanging Model, Made in Vietnam)',
  ])

  for (const product of catalog.products) {
    assert.equal(product.brand, 'KPure')
    const relPath = product.featured_image_url.replace(/^\/+/, '')
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, relPath)), `Missing local image ${relPath}`)
  }
})

test('catalog lookups return expected products, prices, facets, and static params', () => {
  const { total, products } = getAllProducts()
  assert.equal(total, 2)
  assert.equal(products.length, 2)

  const standPrice = getProductPriceById(2763)
  assert.deepEqual(standPrice, {
    id: 2763,
    sku: 'KP-2763',
    title: 'KPure 100 GPD 7 Stage RO Plant (With Stand & Pressure Gauge, Made in Vietnam)',
    price: 36000,
  })

  const wallPrice = getProductPriceById(2768)
  assert.deepEqual(wallPrice, {
    id: 2768,
    sku: 'KP-2768',
    title: 'KPure 100 GPD 7 Stage RO Plant (Wall Hanging Model, Made in Vietnam)',
    price: 34000,
  })

  assert.equal(getProductPriceById(999999), null)

  const pdp = getProductBySlug('kpure-100-gpd-7-stage-ro-plant-with-stand-gauge')
  assert.ok(pdp)
  assert.equal(pdp.related_products.length, 1)
  assert.equal(pdp.related_products[0].id, 2768)

  const subcat = getCategoryCatalogData('domestic-ro-plant')
  assert.ok(subcat)
  assert.equal(subcat.products.length, 2)

  const offers = getCategoryCatalogData(OFFERS_CATEGORY_SLUG)
  assert.equal(offers, null)

  const params = getStaticRouteParams()
  assert.ok(params.depth1.some((d) => d.category === 'ro-plant'))
  assert.ok(params.depth2.some((d) => d.subcategory === 'domestic-ro-plant'))
  assert.equal(params.depth3.length, 2)

  const brands = getBrandsList()
  assert.ok(brands.some((b) => b.name === 'KPure' && b.product_count === 2))
})

test('cardProduct computes immutable sale metadata and gallery extraction avoids primary duplicate', () => {
  const sample = {
    id: 1,
    slug: 'sample',
    title: 'Sample RO',
    canonical_path: '/ro-plant/domestic-ro-plant/sample',
    sku: 'KP-1',
    brand: 'KPure',
    spec_badge: '7 Stage',
    price_regular: 36000,
    price_sale: 32400,
    featured_image_url: '/images/products/kpure/stand-gauge/01-complete-kit-640.webp',
    images: [
      { original_url: '/images/products/kpure/stand-gauge/01-complete-kit-640.webp' },
      { original_url: '/images/products/kpure/stand-gauge/02-front-stand-640.webp' },
    ],
  }

  const saleInfo = getProductSaleInfo(sample)
  assert.equal(saleInfo.isOnSale, true)
  assert.equal(saleInfo.effectivePrice, 32400)
  assert.equal(saleInfo.discountPct, 10)
  assert.equal(isProductInOffers(sample), true)

  const secondary = extractSecondaryGalleryUrls(sample)
  assert.deepEqual(secondary, ['/images/products/kpure/stand-gauge/02-front-stand-640.webp'])

  const normalized = normalizeGalleryImages(sample.images, sample.featured_image_url, sample.title)
  assert.equal(normalized.length, 2)

  const card = toCardProduct(sample)
  assert.equal(card.on_sale, true)
  assert.deepEqual(card.gallery_urls, ['/images/products/kpure/stand-gauge/02-front-stand-640.webp'])
})

test('r2Image canonicalizes resolution variants cleanly and preserves local fallback', () => {
  const key640 = r2KeyFor('/images/products/kpure/stand-gauge/01-complete-kit-640.webp')
  const key1280 = r2KeyFor('/images/products/kpure/stand-gauge/01-complete-kit-1280.webp')
  assert.equal(key640, 'products/kpure/stand-gauge/01-complete-kit')
  assert.equal(key1280, key640)
  assert.equal(r2ImageUrl('/images/logo/kpure-logo.png'), '/images/logo/kpure-logo.png')
})

test('guides registry resolves all guides and linked KPure models', () => {
  const guides = getAllGuides()
  assert.ok(guides.length >= 3)
  const first = getGuideBySlug(guides[0].slug)
  assert.ok(first)
  const products = getProductsForGuide(first)
  assert.ok(products.length >= 1)
  assert.equal(getGuideBySlug('non-existent-guide-slug'), null)
})

test('validators, references, and ticket definitions enforce Pakistani formats', () => {
  assert.equal(normalizePhoneDigits('0304-820 5829'), '03048205829')
  assert.equal(isValidPhone('0304-8205829'), true)
  assert.equal(isValidPhone('0304820582'), false)
  assert.equal(isValidEmail('info@kpure.pk'), true)
  assert.equal(isValidEmail('bad-email'), false)
  assert.equal(isValidPostalCode('54000'), true)
  assert.equal(isValidPostalCode('12'), false)

  const qt = makeReference('QT')
  const ord = makeOrderReference()
  const srv = makeRequestRef('service')
  const sup = makeRequestRef('support')
  assert.ok(isValidReference(qt))
  assert.ok(isValidReference(ord) && ord.startsWith('ORD-KP-'))
  assert.ok(srv.startsWith('SRV-KP-'))
  assert.ok(sup.startsWith('SUP-KP-'))
  assert.equal(SERVICE_OPTIONS.length, 3)
  assert.equal(SUPPORT_TOPICS.length, 3)
})

test('verifyTurnstileToken skips cleanly without secret key and rejects missing token when configured', async () => {
  const prevSecret = process.env.TURNSTILE_SECRET_KEY
  try {
    delete process.env.TURNSTILE_SECRET_KEY
    const skipped = await verifyTurnstileToken('')
    assert.deepEqual(skipped, { ok: true, skipped: true })

    process.env.TURNSTILE_SECRET_KEY = 'dummy-secret-for-unit-test'
    const missingToken = await verifyTurnstileToken('')
    assert.equal(missingToken.ok, false)
    assert.equal(missingToken.skipped, false)
  } finally {
    if (prevSecret === undefined) {
      delete process.env.TURNSTILE_SECRET_KEY
    } else {
      process.env.TURNSTILE_SECRET_KEY = prevSecret
    }
  }
})

test('source files and SEO URLs contain zero excluded brand/portal strings', () => {
  assert.ok(BRAND_LOGO_URL.endsWith('/images/logo/kpure-logo.png'))
  assert.ok(DEFAULT_OG_IMAGE_URL.endsWith('/images/og/kpure-og.png'))

  const walk = (dir) => {
    const out = []
    if (!fs.existsSync(dir)) return out
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) out.push(...walk(full))
      else out.push(full)
    }
    return out
  }

  const forbidden = /\b(axtron|multan|bahawalpur)\b|\/(dashboard|account)\b/i
  const selfPath = path.join(ROOT_DIR, 'tests', 'kpure.test.mjs')
  for (const file of [...walk(path.join(ROOT_DIR, 'src')), ...walk(path.join(ROOT_DIR, 'scripts'))]) {
    if (file === selfPath) continue
    const text = fs.readFileSync(file, 'utf8')
    assert.equal(forbidden.test(text), false, `Forbidden reference found in ${file}`)
  }
})

test('built Next.js HTML, sitemap, and robots artifacts match KPure scope when present', (t) => {
  if (!fs.existsSync(NEXT_APP_DIR)) {
    t.skip('Run npm run build first to verify generated .next HTML output')
    return
  }

  const requiredHtml = [
    'index.html',
    'products.html',
    'ro-plant.html',
    'ro-plant/domestic-ro-plant.html',
    'ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge.html',
    'ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging.html',
    'brands.html',
    'guides.html',
    'about.html',
    'contact.html',
    'quotation.html',
    'services.html',
    'services/request.html',
    'support.html',
    'checkout.html',
    'privacy-policy.html',
    'shipping-policy.html',
    'warranty-terms.html',
  ]

  for (const rel of requiredHtml) {
    const htmlPath = path.join(NEXT_APP_DIR, rel)
    assert.ok(fs.existsSync(htmlPath), `Missing built HTML route ${rel}`)
    const html = fs.readFileSync(htmlPath, 'utf8')
    assert.equal(/\b(axtron|multan|bahawalpur)\b/i.test(html), false, `Unexpected leaked brand in ${rel}`)
    if (rel !== 'checkout.html') {
      assert.ok(html.includes('wa.me/923048205829'), `Expected WhatsApp FAB link in ${rel}`)
    }
  }

  const indexHtml = fs.readFileSync(path.join(NEXT_APP_DIR, 'index.html'), 'utf8')
  assert.ok(indexHtml.includes('id="start-wordmark-group"'))
  assert.ok(indexHtml.includes('id="start-letter-k"'))
  assert.ok(indexHtml.includes('id="start-word-pure"'))

  assert.equal(fs.existsSync(path.join(NEXT_APP_DIR, 'dashboard.html')), false)
  assert.equal(fs.existsSync(path.join(NEXT_APP_DIR, 'account.html')), false)

  const sitemap = fs.readFileSync(path.join(NEXT_APP_DIR, 'sitemap.xml.body'), 'utf8')
  assert.ok(sitemap.includes('/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge'))
  assert.ok(sitemap.includes('/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging'))
  assert.equal(sitemap.includes('/dashboard'), false)
  assert.equal(sitemap.includes('/account'), false)

  const robots = fs.readFileSync(path.join(NEXT_APP_DIR, 'robots.txt.body'), 'utf8')
  assert.ok(robots.includes('Sitemap:'))

  const manifest = JSON.parse(fs.readFileSync(path.join(NEXT_APP_DIR, 'manifest.webmanifest.body'), 'utf8'))
  assert.equal(manifest.theme_color, '#0D2137')
})

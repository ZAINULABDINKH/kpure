/**
 * Syncs pre-optimized WebP variants in public/images/products/ to Cloudflare R2.
 *
 * Usage:
 *   npm run r2:sync
 *   node scripts/sync-r2.mjs --dry-run
 *   node scripts/sync-r2.mjs --force
 */
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true })

const args = new Set(process.argv.slice(2))
const DRY_RUN = args.has('--dry-run')
const FORCE = args.has('--force')

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || ''
const R2_ENDPOINT =
  process.env.R2_ENDPOINT ||
  (R2_ACCOUNT_ID ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : '')
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || ''
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || ''
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || ''

for (const [name, val] of Object.entries({
  R2_ENDPOINT,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
})) {
  if (!val) {
    throw new Error(`Missing required environment variable: ${name} (check .env.local)`)
  }
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: R2_ENDPOINT,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
})

function collectWebpFiles(dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...collectWebpFiles(full))
    } else if (entry.isFile() && /\.webp$/i.test(entry.name)) {
      out.push(full)
    }
  }
  return out
}

async function exists(key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key }))
    return true
  } catch {
    return false
  }
}

async function main() {
  const productsRoot = path.resolve(process.cwd(), 'public', 'images', 'products')
  const files = collectWebpFiles(productsRoot)
  console.log(`Found ${files.length} local WebP product variants${DRY_RUN ? ' (dry run)' : ''}.`)

  let uploaded = 0
  let skipped = 0

  for (const file of files) {
    const rel = path.relative(productsRoot, file).replace(/\\/g, '/')
    const key = `products/${rel}`
    if (!FORCE && (await exists(key))) {
      skipped += 1
      continue
    }
    if (DRY_RUN) {
      console.log(`[dry-run] would upload ${key}`)
      uploaded += 1
      continue
    }
    const body = fs.readFileSync(file)
    await s3.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: body,
        ContentType: 'image/webp',
        CacheControl: 'public, max-age=31536000, immutable',
      })
    )
    uploaded += 1
    console.log(`Uploaded ${key} (${body.length} bytes)`)
  }

  console.log(`R2 sync complete. Uploaded: ${uploaded}, Skipped: ${skipped}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

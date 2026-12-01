# Cloudflare Integration & Deployment Guide — KPure Pakistan

This repository is pre-configured for Cloudflare deployment, Cloudflare R2 media delivery, Cloudflare Turnstile bot protection, and Cloudflare Web Analytics. All site pages work immediately without API keys (using local WebP assets under `/public/images` and non-blocking verification fallbacks), and activate Cloudflare services as soon as you add the environment variables.

## 1. Environment Variables

Copy `.env.example` to `.env.local` for local development or configure the same variables in your Cloudflare Workers dashboard:

| Variable | Purpose | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical domain (`https://kpure.pk`) | Your custom domain |
| `R2_ACCOUNT_ID` | Cloudflare Account ID | Cloudflare Dashboard sidebar |
| `R2_BUCKET_NAME` | Target R2 bucket name (e.g. `kpure-media`) | Cloudflare R2 Overview |
| `R2_ENDPOINT` | `https://<account-id>.r2.cloudflarestorage.com` | Cloudflare R2 S3 API |
| `R2_ACCESS_KEY_ID` | R2 API token access key ID | Cloudflare R2 -> Manage R2 API Tokens |
| `R2_SECRET_ACCESS_KEY` | R2 API token secret | Cloudflare R2 -> Manage R2 API Tokens |
| `NEXT_PUBLIC_R2_PUBLIC_URL` | Public `r2.dev` or custom media subdomain (`https://media.kpure.pk`) | R2 Bucket -> Settings -> Public Access |
| `CLOUDFLARE_API_TOKEN` | Token with Workers Scripts & R2 permissions | Cloudflare Profile -> API Tokens |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID for Wrangler | Cloudflare Dashboard |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile public site key | Cloudflare Turnstile -> Add Widget |
| `TURNSTILE_SECRET_KEY` | Turnstile server verification secret (keep secret!) | Cloudflare Turnstile -> Widget Settings |
| `NEXT_PUBLIC_CLOUDFLARE_BEACON_TOKEN` | Optional Web Analytics token | Cloudflare Web Analytics |

## 2. Sync Product WebP Variants to Cloudflare R2

Every product image is pre-rendered into 5 responsive WebP widths (`160`, `320`, `640`, `960`, `1280`) inside `public/images/products/`.

1. Create a public R2 bucket (e.g., `kpure-media`) and enable Public Access or attach a custom domain such as `https://media.kpure.pk`.
2. Add your R2 credentials and `NEXT_PUBLIC_R2_PUBLIC_URL` to `.env.local`.
3. Preview and upload all variants with 1-year immutable cache headers:

```bash
node scripts/sync-r2.mjs --dry-run
npm run r2:sync
```

When `NEXT_PUBLIC_R2_PUBLIC_URL` is configured, `src/lib/r2ImageLoader.js` and `src/lib/r2Image.mjs` automatically serve `<Image>` components directly from Cloudflare R2 instead of local `/images/products/...`.

## 3. Deploy Next.js App to Cloudflare Workers

Deployment uses `@opennextjs/cloudflare` and `wrangler.jsonc`:

```bash
# Build Worker bundle in .open-next/
npm run cf:build

# Preview locally on workerd runtime
npm run cf:preview

# Deploy to Cloudflare Workers
npm run cf:deploy
```

### Optional: Enable R2 Incremental Cache for ISR

1. Create the cache bucket:
   ```bash
   npx wrangler r2 bucket create kpure-opennext-cache
   ```
2. Uncomment `r2IncrementalCache` in `open-next.config.ts` and the `"r2_buckets"` block in `wrangler.jsonc`.
3. Set secrets on the deployed Worker:
   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```

## 4. Turnstile Protection on Forms

`/checkout`, `/quotation`, `/services/request`, and `/support` include `<TurnstileWidget />`, while `/api/orders`, `/api/quotations`, and `/api/services/requests` verify submitted tokens against Cloudflare `siteverify`. Until `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are added, verification gracefully skips so all forms stay operational during staging and development.

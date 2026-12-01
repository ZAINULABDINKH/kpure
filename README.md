# KPure Pakistan — Water Filtration Website

Official Next.js (JavaScript / App Router) storefront and product showcase for **KPure**, handled by the Lahore branch (`91-A Ferozpur Road, Lahore`).

## Tech Stack

- **Framework**: Next.js 16 (JavaScript, App Router, React 19, React Compiler)
- **Styling**: Design tokens (`#0D2137` Deep Marine Navy & `#8FBCB0` Mineral Mist) + modular CSS + Tailwind CSS v4
- **Images**: Pre-optimized responsive WebP sets (`160w`, `320w`, `640w`, `960w`, `1280w`) via custom loader supporting Cloudflare R2 CDN or local `/public/images`
- **Cloudflare Ready**: `@opennextjs/cloudflare`, `wrangler.jsonc`, Cloudflare R2 upload script (`npm run r2:sync`), Cloudflare Turnstile protection, and Cloudflare Web Analytics beacon support

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Available Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production Next.js bundle
- `npm run lint` — Run ESLint checks
- `npm test` — Run unit & smoke test suite (`node --test tests/*.test.mjs`)
- `npm run cf:build` — Build Cloudflare Worker bundle via `@opennextjs/cloudflare`
- `npm run cf:preview` — Preview built Worker locally with Wrangler
- `npm run cf:deploy` — Deploy to Cloudflare Workers
- `npm run r2:sync` — Upload `public/images/products/**/*.webp` to Cloudflare R2
- `npm run assets:generate` — Regenerate KPure brand icons, logo, water ring, and OG image

See [docs/CLOUDFLARE_SETUP.md](./docs/CLOUDFLARE_SETUP.md) for Cloudflare API key, R2 bucket, Turnstile, and Workers deployment instructions.

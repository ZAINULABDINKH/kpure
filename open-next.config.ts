import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// To enable R2-backed ISR incremental caching once your R2 cache bucket exists:
// 1. Uncomment r2IncrementalCache below and pass { incrementalCache: r2IncrementalCache }
// 2. Uncomment "r2_buckets" in wrangler.jsonc
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({});

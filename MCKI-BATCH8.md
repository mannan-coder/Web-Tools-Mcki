# MCKI Batch 8 — dark studio
Based on Batch 7. Shared tool-page visual refinement, favorites/recent identifiers, copy link, history clearing, resume automatic storage removal, stricter resume markup allowlist, revised privacy disclosures and 12 English tool-specific guides. No new external dependencies. Resume inline images and arbitrary raw HTML are intentionally restricted; verify export compatibility.

## Verification
44 of 47 existing verification suites passed with NODE_OPTIONS=--experimental-strip-types on Node 22.16. Three blocked by missing fonteditor-core/pinyin-pro. New library script passed standalone strict TypeScript check. Site configuration and hardcoded origin checks passed. No Astro build or browser verification; no malware or CVE certification. Existing OAuth stub, admin migration, full CMS, all-tool runtime testing, remaining editorial guides and CMP integration still pending.

## Launch
Keep advertising and analytics disabled until actual consent integration. Configure monitored contact email, corresponding modified AGPL source link, Cloudflare D1 and admin/OAuth secrets. Set real publisher ID and ads.txt only when available. Do not deploy placeholder settings. Use Node 22.19+ or compatible newer LTS, install reviewed dependencies, run npm run check:all and npm run build. No deployment performed.

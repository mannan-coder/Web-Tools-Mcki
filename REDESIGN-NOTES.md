# Modified Toolstack — first redesign batch
Modified 2026-12-23. Original copyright and AGPL-3.0-only license retained. This is a modified derivative, not a proprietary relicensing. Before public deployment provide users access to the corresponding modified source, or obtain a separate written commercial license. Update the source link to your actual corresponding source repository.

## Changes
Global visual redesign, homepage category shortcuts, responsive cards and mobile header search; generic workspace inputs no longer auto-persist; fresh admin setup requires environment-provided username and password (minimum 16 characters); generic API errors; original D1 and OAuth IDs removed; ads disabled by default and restricted to localized home routes if enabled. Existing database credentials are not migrated: rotate them before launch. Other tools may still persist data. No malware certification.

## Local preview
Use Node.js 22+; install dependencies only after reviewing them: `npm ci --ignore-scripts` (some dependencies may require approved install scripts). Run `npx astro dev` for frontend preview. Run `npm run check` and `npm run build` before deployment. Backend needs a separate D1 database, schema initialization, session secret, ADMIN_BOOTSTRAP_USERNAME and ADMIN_BOOTSTRAP_PASSWORD secrets, and your own OAuth settings. Replace placeholder D1 ID in wrangler.toml. Set SITE_URL to your domain. Update site.json with your own contact and branding while preserving attribution. Do not deploy with placeholder settings.

## AdSense
Set PUBLIC_ADSENSE_CLIENT to your own ca-pub ID for verification meta tag. Use Google dashboard to configure certified CMP where required. Keep PUBLIC_ADS_ENABLED unset until approval, consent and placement checks. Home-only script is not a complete ad placement implementation; configure and verify appropriate placements after review. Add your actual ads.txt record from Google. Original content and policy pages still need editorial review. Never generate artificial traffic.

## Verification
Source edits only; no dependency install, browser preview, full build, runtime tests, antivirus scan or CVE scan completed in this environment.

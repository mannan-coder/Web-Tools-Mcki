# MCKI static launch
Public hosting: Cloudflare Pages, no D1 or Worker. Contact and repository configured; original attribution and AGPL license retained. Admin component and backend retained for future development, not published as a route. Comments, CMS fetches, view counts and remote tool availability disabled. External lookup tools still require their external services.

Windows PowerShell (Node 26 already installed):

```powershell
$env:SITE_URL='https://mcki.site'
npm.cmd ci --ignore-scripts
npm.cmd run check:all
npm.cmd run check:launch
npm.cmd run build
node scripts/verify-built-site.mjs
npm.cmd audit --audit-level=high
```

Do not deploy if checks fail. Previous audit reported two high and three moderate vulnerabilities in Astro's SVG dependency chain; no unverified overrides applied. Fresh browser testing, performance and audit required. For Pages create project `mcki` in Cloudflare dashboard, set build command `npm run build`, output `dist`, environment SITE_URL=https://mcki.site and Node 24 or compatible newer version. Do not deploy server or wrangler Worker config. Connect custom domain after checks pass. Advertising remains disabled until publisher and consent setup. Confirm contact mailbox works and repository contains corresponding source under existing license.

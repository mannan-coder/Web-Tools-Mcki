# Batch 29 — QA and release blockers (partial)
- Strengthened guide regression to require every catalog slug, reject duplicate slugs and duplicate normalized guide triplets. Actual result: 111/111.
- Corrected guide script invocation and retained full diagnostics for failed regression suites.
- Fresh regression with NODE_OPTIONS=--experimental-strip-types: 53/56 passed. Font converter, pinyin and tool ordering could not load missing dependencies; functional correctness remains unverified.
- Site config syntax and hardcoded-origin checks passed. Production launch check failed: SITE_URL environment, monitored contact email, corresponding modified source repository, D1 database ID. Do not invent these values.
- Node 22.16 is below project minimum 22.19. npm install could not complete; registry DNS unavailable and offline cache incomplete. npm audit failed to reach registry. Production build blocked by runtime gate.
- Ads remain disabled; certified CMP, ads.txt verification, live SEO, browser QA, malware scanning and deployment remain pending. No UI changes. Guide coverage is not an editorial quality or all-tool functional certification.

## Release verification (PowerShell, supported Node installed)
```powershell
$env:SITE_URL = 'https://mcki.site'
npm ci
if ($LASTEXITCODE -ne 0) { throw 'Install failed' }
npm run check:all
if ($LASTEXITCODE -ne 0) { throw 'QA failed' }
npm audit --audit-level=high
if ($LASTEXITCODE -ne 0) { throw 'Audit failed' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
npm run check:launch
```
Configure real contact and source repository in site.json and actual D1 identifier in wrangler.toml before deployment. Review database schema/migrations, credentials, browser tests and live verification separately. Keep ads disabled until verified CMP integration.

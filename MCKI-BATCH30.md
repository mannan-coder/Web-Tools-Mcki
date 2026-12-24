# Batch 30 — Release gate hardening (partial)
- Launch validation rejects missing/malformed D1 identifiers, placeholder contact addresses, upstream source URL, invalid publisher IDs and premature ads/analytics flags. 14 assertions passed using synthetic configuration; no real credentials supplied.
- Added `npm run release:verify`, a fail-fast sequence for runtime, launch configuration, clean dependency installation, QA, dependency audit and production build. It does not deploy.
- Fresh regression: 54/57 suites passed; font converter, pinyin and tool ordering remain blocked by unavailable dependencies.
- SQLite schema applied twice to an in-memory database: 12 application tables, integrity_check ok. This is not a live D1 test.
- Site configuration and origin checks passed. Runtime gate correctly rejected Node 22.16.0. Registry DNS unavailable; antivirus not installed. No full build, browser QA, malware scan or live deployment performed.

## Owner release steps
Install supported Node 22.19+ (22.x) or 24+, configure real monitored contact email and modified source repository in site.json, and actual D1 UUID in wrangler.toml. In PowerShell:
```powershell
$env:SITE_URL='https://mcki.site'
npm run release:verify
```
Do not deploy on failure. Before public deployment, back up any existing D1 database, review migrations, configure admin bootstrap secrets and other required secrets, apply schema to intended database, verify staging admin login and all tools in browsers, scan package for malware, verify consent and live SEO. Keep ads and analytics disabled until consent integration is complete. No design changes in this batch.

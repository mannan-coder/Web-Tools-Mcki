# Batch 33 — Release candidate, not deployed

Changes: production build now fails closed unless SITE_URL is exactly https://mcki.site; npm deploy now runs full release verification before invoking Wrangler; fixture smoke runner refuses non-loopback public/admin targets to prevent production data mutations. Seven assertions cover these guards. Existing design, tools, license and content preserved.

Actual regression: 57/60 passed using Node 22.16 with experimental type stripping. Font converter, pinyin and tool ordering remain blocked by missing dependencies. Runtime gate failed; registry DNS unavailable. Launch configuration also fails on original contact email, modified source repository and placeholder D1 ID. No deployment, dependency CVE audit, malware scan, browser testing, CMP or AdSense verification performed.

## Windows PowerShell release procedure
1. Install supported Node.js 24 LTS, reopen terminal, extract archive and cd into project.
2. Set `$env:SITE_URL = 'https://mcki.site'`; run `npm ci --ignore-scripts`, `npm run check:all`, `npm audit --audit-level=high`, `npm run build`. Resolve all failures before proceeding.
3. Set monitored contact email and corresponding source repository in site.json. Retain upstream attribution and AGPL obligations. Create/select D1 in your Cloudflare account and replace placeholder ID in wrangler.toml. Verify Worker name and custom domain ownership. Never commit secrets.
4. Use a separate staging database and local Worker for fixture smoke tests. Run browser checks on all tools, admin, mobile layouts, and performance; scan source and installed dependencies with trusted malware scanner. Keep advertising/analytics disabled until consent and policy requirements are met.
5. For a new empty production database only, initialize schema after verifying target; for existing databases back up and review migrations first. Set admin bootstrap credentials via Wrangler secrets, not source files. Run `npm run release:verify`. Only after manual gates pass and deployment is authorized run `npm run deploy`. Verify live HTTPS, sitemap, robots, canonical URLs and Search Console. Do not run fixture smoke tests against production.

Logs: audit-results/batch33-regression.log, batch33-release.log, batch33-launch.log.

# MCKI production release

Choose one deployment mode. Cloudflare Pages is the static public release (no D1, CMS, accounts, comments or remote administration). Worker mode includes the backend and requires a real D1 database and secure runtime configuration. Do not deploy both to the same production hostname.

## Windows release verification

```powershell
$env:SITE_URL='https://mcki.site'
npm.cmd run release:verify
npm.cmd run audit:malware
```

The release verifier installs locked dependencies and checks configuration, regression tests, security audits, build, rendered SEO and assets. Review release-report/gates.json and the latest GitHub Actions browser reports. Do not release on failed gates. Previous dependency remediation reached zero reported vulnerabilities; this is not a guarantee for subsequent revisions.

## Static Pages release

Create or confirm the Cloudflare Pages project named mcki. Configure Node 24 or a compatible newer version, SITE_URL=https://mcki.site, build command npm run build and output directory dist. Confirm the account and project before running:

```powershell
npm.cmd run deploy
```

## Worker release

Provision the production D1 database in your Cloudflare account, replace the placeholder database identifier in wrangler.toml, review the Worker name and domain mapping, and configure runtime secrets without committing them. Back up any existing database before applying schema changes. Run:

```powershell
npm.cmd run check:launch:worker
```

Only after database, authentication, domain routing and staging verification are complete, use npm.cmd run deploy:worker.

## Post-deployment acceptance

Check HTTPS, canonical redirects, sitemap, robots, representative tools and mobile navigation on the actual domain. Verify the monitored contact mailbox, external lookup disclosures, source attribution and privacy policy. For Worker mode, additionally test authenticated administration and database operations. Keep advertising and optional analytics disabled until the required publisher configuration, consent controls and policy review are complete. Google approval is not guaranteed.

Retain the previous deployment for rollback. If live acceptance fails, restore the previous known-good deployment and investigate before retrying.

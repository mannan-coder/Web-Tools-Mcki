# Release verification status

Expanded 10 tool guides with concrete result interpretation and limitations. 101 guides retain earlier instructions; full editorial review is not complete. Source checks passed for 111 guides, 9 articles, 242 sitemap paths, site configuration and 793 locked dependency metadata records.

Browser: scripts/browser-qa.mjs is a route/render smoke test, not functional QA. On a supported local Node runtime, build and start the local preview on port 8082; install Playwright in a disposable QA copy (`npm install --no-save --package-lock=false playwright`, `npx playwright install chromium`), then run `node scripts/browser-qa.mjs`. Inspect browser-qa.json. Manually test tool outputs, downloads, keyboard navigation, CMS authentication and publishing. No browser result is claimed here.

Malware: run Microsoft Defender custom scans of the extracted project and generated dist including dependencies. Check protection history and scan completion; no antivirus is installed in the authoring environment. Dependency metadata checks are not malware scans. Five previously reported vulnerabilities remain unverified.

Ads: leave ads disabled until actual publisher account, authorized ads.txt and certified CMP setup are verified. No approval is claimed. Deployment: configure monitored email, corresponding source repository, D1 and required secrets via Cloudflare, then run release gates. Do not deploy before security and backend checks pass.

Build blocked in authoring environment: Node 22.16 and registry DNS failure. No live deployment or external plagiarism scan performed.

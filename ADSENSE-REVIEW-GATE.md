# Pre-submission gate
This is a source-level improvement release, not an AdSense approval or live audit.

Changes: replace repeated homepage recommendations with four task-oriented article links; clarify China-specific tax and holiday titles; add tool-specific data notices and image ownership warning; clarify RDAP/CDN and phone lookup privacy; improve article and workflow layout. Preserve source attribution and static hosting.

Passed locally: guide coverage/exact duplicate checks, content metadata and sitemap checks, editorial structure, static architecture, launch configuration, hardcoded origin, supply-chain metadata, release safety. These checks do not establish originality or functional correctness.

Before submitting: build on supported Node; verify all tools with actual inputs and outputs, all navigation and downloads, mobile and desktop layout, external service failures, security audit and malware scan; independently review originality and third-party asset/data licenses; confirm contact mailbox and corresponding source repository; deploy and verify public crawlability and genuine audience usage. Do not purchase artificial traffic or encourage ad clicks. Ads and optional analytics remain disabled. Configure publisher verification and a certified CMP where required before serving ads; update privacy disclosure to reflect actual behavior. No minimum word count or approval guarantee is assumed.

Browser QA script is present but Playwright is not a project dependency; install it in a separate local QA environment or explicitly add it as a development dependency before running the script. This release has not been built in the current Node 22.16 environment.

## Current verified checkpoint — 2 January 2027
Historical text above describes its original release, not the current development state. See [RELEASE-REMAINING.md](RELEASE-REMAINING.md) for the active release tracker.

[Quality CI #49](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53305260938) and [production verification #448](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53305260895) passed at commit f63d8dac. Current verified baseline: 114 tools, 36 articles, 189 sitemap routes, 190 built pages; high-severity npm audit passed; 567 mobile checks with zero overflow or undersized buttons; 189 routes with zero unresolved internal link occurrences and zero initial heavy JS/WASM loads; three interactive scenarios passed. Lab LCP and CLS thresholds passed on 189 routes, not field Core Web Vitals. Dual-theme axe: 378 checks, 9 affected checks, 29 contrast occurrences. Subsequent source corrections at bd153e8 await [quality CI #53](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53306276737).

Manual functional QA, independent originality and license review, malware clearance, live crawlability, mailbox and publisher configuration remain outstanding. No AdSense approval or production deployment is claimed.

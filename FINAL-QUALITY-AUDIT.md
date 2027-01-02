# Quality review — 24 December 2026

Actual changes: added worked examples to all nine Knowledge Center articles; made existing English instructions accessible on Chinese tool pages with explicit language label; disabled optional persistent visitor identifiers and view-count POSTs, retaining read-only aggregate counts; updated privacy disclosure.

Source checks: 111 tools, 111 guides, 9 articles, 242 sitemap paths; unique tool titles and descriptions and exact guide uniqueness. Word-count inventory is in audit-results/content-review.json. These are short tool instructions, not 111 independent long-form articles. Chinese translation, external originality verification, and full tool-by-tool editorial validation remain outstanding.

Security: source inventory with SHA-256 and native executable indicators in audit-results/source-inventory.json. This is not antivirus or malware clearance. Run Microsoft Defender custom scan on extracted project including installed dependencies, and scan built assets. Remaining five dependency audit findings from the prior Windows report are not resolved by this update.

Browser QA: no fresh build available in this environment (Node 22.16, dependencies unavailable). On Windows run scripts/final-local.ps1, then preview the new build. Check widths 360, 390, 768, 1024, 1440; navigation, keyboard focus, horizontal overflow, tool input/output, file download, CMS authentication and save/publish. Test with real local fixtures, never sensitive data. Record failures and browser version. Core Web Vitals require measurement, not source inference.

AdSense: ads and optional analytics remain disabled. No certified CMP has been configured; publisher must configure a Google-certified CMP for applicable regions, validate consent and withdrawal before enabling tags, and use actual publisher ID and authorized ads.txt when applicable. No approval guarantee. Contact email, modified source repository and D1 identifier remain owner configuration. Preserve AGPL license and corresponding source obligations; verify third-party assets and font/model licenses before distribution.

## Current verified checkpoint — 2 January 2027
Historical text above describes its original release, not the current development state. See [RELEASE-REMAINING.md](RELEASE-REMAINING.md) for the active release tracker.

[Quality CI #49](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53305260938) and [production verification #448](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53305260895) passed at commit f63d8dac. Current verified baseline: 114 tools, 36 articles, 189 sitemap routes, 190 built pages; high-severity npm audit passed; 567 mobile checks with zero overflow or undersized buttons; 189 routes with zero unresolved internal link occurrences and zero initial heavy JS/WASM loads; three interactive scenarios passed. Lab LCP and CLS thresholds passed on 189 routes, not field Core Web Vitals. Dual-theme axe: 378 checks, 9 affected checks, 29 contrast occurrences. Subsequent source corrections at bd153e8 await [quality CI #53](https://github.com/mannan-coder/Web-Tools-Mcki/actions/runs/53306276737).

Manual functional QA, independent originality and license review, malware clearance, live crawlability, mailbox and publisher configuration remain outstanding. No AdSense approval or production deployment is claimed.

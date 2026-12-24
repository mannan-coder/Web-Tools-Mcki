# MCKI Batch 7
Based on dark cinematic Batch 5. English homepage moved to root, Chinese homepage retained at /zh/, /en/ redirects to root. Navigation category dropdown and CTA added. Branding updated, privacy disclosure revised, optional homepage ad slot added and advertising/analytics gated off by default. Consent flags are deployment safeguards, NOT a CMP implementation.

## Launch blockers
- Configure a real monitored contact email in site.json (currently upstream address), and publish corresponding modified source under AGPL with a link to that source. Preserve upstream attribution.
- Configure Cloudflare D1, OAuth and admin secrets; do not deploy placeholder database ID.
- Install dependencies on supported Node (22.19+ or compatible newer LTS), review install scripts, run npm audit, npm run check:all and npm run build. Offline install here failed because dependencies were not cached. No runtime/browser or malware certification.
- Configure a Google-certified CMP where required before enabling ads; use actual publisher ID and generate ads.txt from AdSense. Flags do not implement per-user consent. Keep ads and analytics disabled until appropriate consent controls are integrated.
- Review Chinese privacy copy, tool-specific data flows, original content, accessibility, all tools, and production security before launch.

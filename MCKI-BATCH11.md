# Batch 11
- English admin shell and client labels, dark styling, section navigation and first-login credential dialog. Existing moderation APIs retained; server-originated messages may remain Chinese. No content CMS added.
- Multiword ranked homepage search, keyboard result navigation and directory filtering.
- Advertising and analytics hard-disabled even if environment flags are set; no certified CMP installed. Do not enable until consent integration and verification.
- 45 of 48 existing verification suites passed using Node 22.16 with experimental type stripping; font-converter, pinyin and tool-order blocked. Site configuration, origin and guide checks passed. No Astro build or browser test.
- Remaining: authenticated content CMS, server localization, certified CMP, dependency and malware scan, production build, browser and API integration testing, deployment configuration.

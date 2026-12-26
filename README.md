# MCKI — Free online tools and practical guides

[**Open MCKI**](https://mcki.site/) · [All tools](https://mcki.site/en/tools/) · [Knowledge Center](https://mcki.site/learn/) · [Workspaces](https://mcki.site/workspaces/)

MCKI is a static-first toolbox for development, text editing, images, PDFs and calculations. The repository contains 114 tools and 36 practical articles with worked examples, troubleshooting advice and technical references. No public account is required.

This project is based on **Toolstack** by [Martin (onblog)](https://github.com/onblog/toolstack). The original license and attribution are retained.

## Choose a tool or workflow

| Task | MCKI resource |
| --- | --- |
| Debug an API or compare structured data | [API Response Inspector](https://mcki.site/api-response-inspector/), [JSON Formatter](https://mcki.site/en/json-formatter) |
| Clean, format and transform text | [Text Workspace](https://mcki.site/text-workspace/) |
| Resize or convert a batch of images | [Image Workspace](https://mcki.site/image-workspace/) |
| Assemble a submission or scan package | [PDF Workspace](https://mcki.site/pdf-workspace/) |
| Prepare metadata, robots rules and a sitemap | [SEO Workspace](https://mcki.site/seo-workspace/) |
| Start from editable examples | [Templates](https://mcki.site/templates/) |

Many transformations execute in your browser. Some lookup utilities contact external providers, and some media tools download processing resources. See the [privacy policy](https://mcki.site/en/privacy) before entering data. Use fictional examples rather than live credentials or confidential documents.

The [editorial standards](https://mcki.site/editorial-standards/) explain the scope of the guides, limitations, references and how to report an error.

## Development and verification

The public release uses Astro static pages. The Worker backend is retained for deployment modes that deliberately configure its database and authentication. The `development` branch runs production verification via GitHub Actions.

Requirements: Node.js 24 (or Node.js 22.23.4+ within 22.x), npm 10+, and an appropriate Cloudflare account for deployment.

```bash
npm ci --ignore-scripts
npm run dev
```

For a production-canonical build and test on MCKI:

```bash
SITE_URL=https://mcki.site npm run build
npm run check:all
npm run audit:seo
```

PowerShell:

```powershell
$env:SITE_URL = 'https://mcki.site'
npm run release:verify
```

The release gate includes regression checks, dependency and secret checks, a production build and rendered SEO verification. The GitHub workflow additionally performs browser smoke and selected functional checks on a local preview. Passing automated checks does not replace manual accessibility, live deployment or privacy verification.

For static deployment, use the verified `dist` output. A Worker deployment additionally requires a real D1 database identifier and the relevant secrets; do not deploy the placeholder database configuration. Advertising and optional analytics are disabled in this release. Follow the launch checks before changing those settings.

## Project layout

```text
src/           Astro pages, tools, browser logic and editorial content
public/        Static assets, redirects and headers
server/        Retained Worker API, CMS, database and authentication logic
shared/        Shared browser and Worker constants
scripts/       Build, audit, regression and release checks
docs/          Upstream documentation and project notes
site.json      Public site metadata
wrangler.toml  Worker configuration
```

## Feedback and contributions

Report reproducible errors, accessibility issues, broken downloads or corrections via the [MCKI contact page](https://mcki.site/en/contact). Include a non-sensitive example, expected output and actual output.

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md) before contributing. Existing upstream self-hosting documentation ([English](./docs/en/self-hosting.md), [Chinese](./docs/zh-CN/self-hosting.md)) may describe an earlier configuration; follow the current MCKI release checks and privacy documentation.

## License and attribution

The project retains the upstream [AGPL-3.0-only license](./LICENSE). See the upstream [COMMERCIAL.md](./COMMERCIAL.md) for the upstream author's commercial licensing terms. This README does not grant additional licenses or permissions.

Original project: [onblog/toolstack](https://github.com/onblog/toolstack).

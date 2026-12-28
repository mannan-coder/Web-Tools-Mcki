# Tool functional verification inventory

This inventory maps registry entries to candidate npm regression suites by name or category. A candidate is not proof of coverage: inspect assertions before marking coverage confirmed. Every tool requires a browser smoke test, including valid and invalid input, output correctness, reset and copy/download where applicable. Do not mark PASS without recorded execution evidence.

| Tool | Category | Candidate regression suite | Browser result |
|---|---|---|---|
| json-formatter | json | Not mapped | Pending |
| jsonpath | json | Not mapped | Pending |
| xml-json | json | Not mapped | Pending |
| yaml-json | json | Not mapped | Pending |
| csv-json | json | verify:csv | Pending |
| toml-json | json | Not mapped | Pending |
| properties-yaml | json | Not mapped | Pending |
| json-escape | json | Not mapped | Pending |
| json-to-code | json | verify:developer-enhancements (C# generation) | Pending |
| json-schema-generator | json | verify:developer-enhancements (schema validation subset) | Pending |
| json-diff | json | verify:json-diff | Pending |
| base64 | encoding | Not mapped | Pending |
| url-encoder | encoding | Not mapped | Pending |
| html-entities | encoding | Not mapped | Pending |
| unicode | encoding | verify:unicode-escape | Pending |
| binary-text | encoding | Not mapped | Pending |
| hex-text | encoding | Not mapped | Pending |
| url-parser | encoding | Not mapped | Pending |
| basic-auth | encoding | Not mapped | Pending |
| rot13 | encoding | Not mapped | Pending |
| morse-code | encoding | Not mapped | Pending |
| xor-cipher | encoding | Not mapped | Pending |
| font-subset | encoding | verify:font-subset | Pending |
| font-converter | encoding | verify:font-converter | Pending |
| case-converter | text | Not mapped | Pending |
| whitespace-cleaner | text | Not mapped | Pending |
| text-counter | text | Not mapped | Pending |
| text-repeater | text | Not mapped | Pending |
| text-sorter | text | Not mapped | Pending |
| line-numberer | text | Not mapped | Pending |
| text-diff | text | Not mapped | Pending |
| markdown-to-html | text | Not mapped | Pending |
| markdown-table | text | Not mapped | Pending |
| markdown-resume | text | verify:resume | Pending |
| random-string | text | Not mapped | Pending |
| slug-generator | text | Not mapped | Pending |
| nato-alphabet | text | Not mapped | Pending |
| pinyin-converter | text | verify:pinyin | Pending |
| char-encoding | text | verify:char-info | Pending |
| word-frequency | text | Not mapped | Pending |
| email-normalizer | text | Not mapped | Pending |
| web-calculator | calculator | verify:calc | Pending |
| date-calculator | calculator | Not mapped | Pending |
| age-calculator | calculator | verify:age | Pending |
| holiday-schedule | calculator | verify:holiday | Pending |
| postcode-lookup | calculator | verify:postcode | Pending |
| mobile-lookup | calculator | verify:mobile | Pending |
| percentage-calculator | calculator | verify:percentage | Pending |
| roman-numeral | calculator | Not mapped | Pending |
| unit-converter | calculator | verify:units | Pending |
| tax-calculator | calculator | verify:tax | Pending |
| loan-calculator | calculator | verify:loan | Pending |
| hash-generator | calculator | Not mapped | Pending |
| password-strength | calculator | Not mapped | Pending |
| coordinate-converter | calculator | verify:coordinate | Pending |
| number-base | calculator | verify:number-base | Pending |
| color-converter | calculator | verify:color | Pending |
| code-beautifier | developer | Not mapped | Pending |
| code-minifier | developer | Not mapped | Pending |
| sql-formatter | developer | Not mapped | Pending |
| http-status | developer | verify:http-status | Pending |
| mime-type | developer | verify:mime | Pending |
| ipv4-converter | developer | Not mapped | Pending |
| whois-lookup | developer | verify:whois | Pending |
| user-agent-parser | developer | verify:ua | Pending |
| url-params | developer | Not mapped | Pending |
| chmod-calculator | developer | Not mapped | Pending |
| crontab | developer | verify:cron | Pending |
| gitignore-generator | developer | verify:gitignore | Pending |
| env-parser | developer | verify:developer-enhancements (environment validation) | Pending |
| regex-tester | developer | Not mapped | Pending |
| mermaid-editor | developer | Not mapped | Pending |
| token-counter | developer | verify:token | Pending |
| uuid-generator | developer | Not mapped | Pending |
| ulid-generator | developer | Not mapped | Pending |
| mac-address-generator | developer | Not mapped | Pending |
| aes-encrypt | developer | Not mapped | Pending |
| bcrypt | developer | Not mapped | Pending |
| hmac-generator | developer | Not mapped | Pending |
| iso-week | developer | Not mapped | Pending |
| jwt-decoder | developer | Not mapped | Pending |
| timestamp | developer | verify:timestamp | Pending |
| qr-generator | image | Not mapped | Pending |
| qr-decoder | image | Not mapped | Pending |
| barcode-generator | image | Not mapped | Pending |
| image-converter | image | verify:asset-data-enhancements (resize geometry only) | Pending |
| image-to-base64 | image | Not mapped | Pending |
| svg-to-datauri | image | Not mapped | Pending |
| svg-converter | image | verify:svg-converter | Pending |
| image-compressor | image | Not mapped | Pending |
| image-cropper | image | verify:crop | Pending |
| image-slicer | image | verify:slice | Pending |
| image-inspector | image | verify:metadata | Pending |
| image-watermark | image | Not mapped | Pending |
| watermark-remover | image | verify:inpaint | Pending |
| app-icon | image | verify:app-icon | Pending |
| favicon-generator | image | Not mapped | Pending |
| id-photo | image | verify:photo | Pending |
| signature | image | verify:signature | Pending |
| text-to-image | image | verify:text-image | Pending |
| gif-maker | image | verify:gif | Pending |
| cutout | image | verify:cutout | Pending |
| pdf-merge | pdf | verify:pdf | Pending |
| pdf-split | pdf | verify:pdf | Pending |
| pdf-organize | pdf | verify:pdf | Pending |
| pdf-page-number | pdf | verify:pdf | Pending |
| pdf-watermark | pdf | verify:pdf | Pending |
| pdf-from-images | pdf | verify:pdf | Pending |
| pdf-to-images | pdf | verify:pdf | Pending |
| pdf-extract-text | pdf | verify:pdf | Pending |
| pdf-info | pdf | verify:pdf | Pending |
| seo-meta-generator | developer | verify:seo-tools | Pending |
| robots-txt-generator | developer | verify:seo-tools | Pending |
| xml-sitemap-generator | developer | verify:seo-tools | Pending |

## Reviewed assertion scope

The MIME, Gitignore, Pinyin, character information and Unicode escape suites contain direct library assertions. Text-to-image tests cover layout and export settings, not actual browser canvas output. Developer enhancements cover C# generation, schema-subset validation and environment validation, not every feature of the corresponding tools. Asset-data enhancements cover resize geometry, not image encoding. PDF suite covers helper arithmetic and page planning; real document exports require separate browser verification. Workspace registry and editor configuration checks are structural, not functional evidence.

Run `npm run verify:all` and inspect `release-report/regression.json`. Record the tested commit, browser, fixture, expected result and actual result for each tool. Unmapped tools require test discovery or new assertions; mapped suites may cover only part of a tool.

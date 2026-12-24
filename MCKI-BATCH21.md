# Batch 21 — API hardening
- Replace cloned-body size checks with bounded single-read request reconstruction. Limits unchanged: 64 KiB default, 256 KiB media, 4 MiB sensitive words.
- Apply no-store to API/admin responses and permissions policy to Worker responses.
- Eight new body limit assertions passed; standalone TypeScript check passed.
- Correct two test success messages to match regression runner contract.
- Regression: 51/54 suites passed; font-converter, pinyin and tool-order remain blocked by missing dependencies.
- Offline npm audit returned zero findings, but this is not a current vulnerability assessment. Online advisory lookup, malware scanner, full build, Worker integration and performance measurements remain pending.
- No theme changes; no ads activated.

# Batch 34 — Reproducible external verification

Updated GitHub Actions workflow with manual dispatch, 30-minute timeout, separate regression/audit/build logs, log artifact upload even on failure, and static build artifact only on success. Node version file now selects 24 LTS major. Added Windows PowerShell verification script; it stops on a failed gate and never deploys.

Fresh local checks: Node 22.16 fails runtime gate; npm ping fails EAI_AGAIN. Workflow YAML parsed successfully; GitHub Actions execution and PowerShell execution not tested here. No fresh full regression run, no production build, no deployment. Previous Batch 33 reported 57/60 suites passed. No change to tools, UI, or license.

## Run on Windows
Install Node 24 LTS, extract ZIP, open PowerShell in project folder, then run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/verify-local.ps1`. Share local-verification.log for remaining fixes. Alternatively push to your own GitHub repository and run Actions > Verify MCKI > Run workflow; download mcki-verification-logs. No credentials needed for build-only CI. Do not deploy until all gates and manual checks pass.

Remaining: dependency installation, vulnerability and malware scans, browser QA, editorial review, CMP, actual contact email, source repository, D1 ID, production deployment and live verification. Static build artifact alone is not the complete Cloudflare Worker deployment.

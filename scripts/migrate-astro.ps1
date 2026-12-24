$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$env:SITE_URL = 'https://mcki.site'
function Run-Npm([string[]]$Arguments) {
    & npm.cmd @Arguments
    if ($LASTEXITCODE -ne 0) { throw "npm failed: $($Arguments -join ' ')" }
}
Run-Npm @('run','check:runtime')
Copy-Item package.json package.pre-astro7.json -Force
Copy-Item package-lock.json package-lock.pre-astro7.json -Force
Run-Npm @('install','--ignore-scripts','--save-exact','astro@7.5.3','@astrojs/markdown-remark@^7.3.0')
Run-Npm @('run','check:all')
Run-Npm @('run','build')
Run-Npm @('audit','--audit-level=high')

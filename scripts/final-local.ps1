param([switch]$Migrate)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$env:SITE_URL = 'https://mcki.site'
$report = Join-Path (Get-Location) 'release-report'
New-Item -ItemType Directory -Force $report | Out-Null
$results = @()
function Gate([string]$Name,[string]$Command) {
    Write-Host "=== $Name ==="
    & cmd.exe /d /c "$Command 2>&1" | Tee-Object -FilePath (Join-Path $report "$Name.txt")
    $code = $LASTEXITCODE
    $script:results += "$Name : $code"
    $script:results | Set-Content (Join-Path $report 'summary.txt')
    return # output is logged; status is recorded separately
}
Gate 'runtime' 'npm.cmd run check:runtime'
Gate 'install' 'npm.cmd ci --ignore-scripts'
if ($Migrate -and $results[-1] -eq 'install : 0') {
    Copy-Item package.json (Join-Path $report 'package-before.json') -Force
    Copy-Item package-lock.json (Join-Path $report 'lock-before.json') -Force
    Gate 'migration' 'npm.cmd install --ignore-scripts --save-exact astro@7.5.3 @astrojs/markdown-remark@^7.3.0'
}
Gate 'checks' 'npm.cmd run check:all'
Gate 'regression' 'npm.cmd run verify:all'
Gate 'audit' 'npm.cmd audit --audit-level=high'
Gate 'audit-production' 'npm.cmd audit --omit=dev --audit-level=high'
Gate 'build' 'npm.cmd run build'
if ($results[-1] -eq 'build : 0') { Gate 'built-site' 'node scripts/verify-built-site.mjs' }
if (Get-Command Start-MpScan -ErrorAction SilentlyContinue) {
    try {
        Start-MpScan -ScanType CustomScan -ScanPath (Get-Location).Path -ErrorAction Stop
        Get-MpThreatDetection | Out-String | Set-Content (Join-Path $report 'defender-detections.txt')
        $results += 'defender-scan : executed; review detections'
    } catch { $results += 'defender-scan : failed; manual scan required' }
} else { $results += 'defender-scan : unavailable' }
Gate 'launch-config' 'npm.cmd run check:launch'
Copy-Item package.json,package-lock.json $report -Force
Compress-Archive -Path "$report\*" -DestinationPath 'release-report.zip' -Force
Write-Host 'Reports saved to release-report.zip. No deployment performed.'

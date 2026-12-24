$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$env:SITE_URL = 'https://mcki.site'
$log = Join-Path (Get-Location) 'local-verification.log'
Set-Content -Path $log -Value "Verification started $(Get-Date -Format o)"
function Invoke-Gate([string[]]$Arguments) {
    Write-Host "npm $($Arguments -join ' ')"
    # Merge stderr in cmd, not PowerShell 5.1 (which treats native warnings as errors).
    $command = 'npm.cmd ' + ($Arguments -join ' ') + ' 2>&1'
    & cmd.exe /d /c $command | Tee-Object -FilePath $log -Append
    $code = $LASTEXITCODE
    if ($code -ne 0) { throw "Gate failed ($code): npm $($Arguments -join ' ')" }
}
Invoke-Gate @('run','check:runtime')
Invoke-Gate @('ci','--ignore-scripts')
Invoke-Gate @('run','check:all')
Invoke-Gate @('audit','--audit-level=high')
Invoke-Gate @('run','build')
Write-Host 'Automated gates passed. No deployment performed.'

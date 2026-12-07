# Test helper: find a control in a fresh agent-desktop snapshot by regex and act on it.
# Usage: .\scripts\act.ps1 'button\s+Sign In' click
#        .\scripts\act.ps1 'textfield\s+Full Name' set-value 'Ravi'
param(
  [Parameter(Mandatory)][string]$Pattern,
  [ValidateSet('click', 'toggle', 'set-value', 'check')][string]$Action = 'click',
  [string]$Value,
  [int]$Index = 0
)
$lines = & "$PSScriptRoot\snap.ps1" | Select-Object -Skip 1
$hits = @($lines | Where-Object { $_ -match $Pattern })
if ($hits.Count -le $Index) { Write-Output "NOT FOUND: $Pattern"; exit 1 }
$ref = ($hits[$Index] -split '\s+')[0]
$cmd = @($Action, $ref)
if ($Action -eq 'set-value') { $cmd += $Value }
$res = & agent-desktop @cmd 2>&1 | Out-String | ConvertFrom-Json
if ($res.ok) { Write-Output "OK  $Action -> $($hits[$Index].Substring(23).Trim())" }
else { Write-Output "ERR $Action -> $($hits[$Index].Substring(23).Trim()): $($res.error.code) $($res.error.message)"; exit 1 }

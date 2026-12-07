# Test helper: prints the AgriJoin web page's accessibility nodes from an agent-desktop snapshot.
# Usage: .\scripts\snap.ps1 [-All]   (-All includes non-interactive text nodes)
param([switch]$All)
$win = (Get-Content "$PSScriptRoot\..\.logs\winid").Trim()
$args2 = @('snapshot', '--window-id', $win)
if (-not $All) { $args2 += '-i' }
# Retry transient INTERNAL errors (agent-desktop reports them as safe to retry).
for ($i = 0; $i -lt 4; $i++) {
  $json = & agent-desktop @args2 2>&1 | Out-String | ConvertFrom-Json
  if ($json.ok -or $json.error.disposition.retry -ne 'safe') { break }
  Start-Sleep -Milliseconds 400
}
if (-not $json.ok) { $json.error | ConvertTo-Json -Depth 5; exit 1 }
"snapshot: $($json.data.snapshot_id)"
function Walk($n, $inDoc) {
  $isDoc = $n.role -eq 'document' -and $n.native_id.value -eq 'RootWebArea' -and $n.value -like 'http://localhost*'
  $here = $inDoc -or $isDoc
  if ($here -and ($n.ref_id -or ($All -and $n.name))) {
    $states = if ($n.states) { '[' + ($n.states -join ',') + ']' } else { '' }
    $val = if ($n.value -and $n.role -ne 'link') { " = '$($n.value)'" } else { '' }
    "{0,-22} {1,-12} {2}{3} {4}" -f $n.ref_id, $n.role, $n.name, $val, $states
  }
  foreach ($c in $n.children) { Walk $c $here }
}
Walk $json.data.tree $false

# install.ps1 - copy every skill in this folder into ~/.claude/skills and set up what they need.
# Run from inside the downloaded folder:  powershell -ExecutionPolicy Bypass -File .\install.ps1
# Safe to run again after an update (git pull): it overwrites the skills with the newer copy.
param([switch]$SkipTools)

$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$dest = Join-Path $env:USERPROFILE '.claude\skills'
New-Item -ItemType Directory -Force $dest | Out-Null

$skills = Get-ChildItem $here -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') }
foreach ($s in $skills) {
    $target = Join-Path $dest $s.Name
    New-Item -ItemType Directory -Force $target | Out-Null
    Copy-Item (Join-Path $s.FullName '*') $target -Recurse -Force
    Write-Host "[ok] $($s.Name)"
}
Write-Host "`nCopied $($skills.Count) skills to $dest`n"

if ($SkipTools) { return }

# npm packages (playwright / three) for the skills that have a package.json
if (Get-Command npm -ErrorAction SilentlyContinue) {
    $pk = Get-ChildItem $dest -Recurse -Filter package.json -File |
          Where-Object { $_.FullName -notmatch '\\node_modules\\|\\lib\\' }
    foreach ($p in $pk) {
        Write-Host "[npm] $($p.DirectoryName)"
        Push-Location $p.DirectoryName
        try { npm install --no-audit --no-fund | Out-Null } catch { Write-Warning "npm install failed in $($p.DirectoryName)" }
        Pop-Location
    }
    Write-Host '[npm] playwright chromium'
    try { npx --yes playwright install chromium } catch { Write-Warning 'playwright install chromium failed' }
} else {
    Write-Warning 'Node.js (npm) not found - install Node.js LTS from nodejs.org, then run this again.'
}

# Python packages used by several skills
$py = Get-Command python -ErrorAction SilentlyContinue
if ($py) {
    Write-Host '[pip] edge-tts numpy scipy pillow pythainlp soundfile'
    try { python -m pip install --user -q edge-tts numpy scipy pillow pythainlp soundfile } catch { Write-Warning 'pip install failed' }
} else {
    Write-Warning 'Python not found - install Python 3.10+ from python.org, then run this again.'
}

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Warning 'FFmpeg not found - install it (winget install Gyan.FFmpeg), most video skills need it.'
}
Write-Host "`nDone. Restart Claude Code so it sees the skills."
Write-Host 'Keys (ElevenLabs etc.) are NOT in this folder - set them again on this PC, e.g.  setx ELEVENLABS_API_KEY "..."'

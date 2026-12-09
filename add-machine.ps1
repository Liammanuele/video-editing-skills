# add-machine.ps1 - give THIS PC its own read-only access to the private skills repo, download it, install the skills.
# Run on the new PC:  right-click > Run with PowerShell   (or: powershell -ExecutionPolicy Bypass -File .\add-machine.ps1)
# Run it again later on the same PC = download the newest version and reinstall.
# Remove a PC: GitHub repo > Settings > Deploy keys > delete the key named after that PC.
param(
    [string]$Repo = 'Liammanuele/video-editing-skills',
    [string]$Folder = (Join-Path $env:USERPROFILE 'video-editing-skills'),
    [switch]$SkipTools
)
$ErrorActionPreference = 'Continue'   # git/ssh write normal messages to stderr
foreach ($c in 'git', 'ssh', 'ssh-keygen') {
    if (-not (Get-Command $c -ErrorAction SilentlyContinue)) {
        throw "$c not found. Install Git for Windows first (winget install Git.Git), then run this again."
    }
}

$name  = $env:COMPUTERNAME
$sshd  = Join-Path $env:USERPROFILE '.ssh'
$key   = Join-Path $sshd 'video_skills_key'
$alias = 'github-video-skills'
New-Item -ItemType Directory -Force $sshd | Out-Null

# 1) key for this PC (made once)
if (-not (Test-Path $key)) {
    Write-Host "Making a key for this PC ($name)..."
    $p = Start-Process ssh-keygen -ArgumentList @('-t', 'ed25519', '-q', '-N', '""', '-C', "video-skills-$name", '-f', "`"$key`"") -NoNewWindow -Wait -PassThru
    if ($p.ExitCode -ne 0 -or -not (Test-Path $key)) { throw 'ssh-keygen failed' }
}

# 2) ssh shortcut so git uses this key only for this repo
$cfg = Join-Path $sshd 'config'
$block = "`nHost $alias`n  HostName github.com`n  User git`n  IdentityFile $($key -replace '\\','/')`n  IdentitiesOnly yes`n"
if (-not (Test-Path $cfg) -or -not (Select-String -Path $cfg -Pattern "Host $alias" -SimpleMatch -Quiet)) {
    Add-Content -Path $cfg -Value $block -Encoding ascii
}

# 3) is this PC already allowed?
function Test-Access { & git ls-remote "git@${alias}:$Repo.git" HEAD 2>$null | Out-Null; return ($LASTEXITCODE -eq 0) }
$env:GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
if (-not (Test-Access)) {
    $pub = Get-Content "$key.pub" -Raw
    $added = $false
    if (Get-Command gh -ErrorAction SilentlyContinue) {
        & gh auth status 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) {
            & gh repo deploy-key add "$key.pub" --repo $Repo --title "PC $name" 2>$null
            $added = ($LASTEXITCODE -eq 0)
        }
    }
    if (-not $added) {
        Write-Host ''
        Write-Host '=== Allow this PC (one time) ==================================='
        Write-Host "Open:  https://github.com/$Repo/settings/keys/new"
        Write-Host "Title: PC $name"
        Write-Host 'Key (copied to clipboard too):'
        Write-Host $pub
        Write-Host 'Leave "Allow write access" OFF, press "Add key".'
        Write-Host '================================================================'
        try { Set-Clipboard -Value $pub } catch {}
        Read-Host 'Press Enter after you added the key'
    }
    Start-Sleep -Seconds 3
    if (-not (Test-Access)) { throw 'Still no access - check the key was added to the right repo, then run again.' }
}

# 4) download or update
if (Test-Path (Join-Path $Folder '.git')) {
    Write-Host 'Updating...'
    & git -C $Folder pull --ff-only
} else {
    Write-Host "Downloading to $Folder ..."
    & git -c core.longpaths=true clone "git@${alias}:$Repo.git" $Folder
}
if ($LASTEXITCODE -ne 0) { throw 'git download failed' }

# 5) install skills
$a = @('-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Folder 'install.ps1'))
if ($SkipTools) { $a += '-SkipTools' }
& powershell @a

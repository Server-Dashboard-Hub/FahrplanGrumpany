# Veroeffentlicht die Fahrplan-Seite: Aenderungen committen und zu GitHub pushen.
# GitHub baut die Seite danach selbst (Actions) und stellt sie online.
# Der Bilder-Ordner wird NICHT bei jedem Upload mitgeschickt (nur beim allerersten Mal,
# weil die Seite die Bilder braucht). Neue Bilder bewusst hochladen: .\upload.ps1 -MitBilder
param([switch]$MitBilder)
Set-Location -Path $PSScriptRoot
$repo = 'https://github.com/Server-Dashboard-Hub/FahrplanGrumpany.git'

if (-not (Test-Path '.git')) {
    Write-Host 'Einmalige Einrichtung: Ordner mit GitHub verbinden ...'
    git init -b main
    git remote add origin $repo
    git fetch origin
    git reset origin/main | Out-Null
}

# Der Bilder-Ordner im Projektstamm (Duplikat) gehoert nicht ins Repo
git rm -r --cached -q --ignore-unmatch Bilder

$bilderSchonImRepo = [bool](git ls-files 'public/Bilder' | Select-Object -First 1)

if ($MitBilder -or -not $bilderSchonImRepo) {
    git add .
} else {
    git add . ':(exclude)public/Bilder'
    # Nur NEUE Bilder mitschicken (bereits hochgeladene bleiben unangetastet)
    git ls-files --others --exclude-standard 'public/Bilder' | ForEach-Object { git add -- $_ }
}

git commit -m 'Auto-Update'
git push -u origin main

Read-Host 'Fertig. Enter zum Schliessen'

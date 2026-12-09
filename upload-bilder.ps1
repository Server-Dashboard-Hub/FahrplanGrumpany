# Laedt NUR den Bilder-Ordner (public\Bilder) der Fahrplan-Seite zu GitHub hoch.
# Neue/geaenderte/geloeschte Bilder werden uebernommen, sonst nichts.
# GitHub baut die Seite danach selbst neu (Actions).
Set-Location -Path $PSScriptRoot

if (-not (Test-Path '.git')) {
    Read-Host 'Ordner ist noch nicht mit GitHub verbunden - bitte zuerst upload.ps1 ausfuehren. Enter zum Schliessen'
    exit 1
}

git add -A -- 'public/Bilder'
git diff --cached --quiet -- 'public/Bilder'
if ($LASTEXITCODE -eq 0) {
    Read-Host 'Keine neuen Bilder gefunden - nichts hochgeladen. Enter zum Schliessen'
    exit 0
}

git commit -m 'Bilder-Update' -- 'public/Bilder'
git push -u origin main

Read-Host 'Bilder hochgeladen. Enter zum Schliessen'

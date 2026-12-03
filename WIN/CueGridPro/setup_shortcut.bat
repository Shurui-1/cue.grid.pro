@echo off
chcp 65001 > nul
cd /d "%~dp0"
set "SILENT_MODE=%~1"

if not "%SILENT_MODE%"=="--silent" (
    echo ========================================================
    echo     Creating CueGrid Pro Shortcut in WIN Folder
    echo ========================================================
    echo.
)

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$winDir = (Get-Item '%~dp0..').FullName; " ^
  "$lnk = Join-Path $winDir 'CueGrid Pro.lnk'; " ^
  "$sc = $ws.CreateShortcut($lnk); " ^
  "$sc.TargetPath = 'wscript.exe'; " ^
  "$sc.Arguments = '\"' + (Join-Path $winDir 'CueGrid Pro.vbs') + '\"'; " ^
  "$sc.WorkingDirectory = '%~dp0'; " ^
  "$sc.IconLocation = (Join-Path '%~dp0' 'icon.ico') + ',0'; " ^
  "$sc.Description = 'CueGrid Pro — Rekordbox Auto Cue Generator'; " ^
  "$sc.Save(); " ^
  "Write-Host '[OK] Shortcut created at:' $lnk -ForegroundColor Green"

if not "%SILENT_MODE%"=="--silent" (
    echo.
    pause
)

@echo off
chcp 65001 > nul
title CueGrid Pro — Rekordbox Auto Cue Generator
cd /d "%~dp0"
echo ========================================================
echo        Rekordbox Auto Cue Generator (CueGrid Pro)
echo ========================================================
echo.

if not exist ".venv\Scripts\python.exe" (
    echo [1/3] Creating local Python virtual environment ^(.venv^)...
    python -m venv .venv
    if errorlevel 1 (
        echo.
        echo [ERROR] Python 3.10+ was not found in PATH!
        echo Please install Python from https://www.python.org/downloads/
        echo Make sure to check "Add Python to PATH" during installation.
        echo.
        pause
        exit /b 1
    )
    echo [2/3] Installing dependencies from requirements.txt...
    .venv\Scripts\python.exe -m pip install --upgrade pip --quiet
    .venv\Scripts\python.exe -m pip install -r requirements.txt --no-warn-script-location
    if errorlevel 1 (
        echo.
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
    echo [3/3] Creating CueGrid Pro shortcut in WIN folder...
    call setup_shortcut.bat --silent
    echo.
)

.venv\Scripts\python.exe -c "import pyrekordbox" >nul 2>&1
if errorlevel 1 (
    echo Installing updated dependencies from requirements.txt...
    .venv\Scripts\python.exe -m pip install -r requirements.txt --no-warn-script-location
    if errorlevel 1 (
        echo [WARNING] Optional pyrekordbox dependency could not be installed. Direct Rekordbox library import may be unavailable.
    )
)

echo Launching CueGrid Pro...
.venv\Scripts\python.exe start.py
pause

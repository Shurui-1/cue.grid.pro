@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo ========================================================
echo   Rebuilding WIN\CueGrid Pro.exe Launcher
echo ========================================================
"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ /target:winexe /win32icon:"..\icon.ico" /r:System.Windows.Forms.dll /out:"..\..\CueGrid Pro.exe" launcher.cs
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [OK] Rebuilt launcher: ..\..\CueGrid Pro.exe
) else (
    echo.
    echo [ERROR] Failed to compile CueGrid Pro.exe
)
pause

@echo off
cd /d "%~dp0"
pwsh.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Claude\render-cinema.ps1" %*
if errorlevel 1 (
  pause
  exit /b 1
)

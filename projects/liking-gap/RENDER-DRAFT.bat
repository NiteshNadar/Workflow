@echo off
powershell -ExecutionPolicy Bypass -NoProfile -File "%~dp0Claude\render-draft.ps1" -Mode Full
if errorlevel 1 pause

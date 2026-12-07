@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File tools\build-photos.ps1
pause

@echo off
setlocal
cd /d "%~dp0"
set "NEXT_TELEMETRY_DISABLED=1"
set "npm_config_logs_max=0"
echo Open http://127.0.0.1:3100/ when LensVeil is ready. Press Ctrl+C to stop.
call npm.cmd run dev
if errorlevel 1 pause

@echo off
title Skrible Helper Backend
cd /d "%~dp0servers" || exit /b 1
echo Keep this window open while playing. Press Ctrl+C to stop.
echo Check http://127.0.0.1:43127/health after CLIP loads.
call npm.cmd run dev
if errorlevel 1 pause

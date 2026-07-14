@echo off
title CRM2 Server
cd /d "C:\Users\Dorsa IT\OneDrive\Desktop\crm2"

echo [1/3] Closing port 3001 (if open)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1

echo [2/3] Installing dependencies...
call npm install --silent

echo [3/3] Starting server...
echo.
echo +------------------------------+
echo ^|  CRM2 running on              ^|
echo ^|  http://localhost:3001        ^|
echo +------------------------------+
echo.
npx tsx server.ts
pause

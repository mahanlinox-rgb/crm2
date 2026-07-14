@echo off
title CRM2 Server
color 0A
echo ============================================
echo    CRM2 - Real Estate Management System v2.0
echo ============================================
echo.

:: Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

echo [INFO] Node.js detected
echo.

:: Check node_modules
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
    echo [INFO] Installation complete.
)

echo [INFO] Starting server...
echo.
echo CRM2 is available at:
echo   http://localhost:3001
echo.
echo Press Ctrl+C to stop.
echo ============================================
echo.

npx tsx server.ts

pause

@echo off
chcp 65001 >nul
title OCR Importer v3 - CRM2
setlocal enabledelayedexpansion
echo.
echo  ========================================
echo     OCR Handwriting to CRM2 v3.0
echo     Drag and drop images onto this file
echo  ========================================
echo.

:: Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found!
    pause
    exit /b 1
)

:: Check if ocr_import.py exists
set "OCR_SCRIPT=%USERPROFILE%\ocr_import.py"
if not exist "%OCR_SCRIPT%" (
    echo [ERROR] File not found: %OCR_SCRIPT%
    pause
    exit /b 1
)

:: If image(s) dropped onto this file
if not "%1"=="" (
    echo [INFO] Processing dropped file(s)...
    python "%OCR_SCRIPT%" %* --direct
    if errorlevel 1 (
        echo [WARN] Error occurred.
    )
    echo.
    pause
    exit /b
)

:: Batch mode: check input_images folder
if exist "%~dp0input_images" (
    echo [INFO] Images in input_images/:
    dir /b "%~dp0input_images\*.jpg" "%~dp0input_images\*.png" "%~dp0input_images\*.jpeg" 2>nul
    echo.
    set /p confirm="Process all images and send to CRM2? (y/n): "
    if /i "!confirm!"=="y" (
        for %%F in ("%~dp0input_images\*.jpg" "%~dp0input_images\*.png" "%~dp0input_images\*.jpeg") do (
            if exist "%%F" (
                echo.
                echo === %%~nxF ===
                python "%OCR_SCRIPT%" "%%F" --direct
            )
        )
        echo.
        echo [OK] Done.
    ) else (
        echo [INFO] Cancelled.
    )
) else (
    echo [INFO] input_images/ folder not found.
    set /p mk=Create it now? (y/n): 
    if /i "!mk!"=="y" (
        mkdir "%~dp0input_images"
        echo [OK] Created. Put images in input_images/ and run again.
    )
)
pause

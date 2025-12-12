@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo            UISD - UI for Stable Diffusion
echo ========================================================
echo.
echo Starting server...
echo.
echo After the server starts, open in your browser:
echo   http://127.0.0.1:5000
echo.
echo Or open the file: dist\index.html
echo.
echo Press Ctrl+C to stop the server.
echo --------------------------------------------------------
echo.

python python/server.py

if %errorlevel% neq 0 (
    echo.
    echo ========================================================
    echo ERROR: Failed to start server!
    echo.
    echo Please check:
    echo   1. Python is installed: python --version
    echo   2. Dependencies are installed: pip list
    echo.
    echo Install dependencies with:
    echo   pip install flask flask-cors torch diffusers transformers accelerate safetensors pillow
    echo ========================================================
    pause
)

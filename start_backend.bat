@echo off
echo ========================================
echo   Starting FastAPI Backend Server
echo ========================================
echo.

REM Get the directory where this batch file is located
cd /d "%~dp0"
cd backend

echo Checking dependencies...
python -c "import uvicorn, fastapi, pandas" 2>nul
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Dependencies not installed!
    echo Please run: cd backend && pip install -r requirements.txt
    pause
    exit /b 1
)

echo Dependencies OK!
echo.
echo Starting server on http://localhost:8000
echo.
echo Press CTRL+C to stop the server
echo.

python main.py
pause


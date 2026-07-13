@echo off
echo ========================================
echo   Starting Next.js Frontend Server
echo ========================================
echo.

cd frontend

if not exist node_modules (
    echo Installing dependencies...
    echo.
    call npm install
    echo.
)

echo Starting development server on http://localhost:3000
echo.
echo Press CTRL+C to stop the server
echo.

npm run dev
pause


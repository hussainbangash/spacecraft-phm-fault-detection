# PHM AI Agent Setup Script

Write-Host "🚀 PHM AI Agent Setup" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan

# Check Python
Write-Host "`nChecking Python..." -ForegroundColor Yellow
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Python found: $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Python not found. Please install Python 3.9+" -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "`nChecking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Setup Backend
Write-Host "`nSetting up Backend..." -ForegroundColor Yellow
cd backend
if (Test-Path "venv") {
    Write-Host "✓ Virtual environment already exists" -ForegroundColor Green
} else {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}
Write-Host "Activating virtual environment and installing dependencies..." -ForegroundColor Yellow
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
deactivate
cd ..

# Setup Frontend
Write-Host "`nSetting up Frontend..." -ForegroundColor Yellow
cd frontend
Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
npm install
cd ..

Write-Host "`n✅ Setup Complete!" -ForegroundColor Green
Write-Host "`nTo start the application:" -ForegroundColor Cyan
Write-Host "1. Run 'start_backend.bat' to start the FastAPI backend" -ForegroundColor White
Write-Host "2. Run 'start_frontend.bat' to start the Next.js frontend" -ForegroundColor White
Write-Host "3. Open http://localhost:3000 in your browser" -ForegroundColor White






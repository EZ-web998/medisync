# MediSync Development Setup Script (Windows)

Write-Host "=== MediSync Development Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
try { java -version 2>&1 | Out-Null } catch { Write-Host "ERROR: Java JDK 17+ is required" -ForegroundColor Red; exit 1 }
try { node --version | Out-Null } catch { Write-Host "ERROR: Node.js 18+ is required" -ForegroundColor Red; exit 1 }

# Setup environment
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example - please edit with your credentials" -ForegroundColor Yellow
}

# Backend
Write-Host ""
Write-Host "--- Setting up Backend ---" -ForegroundColor Green
Set-Location backend
.\mvnw.cmd clean compile -q
Write-Host "Backend compiled successfully"
Set-Location ..

# Frontend
Write-Host ""
Write-Host "--- Setting up Frontend ---" -ForegroundColor Green
Set-Location frontend
npm ci --silent
Write-Host "Frontend dependencies installed"
Set-Location ..

# Mobile
Write-Host ""
Write-Host "--- Setting up Mobile ---" -ForegroundColor Green
Set-Location mobile
npm ci --silent
Write-Host "Mobile dependencies installed"
Set-Location ..

Write-Host ""
Write-Host "=== Setup complete! ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Start the backend:  cd backend; `$env:SPRING_PROFILES_ACTIVE='dev'; .\mvnw.cmd spring-boot:run"
Write-Host "Start the frontend: cd frontend; npm start"
Write-Host "Start the mobile:   cd mobile; npx expo start"

# Resume Screening System - Setup Script
# This script helps you get started quickly

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Resume Screening System - Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerInstalled) {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "   Download from: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Docker is installed" -ForegroundColor Green

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host ""
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Created .env file" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: You need to add your Gemini API key!" -ForegroundColor Yellow
    Write-Host "   1. Get API key from: https://makersuite.google.com/app/apikey" -ForegroundColor Cyan
    Write-Host "   2. Open .env file and replace 'your-gemini-api-key-here' with your actual key" -ForegroundColor Cyan
    Write-Host ""
    $continue = Read-Host "Press Enter to open .env file in notepad (or Ctrl+C to exit)"
    notepad .env
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# Check if API key is set
$envContent = Get-Content ".env" -Raw
if ($envContent -match "your-gemini-api-key-here") {
    Write-Host ""
    Write-Host "⚠️  WARNING: Gemini API key is not set!" -ForegroundColor Red
    Write-Host "   The application will not work without a valid API key." -ForegroundColor Yellow
    Write-Host ""
    $continue = Read-Host "Do you want to continue anyway? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        Write-Host "Please update your .env file with a valid Gemini API key and run this script again." -ForegroundColor Yellow
        exit 0
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Docker Containers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will:" -ForegroundColor Yellow
Write-Host "  • Pull required Docker images" -ForegroundColor White
Write-Host "  • Start PostgreSQL database" -ForegroundColor White
Write-Host "  • Start Redis cache" -ForegroundColor White
Write-Host "  • Start FastAPI backend" -ForegroundColor White
Write-Host "  • Start Next.js frontend" -ForegroundColor White
Write-Host ""
Write-Host "First time setup may take 3-5 minutes..." -ForegroundColor Yellow
Write-Host ""

$continue = Read-Host "Do you want to start the application? (Y/n)"
if ($continue -eq "n" -or $continue -eq "N") {
    Write-Host "Setup cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Starting services..." -ForegroundColor Green
docker-compose up -d

Write-Host ""
Write-Host "Waiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎉 Application is running!" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application at:" -ForegroundColor Yellow
Write-Host "  • Frontend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host "  • Backend:   http://localhost:8000" -ForegroundColor Cyan
Write-Host "  • API Docs:  http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Yellow
Write-Host "  docker-compose logs -f" -ForegroundColor White
Write-Host ""
Write-Host "To stop the application:" -ForegroundColor Yellow
Write-Host "  docker-compose down" -ForegroundColor White
Write-Host ""
Write-Host "For more information, see:" -ForegroundColor Yellow
Write-Host "  • QUICKSTART.md" -ForegroundColor White
Write-Host "  • PROJECT_SUMMARY.md" -ForegroundColor White
Write-Host "  • README.md" -ForegroundColor White
Write-Host ""

# Ask if user wants to open the application
$openBrowser = Read-Host "Would you like to open the application in your browser? (Y/n)"
if ($openBrowser -ne "n" -and $openBrowser -ne "N") {
    Start-Process "http://localhost:3000"
}

Write-Host ""
Write-Host "Happy recruiting! 🚀" -ForegroundColor Green

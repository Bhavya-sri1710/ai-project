@echo off
echo.
echo 🚀 Starting Intelligent Resume Screening System...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

REM Check for environment files
if not exist "backend\.env" (
    echo ⚠️  backend\.env not found. Creating from example...
    if exist "backend\.env.example" (
        copy "backend\.env.example" "backend\.env"
        echo 📝 Please edit backend\.env and add your GEMINI_API_KEY
        pause
        exit /b 1
    ) else (
        echo ❌ backend\.env.example not found
        pause
        exit /b 1
    )
)

if not exist "frontend\.env.local" (
    echo ⚠️  frontend\.env.local not found. Creating from example...
    if exist "frontend\.env.example" (
        copy "frontend\.env.example" "frontend\.env.local"
    )
)

echo 📦 Building and starting containers...
docker-compose up -d --build

echo.
echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

echo.
echo ✅ Application is running!
echo.
echo 🌐 Access the application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.
echo 📊 To view logs:
echo    docker-compose logs -f
echo.
echo 🛑 To stop:
echo    docker-compose down
echo.
pause

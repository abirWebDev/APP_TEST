@echo off
REM ============================================
REM 🩸 RED LIFE - Complete Project Startup
REM ============================================

echo.
echo ============================================
echo   🩸 RED LIFE SETUP & STARTUP WIZARD
echo ============================================
echo.
echo This script will help you set up and run the Red Life project
echo.
echo Prerequisites:
echo   ✓ XAMPP installed
echo   ✓ Node.js installed
echo   ✓ You are in the project root directory
echo.
pause

echo.
echo ============================================
echo Step 1: Database Setup
echo ============================================
echo.
echo Starting database initialization...
echo.

REM Check if mysql.exe exists
where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  mysql command not found. Please ensure XAMPP MySQL is in PATH
    echo   Add to PATH: C:\xampp\mysql\bin
    goto :skipdb
)

mysql -u root < database\red_life_db.sql

if %ERRORLEVEL% EQU 0 (
    echo ✅ Database initialized successfully
) else (
    echo ⚠️  Database initialization had issues
    echo   Make sure MySQL is running in XAMPP
)

:skipdb
echo.
pause

echo.
echo ============================================
echo Step 2: Backend Dependencies
echo ============================================
echo.

cd backend

if not exist "node_modules" (
    echo ⏳ Installing Node.js packages...
    call npm install
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Dependencies installed
    ) else (
        echo ❌ Failed to install dependencies
        cd ..
        pause
        exit /b 1
    )
) else (
    echo ✅ Dependencies already installed
)

cd ..
echo.
pause

echo.
echo ============================================
echo Step 3: Configuration Check
echo ============================================
echo.

if exist "backend\.env" (
    echo ✅ .env configuration file exists
    echo.
    echo Current settings (backend\.env):
    type backend\.env | findstr /V "^REM" | findstr /V "^$"
) else (
    echo ❌ .env file not found
    echo Please create backend\.env with MySQL credentials
)

echo.
echo.
echo ============================================
echo SETUP COMPLETE! 🎉
echo ============================================
echo.
echo Next steps:
echo.
echo 1️⃣  MAKE SURE YOU HAVE:
echo    ✓ XAMPP MySQL running
echo    ✓ XAMPP Apache running
echo.
echo 2️⃣  START BACKEND:
echo    Run: start-backend.bat
echo    This starts the Node.js API server on port 5000
echo.
echo 3️⃣  ACCESS FRONTEND:
echo    Open browser: http://localhost/red-life/frontend/index.html
echo.
echo 📋 QUICK TEST:
echo    - Register: Go to register.html
echo    - Login: Use your registered credentials
echo    - Explore: Test donor/requester features
echo.
echo 🆘 TROUBLESHOOTING:
echo    - Check backend is running: http://localhost:5000/api/health
echo    - View backend logs in the backend terminal
echo    - Check MySQL is running in XAMPP
echo.
echo ============================================
echo.
pause

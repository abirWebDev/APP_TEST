@echo off
echo.
echo ============================================
echo 🩸 RED LIFE - Backend Server
echo ============================================
echo.

REM Check if npm is available
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Node.js/npm not installed
    echo.
    echo Download and install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Change to backend directory
cd backend

REM Check if node_modules exists
if not exist "node_modules" (
    echo ⏳ Installing Node.js dependencies...
    call npm install
    echo.
)

echo ⏳ Starting backend server...
echo.
echo You can now access the API at: http://localhost:5000/api
echo Health check: http://localhost:5000/api/health
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the development server
call npm run dev

pause

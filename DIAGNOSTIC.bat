@echo off
REM ============================================
REM 🩸 RED LIFE - System Diagnostic
REM ============================================

color 0A
cls

echo.
echo ╔════════════════════════════════════════════╗
echo ║  🩸 RED LIFE SYSTEM DIAGNOSTIC TOOL 🩸   ║
echo ╚════════════════════════════════════════════╝
echo.
echo Checking your system configuration...
echo.

setlocal enabledelayedexpansion

REM Color codes
set RED=[91m
set GREEN=[92m
set YELLOW=[93m

REM ========== Check 1: Node.js ==========
echo [1] Checking Node.js Installation...

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo   ✅ Node.js installed: !NODE_VERSION!
) else (
    echo   ❌ Node.js NOT FOUND
    echo      Install from: https://nodejs.org/
)

REM ========== Check 2: npm ==========
echo.
echo [2] Checking npm Installation...

where npm >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo   ✅ npm installed: !NPM_VERSION!
) else (
    echo   ❌ npm NOT FOUND
    echo      npm comes with Node.js
)

REM ========== Check 3: MySQL ==========
echo.
echo [3] Checking MySQL Installation...

where mysql >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo   ✅ MySQL found
    
    REM Try to connect to MySQL
    mysql -u root -e "SELECT 1;" >nul 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo   ✅ MySQL connection: SUCCESS
    ) else (
        echo   ⚠️  MySQL found but cannot connect
        echo      Make sure XAMPP MySQL is running
    )
) else (
    echo   ❌ MySQL NOT FOUND
    echo      Install XAMPP with MySQL
)

REM ========== Check 4: Database ==========
echo.
echo [4] Checking Red Life Database...

mysql -u root -e "USE red_life_db; SHOW TABLES LIMIT 1;" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo   ✅ Database exists
    
    REM Count tables
    for /f %%i in ('mysql -u root -e "USE red_life_db; SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='red_life_db';" ^| findstr /r "^[0-9]"') do (
        echo   ✅ Tables found: %%i
    )
) else (
    echo   ❌ Database NOT FOUND or empty
    echo      Run: setup-database.bat
)

REM ========== Check 5: Project Files ==========
echo.
echo [5] Checking Project Files...

if exist "backend\package.json" (
    echo   ✅ backend\package.json exists
) else (
    echo   ❌ backend\package.json NOT FOUND
)

if exist "frontend\index.html" (
    echo   ✅ frontend\index.html exists
) else (
    echo   ❌ frontend\index.html NOT FOUND
)

if exist "database\red_life_db.sql" (
    echo   ✅ database\red_life_db.sql exists
) else (
    echo   ❌ database\red_life_db.sql NOT FOUND
)

if exist "backend\.env" (
    echo   ✅ backend\.env exists
) else (
    echo   ❌ backend\.env NOT FOUND
    echo      This should be auto-created
)

REM ========== Check 6: Node Modules ==========
echo.
echo [6] Checking Backend Dependencies...

if exist "backend\node_modules" (
    echo   ✅ backend\node_modules exists
    echo   ✅ Dependencies installed
) else (
    echo   ⚠️  backend\node_modules NOT FOUND
    echo      Run: cd backend ^&^& npm install
)

REM ========== Check 7: Port Availability ==========
echo.
echo [7] Checking Port Availability...

netstat -ano | findstr :5000 >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo   ⚠️  Port 5000 is in use
    echo      Backend might already be running or another app uses it
) else (
    echo   ✅ Port 5000 available
)

netstat -ano | findstr :3306 >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo   ✅ Port 3306 in use (MySQL running)
) else (
    echo   ❌ Port 3306 not in use (MySQL not running!)
)

REM ========== Summary ==========
echo.
echo ╔════════════════════════════════════════════╗
echo ║ DIAGNOSTIC COMPLETE                        ║
echo ╚════════════════════════════════════════════╝
echo.

echo RECOMMENDATIONS:
echo.
echo 1. If you see ❌ errors, fix them first:
echo    - Install Node.js if missing
echo    - Start XAMPP MySQL
echo    - Run: setup-database.bat
echo    - Run: cd backend ^&^& npm install
echo.
echo 2. Then run the startup scripts:
echo    - start-backend.bat
echo    - Open browser: http://localhost/red-life/frontend/index.html
echo.
echo 3. If still having issues:
echo    - Check COMPLETE_XAMPP_SETUP_GUIDE.md
echo    - Check backend terminal for error messages
echo.

pause

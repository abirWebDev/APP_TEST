@echo off
echo.
echo ============================================
echo 🩸 RED LIFE - Database Setup
echo ============================================
echo.

REM Check if mysql.exe exists
where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Error: MySQL not found in PATH
    echo.
    echo Please ensure XAMPP MySQL is installed and added to PATH
    echo Or run from: C:\xampp\mysql\bin\
    echo.
    pause
    exit /b 1
)

echo ⏳ Initializing database...
echo.

REM Run the SQL script
mysql -u root < database\red_life_db.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo ✅ Database Setup Complete!
    echo ============================================
    echo.
    echo Created database: red_life_db
    echo Tables created: users, donors, blood_requests, etc.
    echo.
    echo Next step: Run start-backend.bat
    echo.
) else (
    echo.
    echo ❌ Database setup failed
    echo Please check:
    echo 1. XAMPP MySQL is running
    echo 2. You're in the correct directory
    echo 3. The file database\red_life_db.sql exists
    echo.
)

pause

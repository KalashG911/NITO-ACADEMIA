
@echo off
title School Management System Launcher

cd /d "%~dp0"

echo ========================================
echo    SCHOOL MANAGEMENT SYSTEM
echo ========================================

echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d "%~dp0backend" && npm start"
    
timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d "%~dp0frontend" && set BROWSER=none && npm start"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
pause

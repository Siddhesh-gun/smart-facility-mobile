@echo off
echo ===================================================
echo   Restarting All Rios Backend Microservices...
echo ===================================================

echo Stopping existing processes on backend ports (8602, 8700, 8701, 8702, 8707, 8708, 8709, 8730)...
powershell -Command "Get-NetTCPConnection -LocalPort 8602,8700,8701,8702,8707,8708,8709,8730 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

ping 127.0.0.1 -n 3 >nul

set "BACKEND_DIR=%~dp0Rios Backend"

echo Starting Attendance Service (Port 8602)...
start "Attendance-Back" cmd /k "cd /d "%BACKEND_DIR%\Attendeces-back" && npm start"

echo Starting CCTV Service (Port 8702)...
start "CCTV-Back" cmd /k "cd /d "%BACKEND_DIR%\CCTV-back" && npm start"

echo Starting Safety Detection Service (Port 8708)...
start "Safety-Back" cmd /k "cd /d "%BACKEND_DIR%\Safteydetection-back" && npm start"

echo Starting Assembly Backend Service (Port 8709)...
start "Assembly-Back" cmd /k "cd /d "%BACKEND_DIR%\Assembly_backend" && npm start"

echo Starting Visitor and Transport Service (Port 8707)...
start "VisitorTransport-Back" cmd /k "cd /d "%BACKEND_DIR%\VisitorAndTransport-back" && npm start"

echo Starting Assembly Instruction Service (Port 8730)...
start "Instruction-Back" cmd /k "cd /d "%BACKEND_DIR%\Instruction-back" && npm start"

echo Starting Auth Service (Port 8701)...
start "Auth-Back" cmd /k "cd /d "%BACKEND_DIR%\Auth-back" && npm start"

echo ===================================================
echo   All 7 Backend Microservices Launched!
echo ===================================================

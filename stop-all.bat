@echo off
echo ===================================================
echo   Stopping All Rios Backend Microservices...
echo ===================================================

echo Killing active processes on ports (8602, 8700, 8701, 8702, 8707, 8708, 8709, 8730)...
powershell -Command "Get-NetTCPConnection -LocalPort 8602,8700,8701,8702,8707,8708,8709,8730 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo ===================================================
echo   All Rios Backend Services Have Been Stopped!
echo ===================================================

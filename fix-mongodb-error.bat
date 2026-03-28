@echo off
REM ONE-CLICK FIX for MongoDB Connection Error
REM This script performs a complete clean rebuild and restart

echo.
echo ========================================
echo MongoDB Connection Error - AUTO FIX
echo ========================================
echo.

cd bookingmodule\bookingmodule

echo [1/5] Stopping any running Java processes...
taskkill /IM java.exe /F >nul 2>&1
timeout /t 2 >nul

echo [2/5] Cleaning previous build...
call mvn clean >nul 2>&1
if exist target rmdir /s /q target >nul 2>&1

echo [3/5] Installing dependencies...
call mvn install -DskipTests >nul 2>&1

echo [4/5] Building application...
call mvn compile >nul 2>&1

echo [5/5] Starting application with MongoDB Atlas...
echo.
echo ========================================
echo Starting: Spring Boot Application
echo Server: http://localhost:8080
echo Database: MongoDB Atlas (cluster0)
echo ========================================
echo.
echo Waiting for startup (30 seconds)...
echo.
call mvn spring-boot:run

REM After startup, show test command
echo.
echo ========================================
echo To test the connection, open new terminal:
echo.
echo curl http://localhost:8080/api/bookings
echo.
echo ========================================

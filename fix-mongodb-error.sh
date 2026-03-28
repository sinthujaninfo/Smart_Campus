#!/bin/bash
# ONE-CLICK FIX for MongoDB Connection Error
# This script performs a complete clean rebuild and restart

echo
echo "========================================"
echo "MongoDB Connection Error - AUTO FIX"
echo "========================================"
echo

cd bookingmodule/bookingmodule

echo "[1/5] Stopping any running Java processes..."
pkill -f "spring-boot:run" 2>/dev/null || true
pkill -f "java.*booking" 2>/dev/null || true
sleep 2

echo "[2/5] Cleaning previous build..."
mvn clean > /dev/null 2>&1
rm -rf target

echo "[3/5] Installing dependencies..."
mvn install -DskipTests > /dev/null 2>&1

echo "[4/5] Building application..."
mvn compile > /dev/null 2>&1

echo "[5/5] Starting application with MongoDB Atlas..."
echo
echo "========================================"
echo "Starting: Spring Boot Application"
echo "Server: http://localhost:8080"
echo "Database: MongoDB Atlas (cluster0)"
echo "========================================"
echo
echo "Waiting for startup (30 seconds)..."
echo

mvn spring-boot:run

# After startup, show test command
echo
echo "========================================"
echo "To test the connection, open new terminal:"
echo
echo "curl http://localhost:8080/api/bookings"
echo
echo "========================================"

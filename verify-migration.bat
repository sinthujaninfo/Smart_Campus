@echo off
REM MongoDB Migration Verification Script for Windows
REM Run this to verify your backend is ready for production

echo.
echo ===========================================
echo ^! MongoDB Backend Migration Verification
echo ===========================================
echo.

REM Check Java version
echo 1. Checking Java version...
java -version >nul 2>&1
if %errorlevel% equ 0 (
    java -version
    echo    √ Java is installed
) else (
    echo    X Java is NOT installed
    exit /b 1
)
echo.

REM Check Maven
echo 2. Checking Maven...
mvn -version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=1-3" %%a in ('mvn -version') do (
        echo    %%a %%b %%c
        goto maven_found
    )
    :maven_found
    echo    √ Maven is installed
) else (
    echo    X Maven is NOT installed
    exit /b 1
)
echo.

REM Clean build
echo 3. Building project...
call mvn clean compile
if %errorlevel% equ 0 (
    echo    √ Project builds successfully
) else (
    echo    X Build failed
    exit /b 1
)
echo.

REM Check configuration
echo 4. Verifying MongoDB configuration...
findstr /M "spring.data.mongodb.uri" src\main\resources\application.properties >nul
if %errorlevel% equ 0 (
    echo    √ MongoDB URI is configured
) else (
    echo    X MongoDB URI is missing
    exit /b 1
)

findstr /M "cluster0.nqbxzln" src\main\resources\application.properties >nul
if %errorlevel% equ 0 (
    echo    √ Correct MongoDB cluster detected
) else (
    echo    ! MongoDB cluster name may be different
)
echo.

REM Check entities
echo 5. Verifying MongoDB entities...
findstr /M "@Document" src\main\java\com\sliit\bookingmodule\entity\Booking.java >nul
if %errorlevel% equ 0 (
    echo    √ Booking uses @Document
) else (
    echo    X Booking is not a MongoDB Document
    exit /b 1
)
echo.

REM Check repository
echo 6. Verifying MongoRepository...
findstr /M "MongoRepository" src\main\java\com\sliit\bookingmodule\repository\BookingRepository.java >nul
if %errorlevel% equ 0 (
    echo    √ Repository extends MongoRepository
) else (
    echo    X Repository is not using MongoRepository
    exit /b 1
)
echo.

REM Final message
echo ===========================================
echo ^! All verifications passed!
echo ===========================================
echo.
echo You can now:
echo   1. Run: mvn spring-boot:run
echo   2. Test: curl http://localhost:8080/api/bookings
echo   3. Connect frontend to http://localhost:8080
echo.
echo Happy coding!
echo.

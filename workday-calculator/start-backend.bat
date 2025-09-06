@echo off
echo Starting Workday Calculator Backend...
echo.

cd backend
if %errorlevel% neq 0 (
    echo Failed to change to backend directory
    pause
    exit /b 1
)

echo Checking Java version...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Java is not installed or not in PATH
    echo Please install Java 17 or higher
    pause
    exit /b 1
)

echo.
echo Checking Maven...
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Maven is not installed or not in PATH
    echo Please install Maven 3.6 or higher
    pause
    exit /b 1
)

echo.
echo Starting Spring Boot application...
echo Backend will be available at: http://localhost:8080/api
echo H2 Database console will be available at: http://localhost:8080/api/h2-console
echo.
echo Press Ctrl+C to stop the server
echo.

mvn spring-boot:run

@echo off
echo Starting Workday Calculator Frontend...
echo.

cd frontend
if %errorlevel% neq 0 (
    echo Failed to change to frontend directory
    pause
    exit /b 1
)

echo Checking Node.js version...
node --version
if %errorlevel% neq 0 (
    echo Node.js is not installed or not in PATH
    echo Please install Node.js 16 or higher
    pause
    exit /b 1
) else (
    echo Node.js is available
)

echo.
echo Checking npm...
npm --version
if %errorlevel% neq 0 (
    echo npm is not available
    pause
    exit /b 1
) else (
    echo npm is available
)

echo.
echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Starting Vite development server...
echo Frontend will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

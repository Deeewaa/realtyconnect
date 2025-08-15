@echo off
setlocal enabledelayedexpansion

echo RealtyConnect Project Setup

:: Check for required tools
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: pnpm is not installed. Please install pnpm first.
    exit /b 1
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed. Please install Node.js first.
    exit /b 1
)

:: Backend setup
echo Setting up Backend...
cd D:\RealtyConnect\backend
pnpm install

:: Frontend setup
echo Setting up Frontend...
cd D:\RealtyConnect\frontend
pnpm install

:: Create .env files if they don't exist
if not exist "D:\RealtyConnect\backend\.env" (
    echo Creating backend .env file...
    (
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/realtyconnect
        echo JWT_SECRET=your_jwt_secret
        echo CLIENT_URL=http://localhost:3000
        echo SUPABASE_URL=your_supabase_url
        echo SUPABASE_ANON_KEY=your_supabase_anon_key
    ) > D:\RealtyConnect\backend\.env
)

if not exist "D:\RealtyConnect\frontend\.env" (
    echo Creating frontend .env file...
    (
        echo VITE_API_URL=http://localhost:5000/api
        echo VITE_CLIENT_URL=http://localhost:3000
    ) > D:\RealtyConnect\frontend\.env
)

echo Setup complete! You can now run the project.
echo To start the backend: cd D:\RealtyConnect\backend ^&^& pnpm dev
echo To start the frontend: cd D:\RealtyConnect\frontend ^&^& pnpm dev

pause

@echo off
echo Testing Backend Dependencies
cd D:\RealtyConnect\backend
call pnpm list

echo.
echo Testing Frontend Dependencies
cd D:\RealtyConnect\frontend
call pnpm list

echo.
echo Checking Node and pnpm versions
node --version
pnpm --version

pause

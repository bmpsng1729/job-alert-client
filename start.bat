@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b 1)
call npm install || (pause & exit /b 1)
call npm run dev -- --open
pause

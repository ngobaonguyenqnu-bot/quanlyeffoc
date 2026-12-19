@echo off
cd /d "%~dp0\.."
if not exist node_modules echo Chua cai dependencies. Hay chay npm install truoc.
if not exist node_modules pause & exit /b 1
npm run server
pause

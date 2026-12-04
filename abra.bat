@echo off
setlocal

cd /d "%~dp0"

echo Iniciando o backend...
start "Backend - Curso" cmd /k "cd /d "%~dp0backend" && npm start"

echo Aguardando o backend iniciar...
timeout /t 3 /nobreak >nul

echo Iniciando o frontend React...
start "Frontend - Curso" cmd /k "cd /d "%~dp0frontend" && npm start"

timeout /t 8 /nobreak >nul

start "" "http://localhost:3000"

echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:4000/api/health
echo.
pause

@echo off
setlocal

cd /d "%~dp0"
title Centro de Aprendizagem ROMI - Inicializador local

if not exist "%~dp0backend\.env" (
	echo ERRO: arquivo backend\.env nao encontrado.
	echo Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY antes de iniciar.
	pause
	exit /b 1
)

node -e "const d=require('./backend/node_modules/dotenv');const r=d.config({path:'backend/.env'}).parsed||{};if(!r.SUPABASE_URL||!(r.SUPABASE_SERVICE_ROLE_KEY||r.SUPABASE_SECRET_KEY)){console.log('ERRO: configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em backend/.env');process.exit(1)}console.log('Configuracao Supabase encontrada.')"
if errorlevel 1 (
	echo Instale as dependencias do backend com npm install dentro da pasta backend.
	pause
	exit /b 1
)

for /f %%P in ('node -e "const net=require('net');let p=4000;function check(){const s=net.createServer();s.once('error',()=>{p++;check()});s.listen(p,'127.0.0.1',()=>{console.log(p);s.close()})}check()"') do set "API_PORT=%%P"
for /f %%P in ('node -e "const net=require('net');let p=3000;function check(){const s=net.createServer();s.once('error',()=>{p++;check()});s.listen(p,'127.0.0.1',()=>{console.log(p);s.close()})}check()"') do set "FRONTEND_PORT=%%P"

if not defined API_PORT (
	echo ERRO: nao foi possivel escolher uma porta para a API.
	pause
	exit /b 1
)

if not defined FRONTEND_PORT (
	echo ERRO: nao foi possivel escolher uma porta para o frontend.
	pause
	exit /b 1
)

echo Iniciando a API usando Supabase REST na porta %API_PORT%...
start "Backend - Supabase REST" /D "%~dp0backend" cmd /k "set USE_SUPABASE_REST=true&& set DATABASE_URL=&& set PORT=%API_PORT%&& node server.js"

echo Aguardando a API conectar ao Supabase...
node -e "const http=require('http');let attempts=0;const timer=setInterval(()=>{const req=http.get('http://127.0.0.1:%API_PORT%/api/health',res=>{if(res.statusCode===200){clearInterval(timer);process.exit(0)}req.destroy()});req.setTimeout(1500,()=>req.destroy());req.on('error',()=>{attempts++;if(attempts>=20){clearInterval(timer);process.exit(1)}})},1000)"
if not errorlevel 1 (set "API_READY=1") else (set "API_READY=")

if defined API_READY (
	echo API conectada ao Supabase.
) else (
	echo AVISO: a API nao ficou pronta. O frontend sera aberto, mas login e cadastro podem falhar.
	echo Confirme se as tabelas public.users e public.sessions existem no Supabase.
	echo Execute backend\supabase-permissions.sql no SQL Editor do Supabase e reinicie este arquivo.
)

echo Iniciando o frontend na porta %FRONTEND_PORT%...
start "Frontend - Curso" /D "%~dp0frontend" cmd /k "set PORT=%FRONTEND_PORT%&& set BROWSER=none&& set REACT_APP_API_URL=http://localhost:%API_PORT%&& npm.cmd start"

echo Aguardando a interface React...
node -e "const http=require('http');let attempts=0;const timer=setInterval(()=>{const req=http.get('http://127.0.0.1:%FRONTEND_PORT%',res=>{if(res.statusCode<500){clearInterval(timer);process.exit(0)}req.destroy()});req.setTimeout(1500,()=>req.destroy());req.on('error',()=>{attempts++;if(attempts>=30){clearInterval(timer);process.exit(1)}})},1000)"
if errorlevel 1 echo AVISO: a interface nao respondeu; confira a janela Frontend - Curso.
start "" "http://localhost:%FRONTEND_PORT%"

echo.
echo Frontend: http://localhost:%FRONTEND_PORT%
echo Backend:  http://localhost:%API_PORT%/api/health
echo Banco:    Supabase REST (DATABASE_URL local desativada)
echo.
pause

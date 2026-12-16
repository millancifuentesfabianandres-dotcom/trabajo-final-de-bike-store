@echo off
setlocal
rem =====================================================================
rem  BikeStore - arranca el backend (con nodemon) y abre la tienda
rem  Uso: escribe  Iniciar  en la terminal. Ctrl + C para detenerlo.
rem =====================================================================

if not exist "%~dp0backend\node_modules" (
  echo  [X] Faltan las dependencias. Primero escribe:  Instalar
  exit /b 1
)

rem Abre el navegador unos segundos despues, cuando el servidor ya este listo
start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000/'"

cd /d "%~dp0backend"
call npm run dev
endlocal

@echo off
setlocal
rem =====================================================================
rem  BikeStore - instala todas las dependencias del proyecto
rem  Uso: escribe  Instalar  en la terminal (desde cualquier carpeta)
rem =====================================================================

echo.
echo  === BikeStore: instalando dependencias ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  [X] Node.js no esta instalado. Descargalo de https://nodejs.org
  exit /b 1
)
for /f %%v in ('node -v') do echo  Node.js %%v encontrado
echo.

echo  [1/1] Backend (express, mysql2, jwt, bcrypt, nodemon...)
pushd "%~dp0backend"
call npm install
if errorlevel 1 (
  popd
  echo.
  echo  [X] Fallo la instalacion del backend.
  exit /b 1
)
popd

if not exist "%~dp0backend\.env" (
  echo.
  echo  [!] Falta el archivo backend\.env con los datos de MySQL.
)

rem PowerShell bloquea npm.ps1 si la politica es Restricted o AllSigned
for /f %%p in ('powershell -NoProfile -Command "Get-ExecutionPolicy"') do set "POLITICA=%%p"
if /i "%POLITICA%"=="Restricted" goto avisoPolitica
if /i "%POLITICA%"=="AllSigned" goto avisoPolitica
goto fin

:avisoPolitica
echo.
echo  [!] PowerShell tiene bloqueados los scripts (politica: %POLITICA%).
echo      "npm run dev" fallara en PowerShell. Arreglalo UNA sola vez con:
echo.
echo      Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
echo.

:fin

echo.
echo  [OK] Dependencias instaladas.
echo       El frontend no necesita instalar nada (HTML, CSS y JS).
echo       Para arrancar:  cd backend  y luego  npm run dev
echo.
endlocal

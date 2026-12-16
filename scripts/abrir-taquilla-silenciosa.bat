@echo off
setlocal
set "URL=%~1"
if "%URL%"=="" set "URL=https://vps-5586828-x.dattaweb.com/animalitos/"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" (
  echo No se encontro Google Chrome en este equipo.
  echo Instala Chrome o edita la ruta CHROME de este archivo.
  pause
  exit /b 1
)
tasklist /FI "IMAGENAME eq chrome.exe" 2>NUL | find /I "chrome.exe" >NUL
if not errorlevel 1 (
  echo Cierra TODAS las ventanas de Chrome y vuelve a ejecutar este archivo.
  echo El parametro de impresion silenciosa solo se aplica al iniciar Chrome.
  pause
  exit /b 1
)
start "" "%CHROME%" --kiosk-printing --new-window "%URL%"
endlocal

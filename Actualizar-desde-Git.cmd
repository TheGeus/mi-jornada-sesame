@echo off
setlocal
set "SOURCE=%LOCALAPPDATA%\MiJornada\source"
set "REPO=https://github.com/TheGeus/mi-jornada-sesame.git"
where git >nul 2>nul || (echo Git no esta disponible. & pause & exit /b 1)
if not exist "%~dp0manifest.json" (echo Ejecuta desde la carpeta instalada. & pause & exit /b 1)
if not exist "%SOURCE%\.git" (
  git clone --branch main --single-branch "%REPO%" "%SOURCE%" || goto :fail
) else (
  git -C "%SOURCE%" pull --ff-only origin main || goto :fail
)
if not exist "%SOURCE%\manifest.json" goto :fail
if not exist "%SOURCE%\widget.js" goto :fail
if not exist "%SOURCE%\forecast.js" goto :fail
for %%F in (manifest.json widget.html widget.css widget.js break-timer.js forecast.js parser.js history.js worker.js capture.js offscreen.html offscreen.js icon16.png icon32.png icon48.png icon128.png LEEME.txt) do (
  if not exist "%SOURCE%\%%F" goto :fail
)
for %%F in (widget.html widget.css widget.js break-timer.js forecast.js parser.js history.js worker.js capture.js offscreen.html offscreen.js icon16.png icon32.png icon48.png icon128.png LEEME.txt manifest.json) do (
  copy /Y "%SOURCE%\%%F" "%~dp0%%F" >nul || goto :fail
)
echo Codigo actualizado. En Mi Jornada, Ajustes, pulsa Recargar aplicacion.
pause
exit /b 0
:fail
echo No se pudo actualizar. Comprueba el repositorio privado y el acceso de Git. No borres la extension.
pause
exit /b 1

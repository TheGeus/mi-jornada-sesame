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
robocopy "%SOURCE%" "%~dp0" /E /XD .git .github scripts /XF .gitattributes .gitignore README.md LEEME.txt Actualizar-desde-Git.cmd >nul
if errorlevel 8 goto :fail
echo Codigo actualizado. En Mi Jornada, Ajustes, pulsa Recargar aplicacion.
pause
exit /b 0
:fail
echo No se pudo actualizar. Comprueba Git y el acceso al repositorio. No borres la extension.
pause
exit /b 1

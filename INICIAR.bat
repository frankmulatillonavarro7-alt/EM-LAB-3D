@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo        EM LAB 3D - INICIANDO
echo ==========================================
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8000/index.html
  py -m http.server 8000 --bind 127.0.0.1
  goto fin
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8000/index.html
  python -m http.server 8000 --bind 127.0.0.1
  goto fin
)
echo No se encontro Python. Instala Python 3 y marca "Add Python to PATH".
pause
:fin
endlocal

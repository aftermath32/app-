@echo off
cd /d "%~dp0"
echo Starting Qyvorix GTA Companion...
python --version >nul 2>&1
if errorlevel 1 (
  echo Python is not installed. Install Python from https://www.python.org/downloads/
  pause
  exit /b
)
start http://localhost:8000
python -m http.server 8000
pause

@echo off
cd /d "%~dp0"
echo ClinicQueue is running locally at http://127.0.0.1:8765/
echo Keep this window open while you use the dashboard.
python -m http.server 8765 --bind 127.0.0.1
pause

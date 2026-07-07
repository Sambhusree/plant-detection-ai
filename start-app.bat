@echo off
echo ===========================================
echo Starting Plant Detection App (Local Mode)
echo ===========================================
echo.

cd /d "%~dp0\backend"

echo [1/4] Setting up Python environment...
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
pip install aiosqlite

echo.
echo [2/4] Initializing local database...
python -c "import asyncio; from app.config.database import engine, Base; from app.models import *; asyncio.run(asyncio.create_task(engine.begin()).result().run_sync(Base.metadata.create_all))"

echo.
echo [3/4] Starting FastAPI backend on http://localhost:8000 ...
start "Backend" cmd /c "venv\Scripts\activate && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo.
echo [4/4] Starting Ionic frontend on http://localhost:8100 ...
cd /d "%~dp0\frontend"
start "Frontend" cmd /c "npm install --legacy-peer-deps && ionic serve"

echo.
echo All services are starting! Check the new terminal windows.
echo - Backend API: http://localhost:8000/docs
echo - Frontend App: http://localhost:8100
echo.
pause

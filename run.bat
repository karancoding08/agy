@echo off
echo ==========================================
echo Starting BigQuery Release Notes Dashboard
echo ==========================================
echo.

:: Check if virtual environment exists, if not create it
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo Failed to create virtual environment. Ensure Python is installed.
        pause
        exit /b 1
    )
)

:: Activate virtual environment and install requirements
echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing/updating dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo Application starting!
echo Open your browser and navigate to:
echo http://127.0.0.1:5000/
echo ==========================================
echo.

python app.py
pause

@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║        Centrado Class Tracker - Initial Setup Script              ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.8+ from https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation.
    echo.
    pause
    exit /b 1
)

echo [INFO] Python found!
python --version
echo.

REM Create virtual environment
if not exist "venv\" (
    echo [INFO] Creating virtual environment...
    python -m venv venv
    echo [SUCCESS] Virtual environment created!
    echo.
) else (
    echo [INFO] Virtual environment already exists.
    echo.
)

REM Activate virtual environment
echo [INFO] Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo [INFO] Installing dependencies...
echo This may take a few minutes...
echo.
pip install -r requirements.txt

echo.
echo [INFO] Dependencies installed successfully!
echo.

REM Run migrations
echo [INFO] Setting up database...
python manage.py makemigrations
python manage.py migrate
echo.
echo [SUCCESS] Database setup complete!
echo.

REM Prompt for superuser creation
echo ════════════════════════════════════════════════════════════════════
echo   Create an admin account for Django admin panel
echo ════════════════════════════════════════════════════════════════════
echo.
set /p create_super="Would you like to create an admin account now? (y/n): "
if /i "%create_super%"=="y" (
    python manage.py createsuperuser
)

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                    Setup Complete! 🎉                              ║
echo ╠════════════════════════════════════════════════════════════════════╣
echo ║  To start the server, run: start_server.bat                        ║
echo ║  Or manually run: python manage.py runserver                       ║
echo ║                                                                    ║
echo ║  Access the app at: http://127.0.0.1:8000/                        ║
echo ║  Django admin at: http://127.0.0.1:8000/admin/                    ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

pause







@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║         Centrado Class Tracker - Starting Development Server      ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

REM Check if virtual environment exists
if not exist "venv\" (
    echo [ERROR] Virtual environment not found!
    echo Please run setup.bat first to initialize the project.
    echo.
    pause
    exit /b 1
)

REM Activate virtual environment
echo [INFO] Activating virtual environment...
call venv\Scripts\activate.bat

REM Check if database exists
if not exist "db.sqlite3" (
    echo.
    echo [WARNING] Database not found! Running migrations...
    python manage.py makemigrations
    python manage.py migrate
    echo.
    echo [INFO] Database created successfully!
    echo.
)

echo.
echo [INFO] Starting Django development server...
echo.
echo ════════════════════════════════════════════════════════════════════
echo   Server will be available at: http://127.0.0.1:8000/
echo   Press Ctrl+C to stop the server
echo ════════════════════════════════════════════════════════════════════
echo.

python manage.py runserver

pause







@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║    Centrado Class Tracker - Complete Database Reset               ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

echo [WARNING] This will delete your database and reset all migrations!
echo [WARNING] All existing data will be lost!
echo.
set /p confirm="Are you sure you want to continue? (yes/no): "
if /i not "%confirm%"=="yes" (
    echo.
    echo [CANCELLED] Database reset cancelled.
    pause
    exit /b
)

echo.
echo [STEP 1] Stopping any running Django server...
taskkill /F /IM python.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul
echo [OK] Server stopped (if it was running)

echo.
echo [STEP 2] Deleting database file...
if exist db.sqlite3 (
    del /F db.sqlite3
    echo [OK] Database deleted
) else (
    echo [INFO] No database file found
)

echo.
echo [STEP 3] Deleting migration files (keeping __init__.py)...
if exist tracker\migrations\0001_initial.py del /F tracker\migrations\0001_initial.py
if exist tracker\migrations\0002_*.py del /F tracker\migrations\0002_*.py
if exist tracker\migrations\__pycache__ rmdir /S /Q tracker\migrations\__pycache__
echo [OK] Old migrations removed

echo.
echo [STEP 4] Creating fresh migrations...
python manage.py makemigrations tracker
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to create migrations!
    pause
    exit /b 1
)

echo.
echo [STEP 5] Applying all migrations...
python manage.py migrate
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to apply migrations!
    pause
    exit /b 1
)

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                 ✅ Database Reset Complete! ✅                     ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

set /p create_user="Would you like to create a superuser account now? (y/n): "
if /i "%create_user%"=="y" (
    echo.
    echo [INFO] Creating superuser account...
    python manage.py createsuperuser
)

echo.
echo ════════════════════════════════════════════════════════════════════
echo    Your database is now ready! Start the server with:
echo    python manage.py runserver
echo ════════════════════════════════════════════════════════════════════
echo.

pause







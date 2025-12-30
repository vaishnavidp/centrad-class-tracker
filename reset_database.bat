@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║         Centrado Class Tracker - Database Reset                   ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

echo [WARNING] This will delete all existing data!
echo.
set /p confirm="Are you sure you want to reset the database? (y/n): "
if /i not "%confirm%"=="y" (
    echo.
    echo [INFO] Database reset cancelled.
    pause
    exit /b 0
)

echo.
echo [INFO] Stopping any running servers...
echo Please stop the server manually if it's running (Press Ctrl+C in the server window)
echo.
pause

echo [INFO] Deleting old database...
if exist db.sqlite3 (
    del /f db.sqlite3
    echo [SUCCESS] Database deleted!
) else (
    echo [INFO] No database file found.
)

echo.
echo [INFO] Deleting old migrations...
if exist tracker\migrations\0001_initial.py del /f tracker\migrations\0001_initial.py
if exist tracker\migrations\0002_*.py del /f tracker\migrations\0002_*.py

echo.
echo [INFO] Creating new migrations...
python manage.py makemigrations

echo.
echo [INFO] Applying migrations...
python manage.py migrate

echo.
echo [SUCCESS] Database reset complete!
echo.
echo [INFO] Now you need to create a superuser account:
python manage.py createsuperuser

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                    Database Reset Complete!                        ║
echo ║  You can now start the server with: start_server.bat              ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

pause







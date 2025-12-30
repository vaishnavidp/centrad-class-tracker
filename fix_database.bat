@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║         Centrado Class Tracker - Database Fix                     ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

echo [INFO] This will apply pending migrations to create database tables.
echo.

echo [STEP 1] Applying migrations...
python manage.py migrate

echo.
echo [STEP 2] Database is now ready!
echo.

set /p create_user="Would you like to create a superuser account now? (y/n): "
if /i "%create_user%"=="y" (
    echo.
    python manage.py createsuperuser
)

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                    Database Fixed! ✅                              ║
echo ║  You can now start the server with: start_server.bat              ║
echo ║  Or run: python manage.py runserver                               ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

pause


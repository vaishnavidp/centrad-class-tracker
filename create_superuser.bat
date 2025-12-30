@echo off
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║      Centrado Class Tracker - Create Superuser Account            ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

echo [INFO] A superuser account will have full access to:
echo   - View and manage ALL user accounts
echo   - View and edit ALL reports and data
echo   - Manage dropdown options (schools, sections, topics, kits, etc.)
echo   - Access the Django admin panel at http://127.0.0.1:8000/admin/
echo.

echo [INFO] You will be prompted to enter:
echo   - Username (e.g., admin)
echo   - Email address (e.g., admin@centrado.com)
echo   - Password (you'll type it twice)
echo.

echo ════════════════════════════════════════════════════════════════════
python manage.py createsuperuser
echo ════════════════════════════════════════════════════════════════════

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║            ✅ Superuser Account Created Successfully! ✅           ║
echo ╚════════════════════════════════════════════════════════════════════╝
echo.

echo [NEXT STEPS]
echo 1. Make sure the server is running: python manage.py runserver
echo 2. Visit: http://127.0.0.1:8000/admin/
echo 3. Login with the credentials you just created
echo 4. Start managing users, reports, and dropdown options!
echo.

pause







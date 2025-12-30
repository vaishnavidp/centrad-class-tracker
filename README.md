# Centrado Class Tracker - Django Backend

A comprehensive Django-based web application for managing daily classroom activities, tracking teacher reports, and generating educational insights.

## Features

- 🔐 **User Authentication**: Secure login system for teachers
- 📅 **Calendar Interface**: Interactive calendar to select dates and manage reports
- 📊 **Dashboard**: Real-time insights and analytics on classroom activities
- 📝 **Daily Reports**: Comprehensive reporting system for classroom sessions
- 👨‍🎓 **Student Tracking**: Monitor star students and their progress
- 📁 **Media Management**: Upload and manage classroom photos and videos
- 📈 **Export Functionality**: Download reports as CSV for further analysis

## Project Structure

```
centrad/
├── centrad_project/          # Django project settings
│   ├── settings.py          # Project configuration
│   ├── urls.py              # URL routing
│   ├── wsgi.py              # WSGI configuration
│   └── asgi.py              # ASGI configuration
├── tracker/                  # Main application
│   ├── models.py            # Database models
│   ├── views.py             # View functions
│   ├── urls.py              # App URL routing
│   └── admin.py             # Django admin configuration
├── templates/                # HTML templates
│   └── tracker/
│       ├── login.html       # Login page
│       └── dashboard.html   # Main dashboard (user.html)
├── static/                   # Static files
│   ├── css/                 # CSS files
│   ├── js/                  # JavaScript files
│   └── images/              # Images and logos
├── manage.py                # Django management script
└── requirements.txt         # Python dependencies
```

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Installation & Setup

### 1. Clone or Navigate to Project Directory

```bash
cd C:\Users\hussasye\Desktop\centrad
```

### 2. Create a Virtual Environment (Recommended)

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Initialize the Database

```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create a Superuser (Admin Account)

```bash
python manage.py createsuperuser
```

Follow the prompts to create your admin account.

### 7. Create Additional User Accounts

You can create additional teacher accounts in two ways:

**Option A: Using Django Admin**
1. Run the server (see step 8)
2. Navigate to `http://127.0.0.1:8000/admin/`
3. Login with your superuser credentials
4. Go to "Users" and click "Add user"
5. Create new user accounts for teachers

**Option B: Using Django Shell**
```bash
python manage.py shell
```

Then run:
```python
from django.contrib.auth.models import User
User.objects.create_user('teacher1', 'teacher1@example.com', 'password123')
```

### 8. Run the Development Server

```bash
python manage.py runserver
```

The application will be available at `http://127.0.0.1:8000/`

## Usage

### Accessing the Application

1. **Login Page**: Navigate to `http://127.0.0.1:8000/` or `http://127.0.0.1:8000/login/`
2. **Enter Credentials**: Use your username and password
3. **Dashboard**: After successful login, you'll be redirected to the main dashboard

### Dashboard Features

- **Calendar View**: Select dates to create/view daily reports
- **Dashboard Cards**: View statistics (Total Reports, On-Site, Remote, Schools Covered)
- **Personal Notes**: Add personal reminders and tasks
- **Report Ledger**: View, filter, and export saved reports
- **Daily Report Form**: Multi-step form for comprehensive classroom reporting

### Creating a Daily Report

1. Click on a date in the calendar
2. Fill out the multi-step form:
   - **Step 1**: Mode & School information
   - **Step 2**: Classroom Sessions (add multiple grades)
   - **Step 3**: Extension Activities
   - **Step 4**: Feedback & Wrap-up (including star students)
3. Click "Save Report"

### Managing Reports

- **View Reports**: Click "View" on any report card in the ledger
- **Filter Reports**: Use the filter controls (School, Class, Topic, Date)
- **Export Reports**: Click "Download CSV" to export all reports
- **Edit Reports**: Click on a date to modify existing reports

## Database Models

### UserProfile
Extended user information including school, designation, and contact details.

### DailyReport
Main model for storing daily classroom reports with fields for:
- Mode of work (WFH/At School)
- School name
- General notes
- Extension activities
- Feedback and wrap-up

### ClassroomSession
Linked to DailyReport, stores individual classroom session details:
- Grade and section
- Topic and kit used
- Student reactions

### StarStudent
Tracks outstanding students mentioned in reports.

### ReportMedia
Manages file uploads (photos/videos) associated with reports.

## Admin Panel

Access the Django admin panel at `http://127.0.0.1:8000/admin/` to:
- Manage users and permissions
- View and edit all reports
- Monitor system activity
- Manage classroom sessions and star students

## API Endpoints

The application includes API endpoints for future integration:

- `GET /api/reports/` - Retrieve user's reports (JSON)

## Security Notes

⚠️ **Important**: Before deploying to production:

1. Change `SECRET_KEY` in `settings.py`
2. Set `DEBUG = False`
3. Update `ALLOWED_HOSTS` with your domain
4. Configure a production database (PostgreSQL recommended)
5. Set up proper static file serving (e.g., with WhiteNoise or nginx)
6. Enable HTTPS
7. Configure secure session cookies

## Troubleshooting

### Database Migrations Error
```bash
python manage.py makemigrations tracker
python manage.py migrate
```

### Static Files Not Loading
```bash
python manage.py collectstatic
```

### Port Already in Use
```bash
python manage.py runserver 8080
```
(Changes the port to 8080)

### Clear Browser Cache
If you see old styling, try:
- Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
- Clear browser cache

## Technology Stack

- **Backend**: Django 4.2.7
- **Database**: SQLite (development) / PostgreSQL (production recommended)
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with modern animations
- **Forms**: django-crispy-forms with Bootstrap 4

## Future Enhancements

- [ ] REST API for mobile app integration
- [ ] Email notifications for report submissions
- [ ] Advanced analytics and reporting
- [ ] PDF export functionality
- [ ] Multi-school management dashboard
- [ ] Real-time collaboration features

## Support

For issues or questions, please contact the development team or create an issue in the project repository.

## License

This project is proprietary software for Centrado educational institutions.

---

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Developed for**: Centrado Class Tracking System







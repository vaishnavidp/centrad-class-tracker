# 🔐 Centrado Class Tracker - Admin Panel Guide

## Overview

The Django Admin Panel provides a powerful interface for superusers to manage all aspects of the Centrado Class Tracker system.

---

## 📋 Table of Contents

1. [Creating a Superuser](#creating-a-superuser)
2. [Accessing the Admin Panel](#accessing-the-admin-panel)
3. [Managing Users](#managing-users)
4. [Managing Dropdown Options](#managing-dropdown-options)
5. [Viewing Reports](#viewing-reports)
6. [Managing Classroom Sessions](#managing-classroom-sessions)
7. [Managing Star Students](#managing-star-students)
8. [Managing Media Files](#managing-media-files)
9. [Admin Panel Features](#admin-panel-features)

---

## 🚀 Creating a Superuser

### Method 1: Using the Batch Script (Recommended)

```bash
create_superuser.bat
```

### Method 2: Manual Command

```bash
python manage.py createsuperuser
```

You'll be prompted for:
- **Username**: e.g., `admin`
- **Email**: e.g., `admin@centrado.com`
- **Password**: (entered twice for confirmation)

**Note**: The password must meet Django's security requirements:
- At least 8 characters
- Not entirely numeric
- Not too similar to username/email

---

## 🌐 Accessing the Admin Panel

1. **Start the server** (if not already running):
   ```bash
   python manage.py runserver
   ```

2. **Navigate to the admin panel**:
   ```
   http://127.0.0.1:8000/admin/
   ```

3. **Login** with your superuser credentials

---

## 👥 Managing Users

### View All Users

**Location**: `Admin Panel → Users`

**Features**:
- View all registered users with their details
- See Trainer ID, Designation, Phone Number
- Check if users are staff/active
- View registration date

### Add New User

1. Click **"ADD USER"** button
2. Enter username and password
3. Click **Save and continue editing**
4. Fill in additional information:
   - First name, Last name, Email
   - Trainer ID (in Profile section)
   - Phone number
   - School
   - Designation
   - Profile photo
5. Click **Save**

### Edit User

1. Click on the username from the user list
2. Modify any field:
   - **Personal Info**: First name, last name, email
   - **Permissions**: Staff status, Active status, Superuser status
   - **Profile**: Trainer ID, phone, school, designation, photo
3. Click **Save**

### Delete User

1. Open the user's detail page
2. Scroll down and click **"Delete"**
3. Confirm deletion
   - **Warning**: This will delete all associated data (reports, sessions, etc.)

### User Filters

- **Staff status**: Filter by staff/non-staff users
- **Superuser status**: Filter by superuser/regular users
- **Active**: Filter by active/inactive users
- **Date joined**: Filter by registration date

### User Search

Search users by:
- Username
- First name
- Last name
- Email
- Trainer ID

---

## 🎯 Managing Dropdown Options

**Location**: `Admin Panel → Dropdown Options`

This is a powerful feature that lets you manage all dropdown values used throughout the application.

### Available Categories

1. **School Name**: Manage list of schools
2. **Section**: Manage class sections (A, B, C, etc.)
3. **Topic**: Manage lesson topics
4. **Kit Name**: Manage equipment/kit names
5. **Designation**: Manage job titles/roles

### Add New Option

1. Click **"ADD DROPDOWN OPTION"**
2. Fill in:
   - **Category**: Select the dropdown type
   - **Value**: Internal identifier (e.g., `kit5`)
   - **Label**: Display text (e.g., `Kit Epsilon`)
   - **Order**: Display order (0 = first, 999 = last)
   - **Is active**: Check to make visible
3. Click **Save**

### Edit Options

1. Click on an option from the list
2. Modify fields as needed
3. Click **Save**

### Quick Edit Order

From the list view:
1. Find the **Order** column (editable inline)
2. Change the number directly
3. Scroll to bottom and click **Save**

### Disable Option (Without Deleting)

1. Uncheck **"Is active"** checkbox
2. Click **Save**
   - Option will be hidden from users but data preserved

### Filters

- **Category**: View options by category
- **Active**: Show only active or inactive options
- **Created at**: Filter by creation date

---

## 📊 Viewing Reports

**Location**: `Admin Panel → Daily Reports`

### Report List View

Shows:
- Teacher name
- Trainer ID
- Report date
- School name
- Mode of work (WFH/At School)
- Number of sessions
- Creation date

### View Report Details

Click on any report to see:
- **Basic Information**: Date, mode, school, general notes
- **Extension Activities**: Teacher training, mentoring, other activities
- **Feedback**: Leadership meetings, materials status, printer checks
- **Related Data**:
  - Classroom sessions (inline)
  - Star students (inline)
  - Media files (inline)

### Edit Report

1. Open the report
2. Modify any field
3. Add/remove classroom sessions, star students, or media
4. Click **Save**

### Filters

- **Report date**: Filter by specific date or range
- **School name**: Filter by school
- **Mode of work**: Filter by WFH or At School
- **Created at**: Filter by submission date

### Search Reports

Search by:
- Username
- First name, last name
- Trainer ID
- School name
- General notes

### Date Hierarchy

Use the date navigation at the top to browse reports by:
- Year
- Month
- Day

---

## 🏫 Managing Classroom Sessions

**Location**: `Admin Panel → Classroom Sessions`

### View Sessions

Shows:
- Teacher name
- Report date
- Grade
- Section
- Topic
- Kit used

### Filters

- **Grade**: Filter by grade level
- **Section**: Filter by class section
- **Topic**: Filter by lesson topic
- **Kit**: Filter by equipment used
- **Report date**: Filter by date

---

## ⭐ Managing Star Students

**Location**: `Admin Panel → Star Students`

### View Star Students

Shows:
- Student name
- Grade
- Section
- Teacher
- Report date

### Filters

- **Grade**: Filter by grade level
- **Section**: Filter by class section
- **Report date**: Filter by date

### Search

Search by:
- Student name
- Teacher username/name

---

## 📁 Managing Media Files

**Location**: `Admin Panel → Report Media`

### View Media

Shows:
- Teacher name
- Report date
- File path
- Upload date

### Features

- Click on file path to download/view
- Filter by upload date or report date
- Search by teacher name

---

## 🔧 Admin Panel Features

### Dashboard

The admin homepage shows:
- **Authentication and Authorization**
  - Users
  - Groups
- **Tracker**
  - User Profiles
  - Daily Reports
  - Classroom Sessions
  - Star Students
  - Report Media
  - Dropdown Options

### Quick Actions

- **View**: Click on model name to view all records
- **Add**: Click "+ Add" next to any model to create new record
- **Change**: Number shows how many records you have permission to edit
- **Recent Actions**: Right sidebar shows your recent edits

### Bulk Actions

From list views:
1. Check checkboxes next to items
2. Select action from dropdown (e.g., "Delete selected")
3. Click **"Go"**
4. Confirm action

### Export Data

While Django admin doesn't export by default, you can:
- Copy data from list views
- Use browser developer tools to extract table data
- Install django-import-export (advanced)

### User Permissions

As a superuser, you have:
- ✅ Full read access to all data
- ✅ Full write access to all data
- ✅ Ability to create/edit/delete any record
- ✅ Access to all admin features

You can create **Staff users** with limited permissions:
1. Create/edit a user
2. Check **"Staff status"**
3. Select specific permissions in **User permissions** section

---

## 💡 Tips & Best Practices

### Data Management

1. **Regular Backups**: 
   - Backup `db.sqlite3` file regularly
   - Keep copies before major changes

2. **Use Filters**: 
   - Narrow down data using filters before searching
   - Speeds up loading on large datasets

3. **Search Wisely**: 
   - Use specific terms for faster results
   - Combine with filters for best results

### Dropdown Management

1. **Plan Before Adding**: 
   - Discuss new options with team
   - Use consistent naming conventions

2. **Order Thoughtfully**: 
   - Most common options first (order = 0, 1, 2...)
   - Alphabetical or by frequency

3. **Disable, Don't Delete**: 
   - If unsure, mark inactive instead of deleting
   - Preserves historical data integrity

### User Management

1. **Verify Before Deleting**: 
   - Deleting users removes ALL their data
   - Consider deactivating instead (uncheck "Active")

2. **Use Groups**: 
   - Create groups for common permission sets
   - Easier than setting individual permissions

3. **Regular Audits**: 
   - Review user list periodically
   - Deactivate accounts that are no longer needed

### Report Review

1. **Use Date Hierarchy**: 
   - Navigate by year/month for faster browsing
   - Useful for generating monthly summaries

2. **Check Completeness**: 
   - Review reports with missing sessions
   - Follow up with teachers as needed

3. **Monitor Trends**: 
   - Use filters to analyze patterns
   - Track school-specific or topic-specific data

---

## 🆘 Troubleshooting

### Can't Login to Admin

**Problem**: Invalid username/password

**Solution**:
1. Verify credentials are correct
2. Check if user has staff status: `python manage.py shell`
   ```python
   from django.contrib.auth.models import User
   user = User.objects.get(username='admin')
   user.is_staff = True
   user.save()
   ```

### Don't See All Models

**Problem**: Some models not visible in admin

**Solution**:
1. Ensure you're logged in as superuser
2. Check if models are registered in `tracker/admin.py`
3. Restart the server

### Changes Not Showing

**Problem**: Dropdown changes not appearing in forms

**Solution**:
1. Clear browser cache (Ctrl + Shift + R)
2. Check if option is marked as "Active"
3. Restart the server

### Permission Denied

**Problem**: "You do not have permission to view this"

**Solution**:
1. Login with superuser account
2. Or grant specific permissions to your user account

---

## 📞 Admin Panel URLs

| Feature | URL |
|---------|-----|
| Admin Homepage | http://127.0.0.1:8000/admin/ |
| Users | http://127.0.0.1:8000/admin/auth/user/ |
| User Profiles | http://127.0.0.1:8000/admin/tracker/userprofile/ |
| Daily Reports | http://127.0.0.1:8000/admin/tracker/dailyreport/ |
| Classroom Sessions | http://127.0.0.1:8000/admin/tracker/classroomsession/ |
| Star Students | http://127.0.0.1:8000/admin/tracker/starstudent/ |
| Report Media | http://127.0.0.1:8000/admin/tracker/reportmedia/ |
| Dropdown Options | http://127.0.0.1:8000/admin/tracker/dropdownoption/ |

---

## 🎓 Advanced Features

### Django Shell

Access the Python shell for advanced queries:

```bash
python manage.py shell
```

Example queries:

```python
# Get total number of reports
from tracker.models import DailyReport
DailyReport.objects.count()

# Get reports for specific user
from django.contrib.auth.models import User
user = User.objects.get(username='john')
reports = DailyReport.objects.filter(user=user)

# Get all active dropdown options for schools
from tracker.models import DropdownOption
schools = DropdownOption.objects.filter(category='school', is_active=True)
for school in schools:
    print(school.label)
```

### Database Backup

**Backup command**:
```bash
copy db.sqlite3 db_backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%.sqlite3
```

**Restore command**:
```bash
copy db_backup_20241113.sqlite3 db.sqlite3
```

---

## 📚 Related Documentation

- [QUICK_START.md](QUICK_START.md) - Getting started guide
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Project overview
- [LOGIN_OPTIONS_GUIDE.md](LOGIN_OPTIONS_GUIDE.md) - Login system documentation
- [README.md](README.md) - Main project README

---

**Last Updated**: November 13, 2024  
**Version**: 1.0







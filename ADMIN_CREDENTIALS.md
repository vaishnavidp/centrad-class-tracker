# 🔑 Admin Dashboard Credentials Guide

## Quick Access

### Default Superuser Credentials (if already created)

**Username**: `admin`  
**Email**: `admin@centrado.com`  
**Password**: `admin123`

⚠️ **IMPORTANT**: These are default credentials. If you haven't created a superuser yet, follow the steps below.

---

## 🚀 How to Create a Superuser Account

### Method 1: Using the Batch Script (Easiest)

1. **Double-click** `create_superuser.bat` in your project folder
2. Follow the prompts:
   - Enter a username (e.g., `admin`)
   - Enter an email (e.g., `admin@centrado.com`)
   - Enter a password (twice for confirmation)
3. Done! Your superuser account is created.

### Method 2: Using Command Line

1. **Open PowerShell or Command Prompt** in your project folder
2. **Activate virtual environment** (if not already active):
   ```bash
   venv\Scripts\activate
   ```
3. **Run the command**:
   ```bash
   python manage.py createsuperuser
   ```
4. Follow the prompts to enter:
   - Username
   - Email address
   - Password (twice)

---

## 🌐 Access Points

Once you have a superuser account, you can access:

### 1. **Admin Dashboard** (Custom Interface)
- **URL**: http://127.0.0.1:8000/admin-dashboard/
- **Login**: Use your superuser credentials
- **Features**: 
  - View all users and their statistics
  - Search and filter users
  - View detailed reports
  - Quick links to Django admin

### 2. **Django Admin Panel** (Full Management)
- **URL**: http://127.0.0.1:8000/admin/
- **Login**: Use your superuser credentials
- **Features**:
  - Complete user management
  - Manage all reports
  - Edit dropdown options
  - Full database access

### 3. **Main Dashboard** (User View)
- **URL**: http://127.0.0.1:8000/dashboard/
- **Login**: Any user account
- **Note**: Superusers will see an "Admin Dashboard" button in the header

---

## 🔐 Making a User an Admin

If you want to give admin access to an existing user:

### Option 1: Via Django Admin Panel

1. Login to Django Admin: http://127.0.0.1:8000/admin/
2. Go to **Users** → Click on the username
3. Check these boxes:
   - ✅ **Staff status** (gives access to admin panel)
   - ✅ **Superuser status** (gives full permissions)
4. Click **Save**

### Option 2: Via Command Line

```bash
python manage.py shell
```

Then in Python:
```python
from django.contrib.auth.models import User

# Get the user
user = User.objects.get(username='username_here')

# Make them staff and superuser
user.is_staff = True
user.is_superuser = True
user.save()

print(f"{user.username} is now an admin!")
```

---

## 📝 Quick Reference

| Access Level | Can Access Admin Dashboard | Can Access Django Admin | Can Manage Users |
|--------------|----------------------------|-------------------------|------------------|
| Regular User | ❌ No | ❌ No | ❌ No |
| Staff User | ✅ Yes | ✅ Yes | ❌ Limited |
| Superuser | ✅ Yes | ✅ Yes | ✅ Full Access |

---

## 🔒 Security Best Practices

1. **Change Default Password Immediately**
   ```bash
   python manage.py changepassword admin
   ```

2. **Use Strong Passwords**
   - At least 8 characters
   - Mix of letters, numbers, and symbols
   - Not easily guessable

3. **Create Separate Accounts**
   - One superuser account per admin
   - Don't share credentials
   - Use individual accounts for accountability

4. **Regular Password Updates**
   - Change passwords periodically
   - Especially if shared or compromised

---

## 🆘 Troubleshooting

### "I forgot my password"

Reset it using:
```bash
python manage.py changepassword username
```

### "I can't access admin dashboard"

Check:
1. Are you logged in? (Visit http://127.0.0.1:8000/login/)
2. Is your account staff/superuser? (Check in Django admin)
3. Is the server running? (Run `start_server.bat`)

### "No superuser exists"

Create one:
```bash
python manage.py createsuperuser
```

---

## 📞 Need Help?

- Check `ADMIN_GUIDE.md` for detailed admin panel instructions
- Check `SUPERADMIN_SETUP_COMPLETE.md` for setup information
- Check `README.md` for general project documentation

---

**Last Updated**: Current Date  
**Status**: ✅ Ready to use




import os
import django
from datetime import date

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'centrad_project.settings')
django.setup()

from django.contrib.auth.models import User
from tracker.models import DailyReport

# Get the first user (or create one if none exist)
user = User.objects.first()
if not user:
    user = User.objects.create_user(username='testuser', password='testpass123', email='test@example.com')
    print(f"Created test user: {user.username}")
else:
    print(f"Using existing user: {user.username}")

# Create a test report
report = DailyReport.objects.create(
    user=user,
    report_date=date.today(),
    mode_of_work='school',
    school_name='npsKoramangala',
    general_notes='This is a test report to verify the View All Reports page works.',
    met_leadership='yes',
    materials_working='yes',
    checked_3d_printer='no'
)

print(f"Created test report with ID: {report.id}")
print(f"Total reports in database: {DailyReport.objects.count()}")


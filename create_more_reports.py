import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'centrad_project.settings')
django.setup()

from django.contrib.auth.models import User
from tracker.models import DailyReport, UserProfile, ClassroomSession, StarStudent

# Get or create users
users = []
for i in range(3):
    username = f'trainer{i+1}'
    user, created = User.objects.get_or_create(
        username=username,
        defaults={
            'email': f'{username}@example.com',
            'first_name': f'Trainer',
            'last_name': f'{i+1}',
            'is_staff': False
        }
    )
    if created:
        user.set_password('password123')
        user.save()
    
    # Ensure user has a profile
    profile, p_created = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            'trainer_id': f'TR00{i+1}',
            'phone_number': f'98765432{i+1}0',
            'designation': 'Trainer',
            'is_approved': True
        }
    )
    users.append(user)
    print(f"{'Created' if created else 'Using'} user: {user.username}")

# Create reports for each user
for idx, user in enumerate(users):
    for day_offset in range(3):
        report_date = date.today() - timedelta(days=day_offset)
        
        # Check if report already exists
        if not DailyReport.objects.filter(user=user, report_date=report_date).exists():
            report = DailyReport.objects.create(
                user=user,
                report_date=report_date,
                mode_of_work='school' if day_offset % 2 == 0 else 'wfh',
                school_name='npsKoramangala' if idx % 2 == 0 else 'npsHsr',
                general_notes=f'Test report for {user.username} on {report_date}',
                met_leadership='yes',
                materials_working='yes',
                checked_3d_printer='no'
            )
            
            # Add a classroom session
            ClassroomSession.objects.create(
                report=report,
                grade=5 + idx,
                section='A',
                topic='robotics',
                kit='arduinoKit',
                student_reaction='Great enthusiasm and engagement'
            )
            
            # Add a star student
            StarStudent.objects.create(
                report=report,
                student_name=f'Student {idx+1}{day_offset+1}',
                grade=5 + idx,
                section='A'
            )
            
            print(f"Created report for {user.username} on {report_date}")

total_reports = DailyReport.objects.count()
print(f"\nTotal reports in database: {total_reports}")
print("Done! Refresh the View All Reports page to see the reports.")



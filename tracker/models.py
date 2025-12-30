from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class DropdownOption(models.Model):
    """Model to manage dropdown options dynamically"""
    CATEGORY_CHOICES = [
        ('school', 'School Name'),
        ('section', 'Section'),
        ('topic', 'Topic'),
        ('kit', 'Kit Name'),
        ('designation', 'Designation'),
    ]
    
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, 
                               help_text="Category of dropdown")
    value = models.CharField(max_length=100, help_text="Internal value (used in code)")
    label = models.CharField(max_length=200, help_text="Display label (shown to users)")
    order = models.IntegerField(default=0, help_text="Display order (lower numbers first)")
    is_active = models.BooleanField(default=True, help_text="Whether this option is active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['category', 'order', 'label']
        unique_together = ['category', 'value']
    
    def __str__(self):
        return f"{self.get_category_display()}: {self.label}"


class UserProfile(models.Model):
    """Extended user profile for additional information"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    trainer_id = models.CharField(max_length=50, unique=True, help_text="Unique Trainer ID", default='TMP000')
    phone_number = models.CharField(max_length=15, default='')
    school = models.CharField(max_length=100, blank=True, null=True)
    designation = models.CharField(max_length=100, default='Teacher')
    profile_photo = models.ImageField(upload_to='profile_photos/', blank=True, null=True)
    is_approved = models.BooleanField(default=False, help_text="Whether the user account has been approved by admin")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        """Auto-approve admin accounts (staff/superuser)"""
        # Auto-approve if user is staff or superuser
        if self.user_id and (self.user.is_staff or self.user.is_superuser):
            self.is_approved = True
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.username}'s Profile ({self.trainer_id})"


class DailyReport(models.Model):
    """Model to store daily reports from teachers"""
    MODE_CHOICES = [
        ('wfh', 'Work From Home'),
        ('school', 'At School'),
    ]
    
    SCHOOL_CHOICES = [
        ('npsKoramangala', 'NPS Koramangala'),
        ('npsHsr', 'NPS HSR'),
    ]
    
    YES_NO_CHOICES = [
        ('yes', 'Yes'),
        ('no', 'No'),
    ]
    
    # Basic Info
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports')
    report_date = models.DateField()
    mode_of_work = models.CharField(max_length=10, choices=MODE_CHOICES)
    school_name = models.CharField(max_length=50, choices=SCHOOL_CHOICES)
    general_notes = models.TextField(blank=True, null=True)
    
    # Extension Activities
    teacher_training_summary = models.TextField(blank=True, null=True)
    mentor_student_summary = models.TextField(blank=True, null=True)
    other_extension = models.TextField(blank=True, null=True)
    
    # Feedback
    met_leadership = models.CharField(max_length=3, choices=YES_NO_CHOICES)
    school_feedback = models.TextField(blank=True, null=True)
    materials_working = models.CharField(max_length=3, choices=YES_NO_CHOICES)
    materials_issue = models.TextField(blank=True, null=True)
    checked_3d_printer = models.CharField(max_length=3, choices=YES_NO_CHOICES)
    printer_activity = models.TextField(blank=True, null=True)
    additional_feedback = models.TextField(blank=True, null=True)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-report_date', '-created_at']
        unique_together = ['user', 'report_date']
    
    def __str__(self):
        return f"Report by {self.user.username} on {self.report_date}"


class ClassroomSession(models.Model):
    """Model to store classroom session details"""
    SECTION_CHOICES = [
        ('sectiona', 'Section A'),
        ('sectionb', 'Section B'),
        ('sectionc', 'Section C'),
        ('sectiond', 'Section D'),
        ('sectione', 'Section E'),
    ]
    
    TOPIC_CHOICES = [
        ('topic1', 'STEM Lab Experiment'),
        ('topic2', 'Mathematics Workshop'),
        ('topic3', 'Science Demonstration'),
        ('topic4', 'Coding Exercise'),
        ('topic5', 'Robotics Practice'),
    ]
    
    KIT_CHOICES = [
        ('kit1', 'Kit Alpha'),
        ('kit2', 'Kit Beta'),
        ('kit3', 'Kit Gamma'),
        ('kit4', 'Kit Delta'),
    ]
    
    report = models.ForeignKey(DailyReport, on_delete=models.CASCADE, related_name='sessions')
    grade = models.IntegerField()
    section = models.CharField(max_length=10, choices=SECTION_CHOICES, blank=True, null=True)
    topic = models.CharField(max_length=10, choices=TOPIC_CHOICES, blank=True, null=True)
    kit = models.CharField(max_length=10, choices=KIT_CHOICES, blank=True, null=True)
    student_reaction = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"Grade {self.grade} - {self.report}"


class StarStudent(models.Model):
    """Model to store star student information"""
    SECTION_CHOICES = [
        ('sectiona', 'Section A'),
        ('sectionb', 'Section B'),
        ('sectionc', 'Section C'),
        ('sectiond', 'Section D'),
        ('sectione', 'Section E'),
    ]
    
    report = models.ForeignKey(DailyReport, on_delete=models.CASCADE, related_name='star_students')
    student_name = models.CharField(max_length=100)
    grade = models.IntegerField()
    section = models.CharField(max_length=10, choices=SECTION_CHOICES)
    
    def __str__(self):
        return f"{self.student_name} - Grade {self.grade} {self.section}"


class ReportMedia(models.Model):
    """Model to store media files attached to reports"""
    report = models.ForeignKey(DailyReport, on_delete=models.CASCADE, related_name='media_files')
    file = models.FileField(upload_to='reports/%Y/%m/%d/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Media for {self.report}"


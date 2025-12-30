from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (UserProfile, DailyReport, ClassroomSession, StarStudent, 
                     ReportMedia, DropdownOption)


# Inline UserProfile for User admin
class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = 'Profile'
    fk_name = 'user'
    fields = ('trainer_id', 'phone_number', 'school', 'designation', 'profile_photo', 'is_approved')


# Enhanced User Admin with Profile
class UserAdmin(BaseUserAdmin):
    inlines = (UserProfileInline,)
    list_display = ('username', 'email', 'first_name', 'last_name', 'get_trainer_id', 
                   'get_designation', 'get_phone', 'get_approved', 'is_staff', 'date_joined')
    list_filter = ('is_staff', 'is_superuser', 'is_active', 'profile__is_approved', 'date_joined')
    search_fields = ('username', 'first_name', 'last_name', 'email', 'profile__trainer_id')
    ordering = ('-date_joined',)
    
    def get_trainer_id(self, obj):
        return obj.profile.trainer_id if hasattr(obj, 'profile') else 'N/A'
    get_trainer_id.short_description = 'Trainer ID'
    
    def get_designation(self, obj):
        return obj.profile.designation if hasattr(obj, 'profile') else 'N/A'
    get_designation.short_description = 'Designation'
    
    def get_phone(self, obj):
        return obj.profile.phone_number if hasattr(obj, 'profile') else 'N/A'
    get_phone.short_description = 'Phone'
    
    def get_approved(self, obj):
        if hasattr(obj, 'profile'):
            return '✓' if obj.profile.is_approved else '✗'
        return 'N/A'
    get_approved.short_description = 'Approved'
    get_approved.boolean = True


# Unregister the default User admin and register the enhanced one
admin.site.unregister(User)
admin.site.register(User, UserAdmin)


# Dropdown Options Management
@admin.register(DropdownOption)
class DropdownOptionAdmin(admin.ModelAdmin):
    list_display = ('category', 'label', 'value', 'order', 'is_active', 'updated_at')
    list_filter = ('category', 'is_active', 'created_at')
    search_fields = ('label', 'value', 'category')
    list_editable = ('order', 'is_active')
    ordering = ('category', 'order', 'label')
    
    fieldsets = (
        ('Dropdown Information', {
            'fields': ('category', 'value', 'label', 'order', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    readonly_fields = ('created_at', 'updated_at')


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'trainer_id', 'designation', 'phone_number', 'school', 'is_approved', 'created_at')
    search_fields = ('user__username', 'user__email', 'user__first_name', 'user__last_name', 
                    'trainer_id', 'school', 'phone_number')
    list_filter = ('designation', 'school', 'is_approved', 'created_at')
    list_editable = ('is_approved',)
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Professional Details', {
            'fields': ('trainer_id', 'designation', 'school', 'phone_number', 'is_approved')
        }),
        ('Profile Photo', {
            'fields': ('profile_photo',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


class ClassroomSessionInline(admin.TabularInline):
    model = ClassroomSession
    extra = 1


class StarStudentInline(admin.TabularInline):
    model = StarStudent
    extra = 1


class ReportMediaInline(admin.TabularInline):
    model = ReportMedia
    extra = 1


@admin.register(DailyReport)
class DailyReportAdmin(admin.ModelAdmin):
    list_display = ('get_username', 'get_trainer_id', 'report_date', 'school_name', 
                   'mode_of_work', 'session_count', 'created_at')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 
                    'user__profile__trainer_id', 'school_name', 'general_notes')
    list_filter = ('report_date', 'school_name', 'mode_of_work', 'created_at')
    date_hierarchy = 'report_date'
    inlines = [ClassroomSessionInline, StarStudentInline, ReportMediaInline]
    readonly_fields = ('created_at', 'updated_at')
    
    def get_username(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}" if obj.user.first_name else obj.user.username
    get_username.short_description = 'Teacher'
    
    def get_trainer_id(self, obj):
        return obj.user.profile.trainer_id if hasattr(obj.user, 'profile') else 'N/A'
    get_trainer_id.short_description = 'Trainer ID'
    
    def session_count(self, obj):
        return obj.sessions.count()
    session_count.short_description = 'Sessions'
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('user', 'report_date', 'mode_of_work', 'school_name', 'general_notes')
        }),
        ('Extension Activities', {
            'fields': ('teacher_training_summary', 'mentor_student_summary', 'other_extension'),
            'classes': ('collapse',)
        }),
        ('Feedback & Wrap-up', {
            'fields': ('met_leadership', 'school_feedback', 'materials_working', 
                      'materials_issue', 'checked_3d_printer', 'printer_activity', 
                      'additional_feedback'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ClassroomSession)
class ClassroomSessionAdmin(admin.ModelAdmin):
    list_display = ('get_teacher', 'report_date', 'grade', 'section', 'topic', 'kit')
    search_fields = ('report__user__username', 'report__user__first_name', 
                    'report__user__last_name', 'student_reaction')
    list_filter = ('grade', 'section', 'topic', 'kit', 'report__report_date')
    
    def get_teacher(self, obj):
        return obj.report.user.username
    get_teacher.short_description = 'Teacher'
    
    def report_date(self, obj):
        return obj.report.report_date
    report_date.short_description = 'Report Date'


@admin.register(StarStudent)
class StarStudentAdmin(admin.ModelAdmin):
    list_display = ('student_name', 'grade', 'section', 'get_teacher', 'report_date')
    search_fields = ('student_name', 'report__user__username', 'report__user__first_name', 
                    'report__user__last_name')
    list_filter = ('grade', 'section', 'report__report_date')
    
    def get_teacher(self, obj):
        return obj.report.user.username
    get_teacher.short_description = 'Teacher'
    
    def report_date(self, obj):
        return obj.report.report_date
    report_date.short_description = 'Report Date'


@admin.register(ReportMedia)
class ReportMediaAdmin(admin.ModelAdmin):
    list_display = ('get_teacher', 'report_date', 'file', 'uploaded_at')
    search_fields = ('report__user__username', 'report__user__first_name', 
                    'report__user__last_name')
    list_filter = ('uploaded_at', 'report__report_date')
    
    def get_teacher(self, obj):
        return obj.report.user.username
    get_teacher.short_description = 'Teacher'
    
    def report_date(self, obj):
        return obj.report.report_date
    report_date.short_description = 'Report Date'


# Customize Admin Site
admin.site.site_header = "Centrado Class Tracker - Admin Panel"
admin.site.site_title = "Centrado Admin"
admin.site.index_title = "Welcome to Centrado Class Tracker Administration"


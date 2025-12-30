from django.shortcuts import render, redirect
from collections import defaultdict
from datetime import timedelta

from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib.auth.models import User
from django.contrib import messages
from django.http import JsonResponse
from django.db.models import Count, Max, Q
from django.utils import timezone

from .models import DailyReport, UserProfile, DropdownOption
from .forms import UserRegistrationForm
from .auth_forms import EmailOrTrainerIDLoginForm
from django.core.paginator import Paginator


def user_login(request):
    """Handle user login with email or trainer_id"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        form = EmailOrTrainerIDLoginForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            # Get display name (first name or username)
            display_name = user.get_full_name() or user.username
            messages.success(request, f'Welcome back, {display_name}!')
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid email/trainer ID or password.')
    else:
        form = EmailOrTrainerIDLoginForm()
    
    return render(request, 'tracker/login.html', {'form': form})


def user_register(request):
    """Handle user registration"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        form = UserRegistrationForm(request.POST, request.FILES)
        if form.is_valid():
            user = form.save()
            username = form.cleaned_data.get('username')
            messages.success(request, f'Account created successfully for {username}! Please login.')
            return redirect('login')
        else:
            messages.error(request, 'Please correct the errors below.')
    else:
        form = UserRegistrationForm()
    
    return render(request, 'tracker/register.html', {'form': form})


def user_logout(request):
    """Handle user logout"""
    logout(request)
    messages.info(request, 'You have been logged out successfully.')
    return redirect('login')


@login_required
def dashboard(request):
    """Main dashboard view - serves the user.html page"""
    # Get dropdown options for the form
    schools = DropdownOption.objects.filter(category='school', is_active=True).order_by('order', 'label')
    sections = DropdownOption.objects.filter(category='section', is_active=True).order_by('order', 'label')
    topics = DropdownOption.objects.filter(category='topic', is_active=True).order_by('order', 'label')
    kits = DropdownOption.objects.filter(category='kit', is_active=True).order_by('order', 'label')
    
    return render(request, 'tracker/dashboard.html', {
        'user': request.user,
        'schools': schools,
        'sections': sections,
        'topics': topics,
        'kits': kits,
    })


def _staff_check(user):
    return user.is_staff or user.is_superuser


@login_required
@user_passes_test(_staff_check)
def admin_dashboard(request):
    """Administrative dashboard with per-user reporting insights"""
    user_qs = (
        User.objects.filter(is_active=True)
        .select_related('profile')
        .annotate(
            total_reports=Count('reports', distinct=True),
            onsite_reports=Count('reports', filter=Q(reports__mode_of_work='school'), distinct=True),
            remote_reports=Count('reports', filter=Q(reports__mode_of_work='wfh'), distinct=True),
            last_report=Max('reports__report_date'),
        )
        .order_by('first_name', 'last_name', 'username')
    )

    report_qs = (
        DailyReport.objects.select_related('user')
        .prefetch_related('sessions', 'star_students', 'media_files')
        .order_by('-report_date', '-created_at')
    )

    reports_by_user = defaultdict(list)
    for report in report_qs:
        reports_by_user[report.user_id].append(report)

    user_records = []
    for admin_user in user_qs:
        user_reports = reports_by_user.get(admin_user.id, [])
        profile = getattr(admin_user, 'profile', None)
        profile_data = {
            'trainer_id': getattr(profile, 'trainer_id', None),
            'phone_number': getattr(profile, 'phone_number', None),
            'designation': getattr(profile, 'designation', None),
        }
        schools = sorted(
            {report.get_school_name_display() for report in user_reports if report.school_name},
            key=str.lower
        )
        user_records.append({
            'user': admin_user,
            'profile': profile_data,
            'total_reports': admin_user.total_reports,
            'onsite_reports': admin_user.onsite_reports,
            'remote_reports': admin_user.remote_reports,
            'last_report': admin_user.last_report,
            'schools': schools,
            'recent_reports': user_reports[:5],
            'session_count': sum(len(report.sessions.all()) for report in user_reports),
            'star_student_count': sum(len(report.star_students.all()) for report in user_reports),
        })

    today = timezone.now().date()
    recent_cutoff = today - timedelta(days=7)
    month_cutoff = today - timedelta(days=30)
    
    report_summary = DailyReport.objects.aggregate(
        total=Count('id'),
        onsite=Count('id', filter=Q(mode_of_work='school')),
        remote=Count('id', filter=Q(mode_of_work='wfh')),
        last_submission=Max('report_date'),
    )
    
    # Recent activity stats
    recent_reports_count = DailyReport.objects.filter(report_date__gte=recent_cutoff).count()
    monthly_reports_count = DailyReport.objects.filter(report_date__gte=month_cutoff).count()
    
    active_users_recent = (
        User.objects.filter(reports__report_date__gte=recent_cutoff).distinct().count()
    )
    
    # Get total sessions and star students
    from .models import ClassroomSession, StarStudent
    total_sessions = ClassroomSession.objects.count()
    total_star_students = StarStudent.objects.count()
    
    # Get schools list
    schools_list = list(DailyReport.objects.values_list('school_name', flat=True).distinct())
    
    context = {
        'user_records': user_records,
        'summary': {
            'total_users': user_qs.count(),
            'total_reports': report_summary['total'] or 0,
            'onsite_reports': report_summary['onsite'] or 0,
            'remote_reports': report_summary['remote'] or 0,
            'last_submission': report_summary['last_submission'],
            'active_users_recent': active_users_recent,
            'schools_covered': len(schools_list),
            'recent_reports_7d': recent_reports_count,
            'monthly_reports': monthly_reports_count,
            'total_sessions': total_sessions,
            'total_star_students': total_star_students,
        },
    }
    return render(request, 'tracker/admin_dashboard.html', context)


@login_required
def get_user_reports(request):
    """API endpoint to get user's reports (for future integration)"""
    reports = DailyReport.objects.filter(user=request.user).values(
        'id', 'report_date', 'school_name', 'mode_of_work', 
        'general_notes', 'created_at', 'updated_at'
    )
    return JsonResponse(list(reports), safe=False)


@login_required
@user_passes_test(_staff_check)
def manage_users(request):
    """Admin interface to manage users"""
    search_query = request.GET.get('search', '')
    users = User.objects.select_related('profile').all()
    
    if search_query:
        users = users.filter(
            Q(username__icontains=search_query) |
            Q(first_name__icontains=search_query) |
            Q(last_name__icontains=search_query) |
            Q(email__icontains=search_query) |
            Q(profile__trainer_id__icontains=search_query)
        )
    
    users = users.order_by('first_name', 'last_name', 'username')
    
    # Pagination
    paginator = Paginator(users, 20)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    context = {
        'users': page_obj,
        'search_query': search_query,
        'total_users': users.count(),
    }
    return render(request, 'tracker/manage_users.html', context)


@login_required
@user_passes_test(_staff_check)
def edit_user(request, user_id):
    """Edit user details"""
    user = User.objects.get(id=user_id)
    profile, created = UserProfile.objects.get_or_create(user=user)
    
    if request.method == 'POST':
        user.first_name = request.POST.get('first_name', '')
        user.last_name = request.POST.get('last_name', '')
        user.email = request.POST.get('email', '')
        user.username = request.POST.get('username', '')
        user.is_staff = request.POST.get('is_staff') == 'on'
        user.is_superuser = request.POST.get('is_superuser') == 'on'
        user.is_active = request.POST.get('is_active') == 'on'
        user.save()
        
        profile.trainer_id = request.POST.get('trainer_id', '')
        profile.phone_number = request.POST.get('phone_number', '')
        profile.designation = request.POST.get('designation', '')
        profile.school = request.POST.get('school', '')
        profile.save()
        
        messages.success(request, f'User {user.username} updated successfully!')
        return redirect('manage_users')
    
    context = {
        'user': user,
        'profile': profile,
    }
    return render(request, 'tracker/edit_user.html', context)


@login_required
@user_passes_test(_staff_check)
def delete_user(request, user_id):
    """Delete user"""
    if request.method == 'POST':
        user = User.objects.get(id=user_id)
        username = user.username
        user.delete()
        messages.success(request, f'User {username} deleted successfully!')
        return redirect('manage_users')
    return redirect('manage_users')


@login_required
@user_passes_test(_staff_check)
def view_all_reports(request):
    """View all reports with filtering"""
    reports = DailyReport.objects.select_related('user', 'user__profile').prefetch_related(
        'sessions', 'star_students', 'media_files'
    ).all()
    
    # Filters
    search_query = request.GET.get('search', '')
    user_filter = request.GET.get('user', '')
    school_filter = request.GET.get('school', '')
    mode_filter = request.GET.get('mode', '')
    date_from = request.GET.get('date_from', '')
    date_to = request.GET.get('date_to', '')
    
    if search_query:
        reports = reports.filter(
            Q(general_notes__icontains=search_query) |
            Q(user__username__icontains=search_query) |
            Q(user__first_name__icontains=search_query) |
            Q(user__last_name__icontains=search_query) |
            Q(user__profile__trainer_id__icontains=search_query)
        )
    
    if user_filter:
        reports = reports.filter(user_id=user_filter)
    
    if school_filter:
        reports = reports.filter(school_name=school_filter)
    
    if mode_filter:
        reports = reports.filter(mode_of_work=mode_filter)
    
    if date_from:
        reports = reports.filter(report_date__gte=date_from)
    
    if date_to:
        reports = reports.filter(report_date__lte=date_to)
    
    reports = reports.order_by('-report_date', '-created_at')
    
    # Get filter options
    all_users = User.objects.filter(is_active=True).order_by('first_name', 'last_name')
    schools = DailyReport.objects.values_list('school_name', flat=True).distinct()
    
    # Pagination
    paginator = Paginator(reports, 25)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    context = {
        'reports': page_obj,
        'all_users': all_users,
        'schools': schools,
        'search_query': search_query,
        'user_filter': user_filter,
        'school_filter': school_filter,
        'mode_filter': mode_filter,
        'date_from': date_from,
        'date_to': date_to,
        'total_reports': reports.count(),
    }
    return render(request, 'tracker/view_all_reports.html', context)


@login_required
@user_passes_test(_staff_check)
def manage_dropdowns(request):
    """Manage dropdown options"""
    category_filter = request.GET.get('category', '')
    search_query = request.GET.get('search', '')
    
    dropdowns = DropdownOption.objects.all()
    
    if category_filter:
        dropdowns = dropdowns.filter(category=category_filter)
    
    if search_query:
        dropdowns = dropdowns.filter(
            Q(label__icontains=search_query) |
            Q(value__icontains=search_query)
        )
    
    dropdowns = dropdowns.order_by('category', 'order', 'label')
    
    # Group by category for display
    dropdowns_by_category = {}
    for dropdown in dropdowns:
        category = dropdown.get_category_display()
        if category not in dropdowns_by_category:
            dropdowns_by_category[category] = []
        dropdowns_by_category[category].append(dropdown)
    
    context = {
        'dropdowns': dropdowns,
        'dropdowns_by_category': dropdowns_by_category,
        'category_filter': category_filter,
        'search_query': search_query,
        'category_choices': DropdownOption.CATEGORY_CHOICES,
    }
    return render(request, 'tracker/manage_dropdowns.html', context)


@login_required
@user_passes_test(_staff_check)
def add_dropdown(request):
    """Add new dropdown option"""
    if request.method == 'POST':
        category = request.POST.get('category')
        value = request.POST.get('value')
        label = request.POST.get('label')
        order = int(request.POST.get('order', 0))
        is_active = request.POST.get('is_active') == 'on'
        
        DropdownOption.objects.create(
            category=category,
            value=value,
            label=label,
            order=order,
            is_active=is_active
        )
        messages.success(request, 'Dropdown option added successfully!')
        return redirect('manage_dropdowns')
    
    context = {
        'category_choices': DropdownOption.CATEGORY_CHOICES,
    }
    return render(request, 'tracker/add_dropdown.html', context)


@login_required
@user_passes_test(_staff_check)
def edit_dropdown(request, dropdown_id):
    """Edit dropdown option"""
    dropdown = DropdownOption.objects.get(id=dropdown_id)
    
    if request.method == 'POST':
        dropdown.category = request.POST.get('category')
        dropdown.value = request.POST.get('value')
        dropdown.label = request.POST.get('label')
        dropdown.order = int(request.POST.get('order', 0))
        dropdown.is_active = request.POST.get('is_active') == 'on'
        dropdown.save()
        
        messages.success(request, 'Dropdown option updated successfully!')
        return redirect('manage_dropdowns')
    
    context = {
        'dropdown': dropdown,
        'category_choices': DropdownOption.CATEGORY_CHOICES,
    }
    return render(request, 'tracker/edit_dropdown.html', context)


@login_required
@user_passes_test(_staff_check)
def delete_dropdown(request, dropdown_id):
    """Delete dropdown option"""
    if request.method == 'POST':
        dropdown = DropdownOption.objects.get(id=dropdown_id)
        label = dropdown.label
        dropdown.delete()
        messages.success(request, f'Dropdown option "{label}" deleted successfully!')
        return redirect('manage_dropdowns')
    return redirect('manage_dropdowns')


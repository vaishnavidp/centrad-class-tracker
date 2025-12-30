from django.urls import path
from . import views

urlpatterns = [
    path('', views.user_login, name='login'),
    path('login/', views.user_login, name='login'),
    path('register/', views.user_register, name='register'),
    path('logout/', views.user_logout, name='logout'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('admin-dashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('api/reports/', views.get_user_reports, name='get_reports'),
    # Admin management URLs (using 'manage' prefix to avoid conflict with Django admin)
    path('manage/users/', views.manage_users, name='manage_users'),
    path('manage/users/<int:user_id>/edit/', views.edit_user, name='edit_user'),
    path('manage/users/<int:user_id>/delete/', views.delete_user, name='delete_user'),
    path('manage/reports/', views.view_all_reports, name='view_all_reports'),
    path('manage/dropdowns/', views.manage_dropdowns, name='manage_dropdowns'),
    path('manage/dropdowns/add/', views.add_dropdown, name='add_dropdown'),
    path('manage/dropdowns/<int:dropdown_id>/edit/', views.edit_dropdown, name='edit_dropdown'),
    path('manage/dropdowns/<int:dropdown_id>/delete/', views.delete_dropdown, name='delete_dropdown'),
]


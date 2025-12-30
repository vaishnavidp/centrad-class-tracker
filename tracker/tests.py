from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.urls import reverse
from .models import DailyReport, UserProfile


class AuthenticationTestCase(TestCase):
    """Test user authentication functionality"""
    
    def setUp(self):
        """Set up test data"""
        self.client = Client()
        self.user = User.objects.create_user(
            username='testteacher',
            email='test@example.com',
            password='testpass123'
        )
    
    def test_login_page_loads(self):
        """Test that login page loads correctly"""
        response = self.client.get(reverse('login'))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'tracker/login.html')
    
    def test_user_can_login(self):
        """Test that user can login with correct credentials"""
        response = self.client.post(reverse('login'), {
            'username': 'testteacher',
            'password': 'testpass123'
        })
        self.assertEqual(response.status_code, 302)  # Redirect after login
    
    def test_dashboard_requires_login(self):
        """Test that dashboard requires authentication"""
        response = self.client.get(reverse('dashboard'))
        self.assertEqual(response.status_code, 302)  # Redirect to login
    
    def test_authenticated_user_can_access_dashboard(self):
        """Test that authenticated user can access dashboard"""
        self.client.login(username='testteacher', password='testpass123')
        response = self.client.get(reverse('dashboard'))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'tracker/dashboard.html')


class DailyReportTestCase(TestCase):
    """Test daily report functionality"""
    
    def setUp(self):
        """Set up test data"""
        self.user = User.objects.create_user(
            username='testteacher',
            password='testpass123'
        )
    
    def test_create_daily_report(self):
        """Test creating a daily report"""
        report = DailyReport.objects.create(
            user=self.user,
            report_date='2024-11-13',
            mode_of_work='school',
            school_name='npsKoramangala',
            general_notes='Test report',
            met_leadership='yes',
            materials_working='yes',
            checked_3d_printer='no'
        )
        self.assertEqual(report.user, self.user)
        self.assertEqual(report.school_name, 'npsKoramangala')
    
    def test_report_str_method(self):
        """Test report string representation"""
        report = DailyReport.objects.create(
            user=self.user,
            report_date='2024-11-13',
            mode_of_work='school',
            school_name='npsKoramangala',
            met_leadership='yes',
            materials_working='yes',
            checked_3d_printer='no'
        )
        expected = f"Report by {self.user.username} on 2024-11-13"
        self.assertEqual(str(report), expected)


class UserProfileTestCase(TestCase):
    """Test user profile functionality"""
    
    def setUp(self):
        """Set up test data"""
        self.user = User.objects.create_user(
            username='testteacher',
            password='testpass123'
        )
    
    def test_create_user_profile(self):
        """Test creating a user profile"""
        profile = UserProfile.objects.create(
            user=self.user,
            phone_number='1234567890',
            school='NPS Koramangala',
            designation='Teacher'
        )
        self.assertEqual(profile.user, self.user)
        self.assertEqual(profile.school, 'NPS Koramangala')
    
    def test_profile_str_method(self):
        """Test profile string representation"""
        profile = UserProfile.objects.create(
            user=self.user,
            school='NPS Koramangala'
        )
        expected = f"{self.user.username}'s Profile"
        self.assertEqual(str(profile), expected)







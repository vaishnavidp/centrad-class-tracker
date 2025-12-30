from django import forms
from django.contrib.auth import authenticate
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.models import User


class EmailOrTrainerIDLoginForm(forms.Form):
    """
    Custom login form that accepts email or trainer_id instead of username
    """
    
    username = forms.CharField(
        label='Email or Trainer ID',
        max_length=254,
        widget=forms.TextInput(attrs={
            'placeholder': 'Enter Email or Trainer ID',
            'class': 'form-input',
            'autofocus': True
        })
    )
    
    password = forms.CharField(
        label='Password',
        widget=forms.PasswordInput(attrs={
            'placeholder': 'Enter Password',
            'class': 'form-input'
        })
    )
    
    error_messages = {
        'invalid_login': 'Please enter a correct email/trainer ID and password. '
                        'Note that both fields may be case-sensitive.',
        'inactive': 'This account is inactive.',
        'not_approved': 'Your account is pending approval by an administrator. Please wait for approval before logging in.',
    }
    
    def __init__(self, request=None, *args, **kwargs):
        self.request = request
        self.user_cache = None
        super().__init__(*args, **kwargs)
    
    def clean(self):
        username = self.cleaned_data.get('username')
        password = self.cleaned_data.get('password')
        
        if username is not None and password:
            self.user_cache = authenticate(
                self.request,
                username=username,
                password=password
            )
            
            if self.user_cache is None:
                # Check if user exists but is not approved
                from .models import UserProfile
                try:
                    if '@' in username:
                        user_check = User.objects.get(email=username)
                    else:
                        profile_check = UserProfile.objects.select_related('user').get(trainer_id=username)
                        user_check = profile_check.user
                    
                    if user_check.check_password(password):
                        # Password is correct but authentication failed - check approval
                        if hasattr(user_check, 'profile') and not user_check.profile.is_approved:
                            raise forms.ValidationError(
                                self.error_messages['not_approved'],
                                code='not_approved',
                            )
                except (User.DoesNotExist, UserProfile.DoesNotExist):
                    pass
                
                raise forms.ValidationError(
                    self.error_messages['invalid_login'],
                    code='invalid_login',
                )
            else:
                if not self.user_cache.is_active:
                    raise forms.ValidationError(
                        self.error_messages['inactive'],
                        code='inactive',
                    )
                # Check if user is approved
                if hasattr(self.user_cache, 'profile') and not self.user_cache.profile.is_approved:
                    raise forms.ValidationError(
                        self.error_messages['not_approved'],
                        code='not_approved',
                    )
        
        return self.cleaned_data
    
    def get_user(self):
        return self.user_cache







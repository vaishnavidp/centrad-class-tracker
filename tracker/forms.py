from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from .models import UserProfile


class UserRegistrationForm(UserCreationForm):
    """Extended user registration form with additional fields"""
    
    first_name = forms.CharField(
        max_length=30,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'First Name',
            'class': 'form-input'
        })
    )
    
    last_name = forms.CharField(
        max_length=30,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Last Name',
            'class': 'form-input'
        })
    )
    
    email = forms.EmailField(
        required=True,
        widget=forms.EmailInput(attrs={
            'placeholder': 'Email Address',
            'class': 'form-input'
        })
    )
    
    trainer_id = forms.CharField(
        max_length=50,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Trainer ID (e.g., TR001)',
            'class': 'form-input'
        }),
        help_text='Enter your unique Trainer ID'
    )
    
    phone_number = forms.CharField(
        max_length=15,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Phone Number',
            'class': 'form-input'
        })
    )
    
    designation = forms.CharField(
        max_length=100,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Designation (e.g., Senior Trainer)',
            'class': 'form-input'
        })
    )
    
    profile_photo = forms.ImageField(
        required=False,
        widget=forms.FileInput(attrs={
            'class': 'form-input',
            'accept': 'image/*'
        }),
        help_text='Upload your profile photo (optional)'
    )

    class Meta:
        model = User
        fields = [
            'username', 'first_name', 'last_name', 'email',
            'password1', 'password2'
        ]
        widgets = {
            'username': forms.TextInput(attrs={
                'placeholder': 'Username',
                'class': 'form-input'
            }),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Customize password fields
        self.fields['password1'].widget.attrs.update({
            'placeholder': 'Password',
            'class': 'form-input'
        })
        self.fields['password2'].widget.attrs.update({
            'placeholder': 'Confirm Password',
            'class': 'form-input'
        })

    def clean_email(self):
        """Validate that email is unique"""
        email = self.cleaned_data.get('email')
        if User.objects.filter(email=email).exists():
            raise forms.ValidationError('This email address is already registered.')
        return email

    def clean_trainer_id(self):
        """Validate that trainer_id is unique"""
        trainer_id = self.cleaned_data.get('trainer_id')
        if UserProfile.objects.filter(trainer_id=trainer_id).exists():
            raise forms.ValidationError('This Trainer ID is already registered.')
        return trainer_id

    def save(self, commit=True):
        """Save user and create associated profile"""
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        user.first_name = self.cleaned_data['first_name']
        user.last_name = self.cleaned_data['last_name']
        
        if commit:
            user.save()
            # Get or create UserProfile (signal may have already created one)
            profile, created = UserProfile.objects.get_or_create(
                user=user,
                defaults={
                    'trainer_id': self.cleaned_data['trainer_id'],
                    'phone_number': self.cleaned_data['phone_number'],
                    'designation': self.cleaned_data['designation'],
                    'profile_photo': self.cleaned_data.get('profile_photo'),
                    'is_approved': False  # New users need admin approval
                }
            )
            # Update profile if it already existed (created by signal)
            if not created:
                profile.trainer_id = self.cleaned_data['trainer_id']
                profile.phone_number = self.cleaned_data['phone_number']
                profile.designation = self.cleaned_data['designation']
                if self.cleaned_data.get('profile_photo'):
                    profile.profile_photo = self.cleaned_data.get('profile_photo')
                # Don't override is_approved if it was auto-set for admin accounts
                if not (user.is_staff or user.is_superuser):
                    profile.is_approved = False
                profile.save()
        
        return user







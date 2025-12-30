from django.contrib.auth.backends import ModelBackend
from django.contrib.auth.models import User
from django.db.models import Q
from .models import UserProfile


class EmailOrTrainerIDBackend(ModelBackend):
    """
    Custom authentication backend that allows login with:
    - Email address
    - Trainer ID
    """
    
    def authenticate(self, request, username=None, password=None, **kwargs):
        """
        Authenticate user using email or trainer_id
        """
        if username is None:
            return None
        
        try:
            # Try to find user by email first
            if '@' in username:
                user = User.objects.get(email=username)
            else:
                # Try to find by trainer_id
                profile = UserProfile.objects.select_related('user').get(trainer_id=username)
                user = profile.user
            
            # Check password
            if user.check_password(password):
                # Check if user is approved (if they have a profile)
                if hasattr(user, 'profile'):
                    if not user.profile.is_approved:
                        # User is not approved, return None to prevent login
                        return None
                return user
            
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            # No user found with this email or trainer_id
            return None
        except User.MultipleObjectsReturned:
            # Multiple users with same email (shouldn't happen if properly validated)
            return None
        
        return None
    
    def get_user(self, user_id):
        """
        Get user by ID
        """
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None







from django.apps import AppConfig


class TrackerConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'tracker'

    def ready(self):
        # Import signal handlers when the app is ready
        from django.contrib.auth.models import User
        from django.db.models.signals import post_save
        from django.dispatch import receiver
        from .models import UserProfile

        @receiver(post_save, sender=User)
        def create_user_profile(sender, instance, created, **kwargs):
            """Create a UserProfile automatically when a new User is created"""
            if created:
                # Auto-approve admin accounts (staff/superuser)
                is_approved = instance.is_staff or instance.is_superuser
                UserProfile.objects.get_or_create(
                    user=instance,
                    defaults={
                        'trainer_id': f'TMP{instance.id:04d}',
                        'designation': 'Not Set',
                        'is_approved': is_approved
                    }
                )
            else:
                # Update approval status if user becomes staff/superuser
                if hasattr(instance, 'profile'):
                    if (instance.is_staff or instance.is_superuser) and not instance.profile.is_approved:
                        instance.profile.is_approved = True
                        instance.profile.save(update_fields=['is_approved'])




from django.contrib.auth.models import User
from django.db import models


class Profile(models.Model):
    ACCOUNT_TYPES = [
        ('developer', 'Developer'),
        ('organization', 'Organization'),
    ]

    ORGANIZATION_TYPES = [
        ('company', 'Company'),
        ('investor', 'Investor'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPES
    )

    organization_type = models.CharField(
        max_length=20,
        choices=ORGANIZATION_TYPES,
        blank=True,
        null=True
    )

    full_name = models.CharField(max_length=150, blank=True)
    company_name = models.CharField(max_length=200, blank=True)

    # Developer professional profile
    profile_picture = models.ImageField(
        upload_to='profile_pictures/',
        blank=True,
        null=True
    )

    headline = models.CharField(max_length=200, blank=True)
    bio = models.TextField(max_length=500, blank=True)
    location = models.CharField(max_length=150, blank=True)
    skills = models.TextField(
        blank=True,
        help_text='Enter skills separated by commas.'
    )

    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user.username} - {self.account_type}'

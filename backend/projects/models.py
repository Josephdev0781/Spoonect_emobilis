
from django.conf import settings
from django.db import models


class Project(models.Model):
    CATEGORIES = [
        ('web', 'Web Development'),
        ('mobile', 'Mobile Development'),
        ('ai', 'Artificial Intelligence'),
        ('data', 'Data Science'),
        ('desktop', 'Desktop Applications'),
        ('other', 'Other'),
    ]

    developer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects'
    )

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(
        max_length=30,
        choices=CATEGORIES,
        default='other'
    )
    technologies = models.TextField()
    github_url = models.URLField(blank=True)
    live_demo_url = models.URLField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

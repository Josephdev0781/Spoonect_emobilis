
from rest_framework import serializers
from .models import Project


class ProjectSerializer(serializers.ModelSerializer):
    developer_id = serializers.IntegerField(source='developer.id', read_only=True)
    developer_name = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'description',
            'category',
            'technologies',
            'github_url',
            'live_demo_url',
            'developer_id',
            'developer_name',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'developer_id',
            'developer_name',
            'created_at',
            'updated_at',
        ]

    def get_developer_name(self, obj):
        profile = getattr(obj.developer, 'profile', None)

        if profile:
            return profile.full_name or obj.developer.username

        return obj.developer.username

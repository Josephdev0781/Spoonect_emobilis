
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import Project
from .serializers import ProjectSerializer


class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        # All users can discover published projects.
        if self.request.user.is_authenticated:
            return Project.objects.select_related(
                'developer', 'developer__profile'
            ).all()

        return Project.objects.select_related(
            'developer', 'developer__profile'
        ).all()

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        user = self.request.user

        if not hasattr(user, 'profile') or user.profile.account_type != 'developer':
            raise PermissionDenied('Only developers can publish projects.')

        membership = getattr(user, 'membership', None)

        if not membership or not membership.is_active:
            raise PermissionDenied(
                'An active Premium membership is required to publish projects.'
            )

        serializer.save(developer=user)


class MyProjectsView(generics.ListAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            developer=self.request.user
        ).order_by('-created_at')


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            developer=self.request.user
        )

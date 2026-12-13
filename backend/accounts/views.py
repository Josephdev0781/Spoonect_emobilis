
from django.contrib.auth import (
    authenticate, get_user_model, login, logout,
    update_session_auth_hash,
)
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db.models import Q, Count
from django.db.models.functions import TruncMonth
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect

from rest_framework import generics, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from dateutil.relativedelta import relativedelta

from .models import Profile
from .serializers import (
    RegisterSerializer,
    DeveloperProfileSerializer,
    PublicDeveloperProfileSerializer,
)

from projects.models import Project
from memberships.models import Membership


User = get_user_model()


def get_user_data(user):
    profile = getattr(user, 'profile', None)
    membership = getattr(user, 'membership', None)

    is_premium = (
        membership is not None
        and membership.is_active
    )

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "account_type": (
            profile.account_type if profile else 'admin'
        ),
        "organization_type": (
            profile.organization_type if profile else None
        ),
        "full_name": profile.full_name if profile else '',
        "company_name": profile.company_name if profile else '',
        "headline": profile.headline if profile else '',
        "bio": profile.bio if profile else '',
        "location": profile.location if profile else '',
        "skills": profile.skills if profile else '',
        "profile_picture": (
            profile.profile_picture.url
            if profile and profile.profile_picture else None
        ),
        "github_url": profile.github_url if profile else '',
        "linkedin_url": profile.linkedin_url if profile else '',
        "portfolio_url": profile.portfolio_url if profile else '',
        "is_staff": user.is_staff,
        "is_premium": is_premium,
        "membership_start_date": (
            membership.start_date.isoformat()
            if membership and membership.start_date else None
        ),
        "membership_expiry_date": (
            membership.expiry_date.isoformat()
            if membership and membership.expiry_date else None
        ),
    }


# Registration
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# Provide CSRF cookie to React
@ensure_csrf_cookie
def csrf_token_view(request):
    return JsonResponse({"detail": "CSRF cookie set"})


# Login
@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        identifier = request.data.get("identifier", "").strip()
        password = request.data.get("password", "")

        if not identifier or not password:
            return Response(
                {"detail": "Email/username and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        matching_users = User.objects.filter(
            Q(username__iexact=identifier) |
            Q(email__iexact=identifier)
        ).distinct()

        if matching_users.count() != 1:
            return Response(
                {"detail": "Invalid email/username or password."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_record = matching_users.first()

        user = authenticate(
            request,
            username=user_record.username,
            password=password
        )

        if user is None:
            return Response(
                {"detail": "Invalid email/username or password."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.is_active:
            return Response(
                {"detail": "This account is inactive."},
                status=status.HTTP_403_FORBIDDEN
            )

        login(request, user)

        return Response({
            "detail": "Login successful.",
            "user": get_user_data(user)
        })


# Current logged-in user
class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(get_user_data(request.user))


# Public developer profile
class PublicDeveloperProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, user_id):
        profile = get_object_or_404(
            Profile.objects.select_related('user'),
            user_id=user_id,
            account_type='developer'
        )

        serializer = PublicDeveloperProfileSerializer(
            profile,
            context={'request': request}
        )

        return Response(serializer.data)


# Developer edits their own professional profile
class DeveloperProfileView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_developer_profile(self, request):
        if not hasattr(request.user, 'profile'):
            return None

        profile = request.user.profile

        if profile.account_type != 'developer':
            return None

        return profile

    def get(self, request):
        profile = self.get_developer_profile(request)

        if profile is None:
            return Response(
                {"detail": "Only developers can access this profile."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = DeveloperProfileSerializer(
            profile,
            context={'request': request}
        )

        return Response(serializer.data)

    def patch(self, request):
        profile = self.get_developer_profile(request)

        if profile is None:
            return Response(
                {"detail": "Only developers can edit developer profiles."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = DeveloperProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            "detail": "Profile updated successfully.",
            "profile": serializer.data
        })

    def put(self, request):
        profile = self.get_developer_profile(request)

        if profile is None:
            return Response(
                {"detail": "Only developers can edit developer profiles."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = DeveloperProfileSerializer(
            profile,
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            "detail": "Profile updated successfully.",
            "profile": serializer.data
        })


# Admin Dashboard API
class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()

        total_users = User.objects.count()

        total_developers = Profile.objects.filter(
            account_type='developer'
        ).count()

        total_organizations = Profile.objects.filter(
            account_type='organization'
        ).count()

        total_companies = Profile.objects.filter(
            organization_type='company'
        ).count()

        total_investors = Profile.objects.filter(
            organization_type='investor'
        ).count()

        total_projects = Project.objects.count()

        project_categories = list(
            Project.objects.values('category')
            .annotate(total=Count('id'))
            .order_by('-total')
        )

        memberships = Membership.objects.all()

        active_memberships = sum(
            1 for membership in memberships
            if membership.is_active
        )

        expired_memberships = memberships.filter(
            payment_status='completed',
            expiry_date__isnull=False,
            expiry_date__lte=now
        ).count()

        pending_memberships = memberships.filter(
            payment_status='pending'
        ).count()

        failed_memberships = memberships.filter(
            payment_status='failed'
        ).count()

        start_month = (
            now.replace(day=1) - relativedelta(months=5)
        )

        monthly_data = (
            User.objects.filter(date_joined__gte=start_month)
            .annotate(month=TruncMonth('date_joined'))
            .values('month')
            .annotate(total=Count('id'))
            .order_by('month')
        )

        monthly_counts = {
            item['month'].strftime('%Y-%m'): item['total']
            for item in monthly_data
        }

        registration_trends = []

        for i in range(6):
            month = start_month + relativedelta(months=i)
            key = month.strftime('%Y-%m')

            registration_trends.append({
                'month': month.strftime('%b %Y'),
                'registrations': monthly_counts.get(key, 0)
            })

        recent_users = []

        users = User.objects.select_related(
            'profile'
        ).order_by('-date_joined')[:10]

        for user in users:
            profile = getattr(user, 'profile', None)

            recent_users.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'account_type': (
                    profile.account_type if profile else 'unknown'
                ),
                'display_name': (
                    profile.company_name
                    if profile and profile.company_name
                    else profile.full_name
                    if profile and profile.full_name
                    else user.username
                ),
                'date_joined': user.date_joined.isoformat(),
                'is_active': user.is_active,
            })

        recent_projects = []

        projects = Project.objects.select_related(
            'developer',
            'developer__profile'
        ).order_by('-created_at')[:10]

        for project in projects:
            developer_profile = getattr(
                project.developer,
                'profile',
                None
            )

            recent_projects.append({
                'id': project.id,
                'title': project.title,
                'category': project.category,
                'developer': (
                    developer_profile.full_name
                    if developer_profile and developer_profile.full_name
                    else project.developer.username
                ),
                'developer_id': project.developer_id,
                'created_at': project.created_at.isoformat(),
            })

        return Response({
            'overview': {
                'total_users': total_users,
                'total_developers': total_developers,
                'total_organizations': total_organizations,
                'total_companies': total_companies,
                'total_investors': total_investors,
                'total_projects': total_projects,
            },
            'memberships': {
                'total': memberships.count(),
                'active': active_memberships,
                'expired': expired_memberships,
                'pending': pending_memberships,
                'failed': failed_memberships,
            },
            'project_categories': project_categories,
            'registration_trends': registration_trends,
            'recent_users': recent_users,
            'recent_projects': recent_projects,
        })


# Admin User Management API
class AdminUserListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        search = request.query_params.get('search', '').strip()
        account_type = request.query_params.get(
            'account_type', 'all'
        ).lower()

        users = User.objects.select_related(
            'profile'
        ).prefetch_related(
            'membership'
        ).order_by('-date_joined')

        if search:
            users = users.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search) |
                Q(profile__full_name__icontains=search) |
                Q(profile__company_name__icontains=search)
            )

        if account_type == 'developer':
            users = users.filter(profile__account_type='developer')

        elif account_type == 'company':
            users = users.filter(
                profile__account_type='organization',
                profile__organization_type='company'
            )

        elif account_type == 'investor':
            users = users.filter(
                profile__account_type='organization',
                profile__organization_type='investor'
            )

        elif account_type == 'admin':
            users = users.filter(
                Q(is_staff=True) |
                Q(is_superuser=True) |
                Q(profile__isnull=True)
            )

        elif account_type != 'all':
            return Response(
                {'detail': 'Invalid account type filter.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        results = []

        for user in users:
            profile = getattr(user, 'profile', None)
            membership = getattr(user, 'membership', None)

            if profile and profile.account_type == 'organization':
                user_type = profile.organization_type
            elif profile:
                user_type = profile.account_type
            else:
                user_type = 'admin'

            results.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'display_name': (
                    profile.company_name
                    if profile and profile.company_name
                    else profile.full_name
                    if profile and profile.full_name
                    else user.username
                ),
                'account_type': user_type,
                'is_active': user.is_active,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
                'date_joined': user.date_joined.isoformat(),
                'last_login': (
                    user.last_login.isoformat()
                    if user.last_login else None
                ),
                'is_premium': (
                    membership.is_active if membership else False
                ),
            })

        return Response({
            'total': len(results),
            'users': results
        })


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        if user.is_staff or user.is_superuser:
            return Response(
                {'detail': 'Administrator accounts cannot be modified here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if 'is_active' not in request.data:
            return Response(
                {'detail': 'The is_active field is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        new_status = request.data.get('is_active')

        if not isinstance(new_status, bool):
            return Response(
                {'detail': 'is_active must be true or false.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.id == request.user.id and not new_status:
            return Response(
                {'detail': 'You cannot deactivate your own account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = new_status
        user.save(update_fields=['is_active'])

        return Response({
            'detail': (
                'Account activated successfully.'
                if new_status else
                'Account deactivated successfully.'
            ),
            'user_id': user.id,
            'is_active': user.is_active
        })

    def delete(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        if user.id == request.user.id:
            return Response(
                {'detail': 'You cannot delete your own account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.is_staff or user.is_superuser:
            return Response(
                {'detail': 'Administrator accounts cannot be deleted here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        username = user.username
        user.delete()

        return Response({
            'detail': f'Account {username} deleted successfully.'
        })




# Change the authenticated user's password
@method_decorator(csrf_protect, name="dispatch")
class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        current_password = request.data.get('current_password', '')
        new_password = request.data.get('new_password', '')
        confirm_password = request.data.get('confirm_password', '')

        if not current_password or not new_password or not confirm_password:
            return Response(
                {'detail': 'All password fields are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = request.user

        if not user.check_password(current_password):
            return Response(
                {'detail': 'Your current password is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_password != confirm_password:
            return Response(
                {'detail': 'The new passwords do not match.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if current_password == new_password:
            return Response(
                {'detail': 'Your new password must be different from the current password.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            validate_password(new_password, user=user)
        except ValidationError as error:
            return Response(
                {'detail': list(error.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save(update_fields=['password'])

        # Keep the current session authenticated after changing the password.
        update_session_auth_hash(request, user)

        return Response({'detail': 'Your password has been changed successfully.'})


# Permanently delete the authenticated user's account
@method_decorator(csrf_protect, name="dispatch")
class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        password = request.data.get('password', '')

        if not password:
            return Response(
                {'detail': 'Your password is required to delete your account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = request.user

        if not user.check_password(password):
            return Response(
                {'detail': 'The password you entered is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Sign out before deleting the account and its related records.
        logout(request)
        user.delete()

        return Response({'detail': 'Your SPOONECT account has been permanently deleted.'})


# Logout
@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({"detail": "Logged out successfully."})

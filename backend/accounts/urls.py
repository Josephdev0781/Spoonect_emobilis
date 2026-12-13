from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    CurrentUserView,
    LogoutView,
    csrf_token_view,
    PublicDeveloperProfileView,
    DeveloperProfileView,
    ChangePasswordView,
    DeleteAccountView,
    AdminDashboardView,
    AdminUserListView,
    AdminUserDetailView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('csrf/', csrf_token_view, name='csrf-token'),

    # Account security
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('delete-account/', DeleteAccountView.as_view(), name='delete-account'),

    # Developer profiles
    path(
        'developers/<int:user_id>/',
        PublicDeveloperProfileView.as_view(),
        name='public-developer-profile'
    ),
    path(
        'profile/',
        DeveloperProfileView.as_view(),
        name='developer-profile'
    ),

    # Admin dashboard
    path(
        'admin/dashboard/',
        AdminDashboardView.as_view(),
        name='admin-dashboard'
    ),

    # Admin user management
    path(
        'admin/users/',
        AdminUserListView.as_view(),
        name='admin-users'
    ),
    path(
        'admin/users/<int:user_id>/',
        AdminUserDetailView.as_view(),
        name='admin-user-detail'
    ),
]

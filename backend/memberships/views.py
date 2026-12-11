
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Membership


@method_decorator(csrf_protect, name='dispatch')
class SubscribeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if not hasattr(user, 'profile') or user.profile.account_type != 'developer':
            return Response(
                {"detail": "Only developers can subscribe to Premium."},
                status=status.HTTP_403_FORBIDDEN
            )

        membership, created = Membership.objects.get_or_create(
            user=user
        )

        if membership.is_active:
            return Response(
                {"detail": "You already have an active Premium membership."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Academic demo: simulate successful KSh 300 payment.
        membership.amount = 300.00
        membership.activate()

        return Response({
            "detail": "Payment successful. Premium membership activated.",
            "is_premium": membership.is_active,
            "amount": str(membership.amount),
            "start_date": membership.start_date.isoformat(),
            "expiry_date": membership.expiry_date.isoformat()
        }, status=status.HTTP_200_OK)

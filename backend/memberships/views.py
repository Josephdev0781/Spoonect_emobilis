
import re
from decimal import Decimal
from uuid import uuid4

from django.db import transaction
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Membership, MpesaPayment


def normalize_phone_number(phone):
    phone = re.sub(r'[\s\-+]', '', str(phone))

    if phone.startswith('0') and len(phone) == 10:
        phone = '254' + phone[1:]

    elif phone.startswith('7') or phone.startswith('1'):
        phone = '254' + phone

    if not re.fullmatch(r'254[17]\d{8}', phone):
        raise ValueError(
            'Enter a valid Kenyan mobile number, e.g. 0712345678.'
        )

    return phone


def is_developer(user):
    return (
        hasattr(user, 'profile')
        and user.profile.account_type == 'developer'
    )


class SubscribeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if not is_developer(user):
            return Response(
                {'detail': 'Only developers can subscribe to Premium.'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            phone = normalize_phone_number(
                request.data.get('phone_number', '')
            )
        except ValueError as error:
            return Response(
                {'detail': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            membership, _ = Membership.objects.get_or_create(user=user)

            membership = Membership.objects.select_for_update().get(
                pk=membership.pk
            )

            if membership.is_active:
                return Response(
                    {'detail': 'You already have an active Premium membership.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            pending = MpesaPayment.objects.filter(
                user=user,
                status='pending'
            ).exists()

            if pending:
                return Response(
                    {
                        'detail': (
                            'You already have a pending demo payment. '
                            'Complete or cancel it before trying again.'
                        )
                    },
                    status=status.HTTP_409_CONFLICT
                )

            payment = MpesaPayment.objects.create(
                user=user,
                membership=membership,
                amount=Decimal('300.00'),
                phone_number=phone,
                checkout_request_id=f'DEMO-{uuid4().hex.upper()}',
                merchant_request_id=f'SPOONECT-{uuid4().hex[:12].upper()}',
                status='pending',
                result_description='Demo payment awaiting confirmation.'
            )

        return Response(
            {
                'detail': 'Demo payment created. Confirm to simulate success.',
                'payment_id': payment.id,
                'checkout_request_id': payment.checkout_request_id,
                'phone_number': payment.phone_number,
                'amount': str(payment.amount),
                'status': payment.status,
                'simulation': True,
            },
            status=status.HTTP_201_CREATED
        )


class ConfirmDemoPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, payment_id):
        user = request.user

        if not is_developer(user):
            return Response(
                {'detail': 'Only developers can subscribe to Premium.'},
                status=status.HTTP_403_FORBIDDEN
            )

        with transaction.atomic():
            try:
                payment = MpesaPayment.objects.select_for_update().get(
                    pk=payment_id,
                    user=user
                )
            except MpesaPayment.DoesNotExist:
                return Response(
                    {'detail': 'Payment not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )

            # Repeated confirmation must never extend membership again.
            if payment.status == 'completed':
                return Response({
                    'detail': 'This demo payment has already been confirmed.',
                    'status': 'completed',
                    'is_premium': payment.membership.is_active,
                    'expiry_date': payment.membership.expiry_date,
                })

            if payment.status != 'pending':
                return Response(
                    {'detail': 'This payment cannot be confirmed.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            membership = Membership.objects.select_for_update().get(
                pk=payment.membership_id
            )

            if membership.is_active:
                return Response(
                    {'detail': 'You already have an active Premium membership.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # This is a demonstration only. No Safaricom request is made.
            membership.amount = payment.amount
            membership.activate()

            payment.status = 'completed'
            payment.result_code = '0'
            payment.result_description = (
                'Demo payment successful. No real money was transferred.'
            )
            payment.mpesa_receipt_number = (
                f'DEMO-{uuid4().hex[:10].upper()}'
            )
            payment.save()

        return Response({
            'detail': 'Demo payment successful. Premium is now active.',
            'payment_id': payment.id,
            'amount': str(payment.amount),
            'status': 'completed',
            'receipt_number': payment.mpesa_receipt_number,
            'is_premium': membership.is_active,
            'start_date': membership.start_date,
            'expiry_date': membership.expiry_date,
            'simulation': True,
        }, status=status.HTTP_200_OK)


class PaymentStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, checkout_id):
        try:
            payment = MpesaPayment.objects.select_related(
                'membership'
            ).get(
                checkout_request_id=checkout_id,
                user=request.user
            )
        except MpesaPayment.DoesNotExist:
            return Response(
                {'detail': 'Payment not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            'payment_id': payment.id,
            'status': payment.status,
            'amount': str(payment.amount),
            'receipt_number': payment.mpesa_receipt_number,
            'result_description': payment.result_description,
            'is_premium': (
                payment.membership.is_active
                if payment.membership else False
            ),
            'simulation': True,
        })

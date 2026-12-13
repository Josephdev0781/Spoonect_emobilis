
from django.urls import path

from .views import (
    SubscribeView,
    ConfirmDemoPaymentView,
    PaymentStatusView,
)

urlpatterns = [
    path('subscribe/', SubscribeView.as_view(), name='subscribe'),

    path(
        'confirm/<int:payment_id>/',
        ConfirmDemoPaymentView.as_view(),
        name='confirm-demo-payment'
    ),

    path(
        'status/<str:checkout_id>/',
        PaymentStatusView.as_view(),
        name='payment-status'
    ),
]

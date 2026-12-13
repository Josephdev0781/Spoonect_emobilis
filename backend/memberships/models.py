
from django.conf import settings
from django.db import models
from django.utils import timezone
from dateutil.relativedelta import relativedelta


class Membership(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='membership'
    )

    amount = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=300.00
    )

    payment_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('completed', 'Completed'),
            ('failed', 'Failed'),
        ],
        default='pending'
    )

    start_date = models.DateTimeField(null=True, blank=True)
    expiry_date = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_active(self):
        return (
            self.payment_status == 'completed'
            and self.expiry_date is not None
            and self.expiry_date > timezone.now()
        )

    def activate(self):
        self.payment_status = 'completed'
        self.start_date = timezone.now()
        self.expiry_date = self.start_date + relativedelta(months=6)
        self.save(update_fields=[
            'payment_status',
            'start_date',
            'expiry_date'
        ])

    def __str__(self):
        return f'{self.user.username} - {self.payment_status}'


class MpesaPayment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mpesa_payments'
    )

    membership = models.ForeignKey(
        Membership,
        on_delete=models.CASCADE,
        related_name='payments',
        null=True,
        blank=True
    )

    amount = models.DecimalField(max_digits=8, decimal_places=2, default=300.00)
    phone_number = models.CharField(max_length=15)

    merchant_request_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    checkout_request_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True
    )

    mpesa_receipt_number = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True
    )

    result_code = models.CharField(max_length=20, blank=True)
    result_description = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    callback_payload = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.username} - KSh {self.amount} - {self.status}'

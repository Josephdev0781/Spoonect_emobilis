
from django.contrib.auth.models import User
from django.db import transaction
from django.utils.text import slugify
from rest_framework import serializers

from .models import Profile


class RegisterSerializer(serializers.Serializer):
    account_type = serializers.ChoiceField(
        choices=['developer', 'organization']
    )

    organization_type = serializers.ChoiceField(
        choices=['company', 'investor'],
        required=False,
        allow_null=True
    )

    full_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True
    )

    username = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True
    )

    company_name = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True
    )

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        value = value.strip().lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )

        return value

    def validate(self, data):
        account_type = data.get('account_type')
        organization_type = data.get('organization_type')

        full_name = data.get('full_name', '').strip()
        username = data.get('username', '').strip()
        company_name = data.get('company_name', '').strip()
        password = data.get('password', '')

        if len(password) < 8:
            raise serializers.ValidationError({
                'password': 'Password must contain at least 8 characters.'
            })

        if account_type == 'developer':
            if not full_name:
                raise serializers.ValidationError({
                    'full_name': 'Full name is required.'
                })

            if not username:
                raise serializers.ValidationError({
                    'username': 'Username is required.'
                })

            if User.objects.filter(username__iexact=username).exists():
                raise serializers.ValidationError({
                    'username': 'This username is already taken.'
                })

            data['organization_type'] = None

        elif account_type == 'organization':
            if not organization_type:
                raise serializers.ValidationError({
                    'organization_type': 'Select company or investor.'
                })

            if organization_type == 'company' and not company_name:
                raise serializers.ValidationError({
                    'company_name': 'Company name is required.'
                })

            if organization_type == 'investor' and not full_name:
                raise serializers.ValidationError({
                    'full_name': 'Full name is required.'
                })

        data['full_name'] = full_name
        data['username'] = username
        data['company_name'] = company_name

        return data

    def generate_username(self, email):
        base_username = slugify(email.split('@')[0]) or 'organization'
        base_username = base_username[:140]

        username = base_username
        counter = 1

        while User.objects.filter(username__iexact=username).exists():
            suffix = str(counter)
            username = f'{base_username[:150 - len(suffix)]}{suffix}'
            counter += 1

        return username

    @transaction.atomic
    def create(self, validated_data):
        account_type = validated_data['account_type']
        organization_type = validated_data.get('organization_type')
        email = validated_data['email']
        password = validated_data['password']

        if account_type == 'developer':
            username = validated_data['username']
        else:
            username = self.generate_username(email)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        Profile.objects.create(
            user=user,
            account_type=account_type,
            organization_type=organization_type,
            full_name=validated_data.get('full_name', ''),
            company_name=validated_data.get('company_name', '')
        )

        return user

    def to_representation(self, instance):
        profile = instance.profile

        return {
            'id': instance.id,
            'username': instance.username,
            'email': instance.email,
            'account_type': profile.account_type,
            'organization_type': profile.organization_type,
            'full_name': profile.full_name,
            'company_name': profile.company_name
        }


class DeveloperProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = [
            'full_name',
            'profile_picture',
            'headline',
            'bio',
            'location',
            'skills',
            'github_url',
            'linkedin_url',
            'portfolio_url',
        ]


class PublicDeveloperProfileSerializer(serializers.ModelSerializer):
    developer_id = serializers.IntegerField(
        source='user.id',
        read_only=True
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Profile
        fields = [
            'developer_id',
            'username',
            'full_name',
            'profile_picture',
            'headline',
            'bio',
            'location',
            'skills',
            'github_url',
            'linkedin_url',
            'portfolio_url',
        ]

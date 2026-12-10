import re

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()
PHONE_RE = re.compile(r"^\+?[0-9]{7,15}$")


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "full_name", "email", "phone", "role", "address", "created_at"]
        read_only_fields = ["id", "email", "role", "created_at"]

    def validate_phone(self, value):
        if value and not PHONE_RE.match(value):
            raise serializers.ValidationError("Enter a valid phone number (7-15 digits).")
        return value


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["full_name", "email", "phone", "address", "password"]

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_phone(self, value):
        if value and not PHONE_RE.match(value):
            raise serializers.ValidationError("Enter a valid phone number (7-15 digits).")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        # Public registration ALWAYS creates a citizen. Admins are created by the seed command / django-admin.
        return User.objects.create_user(role=User.Role.CITIZEN, **validated_data)


class LoginSerializer(TokenObtainPairSerializer):
    """JWT login. Optional 'portal' field ('admin' or 'citizen') makes each login page
    accept only its own role."""

    portal = serializers.ChoiceField(choices=["admin", "citizen"], required=False, write_only=True)

    def validate(self, attrs):
        portal = attrs.pop("portal", None)
        data = super().validate(attrs)  # raises 401 for wrong credentials
        role = self.user.role
        if portal == "admin" and role != "ADMIN":
            raise serializers.ValidationError({"detail": "This account is not an administrator."})
        if portal == "citizen" and role != "CITIZEN":
            raise serializers.ValidationError({"detail": "Administrators must use the admin login page."})
        data["user"] = UserSerializer(self.user).data
        return data

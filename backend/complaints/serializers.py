from rest_framework import serializers

from departments.models import Department

from .models import Complaint, ComplaintStatusHistory


class StatusHistorySerializer(serializers.ModelSerializer):
    updated_by_name = serializers.CharField(source="updated_by.full_name", read_only=True, default="")

    class Meta:
        model = ComplaintStatusHistory
        fields = ["id", "previous_status", "new_status", "remarks", "updated_by_name", "created_at"]


class ComplaintSerializer(serializers.ModelSerializer):
    """Read serializer used for lists and details."""
    department_name = serializers.CharField(source="department.department_name", read_only=True, default=None)
    citizen_name = serializers.CharField(source="citizen.full_name", read_only=True)
    feedback_submitted = serializers.SerializerMethodField()
    can_give_feedback = serializers.SerializerMethodField()

    class Meta:
        model = Complaint
        fields = [
            "id", "unique_complaint_id", "title", "description", "predicted_category", "category_confidence",
            "priority", "priority_reason", "department", "department_name", "address", "latitude", "longitude",
            "optional_image", "status", "is_demo", "citizen_name", "created_at", "updated_at", "resolved_at",
            "feedback_submitted", "can_give_feedback",
        ]

    def get_feedback_submitted(self, obj):
        return hasattr(obj, "feedback")

    def get_can_give_feedback(self, obj):
        request = self.context.get("request")
        return bool(
            request and request.user == obj.citizen and not hasattr(obj, "feedback")
            and obj.status in (Complaint.Status.RESOLVED, Complaint.Status.CLOSED)
        )


class ComplaintCreateSerializer(serializers.Serializer):
    title = serializers.CharField(min_length=5, max_length=150)
    description = serializers.CharField(min_length=15, max_length=2000)
    address = serializers.CharField(min_length=5, max_length=255)
    latitude = serializers.DecimalField(max_digits=9, decimal_places=6, required=False, allow_null=True,
                                        min_value=-90, max_value=90)
    longitude = serializers.DecimalField(max_digits=9, decimal_places=6, required=False, allow_null=True,
                                         min_value=-180, max_value=180)
    optional_image = serializers.ImageField(required=False, allow_null=True)

    def validate_optional_image(self, f):
        from django.conf import settings
        if f and f.size > settings.MAX_IMAGE_MB * 1024 * 1024:
            raise serializers.ValidationError(f"Image must be smaller than {settings.MAX_IMAGE_MB} MB.")
        return f

    def validate(self, data):
        if (data.get("latitude") is None) != (data.get("longitude") is None):
            raise serializers.ValidationError("Provide both latitude and longitude, or neither.")
        return data


class ComplaintAdminUpdateSerializer(serializers.Serializer):
    """Admin may correct category, priority or department (status has its own endpoint)."""
    predicted_category = serializers.ChoiceField(choices=Complaint.Category.choices, required=False)
    priority = serializers.ChoiceField(choices=Complaint.Priority.choices, required=False)
    department = serializers.PrimaryKeyRelatedField(queryset=Department.objects.all(), required=False)


class StatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Complaint.Status.choices)
    remarks = serializers.CharField(required=False, allow_blank=True, max_length=1000, default="")

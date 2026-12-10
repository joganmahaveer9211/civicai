from rest_framework import serializers

from complaints.models import Complaint

from .models import Feedback


class FeedbackSerializer(serializers.ModelSerializer):
    complaint_code = serializers.CharField(source="complaint.unique_complaint_id", read_only=True)
    complaint_title = serializers.CharField(source="complaint.title", read_only=True)
    citizen_name = serializers.CharField(source="citizen.full_name", read_only=True)
    complaint = serializers.PrimaryKeyRelatedField(queryset=Complaint.objects.all())

    class Meta:
        model = Feedback
        fields = ["id", "complaint", "complaint_code", "complaint_title", "citizen_name",
                  "rating", "comments", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate_complaint(self, complaint):
        user = self.context["request"].user
        if complaint.citizen_id != user.id:
            # same message as 'not found' so other people's complaint IDs are not revealed
            raise serializers.ValidationError("Invalid complaint.")
        if complaint.status not in (Complaint.Status.RESOLVED, Complaint.Status.CLOSED):
            raise serializers.ValidationError("Feedback is only allowed after the complaint is Resolved or Closed.")
        if Feedback.objects.filter(complaint=complaint).exists():
            raise serializers.ValidationError("Feedback has already been submitted for this complaint.")
        return complaint

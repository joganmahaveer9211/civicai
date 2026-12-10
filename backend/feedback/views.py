from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsCitizenRole

from .models import Feedback
from .serializers import FeedbackSerializer


class FeedbackViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, viewsets.GenericViewSet):
    """Citizens: create + list own feedback. Administrators: list all feedback."""
    serializer_class = FeedbackSerializer

    def get_permissions(self):
        return [IsCitizenRole()] if self.action == "create" else [IsAuthenticated()]

    def get_queryset(self):
        qs = Feedback.objects.select_related("complaint", "citizen")
        user = self.request.user
        return qs if user.role == "ADMIN" else qs.filter(citizen=user)

    def perform_create(self, serializer):
        serializer.save(citizen=self.request.user)

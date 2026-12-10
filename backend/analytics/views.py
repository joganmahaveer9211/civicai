"""Admin-only analytics. Every number comes from a database query - nothing is hard-coded."""
from django.db.models import Avg, Count
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from complaints.models import Complaint
from complaints.serializers import ComplaintSerializer
from feedback.models import Feedback


def distribution(field, choices=None):
    counts = dict(Complaint.objects.values_list(field).annotate(n=Count("id")))
    if choices:  # include zero-count options so charts have a stable shape
        return [{"name": c, "count": counts.get(c, 0)} for c in choices]
    return [{"name": str(k) if k else "Unassigned", "count": v} for k, v in counts.items()]


class DashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Complaint.objects.all()
        S = Complaint.Status
        avg = Feedback.objects.aggregate(a=Avg("rating"))["a"]
        return Response({
            "total": qs.count(),
            "pending": qs.filter(status__in=[S.SUBMITTED, S.UNDER_REVIEW]).count(),
            "in_progress": qs.filter(status=S.IN_PROGRESS).count(),
            "resolved": qs.filter(status__in=[S.RESOLVED, S.CLOSED]).count(),
            "high_priority": qs.filter(priority=Complaint.Priority.HIGH).count(),
            "critical_priority": qs.filter(priority=Complaint.Priority.CRITICAL).count(),
            "feedback_count": Feedback.objects.count(),
            "average_rating": round(avg, 2) if avg is not None else None,
            "recent_complaints": ComplaintSerializer(
                qs.select_related("department", "citizen")[:8], many=True, context={"request": request}).data,
        })


class ChartsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return Response({
            "total": Complaint.objects.count(),
            "by_category": distribution("predicted_category", [c for c, _ in Complaint.Category.choices]),
            "by_priority": distribution("priority", [c for c, _ in Complaint.Priority.choices]),
            "by_status": distribution("status", [c for c, _ in Complaint.Status.choices]),
            "by_department": distribution("department__department_name"),
        })


class MapDataView(APIView):
    """Only complaints that have coordinates are returned."""
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Complaint.objects.exclude(latitude__isnull=True).exclude(longitude__isnull=True)
        if request.query_params.get("category"):
            qs = qs.filter(predicted_category=request.query_params["category"])
        if request.query_params.get("priority"):
            qs = qs.filter(priority=request.query_params["priority"])
        data = [{
            "id": c.id, "unique_complaint_id": c.unique_complaint_id, "title": c.title,
            "category": c.predicted_category, "priority": c.priority, "status": c.status,
            "latitude": float(c.latitude), "longitude": float(c.longitude),
        } for c in qs]
        return Response(data)

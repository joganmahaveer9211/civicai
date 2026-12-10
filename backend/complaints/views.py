from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Count, Q
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdminRole, IsCitizenRole
from ml_engine.predictor import ModelNotTrained

from .models import Complaint
from .serializers import (ComplaintAdminUpdateSerializer, ComplaintCreateSerializer, ComplaintSerializer,
                          StatusHistorySerializer, StatusUpdateSerializer)
from .services import change_status, create_complaint, department_for


def apply_filters(qs, params):
    """Search + filters (used by admin 'All Complaints' and citizen 'My Complaints')."""
    search = params.get("search")
    if search:
        qs = qs.filter(Q(title__icontains=search) | Q(description__icontains=search)
                       | Q(unique_complaint_id__icontains=search))
    for param, field in [("category", "predicted_category"), ("priority", "priority"),
                         ("department", "department_id"), ("status", "status")]:
        if params.get(param):
            qs = qs.filter(**{field: params[param]})
    return qs


class ComplaintViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                       viewsets.GenericViewSet):
    serializer_class = ComplaintSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Complaint.objects.select_related("department", "citizen").all()
        user = self.request.user
        if user.role != "ADMIN":
            qs = qs.filter(citizen=user)  # citizens can only ever see their own complaints (others -> 404)
        return apply_filters(qs, self.request.query_params)

    def get_permissions(self):
        if self.action == "create":
            return [IsCitizenRole()]
        if self.action in ("partial_update", "update_status"):
            return [IsAdminRole()]
        return [IsAuthenticated()]

    # POST /api/complaints/  (citizen submits; AI pipeline runs inside create_complaint)
    def create(self, request, *args, **kwargs):
        s = ComplaintCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        try:
            complaint = create_complaint(citizen=request.user, **s.validated_data)
        except ModelNotTrained as e:
            return Response({"detail": str(e)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(ComplaintSerializer(complaint, context={"request": request}).data,
                        status=status.HTTP_201_CREATED)

    # PATCH /api/complaints/<id>/  (admin: category / priority / department)
    def partial_update(self, request, pk=None):
        complaint = self.get_object()
        s = ComplaintAdminUpdateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        data = s.validated_data
        if "predicted_category" in data:
            complaint.predicted_category = data["predicted_category"]
            if "department" not in data:  # category corrected -> follow the mapping unless admin picks a department
                complaint.department = department_for(data["predicted_category"])
        if "priority" in data:
            complaint.priority = data["priority"]
            complaint.priority_reason = "Priority set manually by administrator."
        if "department" in data:
            complaint.department = data["department"]
        complaint.save()
        return Response(ComplaintSerializer(complaint, context={"request": request}).data)

    # POST /api/complaints/<id>/status/  (admin only)
    @action(detail=True, methods=["post"], url_path="status")
    def update_status(self, request, pk=None):
        complaint = self.get_object()
        s = StatusUpdateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        try:
            change_status(complaint=complaint, new_status=s.validated_data["status"],
                          remarks=s.validated_data["remarks"], admin_user=request.user)
        except DjangoValidationError as e:
            raise ValidationError({"status": e.messages})
        return Response(ComplaintSerializer(complaint, context={"request": request}).data)

    # GET /api/complaints/<id>/history/
    @action(detail=True, methods=["get"])
    def history(self, request, pk=None):
        complaint = self.get_object()
        return Response(StatusHistorySerializer(complaint.history.select_related("updated_by"), many=True).data)

    # GET /api/complaints/my/  (the logged-in user's own complaints)
    @action(detail=False, methods=["get"])
    def my(self, request):
        qs = apply_filters(Complaint.objects.filter(citizen=request.user).select_related("department", "citizen"),
                           request.query_params)
        page = self.paginate_queryset(qs)
        ser = ComplaintSerializer(page if page is not None else qs, many=True, context={"request": request})
        return self.get_paginated_response(ser.data) if page is not None else Response(ser.data)

    # GET /api/complaints/my/summary/  (citizen dashboard numbers)
    @action(detail=False, methods=["get"], url_path="my/summary")
    def my_summary(self, request):
        qs = Complaint.objects.filter(citizen=request.user)
        by_status = dict(qs.values_list("status").annotate(n=Count("id")))
        recent = ComplaintSerializer(qs[:5], many=True, context={"request": request}).data
        return Response({
            "total": qs.count(),
            "by_status": {s: by_status.get(s, 0) for s, _ in Complaint.Status.choices},
            "recent": recent,
        })

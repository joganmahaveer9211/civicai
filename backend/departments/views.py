from rest_framework import viewsets

from .models import Department
from .serializers import DepartmentSerializer


class DepartmentViewSet(viewsets.ReadOnlyModelViewSet):
    """List and retrieve departments (any logged-in user)."""
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    pagination_class = None

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Only users whose role is ADMIN."""

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.role == "ADMIN")


class IsCitizenRole(BasePermission):
    """Only users whose role is CITIZEN."""

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.role == "CITIZEN")

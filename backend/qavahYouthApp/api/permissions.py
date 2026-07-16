from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Réplique le comportement de @staff_member_required."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

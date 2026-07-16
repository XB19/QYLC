from django.contrib.auth import authenticate, login, logout
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import generics, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from ..constants import CURRENT_EDITION
from ..models import Candidature, ContactMessage
from .permissions import IsStaffUser
from .serializers import (
    CandidatureCreateSerializer,
    CandidatureDetailSerializer,
    CandidatureListSerializer,
    CandidatureReviewSerializer,
    ContactMessageCreateSerializer,
    ContactMessageDetailSerializer,
    ContactMessageListSerializer,
    LaureateWinnerSerializer,
)


# =====================================================================
# Public — candidature & contact
# =====================================================================

class CandidatureCreateView(generics.CreateAPIView):
    """Remplace apply_view (POST)."""

    serializer_class = CandidatureCreateSerializer
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]


class ContactMessageCreateView(generics.CreateAPIView):
    """Remplace contact (POST)."""

    serializer_class = ContactMessageCreateSerializer
    permission_classes = [AllowAny]


# =====================================================================
# Public — palmarès
# =====================================================================

class LaureateEditionsView(APIView):
    """Remplace laureates."""

    permission_classes = [AllowAny]

    def get(self, request):
        editions_with_laureates = set(
            Candidature.objects.filter(status="laureat").values_list("edition", flat=True).distinct()
        )
        editions_with_laureates.add(CURRENT_EDITION)

        editions = []
        for number in sorted(editions_with_laureates, reverse=True):
            has_results = Candidature.objects.filter(
                status="laureat", rank=1, edition=number
            ).exists()
            editions.append({"edition": number, "has_results": has_results})

        return Response(editions)


class LaureateDetailView(APIView):
    """Remplace laureates_detail(edition)."""

    permission_classes = [AllowAny]

    def get(self, request, edition):
        winners = []
        for slug, _label in Candidature.AXIS_CHOICES:
            winner = (
                Candidature.objects.filter(axis=slug, status="laureat", rank=1, edition=edition)
                .order_by("-created_at")
                .first()
            )
            winners.append({
                "axis_slug": slug,
                "winner": LaureateWinnerSerializer(winner, context={"request": request}).data
                if winner else None,
            })

        return Response({
            "edition": edition,
            "winners": winners,
            "results_announced": any(w["winner"] for w in winners),
        })


# =====================================================================
# Espace organisateur — authentification
# =====================================================================

class LoginView(APIView):
    """Remplace staff_login (POST)."""

    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username", "")
        password = request.data.get("password", "")
        user = authenticate(request, username=username, password=password)

        if user is None:
            return Response({"detail": "Identifiants invalides."}, status=status.HTTP_400_BAD_REQUEST)
        if not user.is_staff:
            return Response(
                {"detail": "Ce compte n'a pas accès à l'espace organisateur."},
                status=status.HTTP_403_FORBIDDEN,
            )

        login(request, user)
        return Response({
            "username": user.username,
            "full_name": user.get_full_name(),
            "is_staff": user.is_staff,
        })


class LogoutView(APIView):
    """Remplace staff_logout."""

    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(ensure_csrf_cookie, name="get")
class MeView(APIView):
    """Restaure la session côté React ; pose aussi le cookie CSRF."""

    permission_classes = [AllowAny]

    def get(self, request):
        if not request.user.is_authenticated or not request.user.is_staff:
            return Response({"authenticated": False})
        return Response({
            "authenticated": True,
            "username": request.user.username,
            "full_name": request.user.get_full_name(),
            "is_staff": request.user.is_staff,
        })


# =====================================================================
# Espace organisateur — dashboard, candidatures, messages
# =====================================================================

class DashboardView(APIView):
    """Remplace staff_dashboard."""

    permission_classes = [IsAuthenticated, IsStaffUser]

    def get(self, request):
        candidatures = Candidature.objects.filter(edition=CURRENT_EDITION)
        ctx = {"request": request}

        stats = {
            "total": candidatures.count(),
            "recue": candidatures.filter(status="recue").count(),
            "preselection": candidatures.filter(status="preselection").count(),
            "finaliste": candidatures.filter(status="finaliste").count(),
            "laureat": candidatures.filter(status="laureat").count(),
        }
        by_axis = [
            {"axis_slug": slug, "axis_label": label, "count": candidatures.filter(axis=slug).count()}
            for slug, label in Candidature.AXIS_CHOICES
        ]

        return Response({
            "stats": stats,
            "by_axis": by_axis,
            "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
            "total_messages": ContactMessage.objects.count(),
            "recent_candidatures": CandidatureListSerializer(
                candidatures.order_by("-created_at")[:5], many=True, context=ctx
            ).data,
            "recent_messages": ContactMessageListSerializer(
                ContactMessage.objects.order_by("-created_at")[:5], many=True, context=ctx
            ).data,
        })


class CandidatureListView(generics.ListAPIView):
    """Remplace staff_candidatures."""

    serializer_class = CandidatureListSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]

    def get_queryset(self):
        qs = Candidature.objects.all()
        axis = self.request.query_params.get("axis", "")
        status_ = self.request.query_params.get("status", "")
        query = self.request.query_params.get("q", "")

        if axis:
            qs = qs.filter(axis=axis)
        if status_:
            qs = qs.filter(status=status_)
        if query:
            qs = qs.filter(
                Q(project_title__icontains=query)
                | Q(full_name__icontains=query)
                | Q(email__icontains=query)
            )
        return qs


class CandidatureDetailView(generics.RetrieveAPIView):
    """Remplace staff_candidature_detail (affichage)."""

    queryset = Candidature.objects.all()
    serializer_class = CandidatureDetailSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]


class CandidatureReviewView(generics.UpdateAPIView):
    """Remplace staff_candidature_detail (POST du formulaire de traitement)."""

    queryset = Candidature.objects.all()
    serializer_class = CandidatureReviewSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    parser_classes = [MultiPartParser, FormParser]
    http_method_names = ["patch"]


class ContactMessageListView(generics.ListAPIView):
    """Remplace staff_messages."""

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageListSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        response.data["unread_count"] = ContactMessage.objects.filter(is_read=False).count()
        return response


class ContactMessageDetailView(generics.RetrieveAPIView):
    """Remplace staff_message_detail (lecture seule, sans effet de bord)."""

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageDetailSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]


class ContactMessageMarkReadView(APIView):
    """Marque explicitement un message comme lu (remplace l'effet de bord du GET original)."""

    permission_classes = [IsAuthenticated, IsStaffUser]

    def patch(self, request, pk):
        message_obj = get_object_or_404(ContactMessage, pk=pk)
        if not message_obj.is_read:
            message_obj.is_read = True
            message_obj.save(update_fields=["is_read"])
        return Response(ContactMessageDetailSerializer(message_obj).data)

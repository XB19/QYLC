from rest_framework import serializers

from ..models import Candidature, ContactMessage


class CandidatureCreateSerializer(serializers.ModelSerializer):
    """Formulaire public de soumission — équivalent de CandidatureForm."""

    class Meta:
        model = Candidature
        exclude = ["status", "created_at", "rank", "photo", "edition"]

    def validate_accepts_rules(self, value):
        if not value:
            raise serializers.ValidationError(
                "Vous devez accepter le règlement pour soumettre votre candidature."
            )
        return value


class CandidatureListSerializer(serializers.ModelSerializer):
    """Ligne de la table staff_candidatures."""

    axis_display = serializers.CharField(source="get_axis_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Candidature
        fields = [
            "id", "project_title", "full_name", "axis", "axis_display",
            "edition", "status", "status_display", "created_at",
        ]


class CandidatureDetailSerializer(serializers.ModelSerializer):
    """Affichage complet staff_candidature_detail (lecture)."""

    axis_display = serializers.CharField(source="get_axis_display", read_only=True)
    gender_display = serializers.CharField(source="get_gender_display", read_only=True)
    zone_display = serializers.CharField(source="get_zone_display", read_only=True)
    participation_type_display = serializers.CharField(
        source="get_participation_type_display", read_only=True
    )
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    rank_display = serializers.CharField(source="get_rank_display", read_only=True)

    class Meta:
        model = Candidature
        fields = [
            "id",
            "full_name", "age", "gender", "gender_display", "phone", "email",
            "city", "zone", "zone_display", "compassion_center",
            "project_title", "axis", "axis_display", "participation_type",
            "participation_type_display", "team_members", "problem_statement",
            "proposed_solution", "beneficiaries_count", "video_link", "project_file",
            "accepts_rules", "status", "status_display", "created_at",
            "edition", "rank", "rank_display", "photo",
        ]


class CandidatureReviewSerializer(serializers.ModelSerializer):
    """Formulaire de traitement staff — équivalent de CandidatureReviewForm."""

    class Meta:
        model = Candidature
        fields = ["status", "rank", "photo"]


class LaureateWinnerSerializer(serializers.ModelSerializer):
    """Sous-ensemble public sûr — jamais d'email/téléphone/contenu du dossier."""

    class Meta:
        model = Candidature
        fields = ["id", "full_name", "project_title", "city", "photo"]


class ContactMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["full_name", "email", "subject", "message"]


class ContactMessageListSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "full_name", "email", "subject", "is_read", "created_at"]


class ContactMessageDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "full_name", "email", "subject", "message", "is_read", "created_at"]

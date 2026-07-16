from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Candidature(models.Model):
    """Soumission d'un projet par un jeune porteur de projet pour le QYLC 2026."""

    AXIS_CHOICES = [
        ("leadership", "Leadership & Impact Social"),
        ("entrepreneuriat", "Innovation Économique & Entrepreneuriat"),
        ("digital", "Technologie & Transformation Digitale"),
        ("environnement", "Environnement, Culture & Durabilité"),
    ]

    GENDER_CHOICES = [
        ("F", "Féminin"),
        ("M", "Masculin"),
        ("A", "Autre"),
    ]

    ZONE_CHOICES = [
        ("urbaine", "Urbaine"),
        ("rurale", "Rurale"),
    ]

    PARTICIPATION_CHOICES = [
        ("individuel", "Candidature individuelle"),
        ("equipe", "Candidature en équipe"),
    ]

    STATUS_CHOICES = [
        ("recue", "Reçue"),
        ("preselection", "En présélection"),
        ("finaliste", "Finaliste"),
        ("laureat", "Lauréat"),
        ("non_retenue", "Non retenue"),
    ]

    # --- Porteur de projet ---
    full_name = models.CharField("Nom complet", max_length=150)
    age = models.PositiveSmallIntegerField(
        "Âge", validators=[MinValueValidator(12), MaxValueValidator(22)]
    )
    gender = models.CharField("Genre", max_length=1, choices=GENDER_CHOICES)
    phone = models.CharField("Téléphone", max_length=30)
    email = models.EmailField("Adresse email")
    city = models.CharField("Ville / localité", max_length=120)
    zone = models.CharField("Zone", max_length=10, choices=ZONE_CHOICES)
    compassion_center = models.CharField(
        "Centre Compassion / CDEJ",
        max_length=150,
        blank=True,
        help_text="Si vous êtes issu(e) du programme de Compassion International Togo.",
    )

    # --- Projet ---
    project_title = models.CharField("Titre du projet", max_length=200)
    axis = models.CharField("Pôle stratégique", max_length=20, choices=AXIS_CHOICES)
    participation_type = models.CharField(
        "Type de candidature", max_length=12, choices=PARTICIPATION_CHOICES, default="individuel"
    )
    team_members = models.TextField(
        "Membres de l'équipe",
        blank=True,
        help_text="Si candidature en équipe : nom et rôle de chaque membre.",
    )
    problem_statement = models.TextField("Problème identifié")
    proposed_solution = models.TextField("Solution proposée")
    beneficiaries_count = models.PositiveIntegerField("Nombre de bénéficiaires estimé")

    # --- Pièces jointes ---
    video_link = models.URLField(
        "Lien de la vidéo de présentation (5 min max)",
        help_text="YouTube, Google Drive ou WeTransfer — lien public ou accessible.",
    )
    project_file = models.FileField(
        "Dossier de projet (PDF)", upload_to="candidatures/dossiers/", blank=True, null=True
    )

    accepts_rules = models.BooleanField("J'accepte le règlement du QYLC 2026", default=False)

    status = models.CharField("Statut", max_length=15, choices=STATUS_CHOICES, default="recue")
    created_at = models.DateTimeField("Date de soumission", auto_now_add=True)

    # --- Palmarès (renseigné par le comité d'organisation après délibération) ---
    edition = models.PositiveSmallIntegerField(
        "Édition du QYLC", default=4,
        help_text="Numéro de l'édition du challenge (4 = édition 2026 en cours).",
    )

    RANK_CHOICES = [(1, "1er Prix"), (2, "2e Prix"), (3, "3e Prix"), (4, "4e Prix"), (5, "5e Prix")]

    rank = models.PositiveSmallIntegerField(
        "Rang", choices=RANK_CHOICES, blank=True, null=True,
        help_text="À renseigner uniquement pour les projets primés.",
    )
    photo = models.ImageField(
        "Photo du lauréat", upload_to="laureats/photos/", blank=True, null=True,
        help_text="Photo affichée sur la page Lauréats du site.",
    )

    class Meta:
        verbose_name = "Candidature"
        verbose_name_plural = "Candidatures"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.project_title} — {self.full_name}"


class ContactMessage(models.Model):
    """Message envoyé depuis le formulaire de contact du site."""

    full_name = models.CharField("Nom complet", max_length=150)
    email = models.EmailField("Adresse email")
    subject = models.CharField("Sujet", max_length=200)
    message = models.TextField("Message")

    is_read = models.BooleanField("Lu", default=False)
    created_at = models.DateTimeField("Reçu le", auto_now_add=True)

    class Meta:
        verbose_name = "Message de contact"
        verbose_name_plural = "Messages de contact"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} — {self.full_name}"

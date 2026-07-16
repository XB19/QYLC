from datetime import date, datetime, timezone as dt_timezone

from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth import login as auth_login, logout as auth_logout
from django.contrib.auth.forms import AuthenticationForm
from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone

from .forms import CandidatureForm, CandidatureReviewForm, ContactMessageForm
from .models import Candidature, ContactMessage


# =====================================================================
# DONNÉES DE RÉFÉRENCE (issues de la note conceptuelle QYLC 2026)
# Centralisées ici pour être réutilisées par plusieurs pages (accueil,
# axes, prix...) sans dupliquer le contenu.
# =====================================================================

SOCIAL_LINKS = [
    {"name": "YouTube", "icon": "fa-brands fa-youtube", "url": "https://www.youtube.com/@QavahYouthTogo"},
    {"name": "Facebook", "icon": "fa-brands fa-facebook", "url": "https://www.facebook.com/share/17aHNVPuSH/"},
    {"name": "LinkedIn", "icon": "fa-brands fa-linkedin", "url": "https://www.linkedin.com/company/quavah-youth-togo"},
    {"name": "Instagram", "icon": "fa-brands fa-instagram", "url": "https://www.instagram.com/quavahyouthtogo"},
]

CURRENT_EDITION = 4

EDITIONS_INFO = {
    4: {"year": 2026, "theme": "Innover ensemble pour transformer nos communautés"},
}


def ordinal_fr(number):
    """Formate un numéro d'édition à la française : 1ʳᵉ, 2ᵉ, 3ᵉ, 4ᵉ..."""
    return "1ʳᵉ" if number == 1 else f"{number}ᵉ"


AXES = [
    {
        "slug": "leadership",
        "title": "Leadership & Impact Social",
        "image": "images/leadership.jpg",
        "intro": "Ce pôle vise à encourager les jeunes à développer des initiatives qui "
                 "renforcent le tissu social et contribuent au bien-être collectif.",
        "short": "Éducation, Santé, Inclusion, Citoyenneté, Patriotisme, Cohésion sociale",
        "themes": [
            {"title": "Éducation", "desc": "Accès à l'éducation, qualité de l'enseignement, orientation scolaire, alphabétisation des adultes."},
            {"title": "Santé", "desc": "Sensibilisation, santé communautaire, lutte contre les maladies endémiques, santé mentale des jeunes."},
            {"title": "Inclusion", "desc": "Intégration des personnes vulnérables : handicapés, orphelins, jeunes filles, populations marginalisées."},
            {"title": "Cohésion sociale", "desc": "Vivre-ensemble, tolérance, paix et résolution pacifique des conflits."},
            {"title": "Citoyenneté", "desc": "Participation des jeunes à la vie publique, connaissance des droits et devoirs civiques."},
            {"title": "Patriotisme", "desc": "Volontariat, service communautaire, promotion des valeurs citoyennes et de l'amour de la patrie."},
        ],
    },
    {
        "slug": "entrepreneuriat",
        "title": "Innovation Économique & Entrepreneuriat",
        "image": "images/entrepreneuriat.jpg",
        "intro": "Ce pôle met en avant des projets qui créent de la valeur économique, "
                 "favorisent l'autonomie financière des jeunes et stimulent la croissance locale.",
        "short": "Agriculture, Emploi des jeunes, Commerce, Services, Revenus durables",
        "themes": [
            {"title": "Agriculture", "desc": "Innovations agricoles, agrobusiness, transformation locale, sécurité alimentaire."},
            {"title": "Emploi des jeunes", "desc": "Formation professionnelle, insertion, création d'emplois durables."},
            {"title": "Commerce", "desc": "Valorisation des produits locaux, e-commerce, circuits courts, marchés communautaires."},
            {"title": "Services", "desc": "Transport, restauration, loisirs, services financiers inclusifs."},
            {"title": "Revenus durables", "desc": "Projets générant des revenus durables, coopératives, micro-entreprises."},
        ],
    },
    {
        "slug": "digital",
        "title": "Technologie & Transformation Digitale",
        "image": "images/digital.jpg",
        "intro": "Ce pôle vise à stimuler l'usage du numérique et des nouvelles technologies "
                 "comme leviers de changement.",
        "short": "Applications mobiles, Intelligence artificielle, E-gouvernance, Solutions numériques",
        "themes": [
            {"title": "Solutions numériques", "desc": "Applications mobiles et plateformes digitales pour l'éducation, la santé, l'agriculture ou le commerce."},
            {"title": "Intelligence artificielle", "desc": "Exploitation de l'IA pour résoudre des problèmes locaux : analyse agricole, traduction, e-learning."},
            {"title": "E-gouvernance", "desc": "Outils numériques pour la transparence, la participation citoyenne et l'efficacité des services publics."},
            {"title": "Outils digitaux communautaires", "desc": "Plateformes collaboratives, gestion communautaire, digitalisation des processus associatifs."},
        ],
    },
    {
        "slug": "environnement",
        "title": "Environnement, Culture & Durabilité",
        "image": "images/environnement.jpg",
        "intro": "Ce pôle intègre la protection de l'environnement, la valorisation culturelle "
                 "et la promotion d'un développement durable.",
        "short": "Climat, Gestion des déchets, Énergies renouvelables, Arts et culture",
        "themes": [
            {"title": "Climat", "desc": "Sensibilisation au changement climatique, reboisement, éducation environnementale."},
            {"title": "Gestion des déchets", "desc": "Recyclage, économie circulaire, réduction des plastiques, valorisation des déchets organiques."},
            {"title": "Énergies renouvelables", "desc": "Solutions solaires, biomasse, éolienne pour l'accès durable à l'énergie."},
            {"title": "Arts & culture", "desc": "Créativité, talents artistiques, patrimoine national et africain."},
            {"title": "Patrimoine & identité africaine", "desc": "Traditions, langues locales, artisanat et mémoire historique."},
        ],
    },
]

STATS = [
    {"icon": "fa-solid fa-users", "target": 100, "prefix": "+", "label": "Participants"},
    {"icon": "fa-solid fa-user-tie", "target": 20, "prefix": "+", "label": "Mentors seniors"},
    {"icon": "fa-solid fa-graduation-cap", "target": 12, "prefix": "+", "label": "Projets finalistes"},
    {"icon": "fa-solid fa-bullseye", "target": 4, "prefix": "", "label": "Axes stratégiques"},
]

STEPS = [
    {"tag": "Étape 1", "title": "Appel à candidatures", "period": "Janvier 2026"},
    {"tag": "Étape 2", "title": "Présélection", "period": "par le Jury"},
    {"tag": "Étape 3", "title": "Pitch &", "period": "Invest Day"},
    {"tag": "Étape 4", "title": "Remise du", "period": "Prix Final"},
]

PHASES = [
    {"num": 1, "title": "Lancement & appel à candidatures", "period": "Janvier 2026",
     "desc": "Ouverture officielle de la 4ᵉ édition et lancement de l'appel à candidatures auprès des jeunes des CDEJ."},
    {"num": 2, "title": "Bootcamp intensif", "period": "Février 2026",
     "desc": "Formation intensive en leadership, innovation et patriotisme pour préparer les candidats retenus."},
    {"num": 3, "title": "Défis communautaires en équipes", "period": "Mars - Avril 2026",
     "desc": "Mise en application des compétences acquises à travers des défis communautaires réels, en équipe."},
    {"num": 4, "title": "Hackathon & Digital Lab", "period": "Mai 2026",
     "desc": "Accélération des projets à composante technologique dans un format hackathon."},
    {"num": 5, "title": "Service citoyen et engagement terrain", "period": "Printemps 2026",
     "desc": "Actions concrètes de volontariat et d'engagement citoyen sur le terrain."},
    {"num": 6, "title": "Grande finale — Pitch & Invest Day", "period": "Juillet 2026",
     "desc": "Présentation finale des projets devant le jury et remise des prix aux lauréats."},
]

PRESELECTION_CRITERIA = [
    {"title": "La Pertinence du Projet", "points": 20,
     "desc": "Le projet répond-il clairement à un problème communautaire réel et à un besoin prioritaire, pour un maximum de bénéficiaires ?",
     "tags": ["Alignement problème-solution", "Besoin communautaire", "Échelle d'impact"]},
    {"title": "La Pérennité de l'Initiative", "points": 20,
     "desc": "Les porteurs ont-ils prévu de poursuivre le projet une fois le financement initial terminé ?",
     "tags": ["Viabilité économique", "Soutien local", "Transfert de compétences"]},
    {"title": "Le Caractère Écologique", "points": 20,
     "desc": "Le projet respecte-t-il l'environnement dans sa mise en œuvre ?",
     "tags": ["Impact environnemental", "Pratiques durables", "Sensibilisation"]},
    {"title": "La Clarté", "points": 15,
     "desc": "Le projet est-il cohérent, bien structuré et facile à comprendre pour un jury non spécialiste ?",
     "tags": ["Structure du document", "Compréhensibilité", "Faisabilité logique"]},
    {"title": "L'Originalité", "points": 15,
     "desc": "L'idée est-elle unique et innovante dans le contexte local, ou apporte-t-elle une amélioration créative à l'existant ?",
     "tags": ["Nouveauté de l'approche", "Amélioration de l'existant", "Pensée hors des sentiers battus"]},
    {"title": "Qualité des Vidéos", "points": 10,
     "desc": "La vidéo de présentation (5 minutes maximum) est-elle nette, audible et professionnelle ?",
     "tags": ["Qualité de l'image", "Qualité du son", "Professionnalisme"]},
]

PITCH_CRITERIA = [
    {"title": "Clarté et qualité de la communication", "points": 20,
     "desc": "Présentation orale fluide et convaincante, outils visuels pertinents, capacité à captiver le jury."},
    {"title": "Impact attendu et valeur sociale/économique", "points": 20,
     "desc": "Impact clair sur les bénéficiaires, contribution au développement local, durabilité et scalabilité."},
    {"title": "Réponses aux questions du jury", "points": 20,
     "desc": "Pertinence, clarté et maîtrise du sujet lors des échanges avec le jury."},
]

# (numéro, activité, date, responsable)
_CALENDAR_RAW = [
    (1, "Conception des visuels de « Qavah Youth Togo »", date(2025, 11, 10), "Samuel"),
    (2, "Publication des vidéos de « success stories » des éditions précédentes", date(2025, 11, 15), "Samuel"),
    (3, "Présentation et partage du concept note aux PF et FCP", date(2025, 12, 19), "Félix"),
    (4, "Lancement de l'appel à candidatures en ligne", date(2026, 1, 8), "Félix"),
    (5, "Clôture de l'appel à candidatures", date(2026, 2, 6), "Félix"),
    (6, "Étude des dossiers (vidéo et PDF) — présélection des 60 meilleurs projets", date(2026, 2, 25), "Comité d'organisation"),
    (7, "Session de travail avec le jury sur les critères de notation", date(2026, 2, 27), "Félix"),
    (8, "Notation des vidéos par les membres du jury", date(2026, 3, 20), "Jury"),
    (None, "Bootcamp intensif et Hackathon & Digital Lab", date(2026, 4, 1), "Comité d'organisation"),
    (9, "Pitch final", date(2026, 7, 4), "Comité d'organisation"),
    (10, "Remise des prix", date(2026, 8, 8), "Comité d'organisation"),
    (11, "Suivi de la mise en œuvre des initiatives", date(2026, 9, 15), "Nehemiah Lab"),
    (12, "Reportage « success story » et publication", date(2026, 10, 15), "Comité d'organisation"),
]

PRIZE_TABLE = [
    {"rank": "1er Prix", "amount": 1_000_000},
    {"rank": "2ème Prix", "amount": 500_000},
    {"rank": "3ème Prix", "amount": 250_000},
    {"rank": "4ème Prix", "amount": 100_000},
    {"rank": "5ème Prix", "amount": 100_000},
]
PRIZE_TOTAL_PER_AXIS = sum(p["amount"] for p in PRIZE_TABLE)
PRIZE_GRAND_TOTAL = PRIZE_TOTAL_PER_AXIS * len(AXES)

AWARDS = [
    {"icon": "fa-solid fa-rocket", "title": "Prix Qavah Impact", "desc": "Financement d'amorçage pour l'équipe gagnante.", "image": "images/leadership.jpg"},
    {"icon": "fa-solid fa-venus-mars", "title": "Prix Genre & Inclusion", "desc": "Meilleure équipe engagée sur l'égalité.", "image": "images/entrepreneuriat.jpg"},
    {"icon": "fa-solid fa-microchip", "title": "Prix Innovation Digitale", "desc": "Projet le plus technologique.", "image": "images/digital.jpg"},
    {"icon": "fa-solid fa-leaf", "title": "Accélération & Incubation", "desc": "6 mois d'accompagnement par des hubs partenaires.", "image": "images/environnement.jpg"},
    {"icon": "fa-solid fa-globe", "title": "Réseautage International", "desc": "Opportunités de mise en réseau à l'échelle internationale.", "image": "images/about.jpg"},
]

APPLY_STEPS = [
    {"title": "Abonnez-vous à nos réseaux", "desc": "Suivez QYT sur YouTube, Facebook, LinkedIn et Instagram pour ne rien manquer de l'actualité du challenge."},
    {"title": "Remplissez le formulaire", "desc": "Renseignez vos informations et celles de votre projet via le formulaire en ligne ou le QR code."},
    {"title": "Soumettez votre vidéo", "desc": "Créez un compte sur la plateforme et déposez votre vidéo de présentation (5 minutes maximum)."},
    {"title": "Suivez votre candidature", "desc": "Suivez l'évolution de votre dossier en ligne jusqu'à l'annonce des résultats."},
]

VIDEO_RULES = [
    {"icon": "fa-solid fa-clock", "title": "Format", "desc": "Vidéo de présentation de projet, 5 minutes maximum."},
    {"icon": "fa-solid fa-user-group", "title": "Public ciblé", "desc": "Jeunes du programme Compassion International porteurs de projets dans l'un des 4 pôles stratégiques."},
    {"icon": "fa-solid fa-flag-checkered", "title": "Objectif", "desc": "Sélectionner les meilleures initiatives pour accéder au pitch final de 10 minutes."},
]

FAQ = [
    [
        {"q": "Qui peut participer ?", "a": "Tous les jeunes de 12 à 22 ans porteurs de projets, issus du programme de Compassion International Togo, étudiants, diplômés, jeunes entrepreneurs ou acteurs associatifs."},
        {"q": "La participation est-elle gratuite ?", "a": "Oui, la participation au QYLC est totalement gratuite."},
        {"q": "Quels documents fournir ?", "a": "Une pièce d'identité et le dossier de présentation du projet (vidéo et document)."},
    ],
    [
        {"q": "Comment soumettre un projet ?", "a": "Via le formulaire en ligne ou le QR code, puis en créant un compte sur la plateforme dédiée."},
        {"q": "Peut-on candidater en équipe ?", "a": "Oui, les candidatures individuelles comme collectives sont acceptées."},
        {"q": "Comment les projets sont-ils évalués ?", "a": "Par un jury indépendant, selon une grille de critères objective (pertinence, pérennité, écologie, clarté, originalité, qualité vidéo)."},
    ],
]


def _build_calendar():
    today = timezone.localdate()
    calendar = []
    next_found = False

    for num, activity, activity_date, responsible in _CALENDAR_RAW:
        is_past = activity_date < today
        calendar.append({
            "num": num,
            "activity": activity,
            "date": activity_date,
            "responsible": responsible,
            "is_past": is_past,
        })

    # Marque la toute première activité future comme "prochaine étape"
    for item in calendar:
        if not item["is_past"] and not next_found:
            item["is_next"] = True
            next_found = True
        else:
            item["is_next"] = False

    return calendar, today


def _next_milestone():
    calendar, _ = _build_calendar()
    upcoming = next((c for c in calendar if not c["is_past"]), None)

    if upcoming is None:
        return None, calendar

    deadline = datetime(
        upcoming["date"].year, upcoming["date"].month, upcoming["date"].day,
        9, 0, 0, tzinfo=dt_timezone.utc,
    )

    milestone = {
        "label": upcoming["activity"],
        "date": upcoming["date"],
        "deadline_iso": deadline.isoformat(),
    }

    return milestone, calendar


def index(request):
    milestone, _ = _next_milestone()

    context = {
        "axes": AXES,
        "stats": STATS,
        "steps": STEPS,
        "awards": AWARDS[:4],
        "faq": FAQ,
        "milestone": milestone,
        "gallery_images": [a["image"] for a in AXES] + ["images/about.jpg", "images/theme-bg.jpg"],
    }
    return render(request, 'clients/index.html', context)


def about(request):
    context = {
        "objectifs_specifiques": [
            "Développer les compétences en leadership, innovation, gestion de projet et patriotisme des jeunes.",
            "Promouvoir des solutions concrètes et collaboratives à des défis communautaires réels.",
            "Créer un écosystème de mentorat intergénérationnel entre jeunes leaders et leaders confirmés.",
            "Offrir aux jeunes un accès à des incubateurs, investisseurs et réseaux nationaux et internationaux.",
            "Pérenniser l'impact à travers la mise en place d'un réseau alumni Qavah.",
        ],
        "durabilite": [
            "Mise en place du réseau alumni Qavah pour assurer la continuité et le mentorat.",
            "Suivi annuel des projets finalistes.",
            "Création d'une plateforme digitale Qavah pour le suivi, la visibilité et la mise en réseau.",
        ],
        "stats": STATS,
    }
    return render(request, 'clients/about.html', context)


def axes(request):
    return render(request, 'clients/axes.html', {"axes": AXES})


def process(request):
    calendar, today = _build_calendar()
    milestone, _ = _next_milestone()

    context = {
        "phases": PHASES,
        "calendar": calendar,
        "today": today,
        "preselection_criteria": PRESELECTION_CRITERIA,
        "pitch_criteria": PITCH_CRITERIA,
        "milestone": milestone,
    }
    return render(request, 'clients/process.html', context)


def prizes(request):
    context = {
        "prize_table": PRIZE_TABLE,
        "prize_total_per_axis": PRIZE_TOTAL_PER_AXIS,
        "prize_grand_total": PRIZE_GRAND_TOTAL,
        "axes_count": len(AXES),
        "awards": AWARDS,
    }
    return render(request, 'clients/prizes.html', context)


def laureates(request):
    """Page d'entrée : liste des éditions du QYLC, la plus récente en premier."""
    editions_with_laureates = set(
        Candidature.objects.filter(status="laureat").values_list("edition", flat=True).distinct()
    )
    editions_with_laureates.add(CURRENT_EDITION)

    editions = []
    for number in sorted(editions_with_laureates, reverse=True):
        info = EDITIONS_INFO.get(number, {})
        has_results = Candidature.objects.filter(
            status="laureat", rank=1, edition=number
        ).exists()

        editions.append({
            "number": number,
            "label": ordinal_fr(number),
            "year": info.get("year"),
            "theme": info.get("theme"),
            "is_current": number == CURRENT_EDITION,
            "has_results": has_results,
        })

    return render(request, 'clients/laureates.html', {"editions": editions})


def laureates_detail(request, edition):
    """Palmarès (1er prix par pôle stratégique) d'une édition donnée."""
    winners = []
    for axe in AXES:
        winner = (
            Candidature.objects.filter(axis=axe["slug"], status="laureat", rank=1, edition=edition)
            .order_by("-created_at")
            .first()
        )
        winners.append({"axis": axe, "winner": winner})

    remise_date = None
    if edition == CURRENT_EDITION:
        remise_date = next(
            (item[2] for item in _CALENDAR_RAW if "Remise des prix" in item[1]), None
        )

    info = EDITIONS_INFO.get(edition, {})

    context = {
        "edition": edition,
        "edition_label": ordinal_fr(edition),
        "edition_year": info.get("year"),
        "winners": winners,
        "remise_date": remise_date,
        "results_announced": any(w["winner"] for w in winners),
    }
    return render(request, 'clients/laureates_detail.html', context)


def apply_view(request):
    if request.method == "POST":
        form = CandidatureForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Votre candidature a bien été enregistrée. Merci et bonne chance pour la suite du QYLC 2026 !",
            )
            return redirect("apply")
    else:
        form = CandidatureForm()

    context = {
        "form": form,
        "axes": AXES,
        "video_rules": VIDEO_RULES,
        "social_links": SOCIAL_LINKS,
    }
    return render(request, 'clients/apply.html', context)


def contact(request):
    if request.method == "POST":
        form = ContactMessageForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Votre message a bien été envoyé. Merci de nous avoir contactés, nous vous répondrons rapidement !",
            )
            return redirect("contact")
    else:
        form = ContactMessageForm()

    return render(request, 'clients/contact.html', {"social_links": SOCIAL_LINKS, "form": form})


# =====================================================================
# ESPACE ORGANISATEUR (back-office léger, réservé au comité d'organisation)
# =====================================================================

def staff_login(request):
    if request.user.is_authenticated and request.user.is_staff:
        return redirect("staff_dashboard")

    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            if user.is_staff:
                auth_login(request, user)
                return redirect("staff_dashboard")
            form.add_error(None, "Ce compte n'a pas accès à l'espace organisateur.")
    else:
        form = AuthenticationForm(request)

    return render(request, 'admin/connexion.html', {"form": form})


def staff_logout(request):
    auth_logout(request)
    return redirect("staff_login")


@staff_member_required(login_url="staff_login")
def staff_dashboard(request):
    candidatures = Candidature.objects.filter(edition=CURRENT_EDITION)

    stats = {
        "total": candidatures.count(),
        "recue": candidatures.filter(status="recue").count(),
        "preselection": candidatures.filter(status="preselection").count(),
        "finaliste": candidatures.filter(status="finaliste").count(),
        "laureat": candidatures.filter(status="laureat").count(),
    }

    by_axis = [
        {"axis": axe, "count": candidatures.filter(axis=axe["slug"]).count()}
        for axe in AXES
    ]

    context = {
        "stats": stats,
        "by_axis": by_axis,
        "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
        "total_messages": ContactMessage.objects.count(),
        "recent_candidatures": candidatures.order_by("-created_at")[:5],
        "recent_messages": ContactMessage.objects.order_by("-created_at")[:5],
    }
    return render(request, 'admin/dashboard.html', context)


@staff_member_required(login_url="staff_login")
def staff_candidatures(request):
    qs = Candidature.objects.all()

    axis = request.GET.get("axis", "")
    status = request.GET.get("status", "")
    query = request.GET.get("q", "")

    if axis:
        qs = qs.filter(axis=axis)
    if status:
        qs = qs.filter(status=status)
    if query:
        qs = qs.filter(
            Q(project_title__icontains=query)
            | Q(full_name__icontains=query)
            | Q(email__icontains=query)
        )

    paginator = Paginator(qs, 15)
    page_obj = paginator.get_page(request.GET.get("page"))

    context = {
        "page_obj": page_obj,
        "axes": AXES,
        "status_choices": Candidature.STATUS_CHOICES,
        "current_axis": axis,
        "current_status": status,
        "query": query,
        "total_count": qs.count(),
    }
    return render(request, 'admin/candidatures_list.html', context)


@staff_member_required(login_url="staff_login")
def staff_candidature_detail(request, pk):
    candidature = get_object_or_404(Candidature, pk=pk)

    if request.method == "POST":
        form = CandidatureReviewForm(request.POST, request.FILES, instance=candidature)
        if form.is_valid():
            form.save()
            messages.success(request, "La candidature a bien été mise à jour.")
            return redirect("staff_candidature_detail", pk=candidature.pk)
    else:
        form = CandidatureReviewForm(instance=candidature)

    return render(request, 'admin/candidature_detail.html', {
        "candidature": candidature,
        "form": form,
    })


@staff_member_required(login_url="staff_login")
def staff_messages(request):
    qs = ContactMessage.objects.all()
    paginator = Paginator(qs, 15)
    page_obj = paginator.get_page(request.GET.get("page"))

    context = {
        "page_obj": page_obj,
        "total_count": qs.count(),
        "unread_count": qs.filter(is_read=False).count(),
    }
    return render(request, 'admin/messages_list.html', context)


@staff_member_required(login_url="staff_login")
def staff_message_detail(request, pk):
    message_obj = get_object_or_404(ContactMessage, pk=pk)

    if not message_obj.is_read:
        message_obj.is_read = True
        message_obj.save(update_fields=["is_read"])

    return render(request, 'admin/message_detail.html', {"message_obj": message_obj})

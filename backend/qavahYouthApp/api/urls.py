from django.urls import path

from . import views

urlpatterns = [
    # --- Public ---
    path("candidatures/", views.CandidatureCreateView.as_view(), name="api_candidature_create"),
    path("contact/", views.ContactMessageCreateView.as_view(), name="api_contact_create"),
    path("laureates/editions/", views.LaureateEditionsView.as_view(), name="api_laureate_editions"),
    path("laureates/<int:edition>/", views.LaureateDetailView.as_view(), name="api_laureate_detail"),

    # --- Auth ---
    path("auth/login/", views.LoginView.as_view(), name="api_login"),
    path("auth/logout/", views.LogoutView.as_view(), name="api_logout"),
    path("auth/me/", views.MeView.as_view(), name="api_me"),

    # --- Espace organisateur ---
    path("dashboard/", views.DashboardView.as_view(), name="api_dashboard"),
    path("admin/candidatures/", views.CandidatureListView.as_view(), name="api_staff_candidatures"),
    path("admin/candidatures/<int:pk>/", views.CandidatureDetailView.as_view(), name="api_staff_candidature_detail"),
    path("admin/candidatures/<int:pk>/review/", views.CandidatureReviewView.as_view(), name="api_staff_candidature_review"),
    path("admin/messages/", views.ContactMessageListView.as_view(), name="api_staff_messages"),
    path("admin/messages/<int:pk>/", views.ContactMessageDetailView.as_view(), name="api_staff_message_detail"),
    path("admin/messages/<int:pk>/mark-read/", views.ContactMessageMarkReadView.as_view(), name="api_staff_message_mark_read"),
]

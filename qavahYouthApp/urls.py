from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('a-propos/', views.about, name='about'),
    path('axes-strategiques/', views.axes, name='axes'),
    path('processus/', views.process, name='process'),
    path('prix/', views.prizes, name='prizes'),
    path('laureats/', views.laureates, name='laureates'),
    path('laureats/<int:edition>/', views.laureates_detail, name='laureates_detail'),
    path('postuler/', views.apply_view, name='apply'),
    path('contact/', views.contact, name='contact'),

    # --- Espace organisateur ---
    path('organisateur/connexion/', views.staff_login, name='staff_login'),
    path('organisateur/deconnexion/', views.staff_logout, name='staff_logout'),
    path('organisateur/', views.staff_dashboard, name='staff_dashboard'),
    path('organisateur/candidatures/', views.staff_candidatures, name='staff_candidatures'),
    path('organisateur/candidatures/<int:pk>/', views.staff_candidature_detail, name='staff_candidature_detail'),
    path('organisateur/messages/', views.staff_messages, name='staff_messages'),
    path('organisateur/messages/<int:pk>/', views.staff_message_detail, name='staff_message_detail'),
]

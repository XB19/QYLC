from django.contrib import admin

from .models import Candidature, ContactMessage


@admin.register(Candidature)
class CandidatureAdmin(admin.ModelAdmin):
    list_display = (
        "project_title", "full_name", "axis", "edition", "gender", "zone",
        "status", "rank", "created_at",
    )
    list_filter = ("edition", "axis", "status", "rank", "gender", "zone", "participation_type")
    search_fields = ("project_title", "full_name", "email", "phone", "city")
    readonly_fields = ("created_at",)
    date_hierarchy = "created_at"
    list_editable = ("status", "rank")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "full_name", "email", "is_read", "created_at")
    list_filter = ("is_read",)
    search_fields = ("full_name", "email", "subject", "message")
    readonly_fields = ("created_at",)
    date_hierarchy = "created_at"
    list_editable = ("is_read",)

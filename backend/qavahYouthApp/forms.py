from django import forms

from .models import Candidature, ContactMessage


class CandidatureForm(forms.ModelForm):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("label_suffix", "")
        super().__init__(*args, **kwargs)

    class Meta:
        model = Candidature
        exclude = ["status", "created_at", "rank", "photo", "edition"]
        widgets = {
            "problem_statement": forms.Textarea(attrs={
                "rows": 4,
                "placeholder": "Quel problème communautaire votre projet résout-il ?",
            }),
            "proposed_solution": forms.Textarea(attrs={
                "rows": 4,
                "placeholder": "Comment comptez-vous résoudre ce problème ?",
            }),
            "team_members": forms.Textarea(attrs={
                "rows": 3,
                "placeholder": "Nom et rôle de chaque membre (si candidature en équipe)",
            }),
        }

    def clean_accepts_rules(self):
        accepts = self.cleaned_data.get("accepts_rules")
        if not accepts:
            raise forms.ValidationError(
                "Vous devez accepter le règlement pour soumettre votre candidature."
            )
        return accepts


class ContactMessageForm(forms.ModelForm):
    def __init__(self, *args, **kwargs):
        kwargs.setdefault("label_suffix", "")
        super().__init__(*args, **kwargs)

    class Meta:
        model = ContactMessage
        fields = ["full_name", "email", "subject", "message"]
        widgets = {
            "full_name": forms.TextInput(attrs={"placeholder": "Votre nom"}),
            "email": forms.EmailInput(attrs={"placeholder": "vous@exemple.com"}),
            "subject": forms.TextInput(attrs={"placeholder": "Objet de votre message"}),
            "message": forms.Textarea(attrs={"rows": 6, "placeholder": "Votre message..."}),
        }


class CandidatureReviewForm(forms.ModelForm):
    """Formulaire utilisé par le comité d'organisation pour traiter une candidature."""

    class Meta:
        model = Candidature
        fields = ["status", "rank", "photo"]

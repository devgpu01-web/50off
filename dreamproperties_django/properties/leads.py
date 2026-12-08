"""Lead rules in one place so the website, desk and tests all behave the same."""
from datetime import timedelta

from django.utils import timezone

from .models import Inquiry, LeadNote, Property

LABEL = dict(Inquiry.STATUS)


def add_note(lead, text, author=None, system=False):
    return LeadNote.objects.create(inquiry=lead, text=text, author=author, is_system=system)


def set_status(lead, new, user=None):
    """Move a lead through the pipeline. Records who/when and the first response time."""
    if new not in LABEL:
        raise ValueError("Unknown status.")
    if new == lead.status:
        return False
    old = lead.status
    lead.status = new
    fields = ["status", "updated_at"]
    if old == "new" and lead.first_response_at is None:
        lead.first_response_at = timezone.now()
        fields.append("first_response_at")
    lead.save(update_fields=fields)
    add_note(lead, f"Status changed: {LABEL[old]} to {LABEL[new]}", user, system=True)
    return True


def register_enquiry(*, name, phone, interest, email="", budget="", message="", source="form", property_id=None):
    """Create a lead, or attach a repeat enquiry to the same person's open lead (last 14 days)."""
    prop = Property.objects.filter(pk=property_id, is_published=True).first() if property_id else None
    recent = timezone.now() - timedelta(days=14)
    existing = (Inquiry.objects.filter(phone=phone, created_at__gte=recent)
                .exclude(status__in=["won", "lost"]).order_by("-created_at").first())
    if existing:
        about = f"{prop.title}" if prop else interest
        add_note(existing, f"Enquired again ({source}): {about}. {message}".strip(), system=True)
        if prop and not existing.property_id:
            existing.property = prop
        existing.save()  # bumps updated_at so it rises on the board
        return existing, False
    lead = Inquiry.objects.create(name=name, phone=phone, email=email, interest=interest, budget=budget,
                                  message=message, source=source, property=prop)
    return lead, True

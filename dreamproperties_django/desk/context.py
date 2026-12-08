from properties.models import Inquiry


def badges(request):
    """Red 'new leads' counter in the sidebar, for signed-in staff only."""
    user = getattr(request, "user", None)
    if user and user.is_authenticated and user.is_staff:
        return {"new_leads": Inquiry.objects.filter(status="new").count()}
    return {}

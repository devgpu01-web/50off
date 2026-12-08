from django.conf import settings


def client_ip(request):
    """Visitor IP. Only trust X-Forwarded-For when DJANGO_TRUST_PROXY=1 (exactly one proxy in front)."""
    if getattr(settings, "TRUST_PROXY", False):
        xff = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if xff:
            return xff.split(",")[-1].strip()  # the address the trusted proxy saw, not a client-supplied one
    return request.META.get("REMOTE_ADDR", "?")

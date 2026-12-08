import json

from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST

from . import services
from .ip import client_ip
from .leads import register_enquiry
from .models import Inquiry, Property, PropertyEvent
from .utils import normalize_phone


@ensure_csrf_cookie
def index(request):
    return render(request, "index.html", {"listings": services.listings_payload(), "areas": services.areas_payload()})


def _too_many(request):
    key = f"enq:{client_ip(request)}"
    n = cache.get(key, 0)
    if n >= 5:
        return True
    cache.set(key, n + 1, 60)
    return False


@require_POST
def enquiry(request):
    if _too_many(request):
        return JsonResponse({"ok": False, "errors": {"__all__": "Too many requests. Please wait a minute."}}, status=429)
    try:
        data = json.loads(request.body.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"ok": False, "errors": {"__all__": "Invalid request."}}, status=400)
    if data.get("website"):  # honeypot field: real visitors never fill it
        return JsonResponse({"ok": True})
    errors, clean = {}, {}
    name = str(data.get("name", "")).strip()[:100]
    if not name:
        errors["name"] = "Name is required."
    try:
        clean["phone"] = normalize_phone(str(data.get("phone", "")))
    except ValueError as e:
        errors["phone"] = str(e)
    email = str(data.get("email", "")).strip()[:254]
    if email:
        try:
            validate_email(email)
        except ValidationError:
            errors["email"] = "Enter a valid email address."
    interest = str(data.get("interest", ""))
    if interest not in {c[0] for c in Inquiry.INTEREST}:
        errors["interest"] = "Choose Buy, Sell, Rent or Invest."
    if errors:
        return JsonResponse({"ok": False, "errors": errors}, status=400)
    source = str(data.get("source", "form"))
    register_enquiry(name=name, email=email, interest=interest, budget=str(data.get("budget", "")).strip()[:60],
                     message=str(data.get("message", "")).strip()[:2000],
                     source=source if source in {c[0] for c in Inquiry.SOURCE} else "form",
                     property_id=data.get("property") if isinstance(data.get("property"), int) else None, **clean)
    return JsonResponse({"ok": True})


@require_POST
def track(request):
    """Counts what visitors do on listings. Deduplicated per visitor, rate-limited per IP."""
    ip = client_ip(request)
    n = cache.get(f"trk:{ip}", 0)
    if n >= 120:
        return JsonResponse({"ok": False}, status=429)
    cache.set(f"trk:{ip}", n + 1, 60)
    try:
        d = json.loads(request.body.decode("utf-8"))
        pid, kind, visitor = int(d.get("p")), str(d.get("k")), str(d.get("v", ""))[:40]
    except (ValueError, TypeError, UnicodeDecodeError, AttributeError):
        return JsonResponse({"ok": False}, status=400)
    if kind not in {c[0] for c in PropertyEvent.KIND} or not Property.objects.filter(pk=pid, is_published=True).exists():
        return JsonResponse({"ok": False}, status=400)
    window = 1800 if kind in ("view", "save") else 300
    if not cache.add(f"ev:{visitor}:{pid}:{kind}", 1, window):
        return JsonResponse({"ok": True, "counted": False})
    PropertyEvent.objects.create(property_id=pid, kind=kind, visitor=visitor)
    return JsonResponse({"ok": True, "counted": True})

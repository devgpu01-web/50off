import json
from datetime import date, timedelta
from urllib.parse import quote

from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import user_passes_test
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.views import LoginView, PasswordChangeView
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.paginator import Paginator
from django.db.models import Q
from django.forms import ImageField
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse_lazy
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.http import require_POST

from properties.ip import client_ip
from properties.leads import add_note, set_status
from properties.models import Inquiry, Property, PropertyImage
from . import analytics
from .forms import PropertyForm

LOCK_AFTER = 5  # failed sign-ins per IP before a 15 minute lock

staff_required = user_passes_test(lambda u: u.is_authenticated and u.is_active and u.is_staff, login_url=settings.LOGIN_URL)


# ---------- sign in ----------
class DeskAuthForm(AuthenticationForm):
    error_messages = {"invalid_login": "Incorrect username or password.", "inactive": "This account is disabled."}

    def confirm_login_allowed(self, user):
        super().confirm_login_allowed(user)
        if not user.is_staff:  # same message as a wrong password, so accounts are not revealed
            raise ValidationError(self.error_messages["invalid_login"], code="invalid_login")


class DeskLogin(LoginView):
    template_name = "desk/login.html"
    authentication_form = DeskAuthForm

    def _key(self):
        return f"login:{client_ip(self.request)}"

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated and request.user.is_staff:
            return redirect("desk:dashboard")
        return super().dispatch(request, *args, **kwargs)

    def post(self, request, *args, **kwargs):
        if cache.get(self._key(), 0) >= LOCK_AFTER:
            form = self.get_form()
            form.add_error(None, "Too many attempts. Please try again in 15 minutes.")
            return self.render_to_response(self.get_context_data(form=form), status=429)
        return super().post(request, *args, **kwargs)

    def form_invalid(self, form):
        cache.set(self._key(), cache.get(self._key(), 0) + 1, 900)
        return super().form_invalid(form)

    def form_valid(self, form):
        cache.delete(self._key())
        return super().form_valid(form)


@method_decorator(staff_required, name="dispatch")
class DeskPassword(PasswordChangeView):
    template_name = "desk/account.html"
    success_url = reverse_lazy("desk:dashboard")

    def form_valid(self, form):
        messages.success(self.request, "Password updated.")
        return super().form_valid(form)

    def get_context_data(self, **kw):
        return super().get_context_data(active="account", **kw)


# ---------- dashboard ----------
@staff_required
def dashboard(request):
    days = int(request.GET.get("range", 30)) if request.GET.get("range") in ("7", "30", "90") else 30
    return render(request, "desk/dashboard.html", {"active": "dash", "days": days, **analytics.dashboard(days)})


# ---------- leads ----------
def _lead_qs(request):
    qs = Inquiry.objects.select_related("property", "property__locality")
    q = request.GET.get("q", "").strip()
    if q:
        qs = qs.filter(Q(name__icontains=q) | Q(phone__icontains=q) | Q(email__icontains=q)
                       | Q(message__icontains=q) | Q(property__title__icontains=q))
    for field in ("interest", "source", "status"):
        v = request.GET.get(field, "")
        if v:
            qs = qs.filter(**{field: v})
    if request.GET.get("prop", "").isdigit():
        qs = qs.filter(property_id=int(request.GET["prop"]))
    if request.GET.get("due"):
        qs = qs.filter(follow_up_on__lte=timezone.localdate()).exclude(status__in=["won", "lost"])
    return qs


@staff_required
def leads(request):
    view = "table" if request.GET.get("view") == "table" else "board"
    qs = _lead_qs(request)
    keep = request.GET.copy()
    keep.pop("page", None)
    keep.pop("view", None)
    ctx = {"active": "leads", "view": view, "total": qs.count(), "keep": keep.urlencode(),
           "statuses": Inquiry.STATUS, "interests": Inquiry.INTEREST, "sources": Inquiry.SOURCE, "today": timezone.localdate(),
           "props": Property.objects.order_by("title").only("id", "title"), "f": request.GET}
    if view == "table":
        ctx["page"] = Paginator(qs.order_by("-created_at"), 25).get_page(request.GET.get("page"))
    else:
        items = list(qs.order_by("-updated_at")[:300])
        ctx["cols"] = [{"key": k, "label": l, "rows": [i for i in items if i.status == k]} for k, l in Inquiry.STATUS]
    return render(request, "desk/leads.html", ctx)


@staff_required
def lead_detail(request, pk):
    lead = get_object_or_404(Inquiry.objects.select_related("property", "property__locality"), pk=pk)
    if request.method == "POST":
        action = request.POST.get("action")
        if action == "note":
            text = request.POST.get("text", "").strip()[:2000]
            if text:
                add_note(lead, text, request.user)
        elif action == "status":
            try:
                set_status(lead, request.POST.get("status", ""), request.user)
            except ValueError:
                messages.error(request, "That status is not valid.")
        elif action == "followup":
            raw = request.POST.get("days", "")
            if raw == "clear":
                lead.follow_up_on = None
            elif raw.isdigit():
                lead.follow_up_on = timezone.localdate() + timedelta(days=int(raw))
            else:
                try:
                    lead.follow_up_on = date.fromisoformat(request.POST.get("date", ""))
                except ValueError:
                    messages.error(request, "Choose a valid date.")
                    return redirect("desk:lead", pk=pk)
            lead.save(update_fields=["follow_up_on", "updated_at"])
            add_note(lead, "Follow-up cleared" if not lead.follow_up_on else f"Follow-up set for {lead.follow_up_on:%d %b %Y}", request.user, True)
        elif action == "property":
            lead.property = Property.objects.filter(pk=request.POST.get("property") or None).first()
            lead.save(update_fields=["property", "updated_at"])
            add_note(lead, f"Linked property: {lead.property.title if lead.property else 'none'}", request.user, True)
        return redirect("desk:lead", pk=pk)
    about = lead.property.title if lead.property else "your enquiry"
    msg = f"Hello {lead.name}, this is Dream Properties regarding {about}. Is this a good time to talk?"
    return render(request, "desk/lead.html", {
        "active": "leads", "lead": lead, "notes": lead.notes_log.select_related("author"),
        "statuses": Inquiry.STATUS, "props": Property.objects.order_by("title").only("id", "title"),
        "wa": f"https://wa.me/91{lead.phone}?text={quote(msg)}",
    })


@staff_required
@require_POST
def lead_status(request, pk):
    lead = get_object_or_404(Inquiry, pk=pk)
    try:
        status = json.loads(request.body.decode("utf-8")).get("status", "") if request.content_type == "application/json" else request.POST.get("status", "")
        changed = set_status(lead, status, request.user)
    except (ValueError, UnicodeDecodeError, AttributeError):
        return JsonResponse({"ok": False}, status=400)
    return JsonResponse({"ok": True, "changed": changed, "status": lead.status})


# ---------- properties ----------
@staff_required
def properties(request):
    start = analytics.window(30)[2]
    qs = Property.objects.select_related("locality").prefetch_related("images")
    q = request.GET.get("q", "").strip()
    if q:
        qs = qs.filter(Q(title__icontains=q) | Q(locality__name__icontains=q))
    show = request.GET.get("show", "")
    if show == "live":
        qs = qs.filter(is_published=True)
    elif show == "hidden":
        qs = qs.filter(is_published=False)
    if request.GET.get("type"):
        qs = qs.filter(property_type=request.GET["type"])
    rows = list(analytics.annotate_interest(qs, start))
    for p in rows:
        p.score = analytics.score(p)
        imgs = list(p.images.all())
        p.cover = imgs[0].image.url if imgs else ""
    sort = request.GET.get("sort", "new")
    key = {"interest": lambda p: -p.score, "views": lambda p: -p.views, "leads": lambda p: -p.lead_n,
           "price": lambda p: -p.price}.get(sort)
    if key:
        rows.sort(key=key)
    return render(request, "desk/properties.html", {
        "active": "props", "rows": rows, "f": request.GET, "sort": sort,
        "types": [t[0] for t in Property._meta.get_field("property_type").choices]})


def _save_photos(request, prop):
    remove = [int(i) for i in request.POST.getlist("remove") if i.isdigit()]
    for im in prop.images.filter(pk__in=remove):
        im.image.delete(save=False)
        im.delete()
    uploaded, skipped = 0, 0
    room = max(0, 20 - prop.images.count())
    for f in request.FILES.getlist("photos")[:room]:
        try:
            ImageField().clean(f)  # real image check (Pillow), not just the file name
            if f.size > 5 * 1024 * 1024:
                raise ValidationError("too big")
        except ValidationError:
            skipped += 1
            continue
        PropertyImage.objects.create(property=prop, image=f, order=999)
        uploaded += 1
    imgs = list(prop.images.all())
    cover = request.POST.get("cover", "")
    imgs.sort(key=lambda i: (str(i.pk) != cover, i.order, i.pk))
    for n, im in enumerate(imgs):
        if im.order != n:
            im.order = n
            im.save(update_fields=["order"])
    if skipped:
        messages.warning(request, f"{skipped} file(s) skipped: they were not valid images under 5 MB.")
    return uploaded


@staff_required
def property_edit(request, pk=None):
    obj = get_object_or_404(Property, pk=pk) if pk else None
    form = PropertyForm(request.POST or None, instance=obj, user=request.user)
    if request.method == "POST" and form.is_valid():
        prop = form.save()
        n = _save_photos(request, prop)
        messages.success(request, f"Saved \"{prop.title}\"" + (f" with {n} new photo(s)." if n else "."))
        return redirect("desk:properties")
    layout = [("Basics", ["title", "locality", "listing_type", "property_type", "status", "bedrooms", "area_sqft", "price"]),
              ("Details", ["description", "floor", "total_floors", "facing", "furnishing", "age_years", "parking", "address_line"]),
              ("Amenities", ["amenities"]),
              ("Visibility", ["is_published", "is_featured", "is_verified"])]
    sections = [(t, [form[n] for n in names if n in form.fields]) for t, names in layout]
    return render(request, "desk/property_form.html", {
        "active": "props", "form": form, "obj": obj, "sections": sections,
        "images": list(obj.images.all()) if obj else []})


@staff_required
@require_POST
def property_toggle(request, pk, field):
    if field not in ("is_published", "is_featured", "is_verified"):
        return JsonResponse({"ok": False}, status=400)
    if field == "is_verified" and not request.user.is_superuser:
        return JsonResponse({"ok": False, "error": "Only the owner can verify."}, status=403)
    obj = get_object_or_404(Property, pk=pk)
    setattr(obj, field, not getattr(obj, field))
    obj.save(update_fields=[field, "updated_at"])
    return JsonResponse({"ok": True, "value": getattr(obj, field)})


@staff_required
@require_POST
def property_delete(request, pk):
    obj = get_object_or_404(Property, pk=pk)
    title = obj.title
    for im in obj.images.all():
        im.image.delete(save=False)
    obj.delete()
    messages.success(request, f"Deleted \"{title}\". Leads that mentioned it were kept.")
    return redirect("desk:properties")

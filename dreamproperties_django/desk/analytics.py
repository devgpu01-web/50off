"""All dashboard numbers. One place, plain ORM, easy to check."""
from datetime import datetime, time, timedelta

from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from django.utils import timezone

from properties.models import Inquiry, Property, PropertyEvent
from properties.utils import format_inr

STATUS_LABEL = dict(Inquiry.STATUS)
SOURCE_LABEL = dict(Inquiry.SOURCE)
# Interest score: how strongly visitors engage with a listing. Weights are shown in the dashboard.
W_VIEW, W_SAVE, W_TAP, W_LEAD = 1, 3, 5, 10


def pct_change(cur, prev):
    if not prev:
        return None
    return round((cur - prev) / prev * 100)


def human_duration(seconds):
    m = round(seconds / 60)
    if m < 1:
        return "under a minute"
    if m < 60:
        return f"{m} min"
    h = m / 60
    return f"{h:.1f} hr" if h < 48 else f"{h / 24:.1f} days"


def annotate_interest(qs, start):
    """Adds views/saves/taps/lead_n for events since `start`. Distinct counts avoid join inflation."""
    return qs.annotate(
        views=Count("events", filter=Q(events__kind="view", events__created_at__gte=start), distinct=True),
        saves=Count("events", filter=Q(events__kind="save", events__created_at__gte=start), distinct=True),
        taps=Count("events", filter=Q(events__kind__in=["whatsapp", "visit"], events__created_at__gte=start), distinct=True),
        lead_n=Count("leads", filter=Q(leads__created_at__gte=start), distinct=True),
    )


def score(p):
    return p.views * W_VIEW + p.saves * W_SAVE + p.taps * W_TAP + p.lead_n * W_LEAD


def window(days):
    today = timezone.localdate()
    first = today - timedelta(days=days - 1)
    start = timezone.make_aware(datetime.combine(first, time.min))
    return today, first, start, start - timedelta(days=days)


def dashboard(days=30):
    today, first, start, prev_start = window(days)
    leads = Inquiry.objects.filter(created_at__gte=start)
    prev_leads = Inquiry.objects.filter(created_at__gte=prev_start, created_at__lt=start)
    n, pn = leads.count(), prev_leads.count()
    won, pwon = leads.filter(status="won").count(), prev_leads.filter(status="won").count()
    rate = round(won / n * 100) if n else 0
    prate = round(pwon / pn * 100) if pn else 0

    by_day = {r["d"]: r["c"] for r in leads.annotate(d=TruncDate("created_at")).values("d").annotate(c=Count("id")).order_by()}
    dates = [first + timedelta(days=i) for i in range(days)]
    series = [{"d": d.isoformat(), "v": by_day.get(d, 0)} for d in dates]

    secs = [(l.first_response_at - l.created_at).total_seconds()
            for l in leads.exclude(first_response_at=None).only("created_at", "first_response_at")]
    avg = sum(secs) / len(secs) if secs else None

    kinds = {r["kind"]: r["c"] for r in PropertyEvent.objects.filter(created_at__gte=start).values("kind").annotate(c=Count("id")).order_by()}
    pkinds = {r["kind"]: r["c"] for r in PropertyEvent.objects.filter(created_at__gte=prev_start, created_at__lt=start).values("kind").annotate(c=Count("id")).order_by()}
    views, pviews = kinds.get("view", 0), pkinds.get("view", 0)

    def tone(delta, good_up=True):
        if delta is None or delta == 0:
            return "flat"
        return "pos" if (delta > 0) == good_up else "neg"

    d1, d2, d3 = pct_change(n, pn), pct_change(views, pviews), rate - prate if pn else None
    kpis = [
        {"label": "New leads", "num": n, "text": str(n), "delta": d1, "tone": tone(d1), "sub": f"vs previous {days} days", "spark": ",".join(str(s["v"]) for s in series)},
        {"label": "Win rate", "num": rate, "text": f"{rate}%", "fmt": "pct", "delta": d3, "tone": tone(d3), "sub": f"{won} won of {n}"},
        {"label": "Avg response", "num": 0, "text": human_duration(avg) if avg is not None else "No data", "fmt": "raw", "delta": None, "tone": "flat", "sub": "time to first contact"},
        {"label": "Listing views", "num": views, "text": str(views), "delta": d2, "tone": tone(d2), "sub": f"{kinds.get('save', 0)} shortlisted, {kinds.get('whatsapp', 0) + kinds.get('visit', 0)} WhatsApp taps"},
    ]
    for k in kpis:
        k["delta_abs"] = abs(k["delta"]) if k["delta"] is not None else None
        k.setdefault("fmt", "int")

    props = [p for p in annotate_interest(Property.objects.filter(is_published=True).select_related("locality"), start)]
    for p in props:
        p.score = score(p)
        p.price_text = format_inr(p.price, rent=p.is_rent)
    top = sorted([p for p in props if p.score > 0], key=lambda p: -p.score)[:8]
    top_max = top[0].score if top else 1
    for p in top:
        p.pct = round(p.score / top_max * 100)

    status_counts = dict(leads.values_list("status").annotate(c=Count("id")).order_by())
    funnel = [{"key": k, "label": l, "v": status_counts.get(k, 0)} for k, l in Inquiry.STATUS]
    by_interest = [{"k": r["interest"], "v": r["c"]} for r in leads.values("interest").annotate(c=Count("id")).order_by("-c")]
    by_source = [{"k": SOURCE_LABEL.get(r["source"], r["source"]), "v": r["c"]} for r in leads.values("source").annotate(c=Count("id")).order_by("-c")]
    by_area = [{"k": r["property__locality__name"], "v": r["c"]} for r in
               leads.filter(property__isnull=False).values("property__locality__name").annotate(c=Count("id")).order_by("-c")[:6]]

    open_leads = Inquiry.objects.exclude(status__in=["won", "lost"])
    return {
        "kpis": kpis, "funnel": funnel, "top_props": top,
        "followups": open_leads.filter(follow_up_on__lte=today).select_related("property").order_by("follow_up_on")[:8],
        "recent": Inquiry.objects.select_related("property").order_by("-created_at")[:6],
        "waiting": open_leads.filter(status="new").count(),
        "open_total": open_leads.count(),
        "active_listings": Property.objects.filter(is_published=True).count(),
        "chart": {"series": series, "interest": by_interest, "area": by_area, "source": by_source,
                  "funnel": funnel, "days": days},
    }

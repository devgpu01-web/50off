"""Builds the JSON the front end reads. Text is HTML-escaped here because the page inserts it as HTML."""
from django.utils.html import escape

from .models import Locality, Property

ZONE = {"old": "Old city", "west": "West"}


def areas_payload():
    return [[escape(a.name), a.map_x, a.map_y, ZONE[a.zone], escape(a.description)] for a in Locality.objects.all()]


def _facts(p):
    fx = []
    if p.floor is not None:
        fx.append(["Floor", "Ground" if p.floor == 0 and not p.total_floors else
                   (f"{p.floor} of {p.total_floors}" if p.total_floors else str(p.floor))])
    if p.furnishing:
        fx.append(["Furnishing", p.get_furnishing_display()])
    if p.facing:
        fx.append(["Facing", p.get_facing_display()])
    if p.parking:
        fx.append(["Parking", str(p.parking)])
    if p.age_years is not None:
        fx.append(["Age", "New" if p.age_years == 0 else f"{p.age_years} yrs"])
    return fx


def listings_payload():
    qs = (Property.objects.filter(is_published=True)
          .select_related("locality").prefetch_related("images", "amenities"))
    out = []
    for p in qs:
        imgs = [i.image.url for i in p.images.all()]
        out.append({
            "id": p.pk, "t": escape(p.title), "l": escape(p.locality.name), "ty": p.property_type,
            "b": p.bedrooms, "a": p.area_sqft, "p": p.price / 100_000, "s": p.get_status_display(),
            "lt": p.listing_type, "v": p.is_verified, "f": p.is_featured,
            "img": imgs[0] if imgs else "", "imgs": imgs, "d": escape(p.description),
            "am": [escape(a.name) for a in p.amenities.all()], "fx": _facts(p),
        })
    return out

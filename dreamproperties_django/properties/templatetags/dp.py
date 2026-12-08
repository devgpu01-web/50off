from django import template

from properties.utils import format_inr

register = template.Library()


@register.filter
def inr(price, listing="sale"):
    """{{ p.price|inr:p.listing_type }} -> ₹1.65 Cr or ₹45,000 / month"""
    return format_inr(price, rent=(listing == "rent"))


@register.filter
def initials(name):
    parts = str(name).split()[:2]
    return "".join(p[0] for p in parts).upper() or "?"

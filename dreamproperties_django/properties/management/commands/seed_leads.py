"""Fills the dashboard with realistic demo leads and visitor activity. Demo only: use --clear to remove it."""
import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from properties.models import Inquiry, LeadNote, Property, PropertyEvent

NAMES = ["Asha Patel", "Rohan Shah", "Meera Desai", "Kunal Mehta", "Pooja Joshi", "Vivek Trivedi", "Nisha Parekh",
         "Amit Thakkar", "Hetal Modi", "Dhruv Bhatt", "Riya Dave", "Sanjay Rana", "Krupa Gandhi", "Jay Solanki"]


class Command(BaseCommand):
    help = "Create demo leads and visitor activity (needs properties; run seed_demo first)."

    def add_arguments(self, parser):
        parser.add_argument("--days", type=int, default=60)
        parser.add_argument("--clear", action="store_true", help="Delete ALL existing leads and events first.")

    def handle(self, *args, **o):
        rnd = random.Random(7)
        props = list(Property.objects.filter(is_published=True))
        if not props:
            self.stderr.write("No properties yet. Run: python manage.py seed_demo")
            return
        if o["clear"]:
            Inquiry.objects.all().delete()
            PropertyEvent.objects.all().delete()
        weight = [rnd.uniform(0.3, 3.0) for _ in props]
        now, days = timezone.now(), o["days"]
        events = []
        for age in range(days):
            day = now - timedelta(days=age)
            boost = 1 + (days - age) / days  # busier recently
            for _ in range(int(rnd.randint(8, 30) * boost)):
                p, vis = rnd.choices(props, weight)[0], f"demo{rnd.randrange(10**8):08x}"
                when = day - timedelta(minutes=rnd.randint(0, 1000))
                events.append((p.pk, "view", vis, when))
                if rnd.random() < .18:
                    events.append((p.pk, "save", vis, when))
                if rnd.random() < .12:
                    events.append((p.pk, rnd.choice(["whatsapp", "visit"]), vis, when))
        PropertyEvent.objects.bulk_create([PropertyEvent(property_id=pid, kind=kind, visitor=vis) for pid, kind, vis, _ in events])
        new = list(PropertyEvent.objects.order_by("-id")[:len(events)])
        new.reverse()
        for obj, (_, _, _, when) in zip(new, events):
            obj.created_at = when  # bulk_update skips auto_now_add, so the dates stick
        PropertyEvent.objects.bulk_update(new, ["created_at"], batch_size=500)
        n = 0
        for age in range(days):
            for _ in range(rnd.choice([0, 0, 1, 1, 2, 3])):
                when = now - timedelta(days=age, minutes=rnd.randint(0, 900))
                prop = rnd.choices(props, weight)[0] if rnd.random() < .7 else None
                if age > 20:
                    status = rnd.choices(["won", "lost", "negotiation", "contacted"], [3, 4, 1, 1])[0]
                elif age > 5:
                    status = rnd.choices(["contacted", "visit", "negotiation", "won", "lost", "new"], [4, 3, 2, 1, 2, 1])[0]
                else:
                    status = rnd.choices(["new", "contacted", "visit"], [5, 3, 1])[0]
                lead = Inquiry.objects.create(
                    name=rnd.choice(NAMES), phone="9" + "".join(str(rnd.randrange(10)) for _ in range(9)),
                    interest=rnd.choices(["Buy", "Rent", "Sell", "Invest"], [5, 2, 2, 1])[0], property=prop,
                    source="property" if prop else rnd.choice(["form", "valuation"]), status=status,
                    budget=rnd.choice(["", "₹1 Cr", "₹1.5 Cr", "₹60 Lakh"]),
                    message="Interested. Please call me." if rnd.random() < .5 else "",
                    follow_up_on=(timezone.localdate() + timedelta(days=rnd.randint(-2, 4))) if status in ("contacted", "visit", "negotiation") and rnd.random() < .5 else None)
                fr = when + timedelta(minutes=rnd.randint(4, 240)) if status != "new" else None
                Inquiry.objects.filter(pk=lead.pk).update(created_at=when, updated_at=when, first_response_at=fr)
                if status != "new":
                    LeadNote.objects.create(inquiry=lead, text="Called and discussed requirements.")
                n += 1
        self.stdout.write(self.style.SUCCESS(f"Created {n} demo leads and {len(events)} visitor events."))

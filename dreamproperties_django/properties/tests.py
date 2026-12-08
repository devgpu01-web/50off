import json
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from django.utils import timezone

from desk import analytics
from . import services
from .leads import register_enquiry, set_status
from .models import Inquiry, Locality, Property, PropertyEvent
from .utils import emi, format_inr, indian_commas, normalize_phone, price_per_sqft


class MoneyLogic(SimpleTestCase):
    def test_format(self):
        self.assertEqual(indian_commas(12345678), "1,23,45,678")
        self.assertEqual(format_inr(16_500_000), "₹1.65 Cr")
        self.assertEqual(format_inr(9_500_000), "₹95 Lakh")
        self.assertEqual(format_inr(45_000, rent=True), "₹45,000 / month")

    def test_rate_and_emi(self):
        self.assertEqual(price_per_sqft(16_500_000, 1800), 9167)
        self.assertEqual(emi(8_000_000, 8.5, 20), 69426)
        self.assertEqual(emi(1_200_000, 0, 10), 10_000)

    def test_phone(self):
        self.assertEqual(normalize_phone("+91 79840 78909"), "7984078909")
        with self.assertRaises(ValueError):
            normalize_phone("12345")


class Base(TestCase):
    def setUp(self):
        cache.clear()
        self.loc = Locality.objects.create(name="Bopal", zone="west", map_x=90, map_y=400)

    def make(self, **kw):
        base = dict(title="Skyline 3 BHK", locality=self.loc, property_type="Apartment", bedrooms=3, area_sqft=1650, price=9_500_000)
        base.update(kw)
        return Property(**base)


class PropertyRules(Base):
    def test_valid_and_slug(self):
        p = self.make(); p.full_clean(); p.save()
        self.assertEqual(p.slug, "skyline-3-bhk-bopal")
        p2 = self.make(); p2.save()
        self.assertEqual(p2.slug, "skyline-3-bhk-bopal-2")

    def test_bhk_rules(self):
        with self.assertRaises(ValidationError):
            self.make(bedrooms=0).full_clean()
        with self.assertRaises(ValidationError):
            self.make(property_type="Plot", bedrooms=2).full_clean()

    def test_price_typo_guard(self):
        with self.assertRaises(ValidationError):
            self.make(price=9_500).full_clean()

    def test_floor_rule(self):
        with self.assertRaises(ValidationError):
            self.make(floor=9, total_floors=5).full_clean()

    def test_payload(self):
        self.make().save()
        row = services.listings_payload()[0]
        self.assertEqual(row["p"], 95.0)
        self.assertFalse(row["v"])


class LeadLogic(Base):
    def test_status_records_first_response_and_note(self):
        lead = Inquiry.objects.create(name="A", phone="9825011111", interest="Buy")
        self.assertTrue(set_status(lead, "contacted"))
        lead.refresh_from_db()
        self.assertIsNotNone(lead.first_response_at)
        self.assertEqual(lead.notes_log.count(), 1)
        self.assertFalse(set_status(lead, "contacted"))
        with self.assertRaises(ValueError):
            set_status(lead, "bogus")

    def test_repeat_enquiry_does_not_duplicate(self):
        p = self.make(); p.save()
        a, created = register_enquiry(name="A", phone="9825011111", interest="Buy")
        b, created2 = register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        self.assertTrue(created); self.assertFalse(created2)
        self.assertEqual(Inquiry.objects.count(), 1)
        b.refresh_from_db()
        self.assertEqual(b.property_id, p.pk)

    def test_closed_lead_allows_new_one(self):
        a, _ = register_enquiry(name="A", phone="9825011111", interest="Buy")
        set_status(a, "won")
        _, created = register_enquiry(name="A", phone="9825011111", interest="Rent")
        self.assertTrue(created)


class Endpoints(Base):
    def post(self, name, body):
        return self.client.post(reverse(name), json.dumps(body), content_type="application/json")

    def test_enquiry_saves_with_property(self):
        p = self.make(); p.save()
        r = self.post("enquiry", {"name": "Asha", "phone": "+91 98250 11111", "interest": "Buy", "property": p.pk, "source": "property"})
        self.assertEqual(r.status_code, 200)
        lead = Inquiry.objects.get()
        self.assertEqual((lead.phone, lead.property_id, lead.source), ("9825011111", p.pk, "property"))

    def test_enquiry_rejects_bad_phone_and_honeypot(self):
        self.assertEqual(self.post("enquiry", {"name": "A", "phone": "123", "interest": "Buy"}).status_code, 400)
        self.post("enquiry", {"name": "Bot", "phone": "9825011111", "interest": "Buy", "website": "spam"})
        self.assertEqual(Inquiry.objects.count(), 0)

    def test_track_counts_once_per_visitor(self):
        p = self.make(); p.save()
        for _ in range(3):
            self.post("track", {"p": p.pk, "k": "view", "v": "abc"})
        self.assertEqual(PropertyEvent.objects.filter(kind="view").count(), 1)
        self.assertEqual(self.post("track", {"p": p.pk, "k": "hack", "v": "x"}).status_code, 400)
        self.assertEqual(self.post("track", {"p": 99999, "k": "view", "v": "x"}).status_code, 400)

    def test_get_not_allowed(self):
        self.assertEqual(self.client.get(reverse("enquiry")).status_code, 405)


class DeskSecurity(Base):
    def setUp(self):
        super().setUp()
        self.staff = User.objects.create_user("broker", password="Str0ng-pass-123", is_staff=True)
        self.plain = User.objects.create_user("visitor", password="Str0ng-pass-123")

    def test_anonymous_is_sent_to_login(self):
        for name in ("desk:dashboard", "desk:leads", "desk:properties", "desk:property_new"):
            r = self.client.get(reverse(name))
            self.assertEqual(r.status_code, 302)
            self.assertIn("/login/", r["Location"])

    def test_default_admin_path_is_gone(self):
        self.assertEqual(self.client.get("/admin/").status_code, 404)

    def test_non_staff_cannot_sign_in(self):
        r = self.client.post(reverse("desk:login"), {"username": "visitor", "password": "Str0ng-pass-123"})
        self.assertEqual(r.status_code, 200)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_staff_sign_in_and_pages(self):
        self.assertEqual(self.client.post(reverse("desk:login"), {"username": "broker", "password": "Str0ng-pass-123"}).status_code, 302)
        p = self.make(); p.save()
        PropertyEvent.objects.create(property=p, kind="view", visitor="a")
        register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        for name in ("desk:dashboard", "desk:leads", "desk:properties", "desk:property_new", "desk:password"):
            self.assertEqual(self.client.get(reverse(name)).status_code, 200, name)
        self.assertEqual(self.client.get(reverse("desk:leads") + "?view=table").status_code, 200)

    def test_lockout_after_failed_attempts(self):
        for _ in range(5):
            self.client.post(reverse("desk:login"), {"username": "broker", "password": "wrong"})
        r = self.client.post(reverse("desk:login"), {"username": "broker", "password": "Str0ng-pass-123"})
        self.assertEqual(r.status_code, 429)

    def test_logout_requires_post(self):
        self.client.force_login(self.staff)
        self.assertEqual(self.client.get(reverse("desk:logout")).status_code, 405)

    def test_only_owner_verifies(self):
        p = self.make(); p.save()
        self.client.force_login(self.staff)
        r = self.client.post(reverse("desk:property_toggle", args=[p.pk, "is_verified"]))
        self.assertEqual(r.status_code, 403)


class Analytics(Base):
    def test_dashboard_numbers(self):
        p = self.make(); p.save()
        for kind in ("view", "view", "save", "whatsapp"):
            PropertyEvent.objects.create(property=p, kind=kind, visitor=kind)
        lead, _ = register_enquiry(name="A", phone="9825011111", interest="Buy", property_id=p.pk, source="property")
        set_status(lead, "won")
        d = analytics.dashboard(30)
        self.assertEqual(d["kpis"][0]["num"], 1)
        self.assertEqual(d["kpis"][1]["num"], 100)
        top = d["top_props"][0]
        self.assertEqual((top.views, top.saves, top.taps, top.lead_n), (2, 1, 1, 1))
        self.assertEqual(top.score, 2 + 3 + 5 + 10)

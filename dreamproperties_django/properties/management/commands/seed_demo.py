"""Loads the sample areas and listings so the site is not empty. Safe to run twice."""
import json

from django.core.management.base import BaseCommand

from properties.models import Amenity, Locality, Property

DATA = json.loads(r'''{"L": [{"t": "Heritage pol house", "l": "Dariyapur", "ty": "Pol House", "b": 4, "a": 1800, "p": 165, "s": "Ready to Move"}, {"t": "Corner shop, main road", "l": "Relief Road", "ty": "Shop", "b": 0, "a": 420, "p": 210, "s": "Ready to Move"}, {"t": "Ground-floor trading shop", "l": "Kalupur", "ty": "Shop", "b": 0, "a": 350, "p": 180, "s": "Ready to Move"}, {"t": "Restored pol home", "l": "Khadia", "ty": "Pol House", "b": 3, "a": 1400, "p": 120, "s": "Ready to Move"}, {"t": "2 BHK near the river", "l": "Jamalpur", "ty": "Apartment", "b": 2, "a": 980, "p": 58, "s": "Ready to Move"}, {"t": "Office-cum-godown", "l": "Shahpur", "ty": "Office", "b": 0, "a": 2200, "p": 140, "s": "Ready to Move"}, {"t": "Riverside 3 BHK", "l": "Ellisbridge", "ty": "Apartment", "b": 3, "a": 1700, "p": 210, "s": "Ready to Move"}, {"t": "Garden-facing 4 BHK", "l": "Prahlad Nagar", "ty": "Apartment", "b": 4, "a": 2750, "p": 385, "s": "Ready to Move"}, {"t": "Corner bungalow with lawn", "l": "Shela", "ty": "Villa", "b": 5, "a": 4200, "p": 520, "s": "Ready to Move"}, {"t": "Skyline 3 BHK", "l": "Bopal", "ty": "Apartment", "b": 3, "a": 1650, "p": 95, "s": "Under Construction"}, {"t": "Grade A office floor", "l": "SG Highway", "ty": "Office", "b": 0, "a": 2400, "p": 420, "s": "Under Construction"}, {"t": "Gated plot", "l": "Shela", "ty": "Plot", "b": 0, "a": 4500, "p": 240, "s": "New Launch"}], "A": [["Kalupur", 585, 255, "Old city", "The railway-station side of the walled city and a wholesale hub for textiles and trade. Shops and godowns dominate."], ["Dariyapur", 555, 190, "Old city", "Dense pols and old homes near the river’s east bank, close to Delhi Darwaza."], ["Shahpur", 505, 215, "Old city", "Riverside old-city belt with mixed homes, workshops and small offices."], ["Jamalpur", 525, 325, "Old city", "Southern old-city edge near the river and the vegetable market. Compact flats and shops."], ["Khadia", 610, 215, "Old city", "Heritage pols and community lanes, popular with buyers who want walkable old-city living."], ["Raikhad", 548, 345, "Old city", "Near Gol Pol and the Jamalpur gate, with old homes and a growing restoration interest."], ["Manek Chowk", 570, 300, "Old city", "The jewellery and market heart of the walled city. High footfall, prime for retail."], ["Lal Darwaza", 500, 285, "Old city", "Historic gate and bazaar close to Bhadra, well connected and always busy."], ["Relief Road", 600, 330, "Old city", "A major commercial street for showrooms and trading offices."], ["Ellisbridge", 375, 300, "West", "Established riverside west bank with older apartments and quick access to the centre."], ["Navrangpura", 310, 250, "West", "A mature residential and commercial pocket with colleges, clubs and offices."], ["Vastrapur", 245, 215, "West", "Lake-side apartments and cafés, popular with professionals and families."], ["Satellite", 215, 290, "West", "Well-settled residential belt with large apartments and premium schools."], ["Prahlad Nagar", 160, 330, "West", "Business towers and premium apartments with an established social scene."], ["SG Highway", 150, 170, "West", "Offices, malls and high-rise towers. Strong for rentals and commercial."], ["Thaltej", 205, 120, "West", "Quiet premium homes toward the Sarkhej–Gandhinagar corridor."], ["Gota", 130, 60, "West", "Value-first family flats, with improving metro and road access."], ["Bopal", 90, 400, "West", "Newer townships and 3 BHK flats beyond the SP Ring Road."], ["Shela", 45, 350, "West", "Ring-road bungalows, row houses and plots in a fast-growing pocket."]]}''')
STATUS = {"Ready to Move": "ready", "Under Construction": "uc", "New Launch": "new"}
ZONE = {"Old city": "old", "West": "west"}


class Command(BaseCommand):
    help = "Create sample localities, amenities and listings."

    def handle(self, *args, **opts):
        for name, x, y, zone, desc in DATA["A"]:
            Locality.objects.update_or_create(name=name, defaults={"map_x": x, "map_y": y, "zone": ZONE[zone], "description": desc})
        for name in ("Lift", "Covered parking", "24x7 security", "Power backup", "Garden", "Gym", "Clubhouse"):
            Amenity.objects.get_or_create(name=name)
        made = 0
        for r in DATA["L"]:
            loc = Locality.objects.get(name=r["l"])
            if Property.objects.filter(title=r["t"], locality=loc).exists():
                continue
            p = Property(title=r["t"], locality=loc, property_type=r["ty"], bedrooms=r["b"], area_sqft=r["a"],
                         price=round(r["p"] * 100_000), status=STATUS[r["s"]],
                         description="Sample listing. Edit or delete it in the admin.")
            p.full_clean()
            p.save()
            made += 1
        self.stdout.write(self.style.SUCCESS(f"Localities: {Locality.objects.count()}, new sample listings: {made}"))

from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify

from .utils import format_inr, price_per_sqft

RESIDENTIAL = {"Apartment", "Villa", "Row House", "Pol House", "Penthouse"}
PROPERTY_TYPES = [(t, t) for t in ("Apartment", "Villa", "Row House", "Pol House", "Penthouse", "Plot", "Shop", "Office")]


def validate_image_size(f):
    if f.size > 5 * 1024 * 1024:
        raise ValidationError("Image is larger than 5 MB. Please compress it first.")


class Locality(models.Model):
    ZONES = [("old", "Walled old city"), ("west", "West Ahmedabad")]
    name = models.CharField(max_length=60, unique=True)
    zone = models.CharField(max_length=4, choices=ZONES)
    description = models.TextField(blank=True, help_text="One or two sentences shown on the Areas page.")
    map_x = models.PositiveSmallIntegerField(default=400, validators=[MaxValueValidator(800)], help_text="Position on the schematic map, 0 to 800 (left to right).")
    map_y = models.PositiveSmallIntegerField(default=260, validators=[MaxValueValidator(520)], help_text="Position on the schematic map, 0 to 520 (top to bottom).")

    class Meta:
        ordering = ["zone", "name"]
        verbose_name_plural = "localities"

    def __str__(self):
        return self.name


class Amenity(models.Model):
    name = models.CharField(max_length=50, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "amenities"

    def __str__(self):
        return self.name


class Property(models.Model):
    LISTING = [("sale", "For sale"), ("rent", "For rent")]
    STATUS = [("ready", "Ready to Move"), ("uc", "Under Construction"), ("new", "New Launch")]
    FACING = [("east", "East"), ("west", "West"), ("north", "North"), ("south", "South")]
    FURNISHING = [("unfurnished", "Unfurnished"), ("semi", "Semi-furnished"), ("full", "Fully furnished")]

    title = models.CharField(max_length=120)
    slug = models.SlugField(max_length=160, unique=True, editable=False, blank=True)
    locality = models.ForeignKey(Locality, on_delete=models.PROTECT, related_name="properties")
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPES)
    listing_type = models.CharField(max_length=4, choices=LISTING, default="sale")
    bedrooms = models.PositiveSmallIntegerField("BHK", default=0, validators=[MaxValueValidator(20)], help_text="Use 0 for plots, shops and offices.")
    area_sqft = models.PositiveIntegerField("Area (sq.ft)", validators=[MinValueValidator(1)])
    price = models.BigIntegerField("Price (₹)", validators=[MinValueValidator(1)], help_text="Total price in rupees for sale, or monthly rent in rupees for rent. Enter plain digits, e.g. 16500000.")
    status = models.CharField(max_length=5, choices=STATUS, default="ready")
    description = models.TextField(blank=True)
    address_line = models.CharField("Address (private, not shown)", max_length=200, blank=True)
    floor = models.PositiveSmallIntegerField(null=True, blank=True, help_text="0 = ground floor.")
    total_floors = models.PositiveSmallIntegerField(null=True, blank=True)
    facing = models.CharField(max_length=5, choices=FACING, blank=True)
    furnishing = models.CharField(max_length=11, choices=FURNISHING, blank=True)
    age_years = models.PositiveSmallIntegerField("Age (years)", null=True, blank=True, help_text="0 = brand new.")
    parking = models.PositiveSmallIntegerField("Parking spots", default=0)
    amenities = models.ManyToManyField(Amenity, blank=True)
    is_featured = models.BooleanField(default=False, help_text="Shown first and on the home page.")
    is_verified = models.BooleanField(default=False, help_text="Only tick after documents and title are checked. Shows a Verified tick.")
    is_published = models.BooleanField(default=True, help_text="Untick to hide from the website without deleting.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-created_at"]
        verbose_name_plural = "properties"
        indexes = [models.Index(fields=["is_published", "listing_type", "property_type"])]

    def __str__(self):
        return f"{self.title}, {self.locality}"

    @property
    def is_rent(self):
        return self.listing_type == "rent"

    @property
    def price_display(self):
        return format_inr(self.price, rent=self.is_rent)

    @property
    def rate_per_sqft(self):
        return price_per_sqft(self.price, self.area_sqft)

    def clean(self):
        errors = {}
        residential = self.property_type in RESIDENTIAL
        beds = self.bedrooms or 0
        if self.property_type:
            if residential and beds < 1:
                errors["bedrooms"] = "Homes need at least 1 BHK."
            if not residential and beds:
                errors["bedrooms"] = "Plots, shops and offices must have 0 BHK."
        if self.floor is not None and self.total_floors is not None and self.floor > self.total_floors:
            errors["floor"] = "Floor cannot be higher than the total number of floors."
        if self.property_type == "Plot" and (self.floor is not None or self.total_floors is not None):
            errors["floor"] = "Plots do not have floors."
        if self.price and self.area_sqft:
            rate = self.price / self.area_sqft
            lo, hi = (5, 5_000) if self.is_rent else (300, 1_000_000)
            if not lo <= rate <= hi:
                errors["price"] = (f"This works out to ₹{rate:,.0f} per sq.ft"
                                   f"{' per month' if self.is_rent else ''}, which looks like a typo. Check price and area.")
        if errors:
            raise ValidationError(errors)

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(f"{self.title}-{self.locality.name}")[:140] or "property"
            slug, n = base, 2
            while Property.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, n = f"{base}-{n}", n + 1
            self.slug = slug
        super().save(*args, **kwargs)


class PropertyImage(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="properties/%Y/%m/", validators=[validate_image_size])
    caption = models.CharField(max_length=120, blank=True)
    order = models.PositiveSmallIntegerField(default=0, help_text="Lowest number is the cover photo.")

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"Photo {self.order} of {self.property_id}"


class Inquiry(models.Model):
    """A lead. Created by the website forms, then worked through the pipeline in the desk."""
    INTEREST = [(i, i) for i in ("Buy", "Sell", "Rent", "Invest")]
    STATUS = [("new", "New"), ("contacted", "Contacted"), ("visit", "Site visit"), ("negotiation", "Negotiation"), ("won", "Won"), ("lost", "Lost")]
    SOURCE = [("form", "Contact form"), ("valuation", "Valuation form"), ("property", "Property page")]
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=10, db_index=True)
    email = models.EmailField(blank=True)
    interest = models.CharField(max_length=6, choices=INTEREST)
    budget = models.CharField(max_length=60, blank=True)
    message = models.TextField(blank=True, max_length=2000)
    property = models.ForeignKey(Property, null=True, blank=True, on_delete=models.SET_NULL, related_name="leads")
    status = models.CharField(max_length=11, choices=STATUS, default="new", db_index=True)
    source = models.CharField(max_length=9, choices=SOURCE, default="form")
    follow_up_on = models.DateField(null=True, blank=True)
    first_response_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "enquiries"

    def __str__(self):
        return f"{self.name} ({self.interest})"

    def is_open(self):
        """Not a @property: this class has a field called `property`, which would shadow the decorator."""
        return self.status not in ("won", "lost")


class LeadNote(models.Model):
    inquiry = models.ForeignKey(Inquiry, on_delete=models.CASCADE, related_name="notes_log")
    text = models.TextField(max_length=2000)
    author = models.ForeignKey("auth.User", null=True, blank=True, on_delete=models.SET_NULL)
    is_system = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class PropertyEvent(models.Model):
    """One visitor action on a listing. Powers the interest analytics."""
    KIND = [("view", "Viewed"), ("save", "Shortlisted"), ("whatsapp", "WhatsApp tap"), ("visit", "Visit booking tap")]
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="events")
    kind = models.CharField(max_length=8, choices=KIND)
    visitor = models.CharField(max_length=40, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["property", "kind", "created_at"]), models.Index(fields=["created_at"])]

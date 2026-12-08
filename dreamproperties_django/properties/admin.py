from django.contrib import admin, messages

from .models import Amenity, Inquiry, LeadNote, Locality, Property, PropertyEvent, PropertyImage


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 5
    fields = ("image", "caption", "order")


@admin.register(Locality)
class LocalityAdmin(admin.ModelAdmin):
    list_display = ("name", "zone", "map_x", "map_y")
    list_filter = ("zone",)
    search_fields = ("name",)


admin.site.register(Amenity)


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ("title", "locality", "property_type", "listing_type", "bedrooms", "area_sqft", "price_text", "rate_text", "status", "is_featured", "is_verified", "is_published")
    list_filter = ("is_published", "listing_type", "property_type", "status", "is_verified", "locality__zone", "locality")
    list_editable = ("is_featured", "is_published")
    search_fields = ("title", "locality__name", "description", "address_line")
    filter_horizontal = ("amenities",)
    inlines = [PropertyImageInline]
    save_on_top = True
    actions = ["publish", "unpublish", "mark_verified"]
    fieldsets = (
        ("Basics", {"fields": ("title", "locality", "property_type", "listing_type", "status", "bedrooms", "area_sqft", "price", "rate_text")}),
        ("Details", {"fields": ("description", "address_line", "floor", "total_floors", "facing", "furnishing", "age_years", "parking", "amenities")}),
        ("Visibility", {"fields": ("is_published", "is_featured", "is_verified")}),
        ("System", {"classes": ("collapse",), "fields": ("slug", "created_at", "updated_at")}),
    )
    readonly_fields = ("rate_text", "slug", "created_at", "updated_at")

    def get_readonly_fields(self, request, obj=None):
        ro = list(super().get_readonly_fields(request, obj))
        if not request.user.is_superuser:
            ro.append("is_verified")  # only the owner (superuser) can mark a listing verified
        return ro

    @admin.display(description="Price", ordering="price")
    def price_text(self, obj):
        return obj.price_display

    @admin.display(description="Rate per sq.ft")
    def rate_text(self, obj):
        if not obj or not obj.pk or not obj.area_sqft:
            return "-"
        return f"₹{obj.rate_per_sqft:,}" + (" / month" if obj.is_rent else "")

    @admin.action(description="Publish selected")
    def publish(self, request, qs):
        self.message_user(request, f"{qs.update(is_published=True)} published.")

    @admin.action(description="Hide selected from the website")
    def unpublish(self, request, qs):
        self.message_user(request, f"{qs.update(is_published=False)} hidden.")

    @admin.action(description="Mark selected as verified (owner only)")
    def mark_verified(self, request, qs):
        if not request.user.is_superuser:
            self.message_user(request, "Only the site owner can verify listings.", messages.ERROR)
            return
        self.message_user(request, f"{qs.update(is_verified=True)} verified.")


class LeadNoteInline(admin.TabularInline):
    model = LeadNote
    extra = 0
    readonly_fields = ("text", "author", "is_system", "created_at")
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ("created_at", "name", "phone", "interest", "property", "status", "source", "follow_up_on")
    list_filter = ("status", "interest", "source")
    search_fields = ("name", "phone", "email", "message", "property__title")
    date_hierarchy = "created_at"
    inlines = [LeadNoteInline]
    readonly_fields = ("created_at", "updated_at", "first_response_at")


@admin.register(PropertyEvent)
class PropertyEventAdmin(admin.ModelAdmin):
    list_display = ("created_at", "property", "kind")
    list_filter = ("kind",)
    date_hierarchy = "created_at"

    def has_add_permission(self, request):
        return False

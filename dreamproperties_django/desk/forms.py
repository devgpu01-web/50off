from django import forms

from properties.models import Property


class PropertyForm(forms.ModelForm):
    class Meta:
        model = Property
        fields = ["title", "locality", "listing_type", "property_type", "status", "bedrooms", "area_sqft", "price",
                  "description", "address_line", "floor", "total_floors", "facing", "furnishing", "age_years", "parking",
                  "amenities", "is_published", "is_featured", "is_verified"]
        widgets = {"description": forms.Textarea(attrs={"rows": 5}),
                   "amenities": forms.CheckboxSelectMultiple}

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        if not (user and user.is_superuser):
            self.fields.pop("is_verified")  # only the owner can verify a listing
        for name, f in self.fields.items():
            if not isinstance(f.widget, (forms.CheckboxInput, forms.CheckboxSelectMultiple)):
                f.widget.attrs["class"] = "inp"
        self.fields["price"].widget.attrs.update({"inputmode": "numeric", "placeholder": "e.g. 16500000"})

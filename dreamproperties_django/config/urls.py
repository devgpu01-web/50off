from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "Dream Properties admin"
admin.site.site_title = "Dream Properties"
admin.site.index_title = "Data admin"

ROOT = settings.ADMIN_URL
urlpatterns = [
    path(f"{ROOT}/manage/", admin.site.urls),          # raw data admin (owner only, private path)
    path(f"{ROOT}/", include("desk.urls")),             # the broker desk
    path("", include("properties.urls")),               # public website
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

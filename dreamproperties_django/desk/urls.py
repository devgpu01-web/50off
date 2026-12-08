from django.contrib.auth.views import LogoutView
from django.urls import path

from . import views

app_name = "desk"
urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("login/", views.DeskLogin.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),  # POST only
    path("leads/", views.leads, name="leads"),
    path("leads/<int:pk>/", views.lead_detail, name="lead"),
    path("leads/<int:pk>/status/", views.lead_status, name="lead_status"),
    path("properties/", views.properties, name="properties"),
    path("properties/new/", views.property_edit, name="property_new"),
    path("properties/<int:pk>/", views.property_edit, name="property_edit"),
    path("properties/<int:pk>/toggle/<str:field>/", views.property_toggle, name="property_toggle"),
    path("properties/<int:pk>/delete/", views.property_delete, name="property_delete"),
    path("account/password/", views.DeskPassword.as_view(), name="password"),
]

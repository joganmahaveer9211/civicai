from django.urls import path

from .views import ChartsView, DashboardView, MapDataView

urlpatterns = [
    path("dashboard/", DashboardView.as_view()),
    path("charts/", ChartsView.as_view()),
    path("map/", MapDataView.as_view()),
]

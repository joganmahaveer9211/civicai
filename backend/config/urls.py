from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health),
    path("api/auth/", include("accounts.urls")),
    path("api/complaints/", include("complaints.urls")),
    path("api/departments/", include("departments.urls")),
    path("api/feedback/", include("feedback.urls")),
    path("api/analytics/", include("analytics.urls")),
    path("api/ml/", include("ml_engine.urls")),
]

# Uploaded images are served by Django in development only.
# For production use cloud object storage (see DEPLOYMENT_GUIDE.md).
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

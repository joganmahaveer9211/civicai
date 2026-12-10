from django.urls import path

from .views import ModelInfoView, PredictCategoryView

urlpatterns = [
    path("predict/", PredictCategoryView.as_view()),
    path("model-info/", ModelInfoView.as_view()),
]

from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from complaints.priority import calculate_priority
from complaints.services import department_name_for

from .predictor import ModelNotTrained, model_info, predict_category


class PredictInputSerializer(serializers.Serializer):
    description = serializers.CharField(min_length=10, max_length=2000)


class PredictCategoryView(APIView):
    """POST {description} -> ML category, plus rule-based priority and department preview.
    Used by the complaint form to show a live suggestion before submitting."""

    def post(self, request):
        s = PredictInputSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        text = s.validated_data["description"]
        try:
            ml = predict_category(text)
        except ModelNotTrained as e:
            return Response({"detail": str(e)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        pr = calculate_priority(text, ml["category"])
        return Response({
            "classification": {**ml, "method": "machine learning (TF-IDF + Logistic Regression)"},
            "priority": {"priority": pr["priority"], "reason": pr["reason"], "method": "rule-based scoring"},
            "department": department_name_for(ml["category"]),
        })


class ModelInfoView(APIView):
    def get(self, request):
        try:
            return Response(model_info())
        except ModelNotTrained as e:
            return Response({"detail": str(e)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

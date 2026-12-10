from django.contrib import admin

from .models import Complaint, ComplaintStatusHistory


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ("unique_complaint_id", "title", "predicted_category", "priority", "status", "is_demo")
    list_filter = ("predicted_category", "priority", "status", "is_demo")
    search_fields = ("unique_complaint_id", "title")


admin.site.register(ComplaintStatusHistory)

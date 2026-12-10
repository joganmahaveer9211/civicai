import secrets

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


def validate_image_size(f):
    limit = settings.MAX_IMAGE_MB * 1024 * 1024
    if f.size > limit:
        raise ValidationError(f"Image must be smaller than {settings.MAX_IMAGE_MB} MB.")


class Complaint(models.Model):
    class Category(models.TextChoices):
        ROAD = "Road Damage", "Road Damage"
        GARBAGE = "Garbage and Sanitation", "Garbage and Sanitation"
        WATER = "Water Supply", "Water Supply"
        DRAINAGE = "Drainage and Sewerage", "Drainage and Sewerage"
        STREETLIGHT = "Streetlight", "Streetlight"
        OTHER = "Other Infrastructure", "Other Infrastructure"

    class Priority(models.TextChoices):
        LOW = "Low", "Low"
        MEDIUM = "Medium", "Medium"
        HIGH = "High", "High"
        CRITICAL = "Critical", "Critical"

    class Status(models.TextChoices):
        SUBMITTED = "Submitted", "Submitted"
        UNDER_REVIEW = "Under Review", "Under Review"
        IN_PROGRESS = "In Progress", "In Progress"
        RESOLVED = "Resolved", "Resolved"
        CLOSED = "Closed", "Closed"

    # Which status changes are allowed (anything else is rejected with a 400).
    ALLOWED_TRANSITIONS = {
        "Submitted": ["Under Review", "In Progress", "Resolved"],
        "Under Review": ["In Progress", "Resolved"],
        "In Progress": ["Under Review", "Resolved"],
        "Resolved": ["In Progress", "Closed"],
        "Closed": [],
    }

    unique_complaint_id = models.CharField(max_length=24, unique=True, editable=False)
    citizen = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="complaints")
    title = models.CharField(max_length=150)
    description = models.TextField(max_length=2000)
    predicted_category = models.CharField(max_length=40, choices=Category.choices)
    category_confidence = models.FloatField(null=True, blank=True)  # from the ML model
    priority = models.CharField(max_length=10, choices=Priority.choices)
    priority_reason = models.CharField(max_length=500, blank=True)  # from the rule engine
    department = models.ForeignKey("departments.Department", on_delete=models.SET_NULL, null=True, related_name="complaints")
    address = models.CharField(max_length=255)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True,
                                   validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True,
                                    validators=[MinValueValidator(-180), MaxValueValidator(180)])
    optional_image = models.ImageField(upload_to="complaints/%Y/%m/", null=True, blank=True,
                                       validators=[validate_image_size])
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.SUBMITTED)
    is_demo = models.BooleanField(default=False, help_text="True for seeded demo records")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["priority"]),
            models.Index(fields=["predicted_category"]),
            models.Index(fields=["citizen", "-created_at"]),
        ]

    def __str__(self):
        return f"{self.unique_complaint_id} - {self.title}"

    def save(self, *args, **kwargs):
        if not self.unique_complaint_id:
            for _ in range(10):
                candidate = f"CIV-{timezone.now():%Y%m%d}-{secrets.token_hex(3).upper()}"
                if not Complaint.objects.filter(unique_complaint_id=candidate).exists():
                    self.unique_complaint_id = candidate
                    break
        super().save(*args, **kwargs)


class ComplaintStatusHistory(models.Model):
    complaint = models.ForeignKey(Complaint, on_delete=models.CASCADE, related_name="history")
    previous_status = models.CharField(max_length=15, blank=True)
    new_status = models.CharField(max_length=15, choices=Complaint.Status.choices)
    remarks = models.TextField(blank=True)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]
        verbose_name_plural = "Complaint status history"

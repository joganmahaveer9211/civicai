"""Business logic for creating a complaint: ML classification -> rule-based priority -> department."""
from django.db import transaction

from departments.models import Department
from ml_engine.predictor import predict_category

from .models import Complaint, ComplaintStatusHistory
from .priority import calculate_priority

# Category -> department mapping (simple dictionary, as required)
CATEGORY_TO_DEPARTMENT = {
    "Road Damage": "Roads / Public Works Department",
    "Garbage and Sanitation": "Sanitation Department",
    "Water Supply": "Water Supply Department",
    "Drainage and Sewerage": "Drainage Department",
    "Streetlight": "Electrical Department",
    "Other Infrastructure": "General Administration Department",
}


def department_name_for(category: str) -> str:
    return CATEGORY_TO_DEPARTMENT[category]


def department_for(category: str):
    return Department.objects.filter(department_name=department_name_for(category)).first()


@transaction.atomic
def create_complaint(*, citizen, title, description, address, latitude=None, longitude=None,
                     optional_image=None, is_demo=False) -> Complaint:
    ml = predict_category(description)                           # 1. machine learning
    pr = calculate_priority(description, ml["category"])          # 2. rule-based priority
    complaint = Complaint.objects.create(                         # 3. department mapping + save
        citizen=citizen, title=title, description=description, address=address,
        latitude=latitude, longitude=longitude, optional_image=optional_image,
        predicted_category=ml["category"], category_confidence=ml["confidence"],
        priority=pr["priority"], priority_reason=pr["reason"][:500],
        department=department_for(ml["category"]), is_demo=is_demo,
    )
    ComplaintStatusHistory.objects.create(
        complaint=complaint, previous_status="", new_status=Complaint.Status.SUBMITTED,
        remarks="Complaint submitted. Category, priority and department assigned automatically.",
        updated_by=citizen,
    )
    return complaint


@transaction.atomic
def change_status(*, complaint, new_status, remarks, admin_user):
    """Validate and apply a status change, saving one history row."""
    from django.core.exceptions import ValidationError
    from django.utils import timezone

    if new_status == complaint.status:
        raise ValidationError("Complaint is already in this status.")
    if new_status not in Complaint.ALLOWED_TRANSITIONS[complaint.status]:
        allowed = ", ".join(Complaint.ALLOWED_TRANSITIONS[complaint.status]) or "none (complaint is closed)"
        raise ValidationError(f"Cannot move from '{complaint.status}' to '{new_status}'. Allowed: {allowed}.")
    previous = complaint.status
    complaint.status = new_status
    if new_status == Complaint.Status.RESOLVED:
        complaint.resolved_at = timezone.now()
    elif new_status == Complaint.Status.IN_PROGRESS and previous == Complaint.Status.RESOLVED:
        complaint.resolved_at = None  # reopened
    complaint.save()
    ComplaintStatusHistory.objects.create(
        complaint=complaint, previous_status=previous, new_status=new_status,
        remarks=remarks, updated_by=admin_user,
    )
    return complaint

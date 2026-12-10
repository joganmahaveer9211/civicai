"""Seed departments + DEMO data for local development.

    python manage.py seed_demo

Demo accounts are flagged is_demo=True and complaint titles start with "[DEMO]".
Do NOT run this against a production database or keep these credentials in production.
"""
from django.core.management.base import BaseCommand

from accounts.models import User
from complaints.models import Complaint
from complaints.services import CATEGORY_TO_DEPARTMENT, change_status, create_complaint
from departments.models import Department
from feedback.models import Feedback

DEMO_ADMIN = ("admin@civicai.local", "Admin@12345", "Demo Administrator")
DEMO_CITIZENS = [
    ("citizen1@civicai.local", "Citizen@12345", "Demo Citizen One"),
    ("citizen2@civicai.local", "Citizen@12345", "Demo Citizen Two"),
    ("citizen3@civicai.local", "Citizen@12345", "Demo Citizen Three"),
]
DEPT_DESCRIPTIONS = {
    "Roads / Public Works Department": "Roads, potholes, pavements and bridges.",
    "Sanitation Department": "Garbage collection and street cleaning.",
    "Water Supply Department": "Drinking water supply and pipelines.",
    "Drainage Department": "Drains, sewers and manholes.",
    "Electrical Department": "Streetlights and public lighting.",
    "General Administration Department": "Other public infrastructure issues.",
}
# (citizen index, title, description, address, lat, lon, final status or None)
SAMPLES = [
    (0, "Pothole near bus stop", "There is a big pothole on the main road near the bus stop and two-wheelers keep skidding.", "Main Road, Demo Ward 1", 12.9716, 77.5946, "Resolved"),
    (0, "Garbage not collected", "Garbage has not been collected in our lane for over a week and there is a terrible smell.", "Lane 4, Demo Ward 2", 12.9780, 77.6010, "In Progress"),
    (1, "Open manhole", "The manhole cover is missing near the school gate and it is dangerous for children.", "School Road, Demo Ward 3", 12.9650, 77.5890, "Under Review"),
    (1, "No water supply", "There is no water supply in our colony since three days and families are suffering.", "Colony 7, Demo Ward 4", 12.9600, 77.6100, None),
    (2, "Streetlight not working", "The streetlight is not working on our road so it is dark at night.", "Park Lane, Demo Ward 5", 12.9820, 77.5800, "Resolved"),
    (2, "Broken park bench", "The public park bench is broken and needs repair.", "Central Park, Demo Ward 1", None, None, None),
    (0, "Drain overflowing", "The sewage drain is overflowing near the market and there is a foul smell.", "Market Street, Demo Ward 2", 12.9700, 77.6050, None),
    (1, "Road cracks", "The road surface has cracked near the hospital and traffic is slowing down.", "Hospital Road, Demo Ward 6", 12.9900, 77.5950, "In Progress"),
]


class Command(BaseCommand):
    help = "Create default departments and clearly-labelled DEMO users, complaints, history and feedback."

    def handle(self, *args, **opts):
        for name in CATEGORY_TO_DEPARTMENT.values():
            Department.objects.get_or_create(department_name=name, defaults={"description": DEPT_DESCRIPTIONS[name]})
        self.stdout.write("Departments ready.")

        email, pw, name = DEMO_ADMIN
        if not User.objects.filter(email=email).exists():
            User.objects.create_user(email=email, password=pw, full_name=name, role=User.Role.ADMIN,
                                     is_staff=True, is_superuser=True, is_demo=True)
        admin = User.objects.get(email=email)

        citizens = []
        for email, pw, name in DEMO_CITIZENS:
            u = User.objects.filter(email=email).first()
            if u is None:
                u = User.objects.create_user(email=email, password=pw, full_name=name,
                                             is_demo=True, address="Demo address")
            citizens.append(u)

        if Complaint.objects.filter(is_demo=True).exists():
            self.stdout.write("Demo complaints already exist - skipping.")
            return

        for idx, title, desc, addr, lat, lon, final in SAMPLES:
            c = create_complaint(citizen=citizens[idx], title=f"[DEMO] {title}", description=desc,
                                 address=addr, latitude=lat, longitude=lon, is_demo=True)
            if final == "Under Review":
                change_status(complaint=c, new_status="Under Review", remarks="Demo: assigned for review.", admin_user=admin)
            elif final in ("In Progress", "Resolved"):
                change_status(complaint=c, new_status="In Progress", remarks="Demo: work has started.", admin_user=admin)
            if final == "Resolved":
                change_status(complaint=c, new_status="Resolved", remarks="Demo: issue fixed.", admin_user=admin)
                Feedback.objects.create(complaint=c, citizen=c.citizen, rating=4,
                                        comments="Demo feedback: resolved reasonably quickly.")
        self.stdout.write(self.style.SUCCESS(
            "Seed complete. LOCAL DEMO logins: admin@civicai.local / Admin@12345 ; "
            "citizen1@civicai.local / Citizen@12345"))

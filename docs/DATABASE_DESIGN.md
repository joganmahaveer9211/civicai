# Database Design (PostgreSQL via Django ORM)

- **accounts_user**: id, full_name, email (unique), phone, role (CITIZEN/ADMIN), address, is_demo, created_at, password (hashed).
- **departments_department**: id, department_name (unique), description, created_at.
- **complaints_complaint**: id, unique_complaint_id (unique, `CIV-YYYYMMDD-XXXXXX`), citizen → user, title, description, predicted_category, category_confidence, priority, priority_reason, department → department (SET NULL), address, latitude, longitude, optional_image, status, is_demo, created_at, updated_at, resolved_at. Indexes on status, priority, predicted_category, (citizen, created_at).
- **complaints_complaintstatushistory**: id, complaint → complaint, previous_status, new_status, remarks, updated_by → user, created_at.
- **feedback_feedback**: id, complaint (OneToOne → one feedback per complaint), citizen → user, rating (1–5), comments, created_at.

Additions beyond your list (small, explained): `category_confidence`, `priority_reason` (to show ML confidence and the rule-based reason) and `is_demo` flags (to label seed data).
Migrations are created with `python manage.py makemigrations accounts departments complaints feedback`.

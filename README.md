# CivicAI – Intelligent Civic Complaint Management & Prioritization System

Status: ML pipeline trained and tested; backend and frontend code written but **not yet run end-to-end**. See `PROJECT_PROGRESS.md` for exactly what is tested.

## Run the backend locally
Requires Python 3.11+ and PostgreSQL.

```bash
cd backend
python -m venv venv && source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                    # then edit DB_PASSWORD and DJANGO_SECRET_KEY
# create an empty database named "civicai" in PostgreSQL first
python manage.py makemigrations accounts departments complaints feedback
python manage.py migrate
python -m ml_engine.train_model                         # (artifacts already included; this re-trains)
python manage.py seed_demo
python manage.py runserver
```
Health check: http://localhost:8000/api/health/

## Run the frontend locally
```bash
cd frontend
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:8000/api
npm install
npm run dev                 # opens http://localhost:5173
```
Start the backend first. Deployment steps are in `DEPLOYMENT_GUIDE.md`.

## LOCAL DEMO credentials (never use in production)
| Role | Email | Password |
|---|---|---|
| Administrator | admin@civicai.local | Admin@12345 |
| Citizen | citizen1@civicai.local | Citizen@12345 |

All seeded records are flagged `is_demo` and complaint titles start with `[DEMO]`. The ML dataset is **synthetic**, not real municipal data.

## Docs
`docs/API_DOCUMENTATION.md`, `docs/DATABASE_DESIGN.md`, `docs/ML_DOCUMENTATION.md`

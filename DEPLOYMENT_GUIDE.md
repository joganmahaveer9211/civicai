# CivicAI Deployment Guide (Vercel + Render + managed PostgreSQL)

**Status: NOT deployed.** These steps are prepared but have not been executed or verified. Platform screens change; if a label differs, follow the platform's current docs.
Do the steps in this order: database → backend → frontend → connect them.

## 0. Before you start
1. Push the whole `civicai/` folder to a GitHub repository (the trained model file `backend/ml_engine/artifacts/category_model.joblib` must be committed – it is not git-ignored).
2. Create free accounts (you must do this yourself, with your own email): GitHub, Render (render.com), Vercel (vercel.com). Sign in to Render and Vercel with GitHub and approve repository access when asked.
3. Test everything locally first (see README).

## 1. Database (Render PostgreSQL)
1. Render dashboard → **New +** → **PostgreSQL**. Name `civicai-db`, pick the free/lowest plan and the region nearest you.
2. After it is created, open it and copy the **Internal Database URL** (use the Internal one if the backend is on Render in the same region).
   Note: Render's free PostgreSQL databases expire after a limited time; check Render's current policy and back up data before presenting.

## 2. Backend (Render Web Service)
1. **New +** → **Web Service** → connect your GitHub repo.
2. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - **Start Command:** `gunicorn config.wsgi:application`
   - **Health Check Path:** `/api/health/`
3. **Environment variables** (Environment tab):
   | Key | Value |
   |---|---|
   | `PYTHON_VERSION` | `3.12.3` (or another supported 3.11+ version) |
   | `DJANGO_SECRET_KEY` | a long random string (generate one; never reuse the dev key) |
   | `DJANGO_DEBUG` | `False` |
   | `DJANGO_ALLOWED_HOSTS` | `your-service-name.onrender.com` |
   | `DATABASE_URL` | the database URL from step 1 |
   | `CORS_ALLOWED_ORIGINS` | your Vercel URL, e.g. `https://civicai.vercel.app` (fill in after step 3) |
   | `CSRF_TRUSTED_ORIGINS` | same Vercel URL |
4. Deploy. When it finishes open `https://<service>.onrender.com/api/health/` – you should see `{"status": "ok"}`.
5. **Create departments and the real administrator.** The seed command creates DEMO users with known passwords – do **not** use it in production. Instead, in the Render service **Shell** tab (may require a paid plan) run:
   ```
   python manage.py shell -c "from complaints.services import CATEGORY_TO_DEPARTMENT as M; from departments.models import Department as D; [D.objects.get_or_create(department_name=n) for n in M.values()]"
   python manage.py createsuperuser
   ```
   `createsuperuser` asks for email, full name and password and gives the account the ADMIN role.
   If you have no Shell access on your plan, run the same commands locally with `DATABASE_URL` set to the **External** database URL.
6. Uploaded complaint photos: Render's disk is wiped on every deploy unless you attach a paid persistent disk. For the demo either accept that photos may disappear, or add a Render Disk mounted at `backend/media`, or switch Django to cloud storage (e.g. Cloudinary/S3) – not implemented here.

## 3. Frontend (Vercel)
1. Vercel dashboard → **Add New… → Project** → import the GitHub repo.
2. **Root Directory:** `frontend`. Framework preset: **Vite**. Build command `npm run build`, output directory `dist` (defaults).
3. **Environment Variable:** `VITE_API_BASE_URL` = `https://<service>.onrender.com/api`
4. Deploy. `frontend/vercel.json` makes page refreshes on routes like `/citizen` work.
5. Copy the Vercel URL, go back to Render and set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to it, then redeploy the backend.

## 4. Verify (only then say it is live)
- `/api/health/` returns ok.
- Register a citizen on the Vercel site, submit a complaint, check category/priority/department appear.
- Log in at `/admin/login` with your superuser and confirm the dashboard loads.
- Render free web services sleep when idle; the first request can take about a minute.

## Production checklist
- [ ] `DJANGO_DEBUG=False`, strong `DJANGO_SECRET_KEY`
- [ ] No demo accounts (`seed_demo` never run)
- [ ] CORS limited to your frontend URL only
- [ ] Database backed up

# CivicAI – Progress (honest status)

| Area | Status | Verified how |
|---|---|---|
| Project structure | Done | folders created |
| Synthetic dataset + handwritten eval set | Done | 960 / 24 rows generated and counted |
| ML training + evaluation + saved model | Done, **run** | `python -m ml_engine.train_model` executed; real metrics in `docs/ML_DOCUMENTATION.md` |
| Priority rule engine | Done, **run** on 7 sample sentences | standalone script |
| Predictor loading saved model | Done, **run** | standalone script |
| Django backend (models, auth, complaints, feedback, analytics, ML API, seed) | Written | **Only syntax-checked** (`compileall`). Django was not installed in the build workspace, so migrations, API calls and the workflow have **NOT** been run |
| Migrations | **Not generated** | run `makemigrations` locally (README) |
| PostgreSQL integration | **Not tested** | |
| React frontend (all 18 pages + shared components, wired to the API via Axios) | Written | **Only JSX-syntax-checked** with `tsc` (32 files, no syntax errors). `npm install`, `npm run build` and running in a browser have **NOT** been done, so layout, imports and runtime behaviour are unverified |
| Section 20 workflow + negative tests | **Not run** | needs running backend + DB |
| `DEPLOYMENT_GUIDE.md` | Written | **Nothing is deployed or live** |

## Known limits
- Category model: 70.8% on a 24-sentence hand-written test (Garbage class 0/4); synthetic scores are inflated. Needs more varied training data.
- JWT tokens are kept in localStorage (simple, acceptable for a student project; httpOnly cookies would be safer).
- Production image storage on Render needs a persistent disk or cloud storage.

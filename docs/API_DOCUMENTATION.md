# CivicAI REST API (base: `/api/`)
All endpoints except register/login/health need `Authorization: Bearer <access token>`.

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `health/` | public | health check |
| POST | `auth/register/` | public | create citizen account |
| POST | `auth/login/` | public | JWT login (`email`, `password`, optional `portal`=`admin`/`citizen`) |
| POST | `auth/token/refresh/` | public | refresh access token |
| GET/PATCH | `auth/profile/` | any user | own profile |
| POST | `ml/predict/` | any user | `{description}` → ML category + rule-based priority + department preview |
| GET | `ml/model-info/` | any user | model info and recorded metrics |
| GET | `departments/`, `departments/<id>/` | any user | departments |
| POST | `complaints/` | citizen | submit complaint (multipart; runs ML + priority + department) |
| GET | `complaints/` | citizen: own; admin: all | list; filters `search, category, priority, department, status`, `page` |
| GET | `complaints/my/`, `complaints/my/summary/` | any user | own complaints / dashboard counts |
| GET | `complaints/<id>/` | owner or admin | detail (others get 404) |
| PATCH | `complaints/<id>/` | admin | change `predicted_category`, `priority`, `department` |
| POST | `complaints/<id>/status/` | admin | `{status, remarks}`; invalid transitions → 400 |
| GET | `complaints/<id>/history/` | owner or admin | status timeline |
| POST | `feedback/` | citizen | `{complaint, rating 1-5, comments}`; one per complaint, only Resolved/Closed |
| GET | `feedback/` | citizen: own; admin: all | list feedback |
| GET | `analytics/dashboard/` | admin | stat cards + recent complaints |
| GET | `analytics/charts/` | admin | category/priority/status/department counts |
| GET | `analytics/map/` | admin | complaints with coordinates (`category`, `priority` filters) |

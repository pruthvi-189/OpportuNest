# API documentation

Base URL: `/api/v1`. JSON errors use `{ "success": false, "message": "...", "errors": [] }`. Protected endpoints use the HTTP-only auth cookie set by login/register. Role restrictions are applied at route level. `GET /auth/me` is session discovery: it returns the signed-in user or `{ "user": null }` when signed out.

| Group | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Students | `GET /students`, `GET /students/profile`, `PUT /students/profile` |
| Placement officers | `GET/POST /placement-officers` (administrator only) |
| Placement access requests | `POST /placement-requests` (public); `GET /placement-requests`, `POST /placement-requests/:id/approve`, `POST /placement-requests/:id/reject` (administrator only) |
| Companies | `GET/POST /companies`, `GET/PUT/DELETE /companies/:id` |
| Jobs | `GET/POST /jobs`, `GET/PUT/DELETE /jobs/:id`, `GET /jobs/:id/eligibility` |
| Applications | `POST /applications`, `GET /applications/my-applications`, `GET /applications/job/:jobId`, `GET /applications/:id`, `PATCH /applications/:id/status` |
| Resumes | `POST /resumes/upload`, `GET /resumes/my-resumes`, `GET /resumes/:id`, `GET /resumes/:id/file`, `POST /resumes/:id/analyze`, `DELETE /resumes/:id` |
| ATS | `POST /ats/analyze`, `GET /ats/reports`, `GET /ats/reports/:id` |
| Aptitude | `GET/POST /aptitude/tests`, `GET /aptitude/tests/:id`, `POST /aptitude/tests/:id/submit`, `GET /aptitude/results` |
| Interviews | `POST /interviews/start`, `POST /interviews/:id/answer`, `POST /interviews/:id/complete`, `GET /interviews/history`, `GET /interviews/:id/feedback` |
| Analytics | `GET /analytics/admin`, `GET /analytics/placements` |

`GET /health` is public and reports API process health, not database health.

Student registration creates an active student account. Placement-cell registration submits an access request without creating an active account; an administrator must review and approve it with a temporary password before the applicant can sign in.

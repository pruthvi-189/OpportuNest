# OpportuNest

OpportuNest is a campus career management platform for students and placement teams. It brings job discovery, applications, resume tools, aptitude practice, mock interviews and placement reporting into one application.

## Features

- Student, placement-officer and administrator roles with protected API routes.
- Student profiles, company and job management, eligibility checks and application tracking.
- Private PDF resume uploads, text extraction, Gemini resume feedback and job-specific ATS estimates.
- Configurable aptitude tests, automatic scoring and text-based AI mock interviews.
- MongoDB-backed reporting and responsive role-aware dashboards.

AI features use Google's Gemini API from the backend only. Resume and interview output is advisory and must not be treated as an employment decision.

## Technology

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, Recharts and Lucide.
- Backend: Node.js, Express, Mongoose, MongoDB, JWT cookies, bcrypt, Multer and the Google Gen AI SDK.
- Tests: Vitest and Supertest.

## Requirements and setup

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas connection string
- A Google Gemini API key for AI endpoints (other application modules work without it)

1. Install the root workspaces:

   ```sh
   npm install
   ```

2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. Add `GEMINI_API_KEY` to enable AI tools. The default configurable model is `gemini-3.5-flash-lite`.
3. Copy `frontend/.env.example` to `frontend/.env` if the API is not at its default local URL.
4. Start both applications:

   ```sh
   npm run dev
   ```

   Frontend: http://localhost:5173  
   Backend health check: http://localhost:5000/api/v1/health

5. Seed optional local demonstration data:

   ```sh
   npm run seed --workspace backend
   ```

   The seed script reads the administrator login from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`; set both before seeding. The demo placement officer and student accounts are `officer@opportunest.local` / `OfficerPass123!` and `student@opportunest.local` / `StudentPass123!`. These are for local development only.

## Useful commands

```sh
npm run dev
npm run dev:frontend
npm run dev:backend
npm run build
npm test
npm run seed --workspace backend
```

## Architecture

`frontend/` contains the Vite SPA, role-aware navigation and centralized API client. `backend/src/` separates configuration, Mongoose models, controllers, routes, middleware and business services. Uploaded resumes are stored privately under `backend/uploads/resumes` and are only served after authorization.

## Environment

See `backend/.env.example` and `frontend/.env.example`. The backend refuses to start without `MONGODB_URI` and `JWT_SECRET`; AI operations return a configuration error if `GEMINI_API_KEY` is not set. Password reset email requires SMTP configuration.

## Testing

```sh
npm test
npm run build
```

The backend tests cover eligibility rules, aptitude scoring and health/API behavior without requiring external AI credentials.

## Deployment

- Deploy `frontend/` as a Vercel Vite application and set `VITE_API_URL`.
- Deploy `backend/` as a Node web service on Render, configure the backend environment variables, and use MongoDB Atlas.
- Set `CLIENT_URL` to the exact frontend origin. HTTPS is required in production for secure authentication cookies.
- Attach persistent private storage for `backend/uploads` or replace the local storage adapter with a private object-storage provider before using ephemeral hosting for resume uploads.

## Documentation

See [System architecture](docs/SYSTEM_ARCHITECTURE.md), [Database design](docs/DATABASE_DESIGN.md), [API documentation](docs/API_DOCUMENTATION.md), [Development guide](docs/DEVELOPMENT_GUIDE.md) and [Deployment guide](docs/DEPLOYMENT_GUIDE.md).

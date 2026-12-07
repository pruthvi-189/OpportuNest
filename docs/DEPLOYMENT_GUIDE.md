# Deployment guide

Use MongoDB Atlas, a Render Node web service for `backend/`, and Vercel for `frontend/`. Configure secrets in the respective provider dashboards rather than committing `.env` files.

Backend required values: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`. Set `GEMINI_API_KEY` and `GEMINI_MODEL` for AI tools. The frontend needs `VITE_API_URL`, including `/api/v1`. Use HTTPS so secure, HTTP-only auth cookies work cross-origin; configure the exact frontend origin and compatible SameSite cookie settings.

Local disk on ephemeral hosts is not durable. Configure persistent private storage for resumes or implement a private object-storage adapter before accepting real uploads.

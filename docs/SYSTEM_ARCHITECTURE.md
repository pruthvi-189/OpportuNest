# System architecture

The React/Vite client communicates with the Express REST API under `/api/v1`. The API authenticates users through an HTTP-only JWT cookie, checks roles and ownership in middleware/controllers, validates request data with Zod, and persists application data using Mongoose and MongoDB.

Gemini requests are made only by backend services. Uploaded PDFs are written to private local storage, extracted by the backend, and represented in MongoDB by metadata and an owner reference. Private file downloads verify the authenticated student's ownership.

The backend is organized into `config`, `models`, `routes`, `controllers`, `middleware`, `services`, `validators` and `scripts`. The frontend centralizes transport and authentication state and uses role-aware layouts.

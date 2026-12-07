# Development guide

Run `npm install`, configure `backend/.env`, then use `npm run dev`. The root command starts both workspaces. Backend source is under `backend/src`; frontend routes and screens are under `frontend/src`.

Run `npm test` for backend tests and `npm run build` for the Vite production build. Seed local demonstration records using `npm run seed --workspace backend`.

Do not commit environment files or use the sample credentials outside isolated local development.

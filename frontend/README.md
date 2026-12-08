# AskMeAI frontend
React + Vite + TypeScript + Tailwind. Talks to the FastAPI backend (`POST /chat`, `POST /match`).

## Run locally
1. Backend (project root): `uvicorn app.routes.chats:app --reload`  → http://127.0.0.1:8000
2. Frontend: `npm install && npm run dev` → http://localhost:5173 (Vite proxies /chat and /match to port 8000)

## Deploy
- Frontend (Vercel/Netlify): build `npm run build`, output `dist`, env `VITE_API_BASE_URL=https://<your-backend>`; add an SPA rewrite to `index.html`.
- Backend: set `CORS_ORIGINS=https://<your-frontend>` in the backend environment.

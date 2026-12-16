# BoardLink

Full-stack MERN workspace initialized with React, Tailwind CSS, Express, MongoDB, and Docker.

## Project Structure

- `frontend/` — Vite + React + Tailwind CSS client (`http://localhost:5173`)
- `backend/` — Express API skeleton with Helmet, CORS, rate limiting, and Mongoose (`http://localhost:5000`)
- `docker-compose.yml` — Development stack (`mongodb`, `backend`, `frontend`)

## Environment Setup

1. Copy environment templates:
   - `backend/.env.example` -> `backend/.env`
   - `frontend/.env.example` -> `frontend/.env`
2. Configure `MONGO_URI`, `CLIENT_URL`, and `VITE_API_URL` as needed.

## Running Locally

### Option 1: Docker Compose

```bash
docker compose up --build
```

### Option 2: Local Node.js

Start MongoDB (or `docker compose up -d mongodb`), then run:

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## Quality Checks

From the repository root:

```bash
npm run check
```

Or per package:
- `npm --prefix backend run lint` & `npm --prefix backend test`
- `npm --prefix frontend run lint`, `npm --prefix frontend test`, & `npm --prefix frontend run build`

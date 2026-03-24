# BDS Strength Dashboard

Full-stack MERN-style application with:

- `backend/` for the Express + MongoDB API
- `frontend/` for the React dashboard UI

## Features

- Hevy API key linking as the first-screen login
- MongoDB-backed user and workout storage with Mongoose
- Hevy workout sync and protected analytics routes
- Dashboard navbar with sync and logout actions
- 3 lift cards for bench, squat, and deadlift
- Full-screen graph page with `1m`, `3m`, `6m`, `1y`, and `all` timeframes

## Backend Setup

Create `backend/.env` from `backend/.env.example` and set:

```bash
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/bds-strength-dashboard
JWT_SECRET=change-me
HEVY_ENCRYPTION_SECRET=change-me-too
HEVY_API_BASE_URL=https://api.hevyapp.com/v1
```

Run the backend:

```bash
npm --prefix backend install
npm --prefix backend run dev
```

## Frontend Setup

Optionally create `frontend/.env` from `frontend/.env.example` if you want the frontend to call the backend directly instead of relying on the Vite dev proxy:

```bash
VITE_API_BASE_URL=http://localhost:4000
```

Run the frontend:

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

The frontend runs on `http://localhost:5173` and proxies API calls to `http://localhost:4000`.

## Key Routes

- `POST /api/auth/hevy-link`
- `GET /api/auth/me`
- `POST /api/auth/sync`
- `PATCH /api/profile/preferences`
- `GET /api/analytics`
- `GET /api/analytics/:lift?timeframe=1m|3m|6m|1y|all`

## Dependencies

This project depends on the **Hevy API**.

> A **Hevy Pro subscription** is required to use this app, as API access is limited to Pro users.

Please ensure your account has an active subscription before using this project.

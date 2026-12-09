# Nabibia Systems

**Engineering What's Next.**

Nabibia Systems is a software engineering company focused on practical digital products, fintech infrastructure, business systems and custom software. This repository now contains the Nabibia Systems operations web app.

## What the app does

- Administrator sign-in using the server-side `ADMIN_TOKEN`.
- Overview dashboard with inquiry and project metrics.
- Inquiry inbox with status workflow: New, Reviewing, Quoted, Converted and Closed.
- Project workspace with create and status-update flows.
- Product portfolio for PayFlow, Inventra, Fursa and Finance Tracker.
- JSON-backed persistence for inquiries and projects.

## Repository structure

- `frontend/` — React, TypeScript and Vite application.
- `backend/` — Go HTTP API and JSON persistence layer.

## Run locally

Start the API:

```bash
cd backend
ADMIN_TOKEN=replace-with-a-long-random-secret go run .
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the Go API on port 8080.

## API

Public:
- `GET /api/health`
- `GET /api/services`
- `POST /api/inquiries`

Administrator:
- `POST /api/admin/login`
- `GET /api/admin/overview`
- `GET /api/admin/inquiries`
- `PATCH /api/admin/inquiries/{id}`
- `GET /api/admin/projects`
- `POST /api/admin/projects`
- `PATCH /api/admin/projects/{id}`

All administrator endpoints require `Authorization: Bearer $ADMIN_TOKEN`.

## Persistence and deployment

The API stores records in a JSON file. By default it uses `data/nabibia.json`; override this with `DATA_FILE`. On Render, attach a persistent disk and set `DATA_FILE=/var/data/nabibia.json` with the disk mounted at `/var/data`. Without a persistent disk, records can be lost when the service is replaced or redeployed.

Set a long, random `ADMIN_TOKEN` in the backend environment. Never put this token in frontend build variables or commit it to Git.

For separate frontend and backend deployments, configure the frontend host to proxy `/api` to the backend origin, or add an explicit API base URL and matching CORS policy before deploying the frontend independently.

## Current scope

This is the first operations-workspace release. It provides inquiry management, project tracking, product visibility and dashboard metrics. Per-user accounts and permissions, MFA, audit history, client logins, project milestones, quotations, file delivery and notifications remain future modules.

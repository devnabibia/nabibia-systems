# Nabibia Systems

**Engineering What's Next.**

Nabibia Systems is a software engineering company focused on practical digital products, fintech infrastructure, business systems and custom software.

## Repository structure

- `frontend/` — React, TypeScript and Vite company website.
- `backend/` — Go HTTP API for service information and project inquiries.

## Run locally

Start the API:

```bash
cd backend
go run .
```

In another terminal, start the website:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the Go API on port 8080.

## API

- `GET /api/health` — health check.
- `GET /api/services` — company service catalogue.
- `POST /api/inquiries` — submit a project inquiry.
- `GET /api/inquiries` — protected inquiry listing; requires `Authorization: Bearer $ADMIN_TOKEN`.

Inquiry records are held in memory in this starter API and are lost when the process restarts. Configure durable database storage before relying on this endpoint for production lead management.

## Deployment notes

Deploy the frontend and backend as separate services unless your hosting platform is configured to build and serve both. Set the frontend API base/proxy to the public backend URL for separate deployments. The API listens on the platform-provided `PORT` environment variable (or 8080 locally).

## Brand

- Company: Nabibia Systems
- Tagline: Engineering What's Next
- Focus: software engineering, fintech, enterprise systems, SaaS and infrastructure
- Location: Nairobi, Kenya

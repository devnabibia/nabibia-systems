# Nabibia Systems

A software company website.

React + TypeScript (Vite) front end, Go (net/http) API.

## Run it

Terminal 1 (API, port 8080):

    cd backend
    go run .

Terminal 2 (web, port 5173):

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. Vite proxies /api to the Go server.

## API

- GET  /api/health
- GET  /api/services
- POST /api/inquiries  {name, email, service, message}
- GET  /api/inquiries  (header: Authorization: Bearer $ADMIN_TOKEN)

Inquiries are stored in memory and reset when the server restarts. Swap the slice in
backend/main.go for a database (e.g. Postgres) before production.

# Earthquake Monitor (Bangladesh-focused) — Full Project

This repository contains a full-stack, real-time earthquake monitoring web app:
- **Backend:** Node.js + TypeScript + Express. Polls USGS GeoJSON feed, filters to Bangladesh, sends alerts.
- **Frontend:** Vue 3 + TypeScript + Tailwind + Leaflet map. Shows quakes in real time.
- **Alerts:** Email (nodemailer), SMS (Twilio), FCM push (firebase-admin). Optional and disabled unless configured.
- **Docker:** Dockerfiles included and a `docker-compose.yml` for quick local stack launch.

---

## What's included
```
earthquake-monitor/
├─ backend/
├─ frontend/
├─ docker-compose.yml
└─ README.md
```

---

## Quick local setup (development)

### Prerequisites
- Node.js 18+ and npm
- Docker (optional)
- (Optional) Firebase service account JSON if using FCM

### 1) Backend
```bash
cd backend
cp .env.example .env
# Edit .env to set ALERT_MAG_THRESHOLD and any SMTP/TWILIO/FCM vars if you want alerts.
npm install
# For development (auto-reload)
npm run dev
# Or build+start
npm run build
npm start
```
The backend will run on `http://localhost:5000` and expose:
- `GET /api/quakes` — recent Bangladesh quakes
- `GET /api/health` — health check
- `GET /api/config` — config info

### 2) Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

The frontend polls the backend every ~8s to show the latest quakes.

---

## Docker (optional)
To build and run both services via Docker Compose:
```bash
docker-compose up --build
```
This will build the backend and frontend images. The compose file listens on ports `5000` (backend) and `5173` (frontend dev server). Adjust as needed.

---

## Production notes
- Replace in-memory store with MongoDB or Firestore for persistence.
- Use HTTPS & environment secret management.
- For large scale, reduce polling frequency and use event-driven ingestion.
- Test alerts carefully to avoid false alarms.

---

## Aftershock Forecast Integration (optional)
USGS provides per-event products including aftershock forecasts. This project includes placeholders — I can add a `/api/aftershock/:eventId` route to fetch USGS aftershock product and return probabilities if you want.

---

## Need help?
If you want, I can:
- Provide a GitHub-ready zip (this archive),
- Add MongoDB persistence,
- Add WebSocket push updates,
- Implement USGS aftershock forecast endpoint,
- Or deploy to a cloud provider (e.g., Railway, Render, or AWS).

Tell me which you want next.

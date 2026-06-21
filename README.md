# Voyara — Travel Itinerary Planner

A modern, full-stack travel itinerary web app with a deep-navy + warm-gold design system.

---

## Project Structure

```
travel-itinerary-app/
├── frontend/
│   ├── index.html          ← Single-page app shell
│   ├── css/style.css       ← Full design system & component styles
│   └── js/app.js           ← App logic (localStorage demo + REST-ready)
├── backend/
│   ├── server.js           ← Express REST API
│   ├── package.json
│   ├── .env                ← Environment config
│   └── database/
│       └── schema.sql      ← SQLite schema (auto-applied on startup)
└── README.md
```

---

## Features

- **Dashboard** — stats counter, upcoming trip banner, recent trip cards, quick actions
- **My Trips** — filterable list (All / Upcoming / Ongoing / Past) with detail modal
- **Calendar** — month view with trip event overlay
- **Explore** — destination cards with one-click trip pre-fill
- **Trip Modal** — full create/edit form with day-by-day itinerary builder
- **Trip Detail** — overview, notes, itinerary, edit & delete actions

---

## Quick Start (Frontend only)

No build step required. Open `frontend/index.html` directly in a browser, or serve it with any static server:

```bash
# Using VS Code Live Server, or:
npx serve frontend
# Then open http://localhost:3000
```

The frontend uses `localStorage` so trips persist between page refreshes without the backend.

---

## Backend Setup

```bash
cd backend
npm install
cp .env .env.local       # Edit values as needed
npm run dev              # Starts on http://localhost:3000
```

### API Endpoints

| Method | Path              | Description              |
|--------|-------------------|--------------------------|
| GET    | /api/health       | Server health check      |
| GET    | /api/trips        | List trips (filter, search) |
| GET    | /api/trips/:id    | Get single trip          |
| POST   | /api/trips        | Create a trip            |
| PUT    | /api/trips/:id    | Update a trip            |
| DELETE | /api/trips/:id    | Delete a trip            |
| GET    | /api/stats        | Dashboard stats          |

### Query Parameters (GET /api/trips)

| Param    | Values                        |
|----------|-------------------------------|
| `status` | `all`, `upcoming`, `ongoing`, `past` |
| `search` | Any string (matches name or destinations) |

### POST / PUT Body

```json
{
  "name": "Japan Cherry Blossom",
  "destinations": "Tokyo, Kyoto, Osaka",
  "startDate": "2026-03-28",
  "endDate": "2026-04-10",
  "budget": 4500,
  "notes": "Book Shinkansen passes in advance.",
  "palette": 0,
  "days": [
    { "activities": "Arrive Tokyo — check in, walk Shinjuku" },
    { "activities": "Senso-ji Temple, Akihabara, Teamlab Planets" }
  ]
}
```

---

## Design System

| Token             | Value     | Use                |
|-------------------|-----------|--------------------|
| `--navy-950`      | `#0b1120` | Sidebar, hero bg   |
| `--navy-900`      | `#111827` | Buttons, headings  |
| `--gold-500`      | `#c9a96e` | Accent, highlights |
| `--ivory-100`     | `#faf8f4` | Page background    |
| Cormorant Garamond| serif     | Display / headings |
| DM Sans           | sans-serif| Body / UI          |
| DM Mono           | monospace | Dates, stats       |

---

## Environment Variables

| Variable      | Default               | Description             |
|---------------|-----------------------|-------------------------|
| `PORT`        | `3000`                | API server port         |
| `DB_PATH`     | `./database/voyara.db`| SQLite file path        |
| `CORS_ORIGIN` | `*`                   | Allowed frontend origin |
| `NODE_ENV`    | `development`         |                         |

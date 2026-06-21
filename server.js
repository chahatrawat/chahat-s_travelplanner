/* =============================================
   VOYARA — Backend API Server
   Express + SQLite (via better-sqlite3)
   ============================================= */

const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'database', 'voyara.db');

/* ---- Middleware ---- */
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

/* ---- Database Setup ---- */
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS trips (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    destinations TEXT,
    start_date  TEXT NOT NULL,
    end_date    TEXT NOT NULL,
    budget      REAL DEFAULT 0,
    notes       TEXT,
    palette     INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS itinerary_days (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id     TEXT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    day_number  INTEGER NOT NULL,
    activities  TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

/* ---- Helper ---- */
function tripWithDays(trip) {
  const days = db.prepare(
    'SELECT * FROM itinerary_days WHERE trip_id = ? ORDER BY day_number ASC'
  ).all(trip.id);
  return {
    id: trip.id,
    name: trip.name,
    destinations: trip.destinations,
    startDate: trip.start_date,
    endDate: trip.end_date,
    budget: trip.budget,
    notes: trip.notes,
    palette: trip.palette,
    createdAt: trip.created_at,
    updatedAt: trip.updated_at,
    days: days.map(d => ({ dayNumber: d.day_number, activities: d.activities })),
  };
}

/* ============================================================
   ROUTES
   ============================================================ */

/* Health */
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

/* GET /api/trips — list all */
app.get('/api/trips', (req, res) => {
  try {
    const { status, search } = req.query;
    let rows = db.prepare('SELECT * FROM trips ORDER BY start_date DESC').all();

    // Filter by status
    if (status && status !== 'all') {
      const today = new Date().toISOString().slice(0, 10);
      rows = rows.filter(t => {
        if (status === 'upcoming') return t.start_date > today;
        if (status === 'past')     return t.end_date < today;
        if (status === 'ongoing')  return t.start_date <= today && t.end_date >= today;
        return true;
      });
    }

    // Filter by search term
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(t =>
        t.name.toLowerCase().includes(q) ||
        (t.destinations || '').toLowerCase().includes(q)
      );
    }

    res.json({ trips: rows.map(tripWithDays), total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
});

/* GET /api/trips/:id */
app.get('/api/trips/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Trip not found' });
    res.json(tripWithDays(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch trip' });
  }
});

/* POST /api/trips — create */
app.post('/api/trips', (req, res) => {
  try {
    const { name, destinations, startDate, endDate, budget, notes, palette, days } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ error: 'name, startDate, and endDate are required' });
    }
    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ error: 'endDate must be on or after startDate' });
    }

    const id = 'trip_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

    db.prepare(`
      INSERT INTO trips (id, name, destinations, start_date, end_date, budget, notes, palette)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, destinations || '', startDate, endDate, budget || 0, notes || '', palette ?? 0);

    if (Array.isArray(days)) {
      const insertDay = db.prepare(
        'INSERT INTO itinerary_days (trip_id, day_number, activities) VALUES (?, ?, ?)'
      );
      days.forEach((d, i) => insertDay.run(id, i + 1, d.activities || ''));
    }

    const created = db.prepare('SELECT * FROM trips WHERE id = ?').get(id);
    res.status(201).json(tripWithDays(created));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create trip' });
  }
});

/* PUT /api/trips/:id — update */
app.put('/api/trips/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Trip not found' });

    const { name, destinations, startDate, endDate, budget, notes, palette, days } = req.body;

    db.prepare(`
      UPDATE trips SET
        name         = COALESCE(?, name),
        destinations = COALESCE(?, destinations),
        start_date   = COALESCE(?, start_date),
        end_date     = COALESCE(?, end_date),
        budget       = COALESCE(?, budget),
        notes        = COALESCE(?, notes),
        palette      = COALESCE(?, palette),
        updated_at   = datetime('now')
      WHERE id = ?
    `).run(name, destinations, startDate, endDate, budget, notes, palette, req.params.id);

    if (Array.isArray(days)) {
      db.prepare('DELETE FROM itinerary_days WHERE trip_id = ?').run(req.params.id);
      const insertDay = db.prepare(
        'INSERT INTO itinerary_days (trip_id, day_number, activities) VALUES (?, ?, ?)'
      );
      days.forEach((d, i) => insertDay.run(req.params.id, i + 1, d.activities || ''));
    }

    const updated = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id);
    res.json(tripWithDays(updated));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update trip' });
  }
});

/* DELETE /api/trips/:id */
app.delete('/api/trips/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Trip not found' });

    db.prepare('DELETE FROM itinerary_days WHERE trip_id = ?').run(req.params.id);
    db.prepare('DELETE FROM trips WHERE id = ?').run(req.params.id);
    res.json({ message: 'Trip deleted', id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete trip' });
  }
});

/* GET /api/stats — dashboard numbers */
app.get('/api/stats', (_req, res) => {
  try {
    const totalTrips    = db.prepare('SELECT COUNT(*) AS n FROM trips').get().n;
    const totalDays     = db.prepare(`
      SELECT SUM(CAST((julianday(end_date) - julianday(start_date)) AS INTEGER)) AS n FROM trips
    `).get().n || 0;
    const destinations  = db.prepare('SELECT destinations FROM trips').all()
      .flatMap(r => (r.destinations || '').split(',').map(d => d.trim()))
      .filter(Boolean);
    const uniqueCountries = new Set(destinations.map(d => d.split(' ').pop())).size;

    res.json({ totalTrips, totalDays, uniqueCountries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

/* 404 */
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

/* ---- Start ---- */
app.listen(PORT, () => {
  console.log(`\n  🌍  Voyara API running at http://localhost:${PORT}/api`);
  console.log(`      Database: ${DB_PATH}\n`);
});

module.exports = app;

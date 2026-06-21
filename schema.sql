-- =============================================
--  VOYARA — Database Schema
--  SQLite (auto-created by server.js on startup)
-- =============================================

-- Trips
CREATE TABLE IF NOT EXISTS trips (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  destinations  TEXT,
  start_date    TEXT NOT NULL,          -- ISO 8601: YYYY-MM-DD
  end_date      TEXT NOT NULL,
  budget        REAL    DEFAULT 0,
  notes         TEXT,
  palette       INTEGER DEFAULT 0,      -- index into frontend colour palettes
  created_at    TEXT    DEFAULT (datetime('now')),
  updated_at    TEXT    DEFAULT (datetime('now'))
);

-- Day-by-day itinerary entries
CREATE TABLE IF NOT EXISTS itinerary_days (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id       TEXT    NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day_number    INTEGER NOT NULL,
  activities    TEXT,
  created_at    TEXT    DEFAULT (datetime('now'))
);

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_trips_start       ON trips (start_date);
CREATE INDEX IF NOT EXISTS idx_itin_trip_id      ON itinerary_days (trip_id);
CREATE INDEX IF NOT EXISTS idx_itin_day_number   ON itinerary_days (day_number);

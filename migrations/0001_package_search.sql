PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS search_sessions (
  id TEXT PRIMARY KEY,
  anonymous_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'GENERATED',
  origin TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  flexible_days INTEGER NOT NULL DEFAULT 0,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  infants INTEGER NOT NULL DEFAULT 0,
  rooms INTEGER NOT NULL,
  hotel_preference TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_search_sessions_anonymous_id ON search_sessions (anonymous_id, created_at DESC);

CREATE TABLE IF NOT EXISTS flight_candidates (
  id TEXT PRIMARY KEY,
  search_session_id TEXT NOT NULL REFERENCES search_sessions(id) ON DELETE CASCADE,
  carrier TEXT NOT NULL,
  origin_code TEXT NOT NULL,
  destination_code TEXT NOT NULL,
  departure_at TEXT,
  arrival_at TEXT,
  stops INTEGER NOT NULL DEFAULT 0,
  total_price_minor INTEGER NOT NULL,
  currency TEXT NOT NULL,
  source_url TEXT,
  observed_at TEXT,
  evidence_status TEXT NOT NULL DEFAULT 'MOCK',
  confidence REAL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_flight_candidates_session ON flight_candidates (search_session_id);

CREATE TABLE IF NOT EXISTS hotel_candidates (
  id TEXT PRIMARY KEY,
  search_session_id TEXT NOT NULL REFERENCES search_sessions(id) ON DELETE CASCADE,
  city TEXT NOT NULL CHECK (city IN ('MAKKAH', 'MADINAH')),
  name TEXT NOT NULL,
  stars INTEGER,
  rating REAL,
  reviews INTEGER,
  distance_meters INTEGER,
  total_price_minor INTEGER NOT NULL,
  currency TEXT NOT NULL,
  source_url TEXT,
  observed_at TEXT,
  evidence_status TEXT NOT NULL DEFAULT 'MOCK',
  confidence REAL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hotel_candidates_session_city ON hotel_candidates (search_session_id, city);

CREATE TABLE IF NOT EXISTS generated_packages (
  id TEXT PRIMARY KEY,
  search_session_id TEXT NOT NULL REFERENCES search_sessions(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('ECONOMY', 'COMFORT', 'SIGNATURE')),
  flight_candidate_id TEXT REFERENCES flight_candidates(id),
  makkah_hotel_candidate_id TEXT REFERENCES hotel_candidates(id),
  madinah_hotel_candidate_id TEXT REFERENCES hotel_candidates(id),
  total_price_minor INTEGER NOT NULL,
  per_pilgrim_price_minor INTEGER NOT NULL,
  currency TEXT NOT NULL,
  public_payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_generated_packages_session_plan ON generated_packages (search_session_id, plan);
